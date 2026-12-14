/** Rutas del panel de administración del sitio (solo rol admin, dentro de /app). */
export const PLATFORM_SITE_ADMIN_ROUTES = [
  { href: '/app/admin/dashboard', segment: 'dashboard', labelKey: 'nav.siteAdminCourses' as const },
  { href: '/app/admin/memberships', segment: 'memberships', labelKey: 'nav.siteAdminMemberships' as const },
  { href: '/app/admin/subscriptions', segment: 'subscriptions', labelKey: 'nav.siteAdminSubscriptions' as const },
  { href: '/app/admin/referrals', segment: 'referrals', labelKey: 'nav.siteAdminReferrals' as const },
  { href: '/app/admin/platform-users', segment: 'platform-users', labelKey: 'nav.siteAdminUsers' as const },
  { href: '/app/admin/platform-content', segment: 'platform-content', labelKey: 'nav.siteAdminLegacyContent' as const },
  { href: '/app/admin/landing-promotion', segment: 'landing-promotion', labelKey: 'nav.siteAdminLanding' as const },
  { href: '/app/academy-manager', segment: 'academy-manager', labelKey: 'nav.academyManager' as const },
  { href: '/app/gestionar-eventos', segment: 'gestionar-eventos', labelKey: 'nav.manageEvents' as const },
] as const;

export function isPlatformSiteAdminPath(pathname: string): boolean {
  if (pathname.startsWith('/app/admin')) return true;
  return pathname === '/app/academy-manager' || pathname === '/app/gestionar-eventos';
}