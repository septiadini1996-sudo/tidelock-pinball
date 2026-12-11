import { FERRY, setPhase } from './ferry-phases-and-clocks.js';
import { FERRY_ROSTER } from './twelve-souls-on-the-roster.js';
import { nextSoul } from './who-is-aboard-and-who-waits.js';
function boardSoul(f, index) {
  f.aboard.push(index); f.arcs.push({ index, t: 0, jitter: f.rng() });
  f.floaters.push({ text: `${FERRY_ROSTER[index].role} ABOARD`, t: 0 });
  return { index, ...FERRY_ROSTER[index] };
}
export function ferryShot(f, shotName, lit = false) {
  if (f.phase !== FERRY.BOARDING) return [];
  const boarded = [];
  const own = FERRY_ROSTER.findIndex((soul, index) => soul.shot === shotName && !f.aboard.includes(index));
  const index = own >= 0 ? own : nextSoul(f)?.index;
  if (index == null) return boarded;
  boarded.push(boardSoul(f, index));
  if (lit) { const next = nextSoul(f); if (next) boarded.push(boardSoul(f, next.index)); }
  return boarded;
}
export function ferryDrain(f) {
  if (f.phase !== FERRY.BOARDING) return null;
  if (f.phaseTime <= 10) return 'saved';
  f.earlySailing = true; setPhase(f, FERRY.DEPARTING);
  return 'early';
}
