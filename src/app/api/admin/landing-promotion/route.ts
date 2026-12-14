import { NextRequest, NextResponse } from 'next/server';
import {
  PlatformLandingPromotion,
  type LandingPromotionContent,
} from '../../../../lib/platformLandingPromotion';
import { requireStaffApi } from '../../../../lib/staffAccess';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const staff = await requireStaffApi(req, { requireManageContent: true });
  if (staff instanceof NextResponse) return staff;
  const content = await PlatformLandingPromotion.getContent();
  return NextResponse.json({ promotion: content });
}

export async function PUT(req: NextRequest) {
  const staff = await requireStaffApi(req, { requireManageContent: true });
  if (staff instanceof NextResponse) return staff;
  const body = await req.json();
  const promotion = body.promotion as LandingPromotionContent;
  if (!promotion || typeof promotion !== 'object') {
    return NextResponse.json({ error: 'promotion inválido' }, { status: 400 });
  }
  const saved = await PlatformLandingPromotion.updateContent(promotion);
  return NextResponse.json({ promotion: saved });
}