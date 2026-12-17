import Link from 'next/link';
import { memberLoginUrl, memberRegisterUrl } from '../../lib/memberEnrollmentFlow';

export default function LandingAccesoChooser({ returnTo }: { returnTo?: string }) {
  const registerHref = memberRegisterUrl(returnTo ?? '/unirse');
  const loginHref = memberLoginUrl(returnTo);

  return (
    <div className="w-full max-w-md mx-auto text-left">
      <div className="rounded-2xl border ventic-border ventic-surface p-6 sm:p-8 shadow-sm">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--ventic-accent-muted)] mb-2">Acceso al CRM</p>
        <h2 className="text-xl font-bold ventic-text mb-2">¿Cómo quieres entrar?</h2>
        <p className="text-sm ventic-muted mb-6">
          Si es tu primera vez, elige <strong className="ventic-text">crear cuenta</strong> y te guiamos paso a paso
          (Discord y membresía). Si ya te registraste antes, solo inicia sesión.
        </p>

        <Link
          href={registerHref}
          className="flex w-full flex-col rounded-xl border-2 border-[var(--ventic-accent)] bg-ventic-accent-soft/30 p-4 text-left hover:bg-ventic-accent-soft/50 transition-colors"
        >
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--ventic-accent)]">Recomendado</span>
          <span className="mt-1 text-lg font-bold ventic-text">Soy nuevo — crear cuenta</span>
          <span className="mt-1 text-sm ventic-muted">Paso 1 de 4 · email y contraseña, luego Discord y pago</span>
        </Link>

        <Link
          href={loginHref}
          className="mt-3 flex w-full flex-col rounded-xl border ventic-border ventic-surface p-4 text-left hover:bg-ventic-accent-soft/20 transition-colors"
        >
          <span className="text-lg font-bold ventic-text">Ya tengo cuenta</span>
          <span className="mt-1 text-sm ventic-muted">Iniciar sesión con el mismo correo que usaste al registrarte</span>
        </Link>
      </div>
    </div>
  );
}