import { NextRequest, NextResponse } from 'next/server';
import { getSiteBaseUrl } from '../../../../../../lib/siteUrl';
import { getMemberFromRequest } from '../../../../../../lib/memberAuth';
import {
  addDiscordUserToGuild,
  discordRedirectUri,
  exchangeDiscordCode,
  fetchDiscordUser,
} from '../../../../../../lib/discordOAuth';
import { PlatformUser } from '../../../../../../lib/platformUsers';
import { ensurePlatformUserDiscordSchema } from '../../../../../../lib/platformUserDiscordSchema';
import { postDiscordLinkDestination, safeMemberNextPath } from '../../../../../../lib/memberDiscordGate';
import {
  isStripeMembershipActiveForUser,
  syncMemberEntitlementsByEmail,
  syncMemberEntitlementsForUser,
} from '../../../../../../lib/membershipEntitlementSync';
import { assertCanChangeDiscord } from '../../../../../../lib/memberDiscordChange';
import { syncDiscordTraderRole } from '../../../../../../lib/discordGuild';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const STATE_COOKIE = 'discord_oauth_state';
const NEXT_COOKIE = 'discord_oauth_next';
const MODE_COOKIE = 'discord_oauth_mode';

export async function GET(req: NextRequest) {
  const host = req.headers.get('host');
  const protocol = req.headers.get('x-forwarded-proto');
  const baseUrl = getSiteBaseUrl(host, protocol);

  const error = req.nextUrl.searchParams.get('error');
  const code = req.nextUrl.searchParams.get('code');
  const state = req.nextUrl.searchParams.get('state');

  const oauthModeEarly = req.cookies.get(MODE_COOKIE)?.value;
  const changeErrorBase =
    oauthModeEarly === 'change' ? '/app/cambiar-discord' : '/conectar-discord';

  if (error || !code || !state) {
    return NextResponse.redirect(new URL(`${changeErrorBase}?error=discord_denied`, baseUrl));
  }

  const session = getMemberFromRequest(req);
  const stateCookie = req.cookies.get(STATE_COOKIE)?.value;
  const [cookieState, cookieUserId] = stateCookie?.split(':') ?? [];
  if (!session || !cookieState || cookieState !== state || String(session.userId) !== cookieUserId) {
    return NextResponse.redirect(new URL(`${changeErrorBase}?error=discord_state`, baseUrl));
  }

  try {
    const redirectUri = discordRedirectUri(host, protocol);
    const accessToken = await exchangeDiscordCode(code, redirectUri);
    const discordUser = await fetchDiscordUser(accessToken);

    const oauthMode = req.cookies.get(MODE_COOKIE)?.value;
    const isChangeMode = oauthMode === 'change';

    if (isChangeMode) {
      const allowed = await assertCanChangeDiscord(session.userId);
      if (!allowed.ok) {
        return NextResponse.redirect(
          new URL('/app/cambiar-discord?error=discord_change_not_allowed', baseUrl)
        );
      }

      const currentUser = allowed.user;
      const previousDiscordId = currentUser.discord_user_id?.trim() || null;

      if (previousDiscordId && previousDiscordId !== discordUser.id) {
        const taken = await PlatformUser.findByDiscordUserId(discordUser.id);
        if (taken && taken.id !== session.userId) {
          return NextResponse.redirect(
            new URL('/app/cambiar-discord?error=discord_in_use', baseUrl)
          );
        }
      }

      await ensurePlatformUserDiscordSchema();
      await addDiscordUserToGuild(discordUser.id, accessToken);

      const updated = await PlatformUser.setDiscordLink(
        session.userId,
        discordUser.id,
        discordUser.username
      );
      if (!updated) {
        return NextResponse.redirect(
          new URL('/app/cambiar-discord?error=discord_save', baseUrl)
        );
      }

      if (previousDiscordId && previousDiscordId !== discordUser.id) {
        await syncDiscordTraderRole(previousDiscordId, false).catch(() => null);
        const subscriptionActive = await isStripeMembershipActiveForUser(updated);
        await syncDiscordTraderRole(discordUser.id, subscriptionActive).catch(() => null);
      }

      await syncMemberEntitlementsForUser(session.userId).catch(() => null);

      const res = NextResponse.redirect(
        new URL('/app/cambiar-discord?success=1', baseUrl)
      );
      res.cookies.delete(STATE_COOKIE);
      res.cookies.delete(NEXT_COOKIE);
      res.cookies.delete(MODE_COOKIE);
      return res;
    }

    await ensurePlatformUserDiscordSchema();
    await addDiscordUserToGuild(discordUser.id, accessToken);

    const taken = await PlatformUser.findByDiscordUserId(discordUser.id);
    if (taken && taken.id !== session.userId) {
      return NextResponse.redirect(new URL('/conectar-discord?error=discord_in_use', baseUrl));
    }

    const updated = await PlatformUser.setDiscordLink(
      session.userId,
      discordUser.id,
      discordUser.username
    );
    if (!updated) {
      return NextResponse.redirect(new URL('/conectar-discord?error=discord_save', baseUrl));
    }

    await syncMemberEntitlementsByEmail(session.email).catch(() => null);

    const nextCookie = req.cookies.get(NEXT_COOKIE)?.value;
    const next = await postDiscordLinkDestination(session.userId, safeMemberNextPath(nextCookie));
    const res = NextResponse.redirect(new URL(next, baseUrl));
    res.cookies.delete(STATE_COOKIE);
    res.cookies.delete(NEXT_COOKIE);
    res.cookies.delete(MODE_COOKIE);
    return res;
  } catch (e) {
    console.error('Discord OAuth callback:', e);
    const mode = req.cookies.get(MODE_COOKIE)?.value;
    const base = mode === 'change' ? '/app/cambiar-discord' : '/conectar-discord';
    return NextResponse.redirect(new URL(`${base}?error=discord_callback`, baseUrl));
  }
}