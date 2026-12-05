import Link from 'next/link';

type AdminNavProps = {
  active:
    | 'courses'
    | 'memberships'
    | 'subscriptions'
    | 'referrals'
    | 'platform-users'
    | 'platform-content'
    | 'support-tickets'
    | 'one-on-one';
  /** false para rol Soporte (sin CRUD clases/calendario) */
  showPlatformContent?: boolean;
};

const linkClass = (isActive: boolean) =>
  isActive ? 'text-blue-900 font-semibold' : 'text-gray-600 hover:text-gray-900';

export default function AdminNav({ active, showPlatformContent = true }: AdminNavProps) {
  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-8">
            <h1 className="text-xl font-bold text-gray-900">Panel de Administración</h1>
            <div className="flex gap-4">
              <Link href="/app/admin/dashboard" className={linkClass(active === 'courses')}>
                Cursos
              </Link>
              <Link href="/app/admin/memberships" className={linkClass(active === 'memberships')}>
                Membresías
              </Link>
              <Link href="/app/admin/subscriptions" className={linkClass(active === 'subscriptions')}>
                Suscripciones
              </Link>
              <Link href="/app/admin/referrals" className={linkClass(active === 'referrals')}>
                Referidos
              </Link>
              <Link href="/app/admin/platform-users" className={linkClass(active === 'platform-users')}>
                Usuarios plataforma
              </Link>
              <Link href="/app/gestionar-consultas" className={linkClass(active === 'support-tickets')}>
                💬 Dudas (plataforma)
              </Link>
              <Link href="/app/gestionar-reuniones-1a1" className={linkClass(active === 'one-on-one')}>
                1-1 (plataforma)
              </Link>
              {showPlatformContent && (
                <Link href="/app/admin/platform-content" className={linkClass(active === 'platform-content')}>
                  Clases / Calendario
                </Link>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-sm text-gray-600 hover:text-gray-900">
              Ver sitio
            </Link>
            <form action="/api/auth/logout" method="POST">
              <button type="submit" className="text-sm text-red-600 hover:text-red-700">
                Cerrar sesión
              </button>
            </form>
          </div>
        </div>
      </div>
    </nav>
  );
}
