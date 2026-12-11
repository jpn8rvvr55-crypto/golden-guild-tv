export type SportId = 'hockey' | 'basketball';

export interface GameSeed {
  hs?: number;
  as?: number;
  per?: number;
  clk?: number;
  shh?: number;
  sha?: number;
  fh?: number;
  fa?: number;
  ppT?: number;
  ppTeam?: string;
}

export interface BoardDef {
  id: string;
  kind: string;
  name: string;
  short: string;
  tag: string;
  sports: SportId[];
  icon: string;
  theme: string;
  chips: string[];
  seeds: Partial<Record<SportId, GameSeed>>;
}

export interface GameView {
  sport: SportId;
  homeLabel: 'Home';
  awayLabel: 'Away';
  homeScore: number;
  awayScore: number;
  period: string;
  clock: string;
}

export interface ScoreboardModel {
  source: 'live' | 'cache';
  base: string;
  pinned: boolean;
  boards: BoardDef[];
}

export type OverlayKind = 'ticker' | 'master' | 'strip' | 'board' | 'lower' | 'intro' | 'outro' | 'opener';
