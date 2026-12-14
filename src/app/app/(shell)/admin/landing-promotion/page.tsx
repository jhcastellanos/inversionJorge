import AdminPageWrapper from '../../../../../components/AdminPageWrapper';
import LandingPromotionAdminPanel from '../../../../../components/marketing/LandingPromotionAdminPanel';
import { PlatformLandingPromotion } from '../../../../../lib/platformLandingPromotion';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export default async function AdminLandingPromotionPage() {
  const content = await PlatformLandingPromotion.getContent();
  return (
    <AdminPageWrapper active="platform-content" embedded>
      <LandingPromotionAdminPanel initial={content} />
    </AdminPageWrapper>
  );
}