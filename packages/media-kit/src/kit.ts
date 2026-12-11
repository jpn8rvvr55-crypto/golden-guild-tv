import type { ContentRights, ContentType, RightsGrant } from '@gg/rights';

export interface KitItem {
  id: string;
  title: string;
  league: 'hockey' | 'basketball';
  homeLabel: string;
  awayLabel: string;
  venueLabel: string;
  contentType: ContentType;
  packageId: string;
  manifestUrl: string | null;
  rights: ContentRights;
}

export interface KitPackage {
  id: string;
  name: string;
  contentIds: string[];
  rights: RightsGrant;
}

export interface MediaKitDocument {
  document: 'golden-guild-media-kit';
  demo: true;
  generatedAt: string;
  brand: {
    name: 'Golden Guild';
    coLaunch: true;
    leagues: Array<{
      id: 'gghl' | 'ggbl';
      name: string;
      markFile: string;
    }>;
    colors: {
      navy: '#001D42';
      gold: '#C6A15A';
      charcoalShadow: '#46423D';
      creamHighlight: '#CFC3AC';
    };
  };
  inventory: Array<{
    id: string;
    title: string;
    league: 'hockey' | 'basketball';
    contentType: ContentType;
    homeLabel: string;
    awayLabel: string;
    venueLabel: string;
    packageId: string;
    contractRef: string;
  }>;
  rightsAvailability: Array<{
    id: string;
    scope: 'item' | 'package';
    name: string;
    rightsHolder: string;
    licensor: string;
    licensee: string;
    licenseType: RightsGrant['licenseType'];
    contentType: ContentType | null;
    territories: RightsGrant['territories'];
    windows: RightsGrant['windows'];
    platforms: RightsGrant['platforms'];
    sublicensing: boolean;
    sponsorRights: boolean;
    adInsertionRights: boolean;
    musicClearance: RightsGrant['musicClearance'];
    talentClearance: RightsGrant['talentClearance'];
    contractRef: string;
  }>;
  platformReach: {
    mobile: 'TBD';
    ctv: 'TBD';
    youtube: 'TBD';
    partner: 'TBD';
  };
  adSponsorInventory: {
    sponsorSlots: Array<{ id: string; label: string; rate: 'TBD' }>;
    adInsertion: 'TBD';
    rateCard: 'TBD';
  };
  techSpecs: {
    protocol: 'HLS';
    ladder: 'TBD';
    latency: 'TBD';
    captions: 'TBD';
    drm: 'TBD';
    scte35: 'TBD';
  };
}

export interface MediaKitInput {
  generatedAt: string;
  items: readonly KitItem[];
  packages: readonly KitPackage[];
}

const TBD_REACH = {
  mobile: 'TBD',
  ctv: 'TBD',
  youtube: 'TBD',
  partner: 'TBD',
} as const;

function grantSnapshot(
  id: string,
  scope: 'item' | 'package',
  name: string,
  rights: RightsGrant,
  contentType: ContentType | null,
): MediaKitDocument['rightsAvailability'][number] {
  return {
    id,
    scope,
    name,
    rightsHolder: rights.rightsHolder,
    licensor: rights.licensor,
    licensee: rights.licensee,
    licenseType: rights.licenseType,
    contentType,
    territories: rights.territories,
    windows: rights.windows,
    platforms: rights.platforms,
    sublicensing: rights.sublicensing,
    sponsorRights: rights.sponsorRights,
    adInsertionRights: rights.adInsertionRights,
    musicClearance: rights.musicClearance,
    talentClearance: rights.talentClearance,
    contractRef: rights.contractRef,
  };
}

/** Buyer-facing kit. Reach, rates, and unset tech fields are the literal placeholder TBD. */
export function buildMediaKit(input: MediaKitInput): MediaKitDocument {
  return {
    document: 'golden-guild-media-kit',
    demo: true,
    generatedAt: input.generatedAt,
    brand: {
      name: 'Golden Guild',
      coLaunch: true,
      leagues: [
        {
          id: 'gghl',
          name: 'Golden Guild Hockey League',
          markFile: 'GGHL-hockey-logo-FINAL-approved-2026-12-10.jpg',
        },
        {
          id: 'ggbl',
          name: 'Golden Guild Basketball League',
          markFile: 'GGBL-basketball-logo-FINAL-approved-2026-12-10.jpg',
        },
      ],
      colors: {
        navy: '#001D42',
        gold: '#C6A15A',
        charcoalShadow: '#46423D',
        creamHighlight: '#CFC3AC',
      },
    },
    inventory: input.items.map((item) => ({
      id: item.id,
      title: item.title,
      league: item.league,
      contentType: item.contentType,
      homeLabel: item.homeLabel,
      awayLabel: item.awayLabel,
      venueLabel: item.venueLabel,
      packageId: item.packageId,
      contractRef: item.rights.contractRef,
    })),
    rightsAvailability: [
      ...input.items.map((item) =>
        grantSnapshot(item.id, 'item', item.title, item.rights, item.contentType),
      ),
      ...input.packages.map((pkg) => grantSnapshot(pkg.id, 'package', pkg.name, pkg.rights, null)),
    ],
    platformReach: { ...TBD_REACH },
    adSponsorInventory: {
      sponsorSlots: [
        { id: 'score-bug', label: 'Score bug', rate: 'TBD' },
        { id: 'lower-third', label: 'Lower third', rate: 'TBD' },
        { id: 'interstitial', label: 'Interstitial', rate: 'TBD' },
        { id: 'youtube-slate', label: 'YouTube slate', rate: 'TBD' },
      ],
      adInsertion: 'TBD',
      rateCard: 'TBD',
    },
    techSpecs: {
      protocol: 'HLS',
      ladder: 'TBD',
      latency: 'TBD',
      captions: 'TBD',
      drm: 'TBD',
      scte35: 'TBD',
    },
  };
}

