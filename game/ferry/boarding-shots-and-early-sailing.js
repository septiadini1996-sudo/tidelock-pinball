// Boarding: a named shot puts its soul aboard, a lit shot
// brings the next waiting soul too. A drain inside ten seconds
// is saved; later, she sails early with who she has.
import { FERRY, setPhase } from './ferry-phases-and-clocks.js';
import { FERRY_ROSTER } from './twelve-souls-on-the-roster.js';
import { nextSoul } from './who-is-aboard-and-who-waits.js';

function boardSoul(ferry, index) {
  ferry.aboard.push(index);
  ferry.arcs.push({ index, t: 0, jitter: ferry.rng() });
  ferry.floaters.push({ text: `${FERRY_ROSTER[index].role} ABOARD`, t: 0 });
  return { index, ...FERRY_ROSTER[index] };
}

export function ferryShot(ferry, shotName, lit = false) {
  if (ferry.phase !== FERRY.BOARDING) return [];
  const boarded = [];
  const own = FERRY_ROSTER.findIndex(
    (soul, index) => soul.shot === shotName && !ferry.aboard.includes(index),
  );
  const index = own >= 0 ? own : nextSoul(ferry)?.index;
  if (index == null) return boarded;
  boarded.push(boardSoul(ferry, index));
  if (lit) {
    const next = nextSoul(ferry);
    if (next) boarded.push(boardSoul(ferry, next.index));
  }
  return boarded;
}

export function ferryDrain(ferry) {
  if (ferry.phase !== FERRY.BOARDING) return null;
  if (ferry.phaseTime <= 10) return 'saved';
  ferry.earlySailing = true;
  setPhase(ferry, FERRY.DEPARTING);
  return 'early';
}
