import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import LandingScrollToAcceso from '../components/marketing/LandingScrollToAcceso';
import LandingAccesoChooser from '../components/marketing/LandingAccesoChooser';
import LandingMarketingNav from '../components/marketing/LandingMarketingNav';
import BootcampLandingPage from '../components/marketing/BootcampLandingPage';
import { verifyMemberJwt, MEMBER_COOKIE } from '../lib/memberAuth';
import { PlatformUser } from '../lib/platformUsers';
import { Membership } from '../lib/models';
import { getMemberAccess } from '../lib/memberAccess';
import { postAuthDestination, discordLinkDestination } from '../lib/memberEnrollmentFlow';
import { safeMemberNextPath, userHasDiscordLinked } from '../lib/memberDiscordGate';
import { PlatformLandingPromotion } from '../lib/platformLandingPromotion';
import { applyLandingPromotionPricing, getVipLandingPricing } from '../lib/landingMembershipDisplay';
import { getSiteBaseUrl } from '../lib/siteUrl';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type PageProps = {
  searchParams?: { register?: string; returnTo?: string; auth?: string };
};

export async function generateMetadata(): Promise<Metadata> {
  const promo = await PlatformLandingPromotion.getForPublic();
  const title = promo.show_bootcamp
    ? `${promo.hero_title} | Inversión Real`
    : 'Inversión Real con Jorge y Guille';
  const description = promo.hero_subtitle;
  const base = getSiteBaseUrl();
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: base,
      siteName: 'Inversión Real con Jorge y Guille',
      locale: 'es_US',
      type: 'website',
    },
  };
}

export default async function LandingPage({ searchParams }: PageProps) {
  const token = cookies().get(MEMBER_COOKIE)?.value;
  const session = token ? verifyMemberJwt(token) : null;
  const returnTo = safeMemberNextPath(searchParams?.returnTo);

  let vipMember: { firstName: string; subscriptionActive: boolean } | null = null;
  let sessionBar: React.ReactNode = null;

  if (session) {
    const user = await PlatformUser.findById(session.userId);
    if (user) {
      const { ensurePlatformUserDiscordSchema } = await import('../lib/platformUserDiscordSchema');
      await ensurePlatformUserDiscordSchema();
      const fresh = (await PlatformUser.findById(user.id)) ?? user;
      const access = await getMemberAccess(fresh);

      if (returnTo && userHasDiscordLinked(fresh)) {
        redirect(returnTo);
      }

      if (!userHasDiscordLinked(fresh) && returnTo) {
        redirect(discordLinkDestination(returnTo));
      }

      if (!returnTo && access.hasAccess && userHasDiscordLinked(fresh)) {
        redirect('/app');
      }

      if (!returnTo && !access.hasAccess && userHasDiscordLinked(fresh)) {
        redirect(postAuthDestination('/unirse'));
      }

      vipMember = {
        firstName: fresh.full_name.split(' ')[0],
        subscriptionActive: access.subscriptionActive,
      };

      sessionBar = (
        <>
          <Link href="/app" className="text-sm font-medium ventic-muted hover:ventic-text px-2 hidden sm:inline">
            Mi cuenta
          </Link>
          <Link
            href="/api/member/logout"
            className="text-sm font-medium ventic-muted hover:ventic-text px-2"
          >
            Salir
          </Link>
        </>
      );
    }
  }

  if (!session) {
    if (searchParams?.register === '1' || searchParams?.auth === 'register') {
      const q = returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : '';
      redirect(`/registro${q}`);
    }
    if (searchParams?.auth === 'login') {
      const q = returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : '';
      redirect(`/login${q}`);
    }
  }

  const showAuthPanel = !session;

  const promoRaw = await PlatformLandingPromotion.getForPublic();
  const memberships = await Membership.findActive();
  const pricing = getVipLandingPricing(memberships);
  const promo = applyLandingPromotionPricing(promoRaw, pricing);

  return (
    <div className="min-h-screen ventic-bg ventic-text">
      <Suspense fallback={null}>
        <LandingScrollToAcceso />
      </Suspense>
      <LandingMarketingNav showBootcampNav={promo.show_bootcamp} sessionBar={sessionBar ?? undefined} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pb-8 text-center">
        <BootcampLandingPage promo={promo} pricing={pricing} vipMember={vipMember} />

        {showAuthPanel && (
          <section
            id="acceso"
            className="border-t ventic-border py-12 sm:py-16 flex flex-col items-center scroll-mt-24"
          >
            <div className="w-full max-w-md mx-auto text-left">
              <LandingAccesoChooser returnTo={returnTo ?? '/unirse'} />
            </div>
          </section>
        )}
      </main>

      <footer className="border-t ventic-border py-8 text-center text-sm ventic-muted px-4">
        <p>© {new Date().getFullYear()} Inversión Real con Jorge y Guille</p>
        <p className="mt-2">
          <Link href="/admin/login" className="hover:text-[var(--ventic-accent)]">
            Admin
          </Link>
        </p>
      </footer>
    </div>
  );
}