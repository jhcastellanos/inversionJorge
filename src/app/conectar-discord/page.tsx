import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import MemberAuthPageLayout from '../../components/platform/MemberAuthPageLayout';
import { MEMBER_COOKIE, verifyMemberJwt } from '../../lib/memberAuth';
import { PlatformUser } from '../../lib/platformUsers';
import { ensurePlatformUserDiscordSchema } from '../../lib/platformUserDiscordSchema';
import {
  userHasDiscordLinked,
  postDiscordLinkDestination,
  safeMemberNextPath,
} from '../../lib/memberDiscordGate';
import { DISCORD_INVITE_URL } from '../../lib/communityLinks';
import { canMemberRequestOneOnOne } from '../../lib/oneOnOneAccess';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ERROR_MESSAGES: Record<string, string> = {
  discord_not_configured: 'Discord OAuth no está configurado en el servidor. Avisa al equipo.',
  discord_denied: 'Cancelaste la autorización de Discord. Debes conectar para continuar.',
  discord_state: 'La sesión de vinculación expiró. Intenta de nuevo.',
  discord_save: 'No pudimos guardar tu usuario de Discord.',
  discord_callback: 'Error al conectar con Discord. Intenta otra vez.',
  discord_in_use: 'Esa cuenta de Discord ya está vinculada a otro usuario de la plataforma.',
};

type PageProps = { searchParams?: { error?: string; next?: string } };

export default async function ConectarDiscordPage({ searchParams }: PageProps) {
  const nextPath = safeMemberNextPath(searchParams?.next) ?? '/unirse';
  const token = cookies().get(MEMBER_COOKIE)?.value;
  const session = token ? verifyMemberJwt(token) : null;
  if (!session) {
    redirect(`/registro?returnTo=${encodeURIComponent(nextPath)}`);
  }

  await ensurePlatformUserDiscordSchema();
  const user = await PlatformUser.findById(session.userId);
  if (!user) redirect('/');

  if (userHasDiscordLinked(user)) {
    redirect(await postDiscordLinkDestination(user.id, nextPath));
  }

  const discordAuthHref = nextPath
    ? `/api/member/auth/discord?next=${encodeURIComponent(nextPath)}`
    : '/api/member/auth/discord';

  const errKey = searchParams?.error;
  const errMsg = errKey ? ERROR_MESSAGES[errKey] ?? 'Error desconocido' : null;

  return (
    <MemberAuthPageLayout
      currentStep={2}
      title="Conecta Discord"
      subtitle={`Paso obligatorio para ${user.email}. Después continuamos con la membresía en /unirse.`}
    >
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#5865F2]/20 text-[#5865F2] text-2xl font-bold">
          D
        </div>

        {errMsg ? (
          <p className="mb-4 text-sm text-red-400 bg-red-950/30 border border-red-500/30 rounded-lg px-3 py-2">
            {errMsg}
          </p>
        ) : null}

        <a
          href={discordAuthHref}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#5865F2] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#4752C4]"
        >
          Conectar mi cuenta de Discord
        </a>

        <p className="mt-4 text-xs ventic-muted text-left">
          También puedes entrar al servidor y volver aquí:{' '}
          <a
            href={DISCORD_INVITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--ventic-accent)] hover:underline"
          >
            invitación a Discord
          </a>
          . La vinculación con OAuth sigue siendo obligatoria.
        </p>

        <p className="mt-6 text-sm ventic-muted text-left">
          <Link href="/dudas" className="text-[var(--ventic-accent)] font-semibold hover:underline">
            Dudas e inquietudes
          </Link>
          {canMemberRequestOneOnOne(user.platform_role) && (
            <>
              {' '}
              ·{' '}
              <Link href="/reunion-1a1" className="text-[var(--ventic-accent)] font-semibold hover:underline">
                Reunión 1-1
              </Link>
            </>
          )}
        </p>

        <p className="mt-8 text-xs ventic-muted">
          <Link href="/api/member/logout" className="hover:text-[var(--ventic-accent)]">
            Cerrar sesión y usar otra cuenta
          </Link>
        </p>
      </div>
    </MemberAuthPageLayout>
  );
}