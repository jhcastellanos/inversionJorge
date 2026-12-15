'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LIVE_EVENT_TIER_LABELS, type LiveEventTier } from '../../lib/platformRoles';
import AdminPanelChrome from './admin/AdminPanelChrome';
import { usePlatformPreferences } from './PlatformPreferencesProvider';
import {
  adminBadge,
  adminGhostBtn,
  adminLinkAccent,
  adminPanelShell,
  adminPrimaryBtn,
  adminToggleTrack,
  useAdminPanelTheme,
} from './admin/AdminPanelTheme';
import {
  formatEventAdminMeta,
  formatEventDayShort,
  getEventJoinUrl,
  isEventLive,
  isEventLiveBySchedule,
  type SerializedEvent,
} from '../../lib/platformEventDisplay';
import PlatformEventEditorForm, { type EventEditorPayload } from './PlatformEventEditorForm';
import { isDiscordJoinUrl } from '../../lib/discordLiveVoice';
import PlatformHomeVideoAdminSection from './PlatformHomeVideoAdminSection';
import type { PlatformHomeVideoRow } from '../../lib/platformHomeVideo';

function EventsList({ initialEvents }: { initialEvents: SerializedEvent[] }) {
  const { isDark } = useAdminPanelTheme();
  const { t } = usePlatformPreferences();
  const router = useRouter();
  const [events, setEvents] = useState(initialEvents);
  const [error, setError] = useState<string | null>(null);
  type EditorState = null | { mode: 'create' } | { mode: 'edit'; event: SerializedEvent };
  const [editor, setEditor] = useState<EditorState>(null);
  const [, clockTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => clockTick((n) => n + 1), 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!editor) return;
    requestAnimationFrame(() => {
      document.getElementById('event-editor-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [editor]);

  const sorted = useMemo(() => {
    return [...events].sort(
      (a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime()
    );
  }, [events]);

  const nextUpcomingId = useMemo(() => {
    const now = Date.now();
    const next = sorted.find((e) => new Date(e.starts_at).getTime() >= now && e.is_published);
    return next?.id ?? sorted.find((e) => new Date(e.starts_at).getTime() >= now)?.id;
  }, [sorted]);

  const reload = async () => {
    const res = await fetch('/api/admin/platform-calendar-events');
    if (!res.ok) {
      setError('No se pudieron cargar eventos');
      return;
    }
    const data = await res.json();
    setEvents(
      (data.events ?? []).map((e: SerializedEvent & { starts_at: string }) => ({
        ...e,
        zoom_url: e.zoom_url ?? null,
        event_kind: e.event_kind ?? 'clase_en_vivo',
        force_live: Boolean(e.force_live),
        suppress_live: Boolean(e.suppress_live),
      }))
    );
    router.refresh();
  };

  const payloadFromForm = (form: EventEditorPayload) => {
    const discordCustom = form.zoom_url.trim();
    if (discordCustom && !isDiscordJoinUrl(discordCustom)) {
      throw new Error(
        'El enlace debe ser de Discord (discord.com/channels/… o discord.gg/…), o déjalo vacío para el canal por defecto.'
      );
    }
    const starts = new Date(form.starts_at);
    const ends = new Date(starts.getTime() + form.duration_minutes * 60 * 1000);
    return {
      title: form.title.trim(),
      description: form.description.trim(),
      zoom_url: form.zoom_url.trim() || null,
      event_tier: form.event_tier,
      starts_at: starts.toISOString(),
      ends_at: ends.toISOString(),
      is_published: form.is_published,
      force_live: form.force_live,
      suppress_live: form.force_live ? false : undefined,
    };
  };

  const saveCreate = async (form: EventEditorPayload) => {
    const res = await fetch('/api/admin/platform-calendar-events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payloadFromForm(form)),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(typeof data.error === 'string' ? data.error : 'Error al crear evento');
    }
    await reload();
  };

  const saveEdit = async (form: EventEditorPayload) => {
    if (editor?.mode !== 'edit') return;
    const res = await fetch(`/api/admin/platform-calendar-events/${editor.event.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payloadFromForm(form)),
    });
    if (!res.ok) throw new Error('Error al actualizar evento');
    await reload();
  };

  const toggleLiveDisplay = async (ev: SerializedEvent) => {
    const liveNow = isEventLive(ev);
    const bySchedule = isEventLiveBySchedule(ev);
    const body = liveNow
      ? { force_live: false, suppress_live: true }
      : bySchedule
        ? { suppress_live: false, force_live: false }
        : { force_live: true, suppress_live: false };
    await fetch(`/api/admin/platform-calendar-events/${ev.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    await reload();
  };

  const togglePublished = async (ev: SerializedEvent) => {
    await fetch(`/api/admin/platform-calendar-events/${ev.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_published: !ev.is_published }),
    });
    await reload();
  };

  const markComplete = async (ev: SerializedEvent) => {
    await fetch(`/api/admin/platform-calendar-events/${ev.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        is_published: false,
        force_live: false,
        suppress_live: true,
        ends_at: ev.ends_at ?? new Date().toISOString(),
      }),
    });
    await reload();
  };

  const remove = async (id: number) => {
    if (!confirm('¿Eliminar este evento?')) return;
    setError(null);
    const res = await fetch(`/api/admin/platform-calendar-events/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(typeof data.error === 'string' ? data.error : 'No se pudo eliminar el evento');
      return;
    }
    setEvents((prev) => prev.filter((e) => e.id !== id));
    await reload();
  };

  return (
    <>
      {editor && (
        <PlatformEventEditorForm
          mode={editor.mode}
          initial={editor.mode === 'edit' ? editor.event : null}
          onCancel={() => setEditor(null)}
          onSave={editor.mode === 'create' ? saveCreate : saveEdit}
        />
      )}

      <div className="flex justify-end mb-4">
        <button
          type="button"
          disabled={editor?.mode === 'create'}
          onClick={() => setEditor({ mode: 'create' })}
          className={`${adminPrimaryBtn(isDark)} disabled:opacity-50`}
        >
          + {t('admin.events.add')}
        </button>
      </div>

      {error && (
        <p
          className={`mb-4 text-sm rounded-lg px-4 py-2 ${isDark ? 'text-red-300 bg-red-950/40 border border-red-500/30' : 'text-red-700 bg-red-50 border border-red-200'}`}
        >
          {error}
        </p>
      )}

      <ul className="space-y-4 max-w-4xl">
        {sorted.length === 0 && (
          <li
            className={`rounded-2xl border border-dashed p-12 text-center text-sm ${isDark ? 'border-emerald-500/20 text-slate-500 bg-[#121820]' : 'border-emerald-200 text-gray-500 bg-white'}`}
          >
            No hay eventos. Usa &quot;Agregar evento&quot; para crear el primero.
          </li>
        )}
        {sorted.map((ev) => {
          const start = new Date(ev.starts_at);
          const end = ev.ends_at ? new Date(ev.ends_at) : null;
          const { day, month } = formatEventDayShort(start);
          const joinUrl = getEventJoinUrl(ev);
          const isNext = ev.id === nextUpcomingId;
          const tier = ev.event_tier as LiveEventTier;
          const liveNow = isEventLive(ev);
          const liveBySchedule = isEventLiveBySchedule(ev) && !ev.suppress_live && !ev.force_live;
          const liveLabel = liveNow
            ? liveBySchedule
              ? 'En vivo (horario)'
              : ev.force_live
                ? 'En vivo (manual)'
                : 'En vivo'
            : 'En vivo';

          return (
            <li key={ev.id}>
              <article className={`${adminPanelShell(isDark)} p-5 sm:p-6`}>
                <div className="flex flex-col lg:flex-row lg:gap-6">
                  <div className="flex gap-4 flex-1 min-w-0">
                    <div className="text-center w-14 shrink-0 pt-1">
                      <div className={`text-2xl font-bold leading-none ${isDark ? 'text-white' : 'text-gray-900'}`}>{day}</div>
                      <div className={`text-[10px] font-bold tracking-wider mt-1 ${isDark ? 'text-slate-500' : 'text-gray-500'}`}>{month}</div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {isNext && (
                          <span className={adminBadge(isDark)}>PRÓXIMO</span>
                        )}
                        <span className={adminBadge(isDark)}>{LIVE_EVENT_TIER_LABELS[tier]}</span>
                        {!ev.is_published && (
                          <span className="text-[10px] font-semibold uppercase text-amber-700">Oculto</span>
                        )}
                        {liveNow && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-red-600 text-white">
                            EN VIVO
                          </span>
                        )}
                      </div>
                      <h2 className={`text-lg sm:text-xl font-bold mt-2 leading-snug ${isDark ? 'text-white' : 'text-gray-900'}`}>{ev.title}</h2>
                      {ev.description && (
                        <p className={`text-sm mt-2 line-clamp-3 ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>{ev.description}</p>
                      )}
                      <p className={`text-xs mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 ${isDark ? 'text-slate-500' : 'text-gray-500'}`}>
                        <span>{formatEventAdminMeta(start, end)}</span>
                        {joinUrl && (
                          <a
                            href={joinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`${adminLinkAccent(isDark)} hover:underline truncate max-w-full sm:max-w-md`}
                          >
                            Discord ↗
                          </a>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 lg:mt-0 lg:w-52 shrink-0 flex flex-col gap-3">
                    <label className={`flex flex-col gap-1 text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span>{liveLabel}</span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={liveNow}
                          onClick={() => toggleLiveDisplay(ev)}
                          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${adminToggleTrack(liveNow, isDark)}`}
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                              liveNow ? 'translate-x-5' : ''
                            }`}
                          />
                        </button>
                      </div>
                      {liveBySchedule && (
                        <span className="text-[10px] opacity-80">Automático por hora · apaga para ocultar en inicio</span>
                      )}
                      {!liveNow && !isEventLiveBySchedule(ev) && (
                        <span className="text-[10px] opacity-80">Fuera de horario · enciende para forzar en vivo</span>
                      )}
                    </label>
                    <label className={`flex items-center justify-between gap-2 text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
                      <span>Visible en inicio</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={ev.is_published}
                        onClick={() => togglePublished(ev)}
                        className={`relative h-6 w-11 rounded-full transition-colors ${adminToggleTrack(ev.is_published, isDark)}`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                            ev.is_published ? 'translate-x-5' : ''
                          }`}
                        />
                      </button>
                    </label>
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => setEditor({ mode: 'edit', event: ev })}
                        className={`${adminGhostBtn(isDark)} !px-3 !py-2 !text-xs w-full justify-center`}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => markComplete(ev)}
                        className={`${adminPrimaryBtn(isDark)} !px-3 !py-2 !text-xs w-full justify-center`}
                      >
                        Marcar completado
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(ev.id)}
                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

    </>
  );
}

export default function PlatformEventsManagePanel({
  initialEvents,
  initialHomeVideo,
}: {
  initialEvents: SerializedEvent[];
  initialHomeVideo?: PlatformHomeVideoRow;
}) {
  const { t } = usePlatformPreferences();
  return (
    <AdminPanelChrome title={t('admin.events.title')} subtitle={t('admin.events.subtitle')}>
      {initialHomeVideo ? <PlatformHomeVideoAdminSection initial={initialHomeVideo} /> : null}
      <EventsList initialEvents={initialEvents} />
    </AdminPanelChrome>
  );
}
