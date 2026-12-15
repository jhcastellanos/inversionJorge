'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { EnrollmentIntent } from '../../lib/enrollmentIntent';

type BootcampSession = { title: string; schedule: string };

type Props = {
  intent: EnrollmentIntent;
  userEmail: string;
  hasDiscord: boolean;
  subscriptionActive: boolean;
  hasPortalAccess: boolean;
  bootcampStandaloneEnabled: boolean;
  vipPriceLabel: string;
  vipProductName: string;
  bootcampSessions: BootcampSession[];
};

export default function UnirseOnboarding({
  intent,
  userEmail,
  hasDiscord,
  subscriptionActive,
  hasPortalAccess,
  bootcampStandaloneEnabled,
  vipPriceLabel,
  vipProductName,
  bootcampSessions,
}: Props) {
  const router = useRouter();
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const step1Done = true;
  const step2Done = hasDiscord;
  const step3Done = hasPortalAccess;
  const allDone = step1Done && step2Done && step3Done;

  const tryEnter = async () => {
    setChecking(true);
    setMessage(null);
    try {
      const res = await fetch('/api/member/onboarding/enter-portal', {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        router.replace('/app');
        return;
      }
      setMessage(
        typeof data.error === 'string'
          ? data.error
          : 'Aún falta activar tu rol en plataforma. Si ya pagaste, espera la sincronización o escribe a soporte.'
      );
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 pb-16 space-y-4 text-center">
      <header className="pt-6 pb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--ventic-accent)]">
          Proceso guiado · {intent === 'bootcamp' ? 'Bootcamp' : 'VIP'}
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold ventic-text mt-2">Completa tu acceso</h1>
        <p className="text-sm ventic-muted mt-2">
          Cuenta: <span className="ventic-text font-medium">{userEmail}</span>
        </p>
      </header>

      <StepCard
        n={1}
        title="Crear cuenta"
        done={step1Done}
        body="Tu cuenta ya está creada. Si necesitas cambiar de usuario, cierra sesión y vuelve a entrar."
      />

      <StepCard
        n={2}
        title="Conectar Discord"
        done={step2Done}
        body="Conecta tu cuenta de Discord para que podamos identificarte y habilitar tu acceso a nuestra comunidad privada."
      >
        {!step2Done && (
          <Link
            href={`/api/member/auth/discord?next=${encodeURIComponent('/unirse')}`}
            className="inline-flex mt-4 mx-auto sm:mx-0 rounded-lg bg-[#5865F2] px-5 py-2.5 text-sm font-bold text-white"
          >
            Conectar mi cuenta de Discord
          </Link>
        )}
      </StepCard>

      <StepCard
        n={3}
        title="Activar acceso"
        done={step3Done}
        body={
          intent === 'bootcamp' && !bootcampStandaloneEnabled
            ? 'Por ahora el Bootcamp se activa con la membresía VIP. Si ya tienes suscripción activa, continúa al paso 4.'
            : `${vipProductName} · ${vipPriceLabel}. El pago se confirma en el servidor tras Stripe Checkout.`
        }
      >
        {!step3Done && (
          <Link
            href="/planes"
            className="inline-flex mt-4 mx-auto sm:mx-0 rounded-lg bg-[var(--ventic-accent)] px-5 py-2.5 text-sm font-bold text-white"
          >
            {subscriptionActive ? 'Revisar planes' : 'Ir a activar membresía'}
          </Link>
        )}
        {subscriptionActive && !step3Done && (
          <p className="text-xs ventic-muted mt-3">
            Detectamos un pago en Stripe. Si tu rol aún no está activo, espera la sincronización o contacta soporte; no
            volverás a cobrarse por este paso.
          </p>
        )}
        {subscriptionActive && !hasPortalAccess && (
          <p className="text-xs ventic-muted mt-3">
            Pago detectado. Si el rol aún no aparece, el equipo lo activa tras la verificación en Stripe.
          </p>
        )}
      </StepCard>

      <StepCard
        n={4}
        title="Confirmación y acceso"
        done={allDone && hasPortalAccess}
        body="¡Bienvenido a Inversión Real! Tu acceso está listo para la comunidad y tus próximas sesiones."
      >
        {(allDone || hasPortalAccess) && (
          <div className="mt-4 space-y-4">
            <ul className="grid sm:grid-cols-2 gap-3 text-sm">
              <StatusPill label="Cuenta" ok={step1Done} />
              <StatusPill label="Discord" ok={step2Done} />
              <StatusPill label="Membresía / acceso" ok={step3Done} />
              <StatusPill label="CRM" ok={hasPortalAccess} />
            </ul>
            {bootcampSessions.length > 0 && (
              <div className="rounded-xl border ventic-border p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--ventic-accent)]">
                  Próximas clases del Bootcamp
                </p>
                <ul className="mt-2 space-y-1 text-sm ventic-text">
                  {bootcampSessions.map((s) => (
                    <li key={s.title}>
                      <span className="font-medium">{s.title}</span>
                      <span className="ventic-muted"> · {s.schedule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <button
              type="button"
              disabled={checking || !hasPortalAccess}
              onClick={() => void tryEnter()}
              className="w-full sm:w-auto rounded-lg bg-[var(--ventic-accent)] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50"
            >
              {checking ? 'Verificando…' : 'Entrar a la plataforma'}
            </button>
            <div className="flex flex-wrap gap-3 text-sm">
              <Link href="/app/calendario" className="text-[var(--ventic-accent)] font-medium">
                Calendario
              </Link>
              <Link
                href="/api/member/auth/discord"
                className="text-[var(--ventic-accent)] font-medium"
              >
                Abrir Discord
              </Link>
            </div>
          </div>
        )}
      </StepCard>

      {message && <p className="text-sm text-amber-400/90">{message}</p>}
    </div>
  );
}

function StatusPill({ label, ok }: { label: string; ok: boolean }) {
  return (
    <li
      className={`rounded-lg border px-3 py-2 flex justify-between items-center ${
        ok ? 'border-[var(--ventic-accent)]/40' : 'ventic-border ventic-muted'
      }`}
    >
      <span>{label}</span>
      <span className={ok ? 'text-[var(--ventic-accent)] font-semibold' : ''}>{ok ? 'Listo' : 'Pendiente'}</span>
    </li>
  );
}

function StepCard({
  n,
  title,
  done,
  body,
  children,
}: {
  n: number;
  title: string;
  done: boolean;
  body: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={`rounded-2xl border p-6 ventic-surface text-left ${
        done ? 'border-[var(--ventic-accent)]/40' : 'ventic-border'
      }`}
    >
      <div className="flex items-center gap-3 justify-center sm:justify-start">
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
            done ? 'bg-[var(--ventic-accent)] text-white' : 'border ventic-border ventic-muted'
          }`}
        >
          {done ? '✓' : n}
        </span>
        <h2 className="font-bold ventic-text">{title}</h2>
      </div>
      <p className="text-sm ventic-muted mt-3 leading-relaxed">{body}</p>
      {children}
    </div>
  );
}