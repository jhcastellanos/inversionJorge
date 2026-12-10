import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { getMemberFromRequest } from '../../../../../lib/memberAuth';
import {
  buildDiscordAuthorizeUrl,
  discordRedirectUri,
  getDiscordOAuthConfig,
} from '../../../../../lib/discordOAuth';
import { safeMemberNextPath } from '../../../../../lib/memberDiscordGate';
import { assertCanChangeDiscord } from '../../../../../lib/memberDiscordChange';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const STATE_COOKIE = 'discord_oauth_state';
const NEXT_COOKIE = 'discord_oauth_next';
const MODE_COOKIE = 'discord_oauth_mode';

export async function GET(req: NextRequest) {
  const session = getMemberFromRequest(req);
  if (!session) {
    return NextResponse.redirect(new URL('/', req.url));
  }

  const modeParam = req.nextUrl.searchParams.get('mode');
  const isChangeMode = modeParam === 'change';
  if (isChangeMode) {
    const allowed = await assertCanChangeDiscord(session.userId);
    if (!allowed.ok) {
      return NextResponse.redirect(
        new URL(
          `/app/cambiar-discord?error=${encodeURIComponent('discord_change_not_allowed')}`,
          req.url
        )
      );
    }
  }

  const { clientId, clientSecret } = getDiscordOAuthConfig();
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL('/conectar-discord?error=discord_not_configured', req.url));
  }

  const host = req.headers.get('host');
  const protocol = req.headers.get('x-forwarded-proto');
  const redirectUri = discordRedirectUri(host, protocol);
  const state = randomBytes(24).toString('hex');

  const url = buildDiscordAuthorizeUrl(redirectUri, state);
  if (!url) {
    return NextResponse.redirect(new URL('/conectar-discord?error=discord_not_configured', req.url));
  }

  const res = NextResponse.redirect(url);
  res.cookies.set(STATE_COOKIE, `${state}:${session.userId}`, {
    httpOnly: true,
    path: '/',
    maxAge: 600,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });

  const next = safeMemberNextPath(req.nextUrl.searchParams.get('next'));
  if (next) {
    res.cookies.set(NEXT_COOKIE, next, {
      httpOnly: true,
      path: '/',
      maxAge: 600,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });
  }

  if (isChangeMode) {
    res.cookies.set(MODE_COOKIE, 'change', {
      httpOnly: true,
      path: '/',
      maxAge: 600,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });
  }

  return res;
}