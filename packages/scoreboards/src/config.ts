/** Live GitHub Pages package. Empty pin means this URL, so later publishes flow through. */
export const LIVE_SCOREBOARD_URL = 'https://jpn8rvvr55-crypto.github.io/golden-guild-scoreboards';

export const SCOREBOARD_REPO = 'jpn8rvvr55-crypto/golden-guild-scoreboards';

export interface ScoreboardConfig {
  baseUrl?: string | null;
  /** Optional commit pin. When set, files load from jsDelivr at that commit instead of the live site. */
  pin?: string | null;
}

export function resolveScoreboardBase(config: ScoreboardConfig = {}): { base: string; pinned: boolean } {
  const pin = (config.pin ?? '').trim();
  if (pin) {
    return {
      base: `https://cdn.jsdelivr.net/gh/${SCOREBOARD_REPO}@${pin}`,
      pinned: true,
    };
  }
  const raw = (config.baseUrl ?? '').trim() || LIVE_SCOREBOARD_URL;
  return { base: raw.replace(/\/$/, ''), pinned: false };
}

export function assetUrl(base: string, path: string, nc?: string | null): string {
  const url = `${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
  if (!nc) return url;
  return `${url}?nc=${encodeURIComponent(nc)}`;
}
