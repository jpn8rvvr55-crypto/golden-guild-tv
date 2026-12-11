import { describe, expect, it } from 'vitest';
import { clockStub, geoStub, parseTerritoryList } from './geo';
import { availabilityLabel, gatePlayback, territoryAllows } from './gate';
import type { PlaybackRequest, RightsGrant } from './types';
import { validateGrant } from './validate';

const NOW = '2026-06-01T18:00:00.000Z';

function grant(overrides: Partial<RightsGrant> = {}): RightsGrant {
  return {
    rightsHolder: 'Golden Guild League',
    licensor: 'Golden Guild League',
    licensee: 'Golden Guild Streaming',
    licenseType: 'exclusive',
    territories: { include: ['US', 'CA'], exclude: [] },
    windows: [
      {
        id: 'live-open',
        kind: 'live',
        start: '2026-06-01T16:00:00.000Z',
        end: '2026-06-01T22:00:00.000Z',
        blackouts: [],
      },
    ],
    platforms: ['mobile', 'ctv', 'youtube', 'partner'],
    sublicensing: false,
    sponsorRights: true,
    adInsertionRights: true,
    musicClearance: 'clear',
    talentClearance: 'clear',
    contractRef: 'GG-DEMO-1001',
    ...overrides,
  };
}

function request(overrides: Partial<PlaybackRequest> = {}): PlaybackRequest {
  return {
    territory: 'US',
    now: NOW,
    platform: 'mobile',
    ...overrides,
  };
}

describe('territory policy', () => {
  it('allows an included country and its subdivisions', () => {
    const policy = { include: ['US'], exclude: [] };
    expect(territoryAllows(policy, 'US')).toBe(true);
    expect(territoryAllows(policy, 'us-ny')).toBe(true);
    expect(territoryAllows(policy, 'CA')).toBe(false);
  });

  it('treats an empty include list as worldwide except exclusions', () => {
    const policy = { include: [], exclude: ['GB'] };
    expect(territoryAllows(policy, 'US')).toBe(true);
    expect(territoryAllows(policy, 'GB')).toBe(false);
    expect(territoryAllows(policy, 'GB-ENG')).toBe(false);
  });

  it('lets an exclusion win when a code is on both lists', () => {
    expect(territoryAllows({ include: ['US', 'CA'], exclude: ['CA'] }, 'CA')).toBe(false);
  });

  it('does not treat a subdivision grant as the whole country', () => {
    expect(territoryAllows({ include: ['US-NY'], exclude: [] }, 'US')).toBe(false);
    expect(territoryAllows({ include: ['US-NY'], exclude: [] }, 'US-NY')).toBe(true);
  });
});

