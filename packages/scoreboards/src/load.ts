import { resolveScoreboardBase, type ScoreboardConfig } from './config';
import { FALLBACK_BOARDS } from './fallbackBoards';
import { extractBoards } from './parse';
import type { BoardDef, ScoreboardModel } from './types';

export interface LoadOptions extends ScoreboardConfig {
  fetchImpl?: typeof fetch;
  cacheBoards?: readonly BoardDef[];
}

function cached(base: string, pinned: boolean, boards: readonly BoardDef[]): ScoreboardModel {
  return { source: 'cache', base, pinned, boards: boards.map((board) => ({ ...board })) };
}

/** Fetch core.js and read GG.BOARDS. Any failure uses the committed snapshot. */
export async function loadScoreboardModel(options: LoadOptions = {}): Promise<ScoreboardModel> {
  const { base, pinned } = resolveScoreboardBase(options);
  const fallback = options.cacheBoards ?? FALLBACK_BOARDS;
  const fetchImpl = options.fetchImpl ?? fetch;
  try {
    const response = await fetchImpl(`${base}/assets/js/core.js`);
    if (!response.ok) return cached(base, pinned, fallback);
    const source = await response.text();
    const boards = extractBoards(source);
    return { source: 'live', base, pinned, boards };
  } catch {
    return cached(base, pinned, fallback);
  }
}
