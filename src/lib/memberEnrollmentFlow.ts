import { safeMemberNextPath } from './memberDiscordGate';

export const MEMBER_AUTH_NEXT_COOKIE = 'member_auth_next';

/** Tras login/registro: ruta segura o flujo estándar del portal. */
export function postAuthDestination(returnTo?: string | null): string {
  const safe = safeMemberNextPath(returnTo);
  return safe ?? '/unirse';
}

/** Ruta sin Discord vinculado. */
export function discordLinkDestination(returnTo?: string | null): string {
  const safe = safeMemberNextPath(returnTo);
  if (!safe) return '/conectar-discord';
  const pathname = safe.split('?')[0];
  if (pathname === '/conectar-discord') return safe;
  return `/conectar-discord?next=${encodeURIComponent(safe)}`;
}

/** Obliga registro/login antes de continuar (p. ej. planes o post-pago). */
export function signupUrlForEnrollment(returnTo: string): string {
  return memberRegisterUrl(returnTo);
}

/** Página dedicada de registro (paso 1 del flujo guiado). */
export function memberRegisterUrl(returnTo?: string | null): string {
  const safe = safeMemberNextPath(returnTo) ?? '/unirse';
  return `/registro?returnTo=${encodeURIComponent(safe)}`;
}

/** Página dedicada de inicio de sesión. */
export function memberLoginUrl(returnTo?: string | null): string {
  const safe = safeMemberNextPath(returnTo);
  if (!safe) return '/login';
  return `/login?returnTo=${encodeURIComponent(safe)}`;
}