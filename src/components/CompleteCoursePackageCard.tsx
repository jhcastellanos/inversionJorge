'use client';

import { useEffect, useState } from 'react';
import type { CompleteCoursePackagePublicInfo } from '../lib/completeCoursePackagePublicTypes';

type MemberStatus = {
  ownsPackage?: boolean;
  alumnoActive?: boolean;
  traderBundleUntil?: string | null;
  oneOnOneCredits?: number;
};

export default function CompleteCoursePackageCard({
  info,
}: {
  info: CompleteCoursePackagePublicInfo;
}) {
  const [member, setMember] = useState<MemberStatus | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/member/complete-course-package/status');
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled) setMember(data);
      } catch {
        /* visitante o sin sesión */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const checkout = async () => {
    setCheckingOut(true);
    setError(null);
    try {
      const res = await fetch('/api/stripe/complete-course-package-checkout', { method: 'POST' });
      const data = await res.json();
      if (res.status === 403 && data.redirect) {
        window.location.href = data.redirect;
        return;
      }
      if (!res.ok) throw new Error(data.error || 'No se pudo iniciar el pago');
      if (data.url) window.location.href = data.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error');
    } finally {
      setCheckingOut(false);
    }
  };

  const comingSoon = info.comingSoon;

  return (
    <div className="mb-10 relative overflow-hidden rounded-2xl border-2 border-[var(--ventic-accent)]/35 ventic-surface p-6 sm:p-10 shadow-lg text-center">
      {comingSoon && (
        <div className="absolute top-4 right-4 rounded-full border border-amber-500/50 bg-amber-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-300">
          Próximamente
        </div>
      )}

      <p className="text-xs font-bold uppercase tracking-wider text-[var(--ventic-accent)]">
        Pago único · Acceso de por vida
      </p>
      <h3 className="text-2xl sm:text-3xl font-extrabold ventic-text mt-2 max-w-xl mx-auto">{info.title}</h3>
      <p className="text-sm ventic-muted mt-3 max-w-2xl mx-auto leading-relaxed">
        Un solo pago para acceso permanente a todas las clases grabadas del paquete, tu sesión 1-a-1 y un mes de
        Trader en Discord. Después del mes, sigues como Estudiante en la plataforma.
      </p>

      <ul className="mt-8 space-y-3 max-w-lg mx-auto text-sm ventic-text text-left">
        {info.benefits.map((b) => (
          <li key={b} className="flex gap-3">
            <span className="text-[var(--ventic-accent)] shrink-0 font-bold">✓</span>
            <span>{b}</span>
          </li>
        ))}
      </ul>

      {member?.alumnoActive && (
        <p className="mt-6 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
          Ya tienes acceso estudiante al paquete en la plataforma.
          {member.traderBundleUntil &&
            new Date(member.traderBundleUntil).getTime() > Date.now() &&
            ` Trader en Discord vigente hasta ${new Date(member.traderBundleUntil).toLocaleDateString('es-MX', { dateStyle: 'long' })}.`}
        </p>
      )}

      <div className="mt-8 flex flex-col items-center gap-2">
        {info.priceLabel && (
          <p className="text-3xl font-extrabold ventic-text">{info.priceLabel}</p>
        )}

        {comingSoon ? (
          <>
            <p className="text-lg font-bold ventic-text">Disponible el {info.launchDateLabel}</p>
            <button
              type="button"
              disabled
              className="mt-2 w-full sm:w-auto rounded-lg border border-dashed ventic-border px-8 py-3 text-sm font-semibold ventic-muted opacity-70 cursor-not-allowed"
            >
              Muy pronto
            </button>
          </>
        ) : info.checkoutEnabled ? (
          <button
            type="button"
            disabled={checkingOut}
            onClick={() => void checkout()}
            className="w-full sm:w-auto rounded-lg bg-[var(--ventic-accent)] px-8 py-3.5 text-sm font-bold text-white disabled:opacity-60"
          >
            {checkingOut ? 'Redirigiendo…' : 'Comprar paquete completo'}
          </button>
        ) : (
          <>
            <p className="text-sm ventic-muted">Estamos activando el checkout. Vuelve en unos minutos.</p>
            <button
              type="button"
              disabled
              className="mt-2 w-full sm:w-auto rounded-lg border ventic-border px-8 py-3 text-sm font-semibold ventic-muted opacity-70 cursor-not-allowed"
            >
              Compra no disponible aún
            </button>
          </>
        )}
        {error && <p className="text-xs text-red-600 max-w-sm">{error}</p>}
      </div>
    </div>
  );
}