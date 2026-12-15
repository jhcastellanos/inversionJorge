import { NextRequest, NextResponse } from 'next/server';
import { getMemberFromRequest } from '../../../../../../lib/memberAuth';
import { PlatformUser } from '../../../../../../lib/platformUsers';
import { getMemberAccess } from '../../../../../../lib/memberAccess';
import { PlatformCalendarEvent } from '../../../../../../lib/platformContent';
import { canAccessLiveEvent } from '../../../../../../lib/liveEventAccess';
import { resolveEventTier } from '../../../../../../lib/platformEventDisplay';
import { resolveEventDiscordVoiceUrl } from '../../../../../../lib/discordLiveVoice';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Ctx = { params: { id: string } };

export async function GET(req: NextRequest, context: Ctx) {
  const session = getMemberFromRequest(req);
  if (!session) {
    const login = new URL('/', req.url);
    login.searchParams.set('auth', 'login');
    login.searchParams.set('returnTo', req.nextUrl.pathname);
    return NextResponse.redirect(login);
  }

  const id = Number.parseInt(context.params.id, 10);
  if (!Number.isFinite(id)) {
    return NextResponse.json({ error: 'Evento inválido' }, { status: 400 });
  }

  const event = await PlatformCalendarEvent.findById(id);
  if (!event || !event.is_published) {
    return NextResponse.json({ error: 'Evento no encontrado' }, { status: 404 });
  }

  const user = await PlatformUser.findById(session.userId);
  if (!user) return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });

  const access = await getMemberAccess(user);
  const tier = resolveEventTier(event);
  if (!canAccessLiveEvent(access, tier)) {
    return NextResponse.json(
      { error: 'No tienes acceso a este evento en vivo.' },
      { status: 403 }
    );
  }

  const discordUrl = resolveEventDiscordVoiceUrl(event);
  if (!discordUrl) {
    return NextResponse.json(
      { error: 'Canal de voz de Discord no configurado. Contacta a soporte.' },
      { status: 503 }
    );
  }

  return NextResponse.redirect(discordUrl);
}