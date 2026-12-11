import {
  FALLBACK_BOARDS,
  LIVE_SCOREBOARD_URL,
  boardById,
  gamesOnBoard,
  loadScoreboardModel,
  resolveScoreboardBase,
  type ScoreboardModel,
  type SportId,
} from '@gg/scoreboards';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
interface ScoreboardContextValue {
  model: ScoreboardModel;
  base: string;
  nc: string;
}

const ScoreboardContext = createContext<ScoreboardContextValue | null>(null);

export function ScoreboardProvider({ children }: { children: ReactNode }) {
  const resolved = resolveScoreboardBase({
    baseUrl: process.env.EXPO_PUBLIC_SCOREBOARD_BASE_URL,
    pin: process.env.EXPO_PUBLIC_SCOREBOARD_PIN,
  });
  const [nc] = useState(() => String(Date.now()));
  const [model, setModel] = useState<ScoreboardModel | null>(null);

  useEffect(() => {
    let active = true;
    void loadScoreboardModel({
      baseUrl: process.env.EXPO_PUBLIC_SCOREBOARD_BASE_URL,
      pin: process.env.EXPO_PUBLIC_SCOREBOARD_PIN,
    }).then((next) => {
      if (active) setModel(next);
    });
    return () => {
      active = false;
    };
  }, []);

  const value: ScoreboardContextValue = {
    model: model ?? {
      source: 'cache',
      base: resolved.base,
      pinned: resolved.pinned,
      boards: FALLBACK_BOARDS,
    },
    base: resolved.base,
    nc,
  };

  return <ScoreboardContext.Provider value={value}>{children}</ScoreboardContext.Provider>;
}

export function useScoreboardTarget(): { base: string; nc: string } {
  const value = useContext(ScoreboardContext);
  return {
    base: value?.base || LIVE_SCOREBOARD_URL,
    nc: value?.nc || '',
  };
}

export function useBoardScore(boardId: string, sport: SportId): {
  league: SportId;
  homeLabel: string;
  awayLabel: string;
  homeScore: number;
  awayScore: number;
  period: string;
  clock: string;
} | null {
  const value = useContext(ScoreboardContext);
  const board = value?.model.boards.length ? boardById(value.model.boards, boardId) : undefined;
  if (!board || !board.sports.includes(sport)) return null;
  const game = gamesOnBoard(board)[sport];
  if (!game) return null;
  return {
    league: sport,
    homeLabel: game.homeLabel,
    awayLabel: game.awayLabel,
    homeScore: game.homeScore,
    awayScore: game.awayScore,
    period: game.period,
    clock: game.clock,
  };
}
