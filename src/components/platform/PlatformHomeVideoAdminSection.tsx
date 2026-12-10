'use client';

import { useState } from 'react';
import type { PlatformHomeVideoRow } from '../../lib/platformHomeVideo';
import { useAdminPanelTheme, adminPanelShell, adminPrimaryBtn, adminGhostBtn } from './admin/AdminPanelTheme';

export default function PlatformHomeVideoAdminSection({
  initial,
}: {
  initial: PlatformHomeVideoRow;
}) {
  const { isDark } = useAdminPanelTheme();
  const [title, setTitle] = useState(initial.title ?? '');
  const [videoUrl, setVideoUrl] = useState(initial.video_url ?? '');
  const [isPublished, setIsPublished] = useState(Boolean(initial.is_published));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/platform-home-video', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim() || null,
          video_url: videoUrl.trim() || null,
          is_published: isPublished,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error ?? 'No se pudo guardar');
      }
      const row = data.homeVideo as PlatformHomeVideoRow;
      setTitle(row.title ?? '');
      setVideoUrl(row.video_url ?? '');
      setIsPublished(Boolean(row.is_published));
      setMessage('Video de inicio guardado.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const clear = async () => {
    if (!confirm('¿Quitar el video del inicio?')) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/platform-home-video', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: null, video_url: null, is_published: false }),
      });
      if (!res.ok) throw new Error('No se pudo quitar el video');
      setTitle('');
      setVideoUrl('');
      setIsPublished(false);
      setMessage('Video quitado del inicio.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={`${adminPanelShell(isDark)} mb-8`}>
      <h2 className="text-lg font-bold ventic-text">Video en Inicio</h2>
      <p className="text-sm ventic-muted mt-1">
        Aparece en <span className="font-medium ventic-text">/app</span> para todos los miembros con acceso.
        También puedes marcar un video en{' '}
        <span className="font-medium ventic-text">Gestor de academia</span> al editar la lección. Aquí puedes
        pegar YouTube, Vimeo o <code className="text-xs">.mp4</code> manualmente (desvincula la lección).
      </p>

      <div className="mt-5 space-y-4">
        <label className="block">
          <span className="text-xs font-semibold ventic-muted uppercase tracking-wide">Título (opcional)</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej. Bienvenida de la semana"
            className="mt-1 w-full rounded-lg border ventic-border bg-transparent px-3 py-2 text-sm ventic-text"
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold ventic-muted uppercase tracking-wide">URL del video</span>
          <input
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className="mt-1 w-full rounded-lg border ventic-border bg-transparent px-3 py-2 text-sm ventic-text"
          />
        </label>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="h-4 w-4 rounded border ventic-border"
          />
          <span className="text-sm ventic-text">Publicado en inicio</span>
        </label>
      </div>

      {error ? (
        <p className="mt-4 text-sm text-red-500">{error}</p>
      ) : message ? (
        <p className="mt-4 text-sm text-emerald-600 dark:text-emerald-400">{message}</p>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" onClick={save} disabled={saving} className={adminPrimaryBtn(isDark)}>
          {saving ? 'Guardando…' : 'Guardar video de inicio'}
        </button>
        <button type="button" onClick={clear} disabled={saving} className={adminGhostBtn(isDark)}>
          Quitar video
        </button>
      </div>
    </div>
  );
}