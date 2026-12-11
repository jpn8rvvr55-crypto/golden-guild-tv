import { describe, expect, it } from 'vitest';
import { buildDemoCatalog, gateItem } from './demo';

const NOW = new Date('2026-12-11T18:00:00.000Z');

describe('demo catalog', () => {
  const catalog = buildDemoCatalog(NOW);

  it('labels every row as demo and uses placeholder teams only', () => {
    expect(catalog.demo).toBe(true);
    expect(catalog.items.length).toBeGreaterThan(0);
    for (const item of catalog.items) {
      expect(item.demo).toBe(true);
      expect(item.title).toBe('Home vs Away');
      expect(item.homeLabel).toBe('Home');
      expect(item.awayLabel).toBe('Away');
      expect(item.venueLabel).toMatch(/^Venue [AB]$/);
      expect(item.rights.rightsHolder).toBe('Golden Guild League');
      expect(item.rights.contentId).toBe(item.id);
      expect(item.rights.contentType).toBe(item.contentType);
    }
  });

  it('gives both leagues the same number of items', () => {
    const hockey = catalog.items.filter((item) => item.league === 'hockey');
    const basketball = catalog.items.filter((item) => item.league === 'basketball');
    expect(hockey.length).toBe(basketball.length);
    expect(hockey.length).toBeGreaterThan(0);
  });

  it('opens both live games in the US and keeps basketball closed in CA', () => {
    const request = { territory: 'US', now: NOW.toISOString(), platform: 'mobile' as const };
    expect(gateItem(catalog, 'live-gghl', request).allowed).toBe(true);
    expect(gateItem(catalog, 'live-ggbl', request).allowed).toBe(true);
    expect(
      gateItem(catalog, 'live-ggbl', { ...request, territory: 'CA' }).allowed,
    ).toBe(false);
    expect(gateItem(catalog, 'live-gghl', { ...request, territory: 'CA' }).allowed).toBe(true);
  });

  it('blocks the US blackout clip and allows it in CA', () => {
    const now = NOW.toISOString();
    const us = gateItem(catalog, 'clip-gghl-blackout', {
      territory: 'US',
      now,
      platform: 'mobile',
    });
    const ca = gateItem(catalog, 'clip-gghl-blackout', {
      territory: 'CA',
      now,
      platform: 'mobile',
    });
    expect(us.allowed).toBe(false);
    if (!us.allowed) expect(us.reason).toBe('blackout');
    expect(ca.allowed).toBe(true);
  });

  it('keeps the YouTube-only clip off mobile', () => {
    const base = { territory: 'US', now: NOW.toISOString() };
    expect(gateItem(catalog, 'clip-ggbl', { ...base, platform: 'mobile' }).allowed).toBe(false);
    expect(gateItem(catalog, 'clip-ggbl', { ...base, platform: 'youtube' }).allowed).toBe(true);
  });

  it('keeps a closed highlight shut and an upcoming game shut until its window', () => {
    const now = NOW.toISOString();
    expect(
      gateItem(catalog, 'highlight-gghl', { territory: 'US', now, platform: 'mobile' }).allowed,
    ).toBe(false);
    expect(
      gateItem(catalog, 'upcoming-gghl', { territory: 'US', now, platform: 'ctv' }).allowed,
    ).toBe(false);
    const start = new Date(NOW.getTime() + 2 * 24 * 60 * 60 * 1000 + 30 * 60 * 1000).toISOString();
    expect(
      gateItem(catalog, 'upcoming-gghl', { territory: 'US', now: start, platform: 'ctv' }).allowed,
    ).toBe(true);
    const abroad = gateItem(catalog, 'upcoming-gghl', {
      territory: 'GB',
      now: start,
      platform: 'ctv',
    });
    expect(abroad.allowed).toBe(false);
    if (!abroad.allowed) expect(abroad.reason).toBe('territory');
  });
});
