/** ISO 3166-1 alpha-2 country or ISO 3166-2 subdivision, stored uppercase. */
export type TerritoryCode = string;

export type ContentType = 'live' | 'replay' | 'highlight' | 'clip';

export type LicenseType = 'exclusive' | 'non-exclusive';

/** Platforms a grant may allow. YouTube here is distribution, not a YouTube TV app. */
export type PlatformId = 'mobile' | 'ctv' | 'youtube' | 'partner';

export type ClearanceStatus = 'clear' | 'pending' | 'blocked' | 'not_required';

export type WindowKind = 'live' | 'delayed' | 'vod';

export type GateReason = 'territory' | 'window' | 'platform' | 'blackout' | 'missing';

export interface BlackoutRule {
  id: string;
  territories: TerritoryCode[];
  /** Inclusive ISO instant. */
  start: string;
  /** Exclusive ISO instant. */
  end: string;
  label: string;
}

export interface AvailabilityWindow {
  id: string;
  kind: WindowKind;
  /** Inclusive ISO instant. */
  start: string;
  /** Exclusive ISO instant. */
  end: string;
  blackouts: BlackoutRule[];
}

export interface TerritoryPolicy {
  /**
   * Empty include list means every territory that is not excluded.
   * A country code also covers its subdivisions (US covers US-NY).
   */
  include: TerritoryCode[];
  exclude: TerritoryCode[];
}

/** Deal fields shared by a content item and a package. */
export interface RightsGrant {
  rightsHolder: string;
  licensor: string;
  licensee: string;
  licenseType: LicenseType;
  territories: TerritoryPolicy;
  windows: AvailabilityWindow[];
  platforms: PlatformId[];
  sublicensing: boolean;
  sponsorRights: boolean;
  adInsertionRights: boolean;
  musicClearance: ClearanceStatus;
  talentClearance: ClearanceStatus;
  contractRef: string;
}

export interface ContentRights extends RightsGrant {
  contentId: string;
  contentType: ContentType;
}

export interface PlaybackRequest {
  territory: string;
  /** ISO instant from the clock stub or a test clock. */
  now: string;
  platform: PlatformId;
  windowKind?: WindowKind;
}

export type GateResult =
  | { allowed: true; windowId: string }
  | { allowed: false; reason: GateReason; detail: string; title: string };

export const DEFAULT_RIGHTS_HOLDER = 'Golden Guild League';

export const PLATFORM_IDS: readonly PlatformId[] = ['mobile', 'ctv', 'youtube', 'partner'];

export const CONTENT_TYPES: readonly ContentType[] = ['live', 'replay', 'highlight', 'clip'];

export const WINDOW_KINDS: readonly WindowKind[] = ['live', 'delayed', 'vod'];

export const CLEARANCE_STATUSES: readonly ClearanceStatus[] = [
  'clear',
  'pending',
  'blocked',
  'not_required',
];
