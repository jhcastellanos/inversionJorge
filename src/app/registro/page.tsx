import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import MemberAuthPageLayout from '../../components/platform/MemberAuthPageLayout';
import MemberAuthForm from '../../components/platform/MemberAuthForm';
import { MEMBER_COOKIE, verifyMemberJwt } from '../../lib/memberAuth';
import { PlatformUser } from '../../lib/platformUsers';
import { memberLoginUrl, postAuthDestination, discordLinkDestination } from '../../lib/memberEnrollmentFlow';
import { safeMemberNextPath, userHasDiscordLinked } from '../../lib/memberDiscordGate';
import { getMemberAccess } from '../../lib/memberAccess';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type PageProps = { searchParams?: { returnTo?: string } };

export default async function RegistroPage({ searchParams }: PageProps) {
  const returnTo = safeMemberNextPath(searchParams?.returnTo) ?? '/unirse';
  const token = cookies().get(MEMBER_COOKIE)?.value;
  const session = token ? verifyMemberJwt(token) : null;

  if (session) {
    const user = await PlatformUser.findById(session.userId);
    if (user) {
      const fresh = (await PlatformUser.findById(user.id)) ?? user;
      if (!userHasDiscordLinked(fresh)) {
        redirect(discordLinkDestination(returnTo));
      }
      const access = await getMemberAccess(fresh);
      if (access.hasAccess && userHasDiscordLinked(fresh)) {
        redirect(returnTo === '/unirse' ? '/app' : returnTo);
      }
      redirect(postAuthDestination(returnTo));
    }
  }

  const loginHref = memberLoginUrl(returnTo);

  return (
    <MemberAuthPageLayout
      currentStep={1}
      title="Crea tu cuenta"
      subtitle="Usa un correo real: lo necesitarás para el pago en Stripe y para recuperar el acceso."
    >
      <MemberAuthForm mode="register" variant="landing" returnTo={returnTo} />
      <p className="mt-6 pt-6 border-t ventic-border text-center text-sm ventic-muted">
        ¿Ya te registraste antes?{' '}
        <Link href={loginHref} className="font-semibold text-[var(--ventic-accent)] hover:underline">
          Inicia sesión aquí
        </Link>
      </p>
    </MemberAuthPageLayout>
  );
}