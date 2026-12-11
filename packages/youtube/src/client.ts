import type { YouTubeMetadata } from './metadata';

/** YouTube Data API and Live Streaming API endpoints. Calls are not sent by this stub. */
export const YOUTUBE_ENDPOINTS = {
  liveBroadcasts: 'https://www.googleapis.com/youtube/v3/liveBroadcasts',
  liveStreams: 'https://www.googleapis.com/youtube/v3/liveStreams',
  liveBroadcastsBind: 'https://www.googleapis.com/youtube/v3/liveBroadcasts/bind',
  videos: 'https://www.googleapis.com/youtube/v3/videos',
} as const;

export interface YouTubeCredentials {
  /** Owner TODO. OAuth access token for the channel. Never commit this value. */
  accessToken?: string;
}

export interface PlannedYouTubeCall {
  endpoint: string;
  method: 'POST';
  query: { part: string };
  body: unknown;
  executed: false;
}

export interface YouTubeStubResult {
  id: string;
  mode: 'stub';
  executed: false;
}

/**
 * Plans a liveBroadcasts.insert body and stops.
 * TODO(youtube): when the owner adds an OAuth client, send the planned call.
 * This module never opens a network request.
 */
export function planLiveBroadcastInsert(meta: YouTubeMetadata): PlannedYouTubeCall {
  return {
    endpoint: YOUTUBE_ENDPOINTS.liveBroadcasts,
    method: 'POST',
    query: { part: 'snippet,status,contentDetails' },
    body: {
      snippet: meta.snippet,
      status: meta.status,
      contentDetails: meta.contentDetails,
    },
    executed: false,
  };
}

export function planLiveStreamInsert(meta: YouTubeMetadata): PlannedYouTubeCall {
  return {
    endpoint: YOUTUBE_ENDPOINTS.liveStreams,
    method: 'POST',
    query: { part: 'snippet,cdn' },
    body: {
      snippet: { title: meta.snippet.title },
      cdn: { resolution: 'variable', frameRate: 'variable', ingestionType: 'rtmp' },
    },
    executed: false,
  };
}

export class YouTubeLiveStub {
  constructor(private readonly credentials: YouTubeCredentials = {}) {}

  hasToken(): boolean {
    return Boolean(this.credentials.accessToken);
  }

  /**
   * Always a stub. A token does not turn this into a live upload.
   * TODO(youtube): replace this with liveBroadcasts.insert plus liveStreams.insert and bind.
   */
  async createBroadcast(meta: YouTubeMetadata): Promise<YouTubeStubResult> {
    planLiveBroadcastInsert(meta);
    return { id: `stub-${meta.contentId}`, mode: 'stub', executed: false };
  }

  async createStream(meta: YouTubeMetadata): Promise<YouTubeStubResult> {
    planLiveStreamInsert(meta);
    return { id: `stub-stream-${meta.contentId}`, mode: 'stub', executed: false };
  }
}
