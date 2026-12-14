import { redirect } from 'next/navigation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Compatibilidad: el proceso guiado vive en /unirse */
export default function OnboardingPage() {
  redirect('/unirse');
}