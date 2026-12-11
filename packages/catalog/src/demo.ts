import {
  gatePlayback,
  type ContentRights,
  type ContentType,
  type GateResult,
  type PlatformId,
  type PlaybackRequest,
  type RightsGrant,
  type TerritoryPolicy,
} from '@gg/rights';

/** Public HLS test stream. DEMO picture, not a league feed. */
export const DEMO_HLS_URL = 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8';

export interface DemoScore {
  home: number;
  away: number;
  clock: string;
  period: string;
}

export interface DemoItem {
  id: string;
  title: string;
  league: 'hockey' | 'basketball';
  homeLabel: 'Home';
  awayLabel: 'Away';
  venueLabel: string;
  contentType: ContentType;
  packageId: string;
  manifestUrl: string | null;
  score: DemoScore;
  rights: ContentRights;
  demo: true;
}

export interface DemoPackage {
  id: string;
  name: string;
  contentIds: string[];
  rights: RightsGrant;
}

export interface DemoCatalog {
  demo: true;
  generatedAt: string;
  items: DemoItem[];
  packages: DemoPackage[];
}

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

function iso(now: Date, deltaMs: number): string {
  return new Date(now.getTime() + deltaMs).toISOString();
}

function grant(now: Date, overrides: Partial<RightsGrant> & Pick<RightsGrant, 'contractRef'>): RightsGrant {
  return {
    rightsHolder: 'Golden Guild League',
    licensor: 'Golden Guild League',
    licensee: 'Golden Guild Streaming',
    licenseType: 'non-exclusive',
    territories: { include: [], exclude: [] },
    windows: [
      {
        id: `${overrides.contractRef}-vod`,
        kind: 'vod',
        start: iso(now, -14 * DAY),
        end: iso(now, 30 * DAY),
        blackouts: [],
      },
    ],
    platforms: ['mobile', 'ctv', 'youtube', 'partner'],
    sublicensing: false,
    sponsorRights: true,
    adInsertionRights: true,
    musicClearance: 'clear',
    talentClearance: 'clear',
    ...overrides,
  };
}

interface ItemSeed {
  id: string;
  league: 'hockey' | 'basketball';
  contentType: ContentType;
  packageId: string;
  venueLabel: string;
  score: DemoScore;
  manifestUrl: string | null;
  grant: RightsGrant;
}

function makeItem(seed: ItemSeed): DemoItem {
  return {
    id: seed.id,
    title: 'Home vs Away',
    league: seed.league,
    homeLabel: 'Home',
    awayLabel: 'Away',
    venueLabel: seed.venueLabel,
    contentType: seed.contentType,
    packageId: seed.packageId,
    manifestUrl: seed.manifestUrl,
    score: seed.score,
    demo: true,
    rights: {
      ...seed.grant,
      contentId: seed.id,
      contentType: seed.contentType,
    },
  };
}

/**
 * DEMO catalog only. Teams are Home and Away. Venues are Venue A and Venue B.
 * Windows are relative to the clock passed in so the slate stays open on later days.
 */
