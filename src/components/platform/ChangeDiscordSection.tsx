'use client';

import Link from 'next/link';

type Props = {
  canChange: boolean;
  discordUserId: string | null;
  discordUsername: string | null;
  disabledReason?: string;
  variant?: 'card' | 'page';
  success?: boolean;
  errorKey?: string | null;
};

const ERROR_MESSAGES: Record<string, string> = {
  discord_not_configured: 'Discord OAuth no está configurado. Contacta a soporte.',
  discord_denied: 'Cancelaste la autorización. No se cambió la cuenta.',
  discord_state: 'La sesión expiró. Intenta de nuevo.',
  discord_save: 'No pudimos guardar el nuevo usuario de Discord.',
  discord_callback: 'Error al conectar con Discord. Intenta otra vez.',
  discord_in_use: 'Esa cuenta de Discord ya está vinculada a otro usuario de la plataforma.',
  discord_change_not_allowed: 'No cumples los requisitos para cambiar la cuenta de Discord.',
};

function discordLabel(username: string | null, userId: string | null): string {
  if (username) return `@${username}`;
  if (userId) return `ID ${userId}`;
  return '—';
}

export default function ChangeDiscordSection({
  canChange,
  discordUserId,
  discordUsername,
  disabledReason,
  variant = 'card',
  success,
  errorKey,
}: Props) {
  const errMsg = errorKey ? ERROR_MESSAGES[errorKey] ?? 'Error desconocido' : null;
  const isPage = variant === 'page';

  if (!canChange && variant === 'card') {
    return null;
  }

  return (
    <section
      className={`rounded-2xl border ventic-border ventic-surface shadow-sm ${
        isPage ? 'p-8 sm:p-10 max-w-lg mx-auto' : 'p-6'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#5865F2]/20 text-[#5865F2] font-bold">
          D
        </div>
        <div className="min-w-0 flex-1">
          <h2 className={`font-bold ventic-text ${isPage ? 'text-2xl' : 'text-lg'}`}>
            Cuenta de Discord
          </h2>
          <p className="mt-2 text-sm ventic-muted leading-relaxed">
            Vinculada actualmente:{' '}
            <span className="font-semibold ventic-text">
              {discordLabel(discordUsername, discordUserId)}
            </span>
          </p>
        </div>
      </div>

      {success ? (
        <p className="mt-4 text-sm text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-2">
          Tu cuenta de Discord se actualizó correctamente. Los roles del servidor se sincronizaron
          con tu membresía.
        </p>
      ) : null}

      {errMsg ? (
        <p className="mt-4 text-sm text-red-400 bg-red-950/30 border border-red-500/30 rounded-lg px-3 py-2">
          {errMsg}
        </p>
      ) : null}

      {canChange ? (
        <>
          <p className="mt-4 text-sm ventic-muted leading-relaxed">
            Si creaste otra cuenta de Discord, puedes vincularla aquí. Tu membresía de pago y los
            permisos del servidor pasarán a la cuenta nueva; la anterior perderá el rol de trader en
            el servidor.
          </p>
          <a
            href="/api/member/auth/discord?mode=change"
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#5865F2] px-5 py-3 text-sm font-bold text-white hover:bg-[#4752C4]"
          >
            Cambiar cuenta de Discord
          </a>
        </>
      ) : (
        <p className="mt-4 text-sm text-amber-800 dark:text-amber-200 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2">
          {disabledReason ??
            'Solo disponible con membresía de pago activa y Discord ya conectado.'}
        </p>
      )}

      {isPage ? (
        <p className="mt-8 text-center text-sm ventic-muted">
          <Link href="/app/membresia" className="text-[var(--ventic-accent)] font-semibold hover:underline">
            Volver a mi membresía
          </Link>
        </p>
      ) : (
        <p className="mt-4 text-xs ventic-muted">
          <Link href="/app/cambiar-discord" className="text-[var(--ventic-accent)] hover:underline">
            Más información
          </Link>
        </p>
      )}
    </section>
  );
}