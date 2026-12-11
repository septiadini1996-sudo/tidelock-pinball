// Local memory: best score, rival board and career meta survive.
import { reviveMeta } from '../meta.js';
const BEST_KEY = 'tidelock-best';
const BOARD_KEY = 'tidelock-board';
const META_KEY = 'tidelock-meta';
export const RIVAL_BOARD = [
  { name: 'CAPT. AURELIA VOSS', score: 212400 },
  { name: 'OLD TAM', score: 98760 },
  { name: 'BRINEY JO', score: 64210 },
  { name: 'THE FERRYMAN', score: 41905 },
];
function read(key, fallback) {
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? 'null') ?? fallback;
  } catch {
    return fallback;
  }
}
function write(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch { /* private mode: play on without memory */ }
}
export function loadBest() { return read(BEST_KEY, 0); }
export function saveBest(score) { write(BEST_KEY, score); }
export function loadMeta() { return reviveMeta(read(META_KEY, null)); }
export function saveMeta(meta) { write(META_KEY, meta); }
export function recordScore(score) {
  const board = [...read(BOARD_KEY, RIVAL_BOARD), { name: 'YOU', score, you: true }]
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  write(BOARD_KEY, board.filter((row) => !row.you));
  return board;
}
