import { BOARDING_SECONDS, DEPARTING_SECONDS, FERRY, RISING_SECONDS, setPhase } from './ferry-phases-and-clocks.js';
import { aboardCount } from './who-is-aboard-and-who-waits.js';
import { ferryWager } from './the-ferry-wager-arithmetic.js';
export function ferryObserve(f, state) {
  if (f.phase !== FERRY.IDLE) return false;
  if (state.night < 5 || state.tide < 100 || state.ordersDone < 3) return false;
  f.holdAtStart = Math.max(0, Math.round(state.hold)); setPhase(f, FERRY.PRIMED);
  return true;
}
export function settleFerry(f) {
  const w = ferryWager(f);
  f.result = { aboard: w.aboard, bonus: w.bonus, leftBehind: w.atRisk, early: f.earlySailing };
  setPhase(f, FERRY.RESULT);
}
export function updateLastFerry(f, dt) {
  if (f.phase === FERRY.IDLE) return null;
  f.clock += dt; f.phaseTime += dt;
  for (const arc of f.arcs) arc.t += dt / .6;
  f.arcs = f.arcs.filter((arc) => arc.t < 1);
  for (const floater of f.floaters) floater.t += dt / 1.6;
  f.floaters = f.floaters.filter((floater) => floater.t < 1);
  if (f.phase === FERRY.PRIMED) { setPhase(f, FERRY.RISING); return 'rising'; }
  if (f.phase === FERRY.RISING && f.phaseTime >= RISING_SECONDS) { setPhase(f, FERRY.BOARDING); return 'boarding'; }
  if (f.phase === FERRY.BOARDING && (f.phaseTime >= BOARDING_SECONDS || aboardCount(f) >= 12)) {
    setPhase(f, FERRY.DEPARTING); return 'departing';
  }
  if (f.phase === FERRY.DEPARTING && f.phaseTime >= DEPARTING_SECONDS) { settleFerry(f); return 'result'; }
  return null;
}
