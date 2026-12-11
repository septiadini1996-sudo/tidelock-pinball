// Watching for the sailing conditions and advancing the ferry
// clock: night five, full tide, three orders done, then she
// rises, boards for thirty seconds, and sails.
import {
  BOARDING_SECONDS, DEPARTING_SECONDS, FERRY, RISING_SECONDS, setPhase,
} from './ferry-phases-and-clocks.js';
import { aboardCount } from './who-is-aboard-and-who-waits.js';
import { ferryWager } from './the-ferry-wager-arithmetic.js';

export function ferryObserve(ferry, state) {
  if (ferry.phase !== FERRY.IDLE) return false;
  if (state.night < 5 || state.tide < 100 || state.ordersDone < 3) return false;
  ferry.holdAtStart = Math.max(0, Math.round(state.hold));
  setPhase(ferry, FERRY.PRIMED);
  return true;
}

export function settleFerry(ferry) {
  const wager = ferryWager(ferry);
  ferry.result = {
    aboard: wager.aboard,
    bonus: wager.bonus,
    leftBehind: wager.atRisk,
    early: ferry.earlySailing,
  };
  setPhase(ferry, FERRY.RESULT);
}

export function updateLastFerry(ferry, dt) {
  if (ferry.phase === FERRY.IDLE) return null;
  ferry.clock += dt;
  ferry.phaseTime += dt;
  for (const arc of ferry.arcs) arc.t += dt / 0.6;
  ferry.arcs = ferry.arcs.filter((arc) => arc.t < 1);
  for (const floater of ferry.floaters) floater.t += dt / 1.6;
  ferry.floaters = ferry.floaters.filter((floater) => floater.t < 1);
  switch (ferry.phase) {
    case FERRY.PRIMED:
      setPhase(ferry, FERRY.RISING);
      return 'rising';
    case FERRY.RISING:
      if (ferry.phaseTime >= RISING_SECONDS) {
        setPhase(ferry, FERRY.BOARDING);
        return 'boarding';
      }
      return null;
    case FERRY.BOARDING:
      if (ferry.phaseTime >= BOARDING_SECONDS || aboardCount(ferry) >= 12) {
        setPhase(ferry, FERRY.DEPARTING);
        return 'departing';
      }
      return null;
    case FERRY.DEPARTING:
      if (ferry.phaseTime >= DEPARTING_SECONDS) {
        settleFerry(ferry);
        return 'result';
      }
      return null;
    default:
      return null;
  }
}
