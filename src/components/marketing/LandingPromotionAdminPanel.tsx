'use client';

import { useState } from 'react';
import type { LandingPromotionContent } from '../../lib/platformLandingPromotion';
import { adminField, adminLabel, adminPanelShell, adminPrimaryBtn, useAdminPanelTheme } from '../platform/admin/AdminPanelTheme';

export default function LandingPromotionAdminPanel({
  initial,
}: {
  initial: LandingPromotionContent;
}) {
  const { isDark } = useAdminPanelTheme();
  const [json, setJson] = useState(() => JSON.stringify(initial, null, 2));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const promotion = JSON.parse(json) as LandingPromotionContent;
      const res = await fetch('/api/admin/landing-promotion', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ promotion }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? 'No se pudo guardar');
      setJson(JSON.stringify(data.promotion, null, 2));
      setMessage('Promoción de landing actualizada. Los cambios son visibles al instante.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'JSON inválido o error de servidor');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={adminPanelShell(isDark)}>
      <h2 className="text-lg font-bold ventic-text">Promoción de la landing pública</h2>
      <p className="text-sm ventic-muted mt-1">
        Edita el JSON (hero, win rate, programa, FAQ, fechas de publicación). Zona horaria de eventos:
        America/New_York. Desactiva <code className="text-xs">is_published</code> o define{' '}
        <code className="text-xs">promo_ends_at</code> para ocultar el Bootcamp sin redeploy.
      </p>
      <label className="block mt-5">
        <span className={adminLabel(isDark)}>Contenido (JSON)</span>
        <textarea
          value={json}
          onChange={(e) => setJson(e.target.value)}
          rows={22}
          className={`${adminField(isDark)} mt-1 font-mono text-xs w-full`}
        />
      </label>
      {error && <p className="text-sm text-red-500 mt-3">{error}</p>}
      {message && <p className="text-sm text-emerald-500 mt-3">{message}</p>}
      <button type="button" onClick={save} disabled={saving} className={`${adminPrimaryBtn(isDark)} mt-4`}>
        {saving ? 'Guardando…' : 'Guardar promoción'}
      </button>
    </div>
  );
}