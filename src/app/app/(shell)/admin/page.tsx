import { redirect } from 'next/navigation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export default function AppAdminIndexPage() {
  redirect('/app/admin/dashboard');
}