describe('playback gate', () => {
  it('allows a matching territory, window, and platform', () => {
    const result = gatePlayback({ item: grant(), request: request() });
    expect(result).toEqual({ allowed: true, windowId: 'live-open' });
    expect(availabilityLabel(result)).toBe('Open');
  });

  it('blocks a territory outside the include list', () => {
    const result = gatePlayback({ item: grant(), request: request({ territory: 'GB' }) });
    expect(result.allowed).toBe(false);
    if (!result.allowed) {
      expect(result.reason).toBe('territory');
      expect(result.title).toBe('Not available in your region / window');
      expect(availabilityLabel(result)).toBe('Region');
    }
  });

  it('blocks an excluded territory', () => {
    const item = grant({ territories: { include: [], exclude: ['GB'] } });
    const result = gatePlayback({ item, request: request({ territory: 'GB' }) });
    expect(result.allowed).toBe(false);
    if (!result.allowed) expect(result.reason).toBe('territory');
  });

  it('treats the window start as inclusive and the end as exclusive', () => {
    const item = grant();
    expect(
      gatePlayback({ item, request: request({ now: '2026-06-01T16:00:00.000Z' }) }).allowed,
    ).toBe(true);
    const ended = gatePlayback({ item, request: request({ now: '2026-06-01T22:00:00.000Z' }) });
    expect(ended.allowed).toBe(false);
    if (!ended.allowed) expect(ended.reason).toBe('window');
  });

  it('blocks playback before the window opens', () => {
    const result = gatePlayback({
      item: grant(),
      request: request({ now: '2026-06-01T15:59:00.000Z' }),
    });
    expect(result.allowed).toBe(false);
    if (!result.allowed) {
      expect(result.reason).toBe('window');
      expect(result.title).toBe('Not available in your region / window');
    }
  });

  it('blocks a blackout inside an otherwise open window', () => {
    const item = grant({
      windows: [
        {
          id: 'live-open',
          kind: 'live',
          start: '2026-06-01T16:00:00.000Z',
          end: '2026-06-01T22:00:00.000Z',
          blackouts: [
            {
              id: 'us-blackout',
              territories: ['US'],
              start: '2026-06-01T17:00:00.000Z',
              end: '2026-06-01T19:00:00.000Z',
              label: 'Local blackout',
            },
          ],
        },
      ],
    });
    const blocked = gatePlayback({ item, request: request() });
    expect(blocked.allowed).toBe(false);
    if (!blocked.allowed) {
      expect(blocked.reason).toBe('blackout');
      expect(blocked.detail).toBe('Blackout');
    }
    const canada = gatePlayback({ item, request: request({ territory: 'CA' }) });
    expect(canada.allowed).toBe(true);
  });

  it('blocks a platform that the grant does not list', () => {
    const result = gatePlayback({
      item: grant({ platforms: ['youtube'] }),
      request: request({ platform: 'mobile' }),
    });
    expect(result.allowed).toBe(false);
    if (!result.allowed) {
      expect(result.reason).toBe('platform');
      expect(result.title).toBe('Not on this platform');
    }
  });

  it('matches the requested window kind', () => {
    const item = grant({
      windows: [
        {
          id: 'delay-closed',
          kind: 'delayed',
          start: '2026-05-01T00:00:00.000Z',
          end: '2026-05-20T00:00:00.000Z',
          blackouts: [],
        },
        {
          id: 'vod-open',
          kind: 'vod',
          start: '2026-05-20T00:00:00.000Z',
          end: '2026-07-01T00:00:00.000Z',
          blackouts: [],
        },
      ],
    });
    expect(gatePlayback({ item, request: request() })).toEqual({ allowed: true, windowId: 'vod-open' });
    const delayed = gatePlayback({ item, request: request({ windowKind: 'delayed' }) });
    expect(delayed.allowed).toBe(false);
    if (!delayed.allowed) expect(delayed.reason).toBe('window');
  });

  it('narrows playback with the package grant', () => {
    const item = grant();
    const packageGrant = grant({
      platforms: ['mobile'],
      territories: { include: ['US'], exclude: [] },
      windows: [
        {
          id: 'pkg',
          kind: 'live',
          start: '2026-06-01T00:00:00.000Z',
          end: '2026-06-02T00:00:00.000Z',
          blackouts: [],
        },
      ],
    });
    expect(gatePlayback({ item, packageGrant, request: request({ platform: 'ctv' }) }).allowed).toBe(
      false,
    );
    expect(gatePlayback({ item, packageGrant, request: request({ territory: 'CA' }) }).allowed).toBe(
      false,
    );
    expect(gatePlayback({ item, packageGrant, request: request() }).allowed).toBe(true);
  });

  it('ignores package time when the package has no windows', () => {
    const result = gatePlayback({
      item: grant(),
      packageGrant: grant({ windows: [] }),
      request: request(),
    });
    expect(result.allowed).toBe(true);
  });

  it('blocks a missing item grant', () => {
    const result = gatePlayback({ item: null, request: request() });
    expect(result.allowed).toBe(false);
    if (!result.allowed) expect(result.reason).toBe('missing');
  });

  it('blocks an unreadable clock', () => {
    const result = gatePlayback({ item: grant(), request: request({ now: 'not-a-time' }) });
    expect(result.allowed).toBe(false);
    if (!result.allowed) expect(result.reason).toBe('window');
  });
});

describe('geo and clock stubs', () => {
  it('defaults the viewer to US and accepts an override', () => {
    expect(geoStub()).toBe('US');
    expect(geoStub('ca')).toBe('CA');
    expect(geoStub('nope')).toBe('US');
    expect(geoStub('us-ny')).toBe('US-NY');
  });

  it('uses the injected clock unless an ISO override is set', () => {
    const fixed = new Date('2026-12-11T00:00:00.000Z');
    expect(clockStub(null, () => fixed)).toBe('2026-12-11T00:00:00.000Z');
    expect(clockStub('2026-01-02T03:04:00.000Z', () => fixed)).toBe('2026-01-02T03:04:00.000Z');
    expect(clockStub('nope', () => fixed)).toBe('2026-12-11T00:00:00.000Z');
  });

  it('parses territory lists', () => {
    expect(parseTerritoryList('us, ca GB-ENG')).toEqual({
      codes: ['US', 'CA', 'GB-ENG'],
      invalid: [],
    });
    expect(parseTerritoryList('USA, CA')).toEqual({ codes: ['CA'], invalid: ['USA'] });
  });
});

describe('grant validation', () => {
  it('accepts the demo grant', () => {
    expect(validateGrant(grant(), 'live')).toEqual([]);
  });

  it('flags inverted windows and bad territory codes', () => {
    const item = grant({
      rightsHolder: ' ',
      territories: { include: ['USA'], exclude: [] },
      windows: [
        {
          id: 'bad',
          kind: 'live',
          start: '2026-06-02T00:00:00.000Z',
          end: '2026-06-01T00:00:00.000Z',
          blackouts: [],
        },
      ],
    });
    const errors = validateGrant(item, 'live');
    expect(errors).toContain('Rights holder');
    expect(errors).toContain('Territory code');
    expect(errors).toContain('Window order');
  });
});