function windowLine(rights: MediaKitDocument['rightsAvailability'][number]): string {
  if (rights.windows.length === 0) return 'windows: none listed';
  return rights.windows
    .map((window) => `${window.kind} ${window.start} .. ${window.end} blackouts ${window.blackouts.length}`)
    .join(' | ');
}

/** Plain lines that the PDF draws. Kept ASCII so the standard PDF font can encode them. */
export function mediaKitLines(doc: MediaKitDocument): string[] {
  const lines: string[] = [
    'GOLDEN GUILD',
    'DEMO MEDIA KIT',
    `Generated ${doc.generatedAt}`,
    'Both leagues launch together and take equal billing.',
    'Golden Guild Hockey League',
    'Golden Guild Basketball League',
    `Navy ${doc.brand.colors.navy}  Gold ${doc.brand.colors.gold}`,
    `Charcoal shadow ${doc.brand.colors.charcoalShadow}  Cream highlight ${doc.brand.colors.creamHighlight}`,
    'INVENTORY',
  ];
  if (doc.inventory.length === 0) lines.push('No titles in this export.');
  for (const item of doc.inventory) {
    lines.push(
      `${item.id}  ${item.league}  ${item.contentType}  ${item.homeLabel} vs ${item.awayLabel}  ${item.venueLabel}  ${item.contractRef}`,
    );
  }
  lines.push('RIGHTS BY TERRITORY AND WINDOW');
  for (const rights of doc.rightsAvailability) {
    const include = rights.territories.include.length ? rights.territories.include.join(',') : 'worldwide';
    const exclude = rights.territories.exclude.length ? rights.territories.exclude.join(',') : 'none';
    lines.push(
      `${rights.scope} ${rights.id}  holder ${rights.rightsHolder}  ${rights.licenseType}  ${rights.contractRef}`,
    );
    lines.push(`include ${include}  exclude ${exclude}  platforms ${rights.platforms.join(',')}`);
    lines.push(windowLine(rights));
    lines.push(
      `sublicensing ${rights.sublicensing ? 'yes' : 'no'}  sponsor ${rights.sponsorRights ? 'yes' : 'no'}  ads ${rights.adInsertionRights ? 'yes' : 'no'}  music ${rights.musicClearance}  talent ${rights.talentClearance}`,
    );
  }
  lines.push('PLATFORM REACH');
  lines.push(`mobile ${doc.platformReach.mobile}`);
  lines.push(`ctv ${doc.platformReach.ctv}`);
  lines.push(`youtube ${doc.platformReach.youtube}`);
  lines.push(`partner ${doc.platformReach.partner}`);
  lines.push('AD AND SPONSOR INVENTORY');
  for (const slot of doc.adSponsorInventory.sponsorSlots) {
    lines.push(`${slot.label}  rate ${slot.rate}`);
  }
  lines.push(`ad insertion ${doc.adSponsorInventory.adInsertion}`);
  lines.push(`rate card ${doc.adSponsorInventory.rateCard}`);
  lines.push('TECH SPECS');
  lines.push(`protocol ${doc.techSpecs.protocol}`);
  lines.push(`ladder ${doc.techSpecs.ladder}`);
  lines.push(`latency ${doc.techSpecs.latency}`);
  lines.push(`captions ${doc.techSpecs.captions}`);
  lines.push(`drm ${doc.techSpecs.drm}`);
  lines.push(`scte35 ${doc.techSpecs.scte35}`);
  lines.push('Figures marked TBD are unset.');
  return lines;
}

export function mediaKitJson(doc: MediaKitDocument): string {
  return JSON.stringify(doc, null, 2);
}
