import AdminNav from './AdminNav';
import { requirePlatformAdminPage, requireStaffPage } from '../lib/staffAccess';

type AdminNavActive =
  | 'courses'
  | 'memberships'
  | 'subscriptions'
  | 'referrals'
  | 'platform-users'
  | 'platform-content'
  | 'support-tickets'
  | 'one-on-one';

export default async function AdminPageWrapper({
  active,
  requireManageContent,
  embedded,
  children,
}: {
  active: AdminNavActive;
  requireManageContent?: boolean;
  /** Render inside PlatformShell (/app/admin/*) without legacy top nav */
  embedded?: boolean;
  children: React.ReactNode;
}) {
  const staff = embedded
    ? await requirePlatformAdminPage({ requireManageContent })
    : await requireStaffPage({ requireManageContent });

  if (embedded) {
    return <div className="max-w-7xl mx-auto w-full">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNav
        active={active}
        showPlatformContent={staff.capabilities.canManagePlatformContent}
      />
      {children}
    </div>
  );
}
