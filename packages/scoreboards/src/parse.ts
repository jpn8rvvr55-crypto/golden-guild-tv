import type { BoardDef } from './types';

/** Pull the published GG.BOARDS literal out of core.js. Refuses anything that is not data. */
export function extractBoards(source: string): BoardDef[] {
  const marker = 'GG.BOARDS = ';
  const at = source.indexOf(marker);
  if (at < 0) throw new Error('Scoreboard list missing');
  const start = source.indexOf('[', at);
  if (start < 0) throw new Error('Scoreboard list missing');
  let depth = 0;
  let end = -1;
  for (let i = start; i < source.length; i += 1) {
    const ch = source[i];
    if (ch === '[') depth += 1;
    else if (ch === ']') {
      depth -= 1;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }
  if (end < 0) throw new Error('Scoreboard list truncated');
  const literal = source.slice(start, end + 1);
  if (/=>|\bfunction\b|\beval\b|\bimport\b|\bwindow\b/.test(literal)) {
    throw new Error('Scoreboard list refused');
  }
  const boards = Function(`"use strict"; return (${literal});`)() as BoardDef[];
  if (!Array.isArray(boards) || boards.length < 2) throw new Error('Scoreboard list empty');
  return boards;
}
