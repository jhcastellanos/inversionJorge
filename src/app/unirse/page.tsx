import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import MarketingTopBar from '../../components/platform/MarketingTopBar';
import UnirseOnboarding from '../../components/marketing/UnirseOnboarding';
import { verifyMemberJwt, MEMBER_COOKIE } from '../../lib/memberAuth';
import { PlatformUser } from '../../lib/platformUsers';
import { getMemberAccess } from '../../lib/memberAccess';
import { getEnrollmentIntentFromCookies, parseEnrollmentIntent } from '../../lib/enrollmentIntent';
import { PlatformLandingPromotion } from '../../lib/platformLandingPromotion';
import { userHasDiscordLinked } from '../../lib/memberDiscordGate';
import { Membership } from '../../lib/models';
import { getVipLandingPricing } from '../../lib/landingMembershipDisplay';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type PageProps = { searchParams?: { intent?: string } };

export default async function UnirsePage({ searchParams }: PageProps) {
  const token = cookies().get(MEMBER_COOKIE)?.value;
  const session = token ? verifyMemberJwt(token) : null;
  if (!session) {
    redirect(`/?register=1&returnTo=${encodeURIComponent('/unirse')}`);
  }

  const user = await PlatformUser.findById(session.userId);
  if (!user) redirect('/');

  const intent =
    searchParams?.intent != null
      ? parseEnrollmentIntent(searchParams.intent)
      : getEnrollmentIntentFromCookies();

  const access = await getMemberAccess(user);
  const promo = await PlatformLandingPromotion.getForPublic();
  const pricing = getVipLandingPricing(await Membership.findActive());
  const bootcampSessions = promo.show_bootcamp
    ? promo.program_days.map((d) => ({ title: d.title, schedule: d.schedule }))
    : [];
  const fresh = (await PlatformUser.findById(user.id)) ?? user;

  if (access.hasAccess && userHasDiscordLinked(fresh)) {
    redirect('/app');
  }

  return (
    <div className="min-h-screen ventic-bg ventic-text">
      <MarketingTopBar ctaHref="/" ctaLabel="Inicio" />
      <p className="max-w-2xl mx-auto px-4 pt-4">
        <Link href="/" className="text-sm text-[var(--ventic-accent)] hover:underline">
          ← Volver al inicio
        </Link>
      </p>
      <UnirseOnboarding
        intent={intent}
        userEmail={fresh.email}
        hasDiscord={userHasDiscordLinked(fresh)}
        subscriptionActive={access.subscriptionActive}
        hasPortalAccess={access.hasAccess}
        bootcampStandaloneEnabled={promo.bootcamp_standalone_enabled}
        vipPriceLabel={pricing.priceLabel}
        vipProductName={pricing.name}
        bootcampSessions={bootcampSessions}
      />
    </div>
  );
}