import { NextRequest, NextResponse } from 'next/server';
import { requireStaffApi } from '../../../../../../lib/staffAccess';
import { PlatformUser } from '../../../../../../lib/platformUsers';
import { ensurePlatformUserDiscordSchema } from '../../../../../../lib/platformUserDiscordSchema';
import {
  isStripeMembershipActiveForUser,
  syncMemberEntitlementsForUser,
} from '../../../../../../lib/membershipEntitlementSync';
import { syncDiscordTraderRole } from '../../../../../../lib/discordGuild';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DISCORD_ID_RE = /^\d{16,22}$/;

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const staff = await requireStaffApi(req);
  if (staff instanceof NextResponse) return staff;

  const { id } = await params;
  const userId = parseInt(id, 10);
  if (!Number.isFinite(userId)) {
    return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
  }

  const body = await req.json();
  const rawId = typeof body.discord_user_id === 'string' ? body.discord_user_id.trim() : '';
  const rawUsername =
    typeof body.discord_username === 'string' ? body.discord_username.trim() : null;

  await ensurePlatformUserDiscordSchema();
  const existing = await PlatformUser.findById(userId);
  if (!existing) {
    return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
  }

  const previousDiscordId = existing.discord_user_id?.trim() || null;

  if (!rawId) {
    const cleared = await PlatformUser.setDiscordLink(userId, null, null);
    if (!cleared) {
      return NextResponse.json({ error: 'No se pudo desvincular Discord' }, { status: 500 });
    }
    if (previousDiscordId) {
      await syncDiscordTraderRole(previousDiscordId, false).catch(() => null);
    }
    await syncMemberEntitlementsForUser(userId).catch(() => null);
    return NextResponse.json({ success: true, user: cleared });
  }

  if (!DISCORD_ID_RE.test(rawId)) {
    return NextResponse.json(
      { error: 'discord_user_id debe ser numérico (ID de usuario de Discord, 16–22 dígitos)' },
      { status: 400 }
    );
  }

  const taken = await PlatformUser.findByDiscordUserId(rawId);
  if (taken && taken.id !== userId) {
    return NextResponse.json(
      { error: 'Ese ID de Discord ya está vinculado a otro usuario de la plataforma' },
      { status: 409 }
    );
  }

  const updated = await PlatformUser.setDiscordLink(userId, rawId, rawUsername || null);
  if (!updated) {
    return NextResponse.json({ error: 'No se pudo guardar Discord' }, { status: 500 });
  }

  if (previousDiscordId && previousDiscordId !== rawId) {
    await syncDiscordTraderRole(previousDiscordId, false).catch(() => null);
  }

  if (rawId !== previousDiscordId) {
    const subscriptionActive = await isStripeMembershipActiveForUser(updated);
    await syncDiscordTraderRole(rawId, subscriptionActive).catch(() => null);
  }

  await syncMemberEntitlementsForUser(userId).catch(() => null);

  return NextResponse.json({ success: true, user: updated });
}