import { hashPassword } from './auth';
import { PlatformUser } from './platformUsers';

export async function setMemberPasswordByEmail(
  emailRaw: string,
  newPassword: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const email = emailRaw.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Email inválido' };
  }
  if (!newPassword || newPassword.length < 8) {
    return { ok: false, error: 'La contraseña debe tener al menos 8 caracteres' };
  }

  const user = await PlatformUser.findByEmail(email);
  if (!user) {
    return { ok: false, error: 'No hay cuenta con ese correo' };
  }

  if (!user.password_hash && user.google_id) {
    return {
      ok: false,
      error: 'Esta cuenta se creó con Google. Usa «Continuar con Google» en la página de inicio de sesión.',
    };
  }

  const password_hash = await hashPassword(newPassword);
  const updated = await PlatformUser.updatePasswordHash(user.id, password_hash);
  if (!updated) {
    return { ok: false, error: 'No se pudo guardar la contraseña' };
  }

  return { ok: true };
}