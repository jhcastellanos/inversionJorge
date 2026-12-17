import { createHash, randomBytes } from 'crypto';
import { hashPassword } from './auth';
import { PlatformUser } from './platformUsers';
import { ensurePlatformPasswordResetSchema } from './platformPasswordResetSchema';
import { sendMemberPasswordResetEmail } from './memberEmails';
import { getSiteBaseUrl } from './siteUrl';
import { pool } from './db';

const RESET_TTL_MS = 60 * 60 * 1000;

function hashToken(raw: string): string {
  return createHash('sha256').update(raw, 'utf8').digest('hex');
}

export async function requestMemberPasswordReset(emailRaw: string): Promise<void> {
  const email = emailRaw.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;

  const user = await PlatformUser.findByEmail(email);
  if (!user) return;

  await ensurePlatformPasswordResetSchema();

  if (!user.password_hash) {
    void sendMemberPasswordResetEmail({
      toEmail: user.email,
      fullName: user.full_name,
      resetUrl: null,
      googleOnly: true,
    }).catch((err) => console.error('Password reset (google-only) email:', err));
    return;
  }

  const rawToken = randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + RESET_TTL_MS);

  const client = await pool.connect();
  try {
    await client.query(
      `UPDATE platform_password_reset_tokens SET used_at = NOW()
       WHERE user_id = $1 AND used_at IS NULL`,
      [user.id]
    );
    await client.query(
      `INSERT INTO platform_password_reset_tokens (user_id, token_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [user.id, tokenHash, expiresAt]
    );
  } finally {
    client.release();
  }

  const resetUrl = `${getSiteBaseUrl()}/restablecer-contrasena?token=${encodeURIComponent(rawToken)}`;

  void sendMemberPasswordResetEmail({
    toEmail: user.email,
    fullName: user.full_name,
    resetUrl,
    googleOnly: false,
  }).catch((err) => console.error('Password reset email:', err));
}

export async function completeMemberPasswordReset(
  rawToken: string,
  newPassword: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!rawToken || rawToken.length < 20) {
    return { ok: false, error: 'Enlace inválido o expirado' };
  }
  if (!newPassword || newPassword.length < 8) {
    return { ok: false, error: 'La contraseña debe tener al menos 8 caracteres' };
  }

  await ensurePlatformPasswordResetSchema();
  const tokenHash = hashToken(rawToken);

  const client = await pool.connect();
  try {
    const found = await client.query<{
      id: number;
      user_id: number;
      expires_at: Date;
    }>(
      `SELECT id, user_id, expires_at FROM platform_password_reset_tokens
       WHERE token_hash = $1 AND used_at IS NULL
       LIMIT 1`,
      [tokenHash]
    );
    const row = found.rows[0];
    if (!row || row.expires_at.getTime() < Date.now()) {
      return { ok: false, error: 'Enlace inválido o expirado' };
    }

    const password_hash = await hashPassword(newPassword);
    const updated = await client.query(
      `UPDATE platform_users SET password_hash = $1, updated_at = NOW() WHERE id = $2`,
      [password_hash, row.user_id]
    );
    if ((updated.rowCount ?? 0) === 0) {
      return { ok: false, error: 'No se pudo actualizar la cuenta' };
    }

    await client.query(
      `UPDATE platform_password_reset_tokens SET used_at = NOW() WHERE id = $1`,
      [row.id]
    );
    await client.query(
      `UPDATE platform_password_reset_tokens SET used_at = NOW()
       WHERE user_id = $1 AND used_at IS NULL`,
      [row.user_id]
    );

    return { ok: true };
  } finally {
    client.release();
  }
}