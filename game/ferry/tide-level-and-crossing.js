// Scene drivers from ferry phase: how high the molten tide
// stands, how dark the harbour falls, how far she has crossed.
import {
  BOARDING_SECONDS, DEPARTING_SECONDS, FERRY, RISING_SECONDS,
} from './ferry-phases-and-clocks.js';

export function tideLevel(ferry) {
  switch (ferry.phase) {
    case FERRY.RISING:
      return Math.min(1, ferry.phaseTime / RISING_SECONDS);
    case FERRY.BOARDING:
      return 1;
    case FERRY.DEPARTING:
      return 1 - 0.65 * Math.min(1, ferry.phaseTime / DEPARTING_SECONDS);
    case FERRY.RESULT:
      return 0.35;
    default:
      return 0;
  }
}

export function harbourDim(ferry) {
  if (ferry.phase === FERRY.RISING) {
    return Math.min(1, ferry.phaseTime / RISING_SECONDS);
  }
  if (ferry.phase === FERRY.BOARDING) return 1;
  if (ferry.phase === FERRY.DEPARTING) {
    return 1 - Math.min(1, ferry.phaseTime / DEPARTING_SECONDS);
  }
  return 0;
}

export function ferryCrossing(ferry) {
  switch (ferry.phase) {
    case FERRY.RISING:
      return 0.5 * Math.min(1, ferry.phaseTime / RISING_SECONDS);
    case FERRY.BOARDING:
      return 0.5;
    case FERRY.DEPARTING:
      return 0.5 + 0.5 * Math.min(1, ferry.phaseTime / DEPARTING_SECONDS);
    case FERRY.RESULT:
      return 1;
    default:
      return 0;
  }
}

export { BOARDING_SECONDS };
