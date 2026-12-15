import { NextRequest, NextResponse } from 'next/server';
import { getMemberFromRequest } from '../../../../../lib/memberAuth';
import { PlatformUser } from '../../../../../lib/platformUsers';
import { userHasActiveAlumnoAccess } from '../../../../../lib/memberAlumnoAccess';
import { userHasActiveTraderBundle } from '../../../../../lib/memberCompleteCoursePackage';
import { ensurePlatformUserAlumnoSchema } from '../../../../../lib/platformUserAlumnoSchema';
import { ensurePlatformUserCompletePackageSchema } from '../../../../../lib/platformUserCompletePackageSchema';
import { getCompleteCoursePackagePublicInfo } from '../../../../../lib/completeCoursePackageConfig';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = getMemberFromRequest(req);
  const info = await getCompleteCoursePackagePublicInfo();

  if (!session) {
    return NextResponse.json({ ...info, authenticated: false });
  }

  await ensurePlatformUserAlumnoSchema();
  await ensurePlatformUserCompletePackageSchema();
  const user = await PlatformUser.findById(session.userId);
  if (!user) return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });

  const alumnoActive = userHasActiveAlumnoAccess(user);
  const traderBundleActive = userHasActiveTraderBundle(user);

  return NextResponse.json({
    ...info,
    authenticated: true,
    alumnoActive,
    traderBundleActive,
    traderBundleUntil: user.trader_bundle_until
      ? new Date(user.trader_bundle_until).toISOString()
      : null,
    oneOnOneCredits: user.one_on_one_prepaid_credits ?? 0,
  });
}