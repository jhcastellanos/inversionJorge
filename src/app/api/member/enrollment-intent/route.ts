import { NextRequest, NextResponse } from 'next/server';
import {
  ENROLLMENT_INTENT_COOKIE,
  parseEnrollmentIntent,
  unirseUrl,
} from '../../../../lib/enrollmentIntent';
import { safeMemberNextPath } from '../../../../lib/memberDiscordGate';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Guarda la modalidad de acceso (VIP / bootcamp) y redirige al onboarding guiado. */
export async function GET(req: NextRequest) {
  const intent = parseEnrollmentIntent(req.nextUrl.searchParams.get('intent'));
  const nextParam = req.nextUrl.searchParams.get('next');
  const dest = safeMemberNextPath(nextParam) ?? unirseUrl(intent);

  const res = NextResponse.redirect(new URL(dest, req.url));
  res.cookies.set(ENROLLMENT_INTENT_COOKIE, intent, {
    httpOnly: true,
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  return res;
}