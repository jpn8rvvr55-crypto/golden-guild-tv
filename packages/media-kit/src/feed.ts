import type { KitItem, KitPackage } from './kit';

export interface FeedDeliveryDocument {
  document: 'golden-guild-feed-delivery';
  demo: true;
  generatedAt: string;
  feeds: Array<{
    contentId: string;
    title: string;
    league: KitItem['league'];
    contentType: KitItem['contentType'];
    packageId: string;
    protocol: 'HLS';
    manifestUrl: string | null;
    ladder: 'TBD';
    latencyTarget: 'TBD';
    captions: 'TBD';
    drm: 'TBD';
    scte35: 'TBD';
    contractRef: string;
    territories: KitItem['rights']['territories'];
    windows: KitItem['rights']['windows'];
    platforms: KitItem['rights']['platforms'];
    packagePlatforms: KitPackage['rights']['platforms'] | null;
  }>;
}

export function exportFeedDocument(input: {
  generatedAt: string;
  items: readonly KitItem[];
  packages: readonly KitPackage[];
}): FeedDeliveryDocument {
  return {
    document: 'golden-guild-feed-delivery',
    demo: true,
    generatedAt: input.generatedAt,
    feeds: input.items.map((item) => {
      const pkg = input.packages.find((entry) => entry.id === item.packageId);
      return {
        contentId: item.id,
        title: item.title,
        league: item.league,
        contentType: item.contentType,
        packageId: item.packageId,
        protocol: 'HLS',
        manifestUrl: item.manifestUrl,
        ladder: 'TBD',
        latencyTarget: 'TBD',
        captions: 'TBD',
        drm: 'TBD',
        scte35: 'TBD',
        contractRef: item.rights.contractRef,
        territories: item.rights.territories,
        windows: item.rights.windows,
        platforms: item.rights.platforms,
        packagePlatforms: pkg?.rights.platforms ?? null,
      };
    }),
  };
}

export function feedJson(doc: FeedDeliveryDocument): string {
  return JSON.stringify(doc, null, 2);
}
