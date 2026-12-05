import { redirect } from 'next/navigation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export default function LegacyAdminIndexRedirect() {
  redirect('/app/admin/dashboard');
}