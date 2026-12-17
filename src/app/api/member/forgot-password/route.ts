import { NextRequest, NextResponse } from 'next/server';
import { requestMemberPasswordReset } from '../../../../lib/memberPasswordReset';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const GENERIC_OK = {
  ok: true,
  message:
    'Si existe una cuenta con ese correo, te enviamos instrucciones en los próximos minutos. Revisa bandeja y spam.',
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = typeof body.email === 'string' ? body.email : '';
    await requestMemberPasswordReset(email);
    return NextResponse.json(GENERIC_OK);
  } catch (error) {
    console.error('forgot-password error:', error);
    return NextResponse.json(GENERIC_OK);
  }
}