import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import MemberAuthPageLayout from '../../components/platform/MemberAuthPageLayout';
import MemberAuthForm from '../../components/platform/MemberAuthForm';
import { MEMBER_COOKIE, verifyMemberJwt } from '../../lib/memberAuth';
import { PlatformUser } from '../../lib/platformUsers';
import { memberRegisterUrl, postAuthDestination, discordLinkDestination } from '../../lib/memberEnrollmentFlow';
import { safeMemberNextPath, userHasDiscordLinked } from '../../lib/memberDiscordGate';
import { getMemberAccess } from '../../lib/memberAccess';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type PageProps = { searchParams?: { returnTo?: string; error?: string; reset?: string } };

const GOOGLE_ERRORS: Record<string, string> = {
  google_auth_failed: 'No pudimos completar el inicio con Google. Intenta de nuevo o usa email y contraseña.',
  google_not_configured: 'Google no está configurado en el servidor.',
  google_token_failed: 'Error al validar Google. Intenta otra vez.',
  google_profile_failed: 'No obtuvimos tu perfil de Google.',
  google_user_failed: 'No pudimos crear o vincular tu usuario.',
};

export default async function LoginPage({ searchParams }: PageProps) {
  const returnTo = safeMemberNextPath(searchParams?.returnTo);
  const token = cookies().get(MEMBER_COOKIE)?.value;
  const session = token ? verifyMemberJwt(token) : null;
  const googleError = searchParams?.error ? GOOGLE_ERRORS[searchParams.error] : null;
  const passwordResetOk = searchParams?.reset === 'ok';

  if (session) {
    const user = await PlatformUser.findById(session.userId);
    if (user) {
      const fresh = (await PlatformUser.findById(user.id)) ?? user;
      if (returnTo && userHasDiscordLinked(fresh)) {
        redirect(returnTo);
      }
      if (!userHasDiscordLinked(fresh)) {
        redirect(discordLinkDestination(returnTo ?? '/unirse'));
      }
      const access = await getMemberAccess(fresh);
      if (!returnTo && access.hasAccess) {
        redirect('/app');
      }
      redirect(postAuthDestination(returnTo ?? '/unirse'));
    }
  }

  const registerHref = memberRegisterUrl(returnTo ?? '/unirse');

  return (
    <MemberAuthPageLayout
      showStepper={false}
      title="Inicia sesión"
      subtitle="Entra con el correo y contraseña que usaste al registrarte. No es lo mismo que crear una cuenta nueva."
    >
      {passwordResetOk ? (
        <p className="mb-4 rounded-lg border border-[var(--ventic-accent)]/30 bg-ventic-accent-soft/40 px-4 py-3 text-sm ventic-text">
          Contraseña actualizada. Ya puedes iniciar sesión.
        </p>
      ) : null}
      {googleError ? (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{googleError}</p>
      ) : null}
      <MemberAuthForm mode="login" variant="landing" returnTo={returnTo ?? undefined} />
      <p className="mt-6 pt-6 border-t ventic-border text-center text-sm ventic-muted">
        ¿Primera vez en la plataforma?{' '}
        <Link href={registerHref} className="font-semibold text-[var(--ventic-accent)] hover:underline">
          Crear cuenta y ver el paso a paso
        </Link>
      </p>
    </MemberAuthPageLayout>
  );
}