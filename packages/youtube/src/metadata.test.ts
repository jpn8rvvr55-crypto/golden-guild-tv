import { describe, expect, it, vi } from 'vitest';
import { YouTubeLiveStub, planLiveBroadcastInsert, planLiveStreamInsert } from './client';
import { toYouTubeMetadata, youtubeMetadataJson } from './metadata';

const item = {
  id: 'live-gghl',
  title: 'Home vs Away',
  league: 'hockey' as const,
  homeLabel: 'Home',
  awayLabel: 'Away',
  contentType: 'live' as const,
  contractRef: 'GG-DEMO-1001',
  start: '2026-12-11T18:00:00.000Z',
};

describe('YouTube distribution stub', () => {
  it('exports channel-style live metadata for a demo item', () => {
    const meta = toYouTubeMetadata(item);
    expect(meta.demo).toBe(true);
    expect(meta.kind).toBe('youtube#liveBroadcast-stub');
    expect(meta.snippet.title).toBe('GGHL Home vs Away');
    expect(meta.snippet.scheduledStartTime).toBe(item.start);
    expect(meta.status.privacyStatus).toBe('unlisted');
    expect(meta.rights.contractRef).toBe('GG-DEMO-1001');
    expect(youtubeMetadataJson(meta)).toContain('"contentId": "live-gghl"');
  });

  it('plans Data API calls and does not execute them, even with a token', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const meta = toYouTubeMetadata(item);
    const planned = planLiveBroadcastInsert(meta);
    expect(planned.executed).toBe(false);
    expect(planned.endpoint).toContain('liveBroadcasts');
    expect(planned.method).toBe('POST');
    expect(planLiveStreamInsert(meta).endpoint).toContain('liveStreams');

    const client = new YouTubeLiveStub({ accessToken: 'owner-token-not-sent' });
    expect(client.hasToken()).toBe(true);
    const created = await client.createBroadcast(meta);
    expect(created).toEqual({ id: 'stub-live-gghl', mode: 'stub', executed: false });
    const stream = await client.createStream(meta);
    expect(stream.mode).toBe('stub');
    expect(fetchSpy).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
