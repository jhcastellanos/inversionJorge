'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { usePlatformPreferences } from './PlatformPreferencesProvider';
import DiscordJoinButton from './DiscordJoinButton';
import MemberLogoutButton from './MemberLogoutButton';
import PlatformPreferencesBar from './PlatformPreferencesBar';
import type { StaffAlertCounts } from '../../lib/staffAlertCounts';
import { PLATFORM_SITE_ADMIN_ROUTES } from '../../lib/platformSiteAdminNav';

function ShieldIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3 4 6v6c0 5 3.5 9.5 8 10 4.5-.5 8-5 8-10V6l-8-3Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M5 5.5A2.5 2.5 0 0 1 7.5 3H18v17H7.5A2.5 2.5 0 0 0 5 22.5V5.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M5 5.5A2.5 2.5 0 0 0 7.5 3H18v2H7.5A2.5 2.5 0 0 0 5 5.5Z" fill="currentColor" fillOpacity="0.2" />
    </svg>
  );
}

function AdminNavLink({
  href,
  active,
  icon,
  label,
  badge,
}: {
  href: string;
  active: boolean;
  icon: React.ReactNode;
  label: string;
  badge?: number;
}) {
  return (
    <Link
      href={href}
      className={`relative flex items-center gap-2.5 rounded-full border pl-3 pr-4 py-2.5 text-sm font-medium transition-colors ${
        active
          ? 'border-[var(--ventic-accent)]/40 bg-ventic-accent-soft ventic-text shadow-sm'
          : 'border-transparent ventic-muted hover:bg-ventic-accent-soft hover:ventic-text'
      }`}
    >
      {active && <span className="absolute left-1.5 top-2 bottom-2 w-1 rounded-full bg-[var(--ventic-accent)]" />}
      <span className={`shrink-0 pl-1 ${active ? 'text-[var(--ventic-accent-muted)]' : ''}`}>{icon}</span>
      <span className="flex-1 min-w-0">{label}</span>
      {badge != null && badge > 0 && (
        <span className="shrink-0 min-w-[1.25rem] rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white text-center">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </Link>
  );
}

function OneOnOneAdminIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M7 3v4M17 3v4M4 9h16M6 5h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M9 14h2v2H9v-2Zm4 0h2v2h-2v-2Z" fill="currentColor" />
    </svg>
  );
}

function SiteAdminIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M19.4 15a7.97 7.97 0 0 0 .1-2 7.97 7.97 0 0 0-.1-2l2-1.2a1 1 0 0 0 .5-.9l-.4-3.1a1 1 0 0 0-.8-.8l-2.9-.4a7.2 7.2 0 0 0-1.7-1l-1.3-2.6a1 1 0 0 0-.9-.5h-3.2a1 1 0 0 0-.9.5L8.2 3.5a7.2 7.2 0 0 0-1.7 1l-2.9.4a1 1 0 0 0-.8.8l-.4 3.1a1 1 0 0 0 .5.9L5 11a7.97 7.97 0 0 0-.1 2 7.97 7.97 0 0 0 .1 2l-2 1.2a1 1 0 0 0-.5.9l.4 3.1a1 1 0 0 0 .8.8l2.9.4c.5.4 1.1.7 1.7 1l1.3 2.6a1 1 0 0 0 .9.5h3.2a1 1 0 0 0 .9-.5l1.3-2.6c.6-.3 1.2-.6 1.7-1l2.9-.4a1 1 0 0 0 .8-.8l.4-3.1a1 1 0 0 0-.5-.9l-2-1.2Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function siteAdminNavActive(href: string, pathname: string): boolean {
  if (href === '/app/admin/dashboard') {
    return pathname === href || pathname.startsWith('/app/admin/courses');
  }
  if (href === '/app/admin/memberships') {
    return pathname === href || pathname.startsWith('/app/admin/memberships/');
  }
  if (href === '/app/admin/landing-promotion') {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function ChatAlertIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M7.5 8.5h9M7.5 12h6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M5 20v-4.2c-3.5-.4-5-2.5-5-5.3V9c0-4 2.5-6 7-6h5c4.5 0 7 2 7 6v5.5c0 3.3-2 5.5-6 5.5H11l-6 4Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function PlatformShell({
  children,
  userName,
  showAdminNav,
  showSupportAlertsNav,
  showOneOnOneNav = true,
  staffAlertCounts,
  memberOneOnOneActionCount,
}: {
  children: React.ReactNode;
  userName: string;
  showAdminNav?: boolean;
  showSupportAlertsNav?: boolean;
  /** false para rol Admin (gestiona 1-a-1 en la plataforma) */
  showOneOnOneNav?: boolean;
  staffAlertCounts?: StaffAlertCounts;
  /** Badge en «Reunión 1-1» para el miembro (pago o respuesta pendiente) */
  memberOneOnOneActionCount?: number;
}) {
  const pathname = usePathname();
  const { t } = usePlatformPreferences();
  const supportAlertsActive = pathname === '/app/gestionar-consultas';
  const oneOnOneAdminActive = pathname === '/app/gestionar-reuniones-1a1';

  const navItems: { href: string; label: string; badge?: number }[] = [
    { href: '/app', label: t('nav.home') },
    { href: '/app/clases', label: t('nav.classes') },
    { href: '/app/calendario', label: t('nav.calendar') },
    { href: '/app/membresia', label: t('nav.membership') },
    { href: '/app/planes', label: t('nav.plans') },
    { href: '/app/dudas', label: t('nav.support') },
    ...(showOneOnOneNav
      ? [{ href: '/reunion-1a1', label: t('nav.oneOnOne'), badge: memberOneOnOneActionCount }]
      : []),
  ];

  const navLinkClass = (href: string) => {
    const active = pathname === href;
    return `block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      active
        ? 'bg-[var(--ventic-accent)] text-white'
        : 'ventic-muted hover:bg-ventic-accent-soft hover:ventic-text'
    }`;
  };

  return (
    <div className="min-h-screen ventic-bg flex ventic-text">
      <aside className="hidden md:flex w-64 flex-col border-r ventic-border ventic-surface shrink-0 h-screen sticky top-0">
        <div className="p-6 border-b ventic-border">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--ventic-accent)] text-white font-bold">
              IR
            </span>
            <div>
              <p className="text-xs uppercase tracking-wide ventic-muted">{t('shell.platform')}</p>
              <h1 className="font-bold text-base leading-tight">{t('shell.brand')}</h1>
            </div>
          </div>
          <p className="text-sm ventic-muted mt-3">
            {t('shell.hello')}, {userName}
          </p>
        </div>
        <nav className="flex-1 min-h-0 overflow-y-auto p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${navLinkClass(item.href)} flex items-center justify-between gap-2`}
            >
              <span>{item.label}</span>
              {(item.badge ?? 0) > 0 && (
                <span className="min-w-[1.25rem] rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white text-center">
                  {item.badge! > 99 ? '99+' : item.badge}
                </span>
              )}
            </Link>
          ))}

          {(showAdminNav || showSupportAlertsNav) && (
            <div className="pt-4 mt-4 border-t ventic-border">
              <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider ventic-muted">
                {t('nav.admin')}
              </p>
              <div className="space-y-1.5">
                {showSupportAlertsNav && (
                  <>
                    <AdminNavLink
                      href="/app/gestionar-consultas"
                      active={supportAlertsActive}
                      label={t('nav.supportAlerts')}
                      icon={<ChatAlertIcon className="w-4 h-4" />}
                      badge={staffAlertCounts?.openSupportTickets}
                    />
                    <AdminNavLink
                      href="/app/gestionar-reuniones-1a1"
                      active={oneOnOneAdminActive}
                      label={t('nav.oneOnOneAdmin')}
                      icon={<OneOnOneAdminIcon className="w-4 h-4" />}
                      badge={staffAlertCounts?.pendingOneOnOne}
                    />
                  </>
                )}
              </div>
            </div>
          )}

          {showAdminNav && (
            <div className="pt-4 mt-4 border-t ventic-border">
              <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider ventic-muted">
                {t('nav.siteAdmin')}
              </p>
              <div className="space-y-1.5">
                {PLATFORM_SITE_ADMIN_ROUTES.map((item) => {
                  const icon =
                    item.segment === 'academy-manager' ? (
                      <BookIcon className="w-4 h-4" />
                    ) : item.segment === 'gestionar-eventos' ? (
                      <ShieldIcon className="w-4 h-4" />
                    ) : (
                      <SiteAdminIcon className="w-4 h-4" />
                    );
                  return (
                    <AdminNavLink
                      key={item.href}
                      href={item.href}
                      active={siteAdminNavActive(item.href, pathname)}
                      label={t(item.labelKey)}
                      icon={icon}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </nav>
        <div className="p-4 border-t ventic-border shrink-0 ventic-surface space-y-2">
          <DiscordJoinButton variant="primary" className="w-full justify-center" />
          <MemberLogoutButton className="w-full" />
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="hidden md:flex items-center justify-between gap-4 px-6 py-3 border-b ventic-border ventic-surface sticky top-0 z-20">
          <p className="text-sm font-medium ventic-muted">{t('shell.platform')}</p>
          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
            <PlatformPreferencesBar userName={userName} />
            <DiscordJoinButton variant="primary" />
            <MemberLogoutButton />
          </div>
        </header>

        <header className="md:hidden ventic-surface border-b ventic-border px-4 py-3 sticky top-0 z-20">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <span className="font-semibold ventic-text">{t('shell.brand')}</span>
            <MemberLogoutButton />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <PlatformPreferencesBar />
            <DiscordJoinButton variant="primary" />
            {(showAdminNav || showSupportAlertsNav) && (
              <>
                {showSupportAlertsNav && (
                  <>
                    <Link
                      href="/app/gestionar-consultas"
                      className={
                        supportAlertsActive ? 'text-ventic-accent text-sm font-semibold' : 'ventic-muted text-sm'
                      }
                    >
                      {t('nav.supportAlerts')}
                      {(staffAlertCounts?.openSupportTickets ?? 0) > 0 &&
                        ` (${staffAlertCounts!.openSupportTickets})`}
                    </Link>
                    <Link
                      href="/app/gestionar-reuniones-1a1"
                      className={
                        oneOnOneAdminActive ? 'text-ventic-accent text-sm font-semibold' : 'ventic-muted text-sm'
                      }
                    >
                      {t('nav.oneOnOneAdmin')}
                      {(staffAlertCounts?.pendingOneOnOne ?? 0) > 0 &&
                        ` (${staffAlertCounts!.pendingOneOnOne})`}
                    </Link>
                  </>
                )}
                {showAdminNav && (
                  <Link
                    href="/app/admin/dashboard"
                    className={
                      siteAdminNavActive('/app/admin/dashboard', pathname)
                        ? 'text-ventic-accent text-sm font-semibold'
                        : 'ventic-muted text-sm'
                    }
                  >
                    {t('nav.siteAdmin')}
                  </Link>
                )}
              </>
            )}
          </div>
        </header>

        <main className="flex-1 min-w-0 ventic-bg p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
