import type { PlatformUserRow } from './platformUsers';
import { PlatformUser } from './platformUsers';
import { userHasDiscordLinked } from './memberDiscordGate';
import { getMemberAccess } from './memberAccess';
import { isStripeMembershipActiveForUser } from './membershipEntitlementSync';

export type DiscordChangeEligibility = {
  canChange: boolean;
  discordUserId: string | null;
  discordUsername: string | null;
  reason?: string;
};

/** Cambio de cuenta Discord: membresía de pago activa + Discord ya vinculado. */
export async function getDiscordChangeEligibility(
  user: PlatformUserRow
): Promise<DiscordChangeEligibility> {
  const discordUserId = user.discord_user_id?.trim() || null;
  const discordUsername = user.discord_username?.trim() || null;

  if (!userHasDiscordLinked(user)) {
    return {
      canChange: false,
      discordUserId,
      discordUsername,
      reason: 'Primero debes vincular Discord desde el flujo de registro.',
    };
  }

  const paidMembership = await isStripeMembershipActiveForUser(user);
  const access = await getMemberAccess(user);
  if (!paidMembership || !access.subscriptionActive) {
    return {
      canChange: false,
      discordUserId,
      discordUsername,
      reason: 'Solo miembros con suscripción de pago activa pueden cambiar la cuenta de Discord.',
    };
  }

  return { canChange: true, discordUserId, discordUsername };
}

export async function assertCanChangeDiscord(userId: number): Promise<
  | { ok: true; user: PlatformUserRow }
  | { ok: false; reason: string }
> {
  const user = await PlatformUser.findById(userId);
  if (!user) return { ok: false, reason: 'Usuario no encontrado' };
  const eligibility = await getDiscordChangeEligibility(user);
  if (!eligibility.canChange) {
    return { ok: false, reason: eligibility.reason ?? 'No autorizado' };
  }
  return { ok: true, user };
}