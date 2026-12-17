import { NextRequest, NextResponse } from 'next/server';
import { setMemberPasswordByEmail } from '../../../../lib/memberPasswordReset';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Restablece contraseña con correo + nueva clave (sin email de verificación). */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = typeof body.email === 'string' ? body.email : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const passwordConfirm =
      typeof body.password_confirm === 'string'
        ? body.password_confirm
        : typeof body.passwordConfirm === 'string'
          ? body.passwordConfirm
          : '';

    if (password !== passwordConfirm) {
      return NextResponse.json({ error: 'Las contraseñas no coinciden' }, { status: 400 });
    }

    const result = await setMemberPasswordByEmail(email, password);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ ok: true, message: 'Contraseña actualizada. Ya puedes iniciar sesión.' });
  } catch (error) {
    console.error('forgot-password (direct reset) error:', error);
    return NextResponse.json({ error: 'Error al guardar la contraseña' }, { status: 500 });
  }
}