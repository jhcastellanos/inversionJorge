import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireMemberSession } from '../../../../lib/getCurrentMember';
import { PlatformUser } from '../../../../lib/platformUsers';
import { getDiscordChangeEligibility } from '../../../../lib/memberDiscordChange';
import ChangeDiscordSection from '../../../../components/platform/ChangeDiscordSection';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type PageProps = {
  searchParams?: { error?: string; success?: string };
};

export default async function CambiarDiscordPage({ searchParams }: PageProps) {
  const { user } = await requireMemberSession();
  const fresh = (await PlatformUser.findById(user.id)) ?? user;
  const eligibility = await getDiscordChangeEligibility(fresh);

  if (!fresh.discord_user_id?.trim()) {
    redirect('/conectar-discord?next=/app/cambiar-discord');
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        href="/app/membresia"
        className="text-sm text-[var(--ventic-accent)] font-medium hover:underline inline-block"
      >
        ← Mi membresía
      </Link>
      <ChangeDiscordSection
        variant="page"
        canChange={eligibility.canChange}
        discordUserId={eligibility.discordUserId}
        discordUsername={eligibility.discordUsername}
        disabledReason={eligibility.reason}
        success={searchParams?.success === '1'}
        errorKey={searchParams?.error ?? null}
      />
    </div>
  );
}