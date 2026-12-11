import type { BoardDef, GameSeed, GameView, SportId } from './types';

function clockLabel(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safe / 60);
  const rest = String(safe % 60).padStart(2, '0');
  return `${minutes}:${rest}`;
}

function periodLabel(sport: SportId, period: number): string {
  if (sport === 'hockey') return period > 3 ? 'OT' : `P${period}`;
  return period > 4 ? 'OT' : `Q${period}`;
}

/** Same initial state as GG.newGame in the published core.js. */
export function initialGame(sport: SportId, seed?: GameSeed | null): GameView {
  const hockey = sport === 'hockey';
  const game = {
    hs: hockey ? 2 : 58,
    as: hockey ? 1 : 54,
    per: hockey ? 2 : 3,
    clk: hockey ? 754 : 372,
    ...(seed ?? {}),
  };
  return {
    sport,
    homeLabel: 'Home',
    awayLabel: 'Away',
    homeScore: game.hs,
    awayScore: game.as,
    period: periodLabel(sport, game.per),
    clock: clockLabel(game.clk),
  };
}

export function gamesOnBoard(board: BoardDef): Partial<Record<SportId, GameView>> {
  const games: Partial<Record<SportId, GameView>> = {};
  for (const sport of board.sports) {
    games[sport] = initialGame(sport, board.seeds?.[sport]);
  }
  return games;
}

export function boardById(boards: readonly BoardDef[], id: string): BoardDef | undefined {
  return boards.find((board) => board.id === id);
}
