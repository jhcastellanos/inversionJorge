export type VideoEmbed =
  | { kind: 'iframe'; src: string }
  | { kind: 'video'; src: string };

function youtubeId(url: URL): string | null {
  if (url.hostname === 'youtu.be') {
    const id = url.pathname.slice(1).split('/')[0];
    return id || null;
  }
  if (url.hostname.includes('youtube.com')) {
    if (url.pathname.startsWith('/embed/')) {
      return url.pathname.split('/')[2] ?? null;
    }
    if (url.pathname === '/watch') {
      return url.searchParams.get('v');
    }
    if (url.pathname.startsWith('/shorts/')) {
      return url.pathname.split('/')[2] ?? null;
    }
  }
  return null;
}

function vimeoId(url: URL): string | null {
  if (url.hostname === 'vimeo.com') {
    const id = url.pathname.split('/').filter(Boolean)[0];
    return id && /^\d+$/.test(id) ? id : null;
  }
  if (url.hostname === 'player.vimeo.com' && url.pathname.startsWith('/video/')) {
    return url.pathname.split('/')[2] ?? null;
  }
  return null;
}

/** Convierte URL pública (YouTube, Vimeo, MP4…) en src usable en inicio/academia. */
export function resolveVideoEmbed(rawUrl: string): VideoEmbed | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  if (!['http:', 'https:'].includes(url.protocol)) return null;

  const yt = youtubeId(url);
  if (yt) {
    return { kind: 'iframe', src: `https://www.youtube.com/embed/${yt}` };
  }

  const vm = vimeoId(url);
  if (vm) {
    return { kind: 'iframe', src: `https://player.vimeo.com/video/${vm}` };
  }

  if (/\.(mp4|webm|ogg)(\?|#|$)/i.test(url.pathname)) {
    return { kind: 'video', src: trimmed };
  }

  return null;
}