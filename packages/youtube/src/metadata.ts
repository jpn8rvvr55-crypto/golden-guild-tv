import type { ContentType } from '@gg/rights';

export interface YouTubeSourceItem {
  id: string;
  title: string;
  league: 'hockey' | 'basketball';
  homeLabel: string;
  awayLabel: string;
  contentType: ContentType;
  contractRef: string;
  /** Scheduled start, ISO instant. */
  start: string;
}

export interface YouTubeMetadata {
  demo: true;
  kind: 'youtube#liveBroadcast-stub';
  contentId: string;
  snippet: {
    title: string;
    description: string;
    scheduledStartTime: string;
  };
  status: {
    privacyStatus: 'unlisted';
    selfDeclaredMadeForKids: false;
  };
  contentDetails: {
    enableAutoStart: false;
    enableAutoStop: false;
  };
  rights: {
    contractRef: string;
    contentId: string;
    league: 'hockey' | 'basketball';
    contentType: ContentType;
  };
}

export function toYouTubeMetadata(item: YouTubeSourceItem): YouTubeMetadata {
  const league = item.league === 'hockey' ? 'GGHL' : 'GGBL';
  return {
    demo: true,
    kind: 'youtube#liveBroadcast-stub',
    contentId: item.id,
    snippet: {
      title: `${league} ${item.homeLabel} vs ${item.awayLabel}`,
      description: `DEMO. ${league}. ${item.contentType}. ${item.contractRef}.`,
      scheduledStartTime: item.start,
    },
    status: {
      privacyStatus: 'unlisted',
      selfDeclaredMadeForKids: false,
    },
    contentDetails: {
      enableAutoStart: false,
      enableAutoStop: false,
    },
    rights: {
      contractRef: item.contractRef,
      contentId: item.id,
      league: item.league,
      contentType: item.contentType,
    },
  };
}

export function youtubeMetadataJson(meta: YouTubeMetadata): string {
  return JSON.stringify(meta, null, 2);
}
