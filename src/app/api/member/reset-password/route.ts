import { NextRequest, NextResponse } from 'next/server';
import { completeMemberPasswordReset } from '../../../../lib/memberPasswordReset';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const token = typeof body.token === 'string' ? body.token : '';
    const password = typeof body.password === 'string' ? body.password : '';

    const result = await completeMemberPasswordReset(token, password);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('reset-password error:', error);
    return NextResponse.json({ error: 'Error al restablecer contraseña' }, { status: 500 });
  }
}