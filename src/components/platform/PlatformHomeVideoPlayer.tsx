'use client';

import type { VideoEmbed } from '../../lib/videoEmbed';

export default function PlatformHomeVideoPlayer({
  title,
  embed,
  defaultTitle,
}: {
  title: string | null;
  embed: VideoEmbed;
  defaultTitle: string;
}) {
  const heading = title || defaultTitle;

  return (
    <section className="mb-8 rounded-2xl border ventic-border ventic-surface overflow-hidden shadow-sm">
      <p className="px-4 sm:px-6 pt-5 pb-2 text-xs font-bold uppercase tracking-wider text-[var(--ventic-accent-muted)]">
        {heading}
      </p>
      <div className="bg-black">
        {embed.kind === 'iframe' ? (
          <iframe
            title={heading}
            src={embed.src}
            className="w-full aspect-video"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <video
            controls
            playsInline
            preload="metadata"
            className="w-full aspect-video max-h-[min(72vh,640px)]"
            src={embed.src}
          />
        )}
      </div>
    </section>
  );
}