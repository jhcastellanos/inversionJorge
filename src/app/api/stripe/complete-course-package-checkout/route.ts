import { NextRequest, NextResponse } from 'next/server';
import { getMemberFromRequest } from '../../../../lib/memberAuth';
import { createCompleteCoursePackageCheckoutSession } from '../../../../lib/completeCoursePackageStripe';
import { isCompleteCoursePackageCheckoutEnabled } from '../../../../lib/completeCoursePackageConfig';
import { signupUrlForEnrollment } from '../../../../lib/memberEnrollmentFlow';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const session = getMemberFromRequest(req);
  if (!session) {
    return NextResponse.json(
      { error: 'Inicia sesión para continuar', redirect: signupUrlForEnrollment('/app/planes') },
      { status: 403 }
    );
  }

  if (!isCompleteCoursePackageCheckoutEnabled()) {
    return NextResponse.json(
      { error: 'El paquete completo aún no está disponible para compra.' },
      { status: 400 }
    );
  }

  try {
    const host = req.headers.get('host');
    const protocol = req.headers.get('x-forwarded-proto') ?? 'https';
    const { url } = await createCompleteCoursePackageCheckoutSession(
      session.userId,
      host,
      protocol
    );
    return NextResponse.json({ url });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Error al crear checkout';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}