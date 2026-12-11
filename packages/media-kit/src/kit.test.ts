import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { buildDemoCatalog } from '@gg/catalog';
import { buildMediaKit, mediaKitJson, mediaKitLines } from './kit';
import { exportFeedDocument, feedJson } from './feed';
import { renderMediaKitPdf } from './pdf';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const NOW = '2026-12-11T18:00:00.000Z';

function source() {
  const catalog = buildDemoCatalog(new Date(NOW));
  return { generatedAt: NOW, items: catalog.items, packages: catalog.packages };
}

describe('media kit export', () => {
  it('lists inventory, rights, TBD reach, sponsor slots, and tech specs', () => {
    const doc = buildMediaKit(source());
    expect(doc.document).toBe('golden-guild-media-kit');
    expect(doc.demo).toBe(true);
    expect(doc.brand.leagues.map((league) => league.name)).toEqual([
      'Golden Guild Hockey League',
      'Golden Guild Basketball League',
    ]);
    expect(doc.inventory.length).toBeGreaterThan(0);
    expect(doc.rightsAvailability.some((row) => row.scope === 'item')).toBe(true);
    expect(doc.rightsAvailability.some((row) => row.scope === 'package')).toBe(true);
    expect(doc.platformReach).toEqual({
      mobile: 'TBD',
      ctv: 'TBD',
      youtube: 'TBD',
      partner: 'TBD',
    });
    expect(doc.adSponsorInventory.rateCard).toBe('TBD');
    expect(doc.adSponsorInventory.adInsertion).toBe('TBD');
    expect(doc.adSponsorInventory.sponsorSlots.every((slot) => slot.rate === 'TBD')).toBe(true);
    expect(doc.techSpecs.ladder).toBe('TBD');
    expect(doc.techSpecs.latency).toBe('TBD');
    expect(doc.techSpecs.captions).toBe('TBD');
    expect(doc.rightsAvailability[0]?.rightsHolder).toBe('Golden Guild League');

    const lines = mediaKitLines(doc).join('\n');
    expect(lines).toContain('Golden Guild Hockey League');
    expect(lines).toContain('Golden Guild Basketball League');
    expect(lines).toContain('mobile TBD');
    expect(lines).toContain('rate card TBD');
    expect(lines).toContain('ladder TBD');
    expect(lines).not.toMatch(/\$\d/);
    const json = mediaKitJson(doc);
    expect(json).not.toMatch(/\b(bonus|investment|equity|shares|stock|royalty)\b/i);
    expect(json).not.toMatch(/profit share|passive income|your cut/i);
  });

  it('writes a PDF that starts with the PDF header and can embed both marks', async () => {
    const doc = buildMediaKit(source());
    const plain = await renderMediaKitPdf(doc);
    expect(Buffer.from(plain.subarray(0, 5)).toString('utf8')).toBe('%PDF-');

    const hockey = readFileSync(
      path.join(root, 'apps/app/assets/brand/GGHL-hockey-logo-FINAL-approved-2026-12-10.jpg'),
    );
    const basketball = readFileSync(
      path.join(root, 'apps/app/assets/brand/GGBL-basketball-logo-FINAL-approved-2026-12-10.jpg'),
    );
    const withMarks = await renderMediaKitPdf(doc, {
      hockeyJpg: new Uint8Array(hockey),
      basketballJpg: new Uint8Array(basketball),
    });
    expect(Buffer.from(withMarks.subarray(0, 5)).toString('utf8')).toBe('%PDF-');
    expect(withMarks.byteLength).toBeGreaterThan(plain.byteLength);
  });

  it('omits league marks unless both files are present', async () => {
    const doc = buildMediaKit(source());
    const hockey = readFileSync(
      path.join(root, 'apps/app/assets/brand/GGHL-hockey-logo-FINAL-approved-2026-12-10.jpg'),
    );
    const oneMark = await renderMediaKitPdf(doc, { hockeyJpg: new Uint8Array(hockey) });
    const plain = await renderMediaKitPdf(doc);
    expect(oneMark.byteLength).toBe(plain.byteLength);
  });
});

describe('feed delivery export', () => {
  it('ships HLS metadata and leaves unset delivery fields as TBD', () => {
    const doc = exportFeedDocument(source());
    expect(doc.document).toBe('golden-guild-feed-delivery');
    expect(doc.demo).toBe(true);
    expect(doc.feeds.length).toBeGreaterThan(0);
    for (const feed of doc.feeds) {
      expect(feed.protocol).toBe('HLS');
      expect(feed.ladder).toBe('TBD');
      expect(feed.latencyTarget).toBe('TBD');
      expect(feed.captions).toBe('TBD');
      expect(feed.drm).toBe('TBD');
      expect(feed.scte35).toBe('TBD');
      expect(feed.contractRef.startsWith('GG-DEMO-')).toBe(true);
      expect(feed.territories).toBeTruthy();
      expect(feed.windows.length).toBeGreaterThan(0);
    }
    const live = doc.feeds.find((feed) => feed.contentId === 'live-gghl');
    expect(live?.manifestUrl).toContain('.m3u8');
    expect(live?.packagePlatforms).toEqual(['mobile', 'ctv', 'youtube', 'partner']);
    expect(feedJson(doc)).toContain('"document": "golden-guild-feed-delivery"');
  });
});
