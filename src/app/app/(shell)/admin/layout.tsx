import { requirePlatformAdminPage } from '../../../../lib/staffAccess';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export default async function AppSiteAdminLayout({ children }: { children: React.ReactNode }) {
  await requirePlatformAdminPage();
  return children;
}