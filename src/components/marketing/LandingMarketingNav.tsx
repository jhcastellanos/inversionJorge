'use client';

import Link from 'next/link';
import { useState } from 'react';
import DiscordJoinButton from '../platform/DiscordJoinButton';
import PlatformPreferencesBar from '../platform/PlatformPreferencesBar';

type Props = {
  showBootcampNav: boolean;
  sessionBar?: React.ReactNode;
};

const anchor = (id: string) => `#${id}`;

export default function LandingMarketingNav({ showBootcampNav, sessionBar }: Props) {
  const [open, setOpen] = useState(false);

  const links = [
    { href: '/', label: 'Inicio' },
    ...(showBootcampNav
      ? [
          { href: anchor('bootcamp'), label: 'Bootcamp' },
          { href: anchor('membresia-vip'), label: 'Membresía VIP' },
        ]
      : [{ href: anchor('membresia-vip'), label: 'Membresía VIP' }]),
    { href: anchor('como-empezar'), label: 'Cómo empezar' },
  ];

  return (
    <nav className="ventic-surface border-b ventic-border sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap lg:grid lg:grid-cols-[1fr_auto_1fr] items-center gap-3">
        <Link href="/" className="min-w-0 lg:justify-self-start text-center lg:text-left" onClick={() => setOpen(false)}>
          <p className="text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[var(--ventic-accent)]">
            Inversión Real
          </p>
          <p className="text-sm sm:text-base font-bold ventic-text truncate">Con Jorge y Guille</p>
        </Link>

        <div className="hidden lg:flex items-center justify-center gap-5 text-sm font-medium ventic-muted">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-[var(--ventic-accent)] transition-colors">
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2 ml-auto lg:ml-0 lg:justify-self-end">
          <PlatformPreferencesBar />
          <DiscordJoinButton variant="outline" className="hidden sm:inline-flex" />
          {sessionBar ?? (
            <>
              <Link
                href={anchor('acceso')}
                className="text-sm font-medium ventic-muted hover:ventic-text px-2"
              >
                Iniciar sesión
              </Link>
              <Link
                href="/api/member/enrollment-intent?intent=vip"
                className="px-3 sm:px-4 py-2 rounded-lg bg-[var(--ventic-accent)] text-white text-xs sm:text-sm font-semibold hover:bg-[var(--ventic-accent-hover)]"
              >
                Únete al VIP
              </Link>
            </>
          )}
          <button
            type="button"
            className="lg:hidden p-2 rounded-lg border ventic-border ventic-muted"
            aria-label="Menú"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? '✕' : '☰'}
          </button>
        </div>
      </div>
      {open && (
        <div className="lg:hidden border-t ventic-border px-4 py-4 space-y-3 ventic-surface">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="block text-sm font-medium ventic-text"
              onClick={() => setOpen(false)}
            >
              {l.label}
            </a>
          ))}
          {!sessionBar && (
            <Link href={anchor('acceso')} className="block text-sm font-medium ventic-muted" onClick={() => setOpen(false)}>
              Iniciar sesión
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}