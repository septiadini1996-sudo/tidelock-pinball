// Aboard and waiting souls, read from the roster order so the
// dock, the manifest and the result always agree.
import { FERRY_ROSTER } from './twelve-souls-on-the-roster.js';

export function aboardCount(ferry) {
  return ferry.aboard.length;
}

export function waitingSouls(ferry) {
  return FERRY_ROSTER.filter((soul, index) => !ferry.aboard.includes(index));
}

export function nextSoul(ferry) {
  const index = FERRY_ROSTER.findIndex(
    (soul, i) => !ferry.aboard.includes(i),
  );
  if (index < 0) return null;
  return { index, ...FERRY_ROSTER[index] };
}
