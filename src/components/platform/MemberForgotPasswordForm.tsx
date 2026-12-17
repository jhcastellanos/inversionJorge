'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function MemberForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch('/api/member/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setMessage(
        typeof data.message === 'string'
          ? data.message
          : 'Si existe una cuenta con ese correo, te enviamos instrucciones.'
      );
    } catch {
      setError('Error de conexión. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full rounded-lg border ventic-border bg-[var(--ventic-bg)] px-3 py-2 ventic-text focus:outline-none focus:ring-2 focus:ring-[var(--ventic-accent)]/40';

  return (
    <div>
      {error && (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}
      {message ? (
        <div className="rounded-lg border border-[var(--ventic-accent)]/30 bg-ventic-accent-soft/30 px-4 py-3 text-sm ventic-text">
          {message}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm ventic-muted">
            Escribe el mismo correo que usaste al registrarte. Te mandamos un enlace para elegir una contraseña nueva
            (válido 1 hora).
          </p>
          <div>
            <label className="block text-sm font-medium ventic-muted mb-1">Correo electrónico</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[var(--ventic-accent)] py-3 font-semibold text-white hover:bg-[var(--ventic-accent-hover)] disabled:opacity-50"
          >
            {loading ? 'Enviando…' : 'Enviar enlace de recuperación'}
          </button>
        </form>
      )}
      <p className="mt-6 text-center text-sm ventic-muted">
        <Link href="/login" className="font-semibold text-[var(--ventic-accent)] hover:underline">
          ← Volver a iniciar sesión
        </Link>
      </p>
    </div>
  );
}