export function buildDemoCatalog(now: Date = new Date()): DemoCatalog {
  const territories = {
    usCa: { include: ['US', 'CA'], exclude: [] } satisfies TerritoryPolicy,
    us: { include: ['US'], exclude: [] } satisfies TerritoryPolicy,
    noGb: { include: [], exclude: ['GB'] } satisfies TerritoryPolicy,
    na: { include: ['US', 'CA', 'MX'], exclude: [] } satisfies TerritoryPolicy,
    world: { include: [], exclude: [] } satisfies TerritoryPolicy,
  };
  const allPlatforms: PlatformId[] = ['mobile', 'ctv', 'youtube', 'partner'];

  const liveWindow = (id: string) => ({
    id,
    kind: 'live' as const,
    start: iso(now, -2 * HOUR),
    end: iso(now, 4 * HOUR),
    blackouts: [],
  });

  const items: DemoItem[] = [
    makeItem({
      id: 'live-gghl',
      league: 'hockey',
      contentType: 'live',
      packageId: 'pkg-live',
      venueLabel: 'Venue A',
      manifestUrl: DEMO_HLS_URL,
      score: { home: 2, away: 1, clock: '12:04', period: 'P2' },
      grant: grant(now, {
        contractRef: 'GG-DEMO-1001',
        licenseType: 'exclusive',
        territories: territories.usCa,
        windows: [liveWindow('live-gghl-window')],
        platforms: allPlatforms,
      }),
    }),
    makeItem({
      id: 'live-ggbl',
      league: 'basketball',
      contentType: 'live',
      packageId: 'pkg-live',
      venueLabel: 'Venue B',
      manifestUrl: DEMO_HLS_URL,
      score: { home: 22, away: 18, clock: '4:12', period: 'Q3' },
      grant: grant(now, {
        contractRef: 'GG-DEMO-1002',
        licenseType: 'exclusive',
        territories: territories.us,
        windows: [liveWindow('live-ggbl-window')],
        platforms: allPlatforms,
      }),
    }),
    makeItem({
      id: 'upcoming-gghl',
      league: 'hockey',
      contentType: 'live',
      packageId: 'pkg-live',
      venueLabel: 'Venue A',
      manifestUrl: DEMO_HLS_URL,
      score: { home: 0, away: 0, clock: '20:00', period: 'P1' },
      grant: grant(now, {
        contractRef: 'GG-DEMO-1003',
        licenseType: 'exclusive',
        territories: territories.world,
        windows: [
          {
            id: 'upcoming-gghl-window',
            kind: 'live',
            start: iso(now, 2 * DAY),
            end: iso(now, 2 * DAY + 3 * HOUR),
            blackouts: [],
          },
        ],
        platforms: allPlatforms,
      }),
    }),
    makeItem({
      id: 'upcoming-ggbl',
      league: 'basketball',
      contentType: 'live',
      packageId: 'pkg-live',
      venueLabel: 'Venue B',
      manifestUrl: DEMO_HLS_URL,
      score: { home: 0, away: 0, clock: '20:00', period: 'Q1' },
      grant: grant(now, {
        contractRef: 'GG-DEMO-1004',
        licenseType: 'exclusive',
        territories: territories.world,
        windows: [
          {
            id: 'upcoming-ggbl-window',
            kind: 'live',
            start: iso(now, 2 * DAY),
            end: iso(now, 2 * DAY + 3 * HOUR),
            blackouts: [],
          },
        ],
        platforms: allPlatforms,
      }),
    }),
    makeItem({
      id: 'replay-gghl',
      league: 'hockey',
      contentType: 'replay',
      packageId: 'pkg-library',
      venueLabel: 'Venue A',
      manifestUrl: DEMO_HLS_URL,
      score: { home: 3, away: 2, clock: '0:00', period: 'Final' },
      grant: grant(now, {
        contractRef: 'GG-DEMO-2001',
        territories: territories.noGb,
        windows: [
          {
            id: 'replay-gghl-delayed',
            kind: 'delayed',
            start: iso(now, -10 * DAY),
            end: iso(now, -7 * DAY),
            blackouts: [],
          },
          {
            id: 'replay-gghl-vod',
            kind: 'vod',
            start: iso(now, -7 * DAY),
            end: iso(now, 30 * DAY),
            blackouts: [],
          },
        ],
      }),
    }),
    makeItem({
      id: 'replay-ggbl',
      league: 'basketball',
      contentType: 'replay',
      packageId: 'pkg-library',
      venueLabel: 'Venue B',
      manifestUrl: DEMO_HLS_URL,
      score: { home: 30, away: 28, clock: '0:00', period: 'Final' },
      grant: grant(now, {
        contractRef: 'GG-DEMO-2002',
        territories: territories.na,
        windows: [
          {
            id: 'replay-ggbl-vod',
            kind: 'vod',
            start: iso(now, -14 * DAY),
            end: iso(now, 30 * DAY),
            blackouts: [],
          },
        ],
      }),
    }),
    makeItem({
      id: 'highlight-gghl',
      league: 'hockey',
      contentType: 'highlight',
      packageId: 'pkg-library',
      venueLabel: 'Venue A',
      manifestUrl: DEMO_HLS_URL,
      score: { home: 2, away: 1, clock: '8:11', period: 'P2' },
      grant: grant(now, {
        contractRef: 'GG-DEMO-3001',
        territories: territories.usCa,
        windows: [
          {
            id: 'highlight-gghl-closed',
            kind: 'vod',
            start: iso(now, -20 * DAY),
            end: iso(now, -2 * DAY),
            blackouts: [],
          },
        ],
        talentClearance: 'pending',
      }),
    }),
    makeItem({
      id: 'highlight-ggbl',
      league: 'basketball',
      contentType: 'highlight',
      packageId: 'pkg-library',
      venueLabel: 'Venue B',
      manifestUrl: DEMO_HLS_URL,
      score: { home: 22, away: 18, clock: '1:04', period: 'Q4' },
      grant: grant(now, {
        contractRef: 'GG-DEMO-3002',
        territories: territories.usCa,
      }),
    }),
    makeItem({
      id: 'clip-ggbl',
      league: 'basketball',
      contentType: 'clip',
      packageId: 'pkg-library',
      venueLabel: 'Venue B',
      manifestUrl: DEMO_HLS_URL,
      score: { home: 22, away: 18, clock: '0:18', period: 'Q3' },
      grant: grant(now, {
        contractRef: 'GG-DEMO-4001',
        territories: territories.usCa,
        platforms: ['youtube'],
        adInsertionRights: false,
        musicClearance: 'pending',
      }),
    }),
    makeItem({
      id: 'clip-gghl-blackout',
      league: 'hockey',
      contentType: 'clip',
      packageId: 'pkg-library',
      venueLabel: 'Venue A',
      manifestUrl: DEMO_HLS_URL,
      score: { home: 2, away: 1, clock: '1:12', period: 'P1' },
      grant: grant(now, {
        contractRef: 'GG-DEMO-4002',
        territories: territories.world,
        sponsorRights: false,
        adInsertionRights: false,
        talentClearance: 'pending',
        windows: [
          {
            id: 'clip-gghl-blackout-window',
            kind: 'vod',
            start: iso(now, -1 * HOUR),
            end: iso(now, 6 * HOUR),
            blackouts: [
              {
                id: 'clip-gghl-us',
                territories: ['US'],
                start: iso(now, -1 * HOUR),
                end: iso(now, 6 * HOUR),
                label: 'Local blackout',
              },
            ],
          },
        ],
      }),
    }),
  ];

  const packages: DemoPackage[] = [
    {
      id: 'pkg-live',
      name: 'Live slate',
      contentIds: ['live-gghl', 'live-ggbl', 'upcoming-gghl', 'upcoming-ggbl'],
      rights: grant(now, {
        contractRef: 'GG-DEMO-PKG-LIVE',
        licenseType: 'exclusive',
        territories: territories.na,
        platforms: allPlatforms,
        windows: [
          {
            id: 'pkg-live-window',
            kind: 'live',
            start: iso(now, -1 * DAY),
            end: iso(now, 14 * DAY),
            blackouts: [],
          },
        ],
      }),
    },
    {
      id: 'pkg-library',
      name: 'Library slate',
      contentIds: [
        'replay-gghl',
        'replay-ggbl',
        'highlight-gghl',
        'highlight-ggbl',
        'clip-ggbl',
        'clip-gghl-blackout',
      ],
      rights: grant(now, {
        contractRef: 'GG-DEMO-PKG-LIBRARY',
        territories: territories.world,
        sublicensing: true,
        windows: [
          {
            id: 'pkg-library-window',
            kind: 'vod',
            start: iso(now, -30 * DAY),
            end: iso(now, 60 * DAY),
            blackouts: [],
          },
        ],
      }),
    },
  ];

  return {
    demo: true,
    generatedAt: now.toISOString(),
    items,
    packages,
  };
}

export function packageForItem(catalog: DemoCatalog, item: DemoItem): DemoPackage | undefined {
  return catalog.packages.find((entry) => entry.id === item.packageId);
}

export function gateItem(catalog: DemoCatalog, id: string, request: PlaybackRequest): GateResult {
  const item = catalog.items.find((entry) => entry.id === id);
  const pkg = item ? packageForItem(catalog, item) : undefined;
  return gatePlayback({
    item: item?.rights ?? null,
    packageGrant: pkg?.rights,
    request,
  });
}

export function leagueMark(league: 'hockey' | 'basketball'): 'GGHL' | 'GGBL' {
  return league === 'hockey' ? 'GGHL' : 'GGBL';
}

export function tickerLines(catalog: DemoCatalog): { id: string; text: string }[] {
  return catalog.items.map((item) => ({
    id: item.id,
    text: `${leagueMark(item.league)}   ${item.homeLabel} ${item.score.home}   ${item.awayLabel} ${item.score.away}   ${item.score.period}   ${item.score.clock}   DEMO`,
  }));
}
