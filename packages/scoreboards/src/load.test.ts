import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { LIVE_SCOREBOARD_URL, assetUrl, resolveScoreboardBase } from './config';
import { buildOverlaySrcdoc } from './document';
import { FALLBACK_BOARDS } from './fallbackBoards';
import { gamesOnBoard, initialGame } from './games';
import { loadScoreboardModel } from './load';
import { extractBoards } from './parse';

const cacheCore = readFileSync(
  path.join(path.dirname(fileURLToPath(import.meta.url)), '../cache/core.js'),
  'utf8',
);

describe('scoreboard data adapter', () => {
  const boards = extractBoards(cacheCore);

  it('reads the ten published boards and keeps both leagues', () => {
    expect(boards).toHaveLength(10);
    const master = boards.find((board) => board.id === 'master');
    const hockey = boards.find((board) => board.id === 'gghl');
    const basketball = boards.find((board) => board.id === 'ggbl');
    expect(master?.sports).toEqual(['hockey', 'basketball']);
    expect(hockey?.sports).toEqual(['hockey']);
    expect(basketball?.sports).toEqual(['basketball']);
    expect(FALLBACK_BOARDS.map((board) => board.id)).toEqual(boards.map((board) => board.id));
  });

  it('matches the published opening scores', () => {
    const master = boards.find((board) => board.id === 'master');
    expect(master).toBeTruthy();
    const games = gamesOnBoard(master!);
    expect(games.hockey).toMatchObject({ homeScore: 2, awayScore: 1, period: 'P2', clock: '12:34' });
    expect(games.basketball).toMatchObject({ homeScore: 58, awayScore: 54, period: 'Q3', clock: '6:12' });
    expect(initialGame('hockey', boards.find((board) => board.id === 'gghl')?.seeds.hockey)).toMatchObject({
      homeScore: 3,
      awayScore: 2,
      period: 'P3',
      clock: '7:21',
    });
    expect(initialGame('basketball', boards.find((board) => board.id === 'ggbl')?.seeds.basketball)).toMatchObject({
      homeScore: 71,
      awayScore: 68,
      period: 'Q4',
      clock: '3:25',
    });
  });

  it('uses a live core.js payload when the fetch succeeds', async () => {
    const model = await loadScoreboardModel({
      fetchImpl: async () => ({ ok: true, text: async () => cacheCore }) as Response,
    });
    expect(model.source).toBe('live');
    expect(model.boards).toHaveLength(10);
    expect(model.base).toBe(LIVE_SCOREBOARD_URL);
    expect(model.pinned).toBe(false);
  });

  it('falls back to the cached boards when the site is unreachable', async () => {
    const thrown = await loadScoreboardModel({
      fetchImpl: async () => {
        throw new Error('offline');
      },
    });
    expect(thrown.source).toBe('cache');
    expect(thrown.boards.map((board) => board.id)).toContain('gghl');
    expect(thrown.boards.map((board) => board.id)).toContain('ggbl');

    const missing = await loadScoreboardModel({
      fetchImpl: async () => ({ ok: false, text: async () => '' }) as Response,
    });
    expect(missing.source).toBe('cache');
    expect(gamesOnBoard(missing.boards[0]!).hockey?.homeLabel).toBe('Home');
  });

  it('keeps commit pinning optional and off by default', () => {
    expect(resolveScoreboardBase().base).toBe(LIVE_SCOREBOARD_URL);
    expect(resolveScoreboardBase({ pin: 'b37c66d' })).toEqual({
      base: 'https://cdn.jsdelivr.net/gh/jpn8rvvr55-crypto/golden-guild-scoreboards@b37c66d',
      pinned: true,
    });
    expect(assetUrl(LIVE_SCOREBOARD_URL, 'assets/js/core.js', '1733883660')).toBe(
      `${LIVE_SCOREBOARD_URL}/assets/js/core.js?nc=1733883660`,
    );
  });
});

describe('overlay document', () => {
  it('points a live ticker document at the site scripts', () => {
    const html = buildOverlaySrcdoc({
      base: LIVE_SCOREBOARD_URL,
      nc: '1733883660',
      kind: 'ticker',
      reduced: false,
      id: 'tick-1',
    });
    expect(html).toContain(`${LIVE_SCOREBOARD_URL}/assets/js/core.js?nc=1733883660`);
    expect(html).toContain('GG.tickItem');
    expect(html).toContain('data-root="https://jpn8rvvr55-crypto.github.io/golden-guild-scoreboards/"');
    expect(html).not.toContain('GG.BOARDS = ');
  });

  it('inlines the cached package when the site cannot be loaded', () => {
    const html = buildOverlaySrcdoc({
      base: LIVE_SCOREBOARD_URL,
      kind: 'master',
      reduced: true,
      id: 'master-1',
      inline: {
        'core.js': 'window.GG={};',
        'banners.js': '',
        'scenes.js': '',
        'gg.css': '.cb{color:navy}',
        'fonts.css': 'body{}',
      },
    });
    expect(html).toContain('window.GG={}');
    expect(html).toContain('GG.companyBanner');
    expect(html).not.toContain('<script src=');
  });
});
