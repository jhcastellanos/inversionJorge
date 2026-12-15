/** Canal de voz por defecto para clases / eventos en vivo (enlace discord.com/channels/…). */
export function getDefaultDiscordLiveVoiceUrl(): string | null {
  const url = process.env.DISCORD_LIVE_VOICE_CHANNEL_URL?.trim();
  if (!url) return null;
  return isDiscordJoinUrl(url) ? url : null;
}

export function isDiscordJoinUrl(url: string): boolean {
  return /^(https?:\/\/)?(www\.)?(discord\.gg\/|discord\.com\/|discordapp\.com\/)/i.test(url.trim());
}

/** URL de canal Discord para el evento: personalizada en `zoom_url` o la del servidor. */
export function resolveEventDiscordVoiceUrl(ev: { zoom_url?: string | null }): string | null {
  const custom = ev.zoom_url?.trim();
  if (custom && isDiscordJoinUrl(custom)) return custom;
  return getDefaultDiscordLiveVoiceUrl();
}

/** Nombre visible del canal (configurable en servidor). */
export function getDefaultDiscordLiveVoiceChannelLabel(): string {
  const name = process.env.DISCORD_LIVE_VOICE_CHANNEL_NAME?.trim();
  return name || 'Trading en vivo';
}

export function resolveEventDiscordChannelLabel(_ev?: { zoom_url?: string | null }): string {
  return getDefaultDiscordLiveVoiceChannelLabel();
}