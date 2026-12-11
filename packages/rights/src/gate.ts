import type {
  AvailabilityWindow,
  BlackoutRule,
  GateResult,
  PlaybackRequest,
  RightsGrant,
  TerritoryPolicy,
  WindowKind,
} from './types';

export interface GateInput {
  /** Item grant. Required for playback. */
  item: RightsGrant | null | undefined;
  /** Package grant. When present, playback must pass both grants. */
  packageGrant?: RightsGrant | null;
  request: PlaybackRequest;
}

function codeOf(value: string): string {
  return value.trim().toUpperCase();
}

/** A listed country matches itself and its subdivisions. A subdivision matches only itself. */
export function territoryListed(list: readonly string[], territory: string): boolean {
  const code = codeOf(territory);
  return list.some((entry) => {
    const item = codeOf(entry);
    return code === item || code.startsWith(`${item}-`);
  });
}

export function territoryAllows(policy: TerritoryPolicy, territory: string): boolean {
  if (territoryListed(policy.exclude, territory)) return false;
  if (policy.include.length === 0) return true;
  return territoryListed(policy.include, territory);
}

function inWindow(window: AvailabilityWindow, nowMs: number, kind?: WindowKind): boolean {
  if (kind && window.kind !== kind) return false;
  const start = Date.parse(window.start);
  const end = Date.parse(window.end);
  if (Number.isNaN(start) || Number.isNaN(end)) return false;
  return nowMs >= start && nowMs < end;
}

function blackoutHit(rule: BlackoutRule, territory: string, nowMs: number): boolean {
  if (!territoryListed(rule.territories, territory)) return false;
  const start = Date.parse(rule.start);
  const end = Date.parse(rule.end);
  if (Number.isNaN(start) || Number.isNaN(end)) return false;
  return nowMs >= start && nowMs < end;
}

function activeBlackout(
  windows: readonly AvailabilityWindow[],
  territory: string,
  nowMs: number,
): boolean {
  return windows.some((window) =>
    window.blackouts.some((rule) => blackoutHit(rule, territory, nowMs)),
  );
}

function deny(
  reason: 'territory' | 'window' | 'platform' | 'blackout' | 'missing',
  detail: string,
): GateResult {
  const title =
    reason === 'platform'
      ? 'Not on this platform'
      : reason === 'missing'
        ? 'Rights missing'
        : 'Not available in your region / window';
  return { allowed: false, reason, detail, title };
}

/**
 * Playback gate. Start is inclusive and end is exclusive.
 * Order: missing grant, platform, territory, open window, blackout.
 * A package grant narrows the item. An empty package window list does not add a time limit.
 */
export function gatePlayback(input: GateInput): GateResult {
  const item = input.item;
  const request = input.request;
  if (!item) return deny('missing', 'Rights missing');

  const platform = request.platform;
  const packageGrant = input.packageGrant ?? undefined;
  const platforms = packageGrant
    ? item.platforms.filter((id) => packageGrant.platforms.includes(id))
    : item.platforms;
  if (!platforms.includes(platform)) return deny('platform', 'Platform');

  const territory = codeOf(request.territory || '');
  if (!territory) return deny('territory', 'Region');
  if (!territoryAllows(item.territories, territory)) return deny('territory', 'Region');
  if (packageGrant && !territoryAllows(packageGrant.territories, territory)) {
    return deny('territory', 'Region');
  }

  const nowMs = Date.parse(request.now);
  if (Number.isNaN(nowMs)) return deny('window', 'Window');

  const open = item.windows.filter((window) => inWindow(window, nowMs, request.windowKind));
  if (open.length === 0) return deny('window', 'Window');

  if (packageGrant && packageGrant.windows.length > 0) {
    const packageOpen = packageGrant.windows.filter((window) =>
      inWindow(window, nowMs, request.windowKind),
    );
    if (packageOpen.length === 0) return deny('window', 'Window');
    if (activeBlackout(packageOpen, territory, nowMs)) return deny('blackout', 'Blackout');
  }

  if (activeBlackout(open, territory, nowMs)) return deny('blackout', 'Blackout');

  const windowId = open[0]?.id;
  if (!windowId) return deny('window', 'Window');
  return { allowed: true, windowId };
}

export function availabilityLabel(result: GateResult): string {
  if (result.allowed) return 'Open';
  if (result.reason === 'territory') return 'Region';
  if (result.reason === 'window') return 'Window';
  if (result.reason === 'blackout') return 'Blackout';
  if (result.reason === 'platform') return 'Platform';
  return 'Rights';
}
