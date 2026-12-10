import { NextRequest, NextResponse } from 'next/server';
import { requireStaffApi } from '../../../../lib/staffAccess';
import { PlatformHomeVideo } from '../../../../lib/platformHomeVideo';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const staff = await requireStaffApi(req, { requireManageContent: true });
  if (staff instanceof NextResponse) return staff;
  const row = await PlatformHomeVideo.getRow();
  return NextResponse.json({ homeVideo: row });
}

export async function PUT(req: NextRequest) {
  const staff = await requireStaffApi(req, { requireManageContent: true });
  if (staff instanceof NextResponse) return staff;

  const body = await req.json().catch(() => ({}));
  try {
    const row = await PlatformHomeVideo.upsert({
      title: typeof body.title === 'string' ? body.title : body.title === null ? null : undefined,
      video_url:
        typeof body.video_url === 'string'
          ? body.video_url
          : body.video_url === null
            ? null
            : undefined,
      is_published: typeof body.is_published === 'boolean' ? body.is_published : undefined,
    });
    return NextResponse.json({ homeVideo: row });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'No se pudo guardar';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}