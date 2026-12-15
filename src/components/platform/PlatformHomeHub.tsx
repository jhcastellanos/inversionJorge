'use client';

import Link from 'next/link';
import ContactSupportRoleBanner from './ContactSupportRoleBanner';
import { usePlatformPreferences } from './PlatformPreferencesProvider';
import {
  formatEventDayShortForLocale,
  formatEventLineForLocale,
  greetingForLocale,
  headerDateLineForLocale,
  liveEventTierLabelForLocale,
} from '../../lib/platformLocaleFormat';
import { getEventJoinUrl, type HomeFeedEvent } from '../../lib/platformEventDisplay';
import PlatformHomeVideoPlayer from './PlatformHomeVideoPlayer';
import type { VideoEmbed } from '../../lib/videoEmbed';

type Props = {
  user: { full_name: string; email: string };
  contactSupportForRoleUpgrade?: boolean;
  homeEvents: HomeFeedEvent[];
  homeVideo?: { title: string | null; embed: VideoEmbed } | null;
};

function DiscordChannelLine({ label, href }: { label: string; href?: string | null }) {
  const icon = (
    <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#5865F2]/15 text-[#5865F2] shrink-0">
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037 12.3 12.3 0 0 0-.608 1.25 18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.864-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.419 0 1.334-.956 2.419-2.157 2.419zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.419 0 1.334-.946 2.419-2.157 2.419z" />
      </svg>
    </span>
  );

  if (!href) {
    return (
      <p className="text-sm ventic-muted mt-3 flex items-center gap-2 flex-wrap">
        {icon}
        <span>
          <span className="text-xs uppercase tracking-wide ventic-muted">Canal · </span>
          <span className="font-semibold ventic-text">{label}</span>
        </span>
      </p>
    );
  }

  return (
    <a
      href={href}
      className="text-sm ventic-muted mt-3 flex items-center gap-2 flex-wrap rounded-lg -mx-2 px-2 py-1.5 hover:bg-[#5865F2]/10 transition-colors cursor-pointer"
    >
      {icon}
      <span>
        <span className="text-xs uppercase tracking-wide ventic-muted">Canal · </span>
        <span className="font-semibold ventic-text group-hover:text-[#5865F2]">{label}</span>
      </span>
      <span className="text-xs font-semibold text-[#5865F2] ml-auto">Entrar ↗</span>
    </a>
  );
}

function EventHomeCard({
  ev,
  locale,
  t,
}: {
  ev: HomeFeedEvent;
  locale: 'es' | 'en';
  t: (key: string) => string;
}) {
  const d = new Date(ev.starts_at);
  const { day, month } = formatEventDayShortForLocale(locale, d);
  const joinUrl = getEventJoinUrl(ev);
  const isLive = ev.isLive;
  return (
    <article
      className={`rounded-2xl border ventic-border ventic-surface p-5 sm:p-6 shadow-sm ${
        isLive ? 'border-red-500/40 ring-1 ring-red-500/25' : ''
      }`}
    >
      <div className="flex gap-4 sm:gap-5">
        <div className="text-center w-12 sm:w-14 shrink-0 pt-0.5">
          <div className="text-xl sm:text-2xl font-bold ventic-text leading-none">{day}</div>
          <div className="text-[10px] font-bold tracking-wider ventic-muted mt-1">{month}</div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            {isLive ? (
              joinUrl ? (
                <a
                  href={joinUrl}
                  className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-2.5 py-1 text-[10px] font-bold tracking-wide text-white hover:bg-red-700 transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  {t('home.liveBadge')} · {t('home.join')}
                </a>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-2.5 py-1 text-[10px] font-bold tracking-wide text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  {t('home.liveBadge')}
                </span>
              )
            ) : (
              <span className="inline-flex rounded-md bg-ventic-accent-soft border border-[var(--ventic-accent)]/30 px-2.5 py-1 text-[10px] font-bold tracking-wide text-[var(--ventic-accent)]">
                {t('home.nextBadge')}
              </span>
            )}
          </div>

          <h2 className="text-lg sm:text-xl font-bold leading-snug ventic-text">{ev.title}</h2>
          <p className="text-sm ventic-muted mt-1.5">{formatEventLineForLocale(locale, d)}</p>
          <p className="text-xs text-[var(--ventic-accent-muted)] mt-1">
            {liveEventTierLabelForLocale(locale, ev.event_tier)}
          </p>

          <DiscordChannelLine label={ev.discordChannelLabel} href={isLive ? joinUrl : null} />

          <div className="flex flex-wrap gap-2 mt-5">
            {joinUrl ? (
              <a
                href={joinUrl}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold ${
                  isLive
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-[var(--ventic-accent)] text-white hover:bg-[var(--ventic-accent-hover)]'
                }`}
              >
                {isLive ? t('home.joinLiveDiscord') : `${t('home.join')} · Discord`} ↗
              </a>
            ) : null}
            <Link
              href="/app/calendario"
              className="inline-flex items-center gap-2 rounded-lg border ventic-border px-4 py-2.5 text-sm font-medium ventic-text hover:bg-ventic-accent-soft"
            >
              {t('nav.calendar')}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function PlatformHomeHub({
  user,
  contactSupportForRoleUpgrade,
  homeEvents,
  homeVideo,
}: Props) {
  const { t, locale } = usePlatformPreferences();
  const displayName = user.full_name.split(' ')[0];
  const liveCount = homeEvents.filter((e) => e.isLive).length;
  const eventsSectionTitle =
    liveCount > 0 && liveCount === homeEvents.length
      ? t('home.liveNowTitle')
      : liveCount > 0
        ? t('home.eventsAgendaTitle')
        : t('home.upcomingTitle');

  return (
    <div className="max-w-3xl mx-auto">
      <header className="mb-8">
        <p className="text-[11px] tracking-[0.2em] ventic-muted font-medium uppercase">
          {headerDateLineForLocale(locale)}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold mt-3 leading-snug ventic-text">
          {greetingForLocale(locale)},{' '}
          <span className="text-[var(--ventic-accent)]">{displayName}</span>.
        </h1>
      </header>

      {contactSupportForRoleUpgrade && (
        <div className="mb-6">
          <ContactSupportRoleBanner />
        </div>
      )}

      {homeVideo ? (
        <PlatformHomeVideoPlayer
          title={homeVideo.title}
          embed={homeVideo.embed}
          defaultTitle={t('home.featuredVideo')}
        />
      ) : null}

      {homeEvents.length === 0 ? (
        <div className="rounded-2xl border border-dashed ventic-border ventic-surface p-10 text-center ventic-muted">
          {t('home.noEvents')}
        </div>
      ) : (
        <section>
          <h3 className="text-xs font-bold tracking-[0.2em] text-[var(--ventic-accent-muted)] mb-4">
            {eventsSectionTitle}
          </h3>
          <ul className="space-y-4">
            {homeEvents.map((ev) => (
              <li key={ev.id}>
                <EventHomeCard ev={ev} locale={locale} t={t} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}