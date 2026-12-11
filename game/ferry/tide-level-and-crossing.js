import { BOARDING_SECONDS, DEPARTING_SECONDS, FERRY, RISING_SECONDS } from './ferry-phases-and-clocks.js';
const rise = (f) => Math.min(1, f.phaseTime / RISING_SECONDS);
const sail = (f) => Math.min(1, f.phaseTime / DEPARTING_SECONDS);
export function tideLevel(f) {
  if (f.phase === FERRY.RISING) return rise(f);
  if (f.phase === FERRY.BOARDING) return 1;
  if (f.phase === FERRY.DEPARTING) return 1 - .65 * sail(f);
  if (f.phase === FERRY.RESULT) return .35;
  return 0;
}
export function harbourDim(f) {
  if (f.phase === FERRY.RISING) return rise(f);
  if (f.phase === FERRY.BOARDING) return 1;
  if (f.phase === FERRY.DEPARTING) return 1 - sail(f);
  return 0;
}
export function ferryCrossing(f) {
  if (f.phase === FERRY.RISING) return .5 * rise(f);
  if (f.phase === FERRY.BOARDING) return .5;
  if (f.phase === FERRY.DEPARTING) return .5 + .5 * sail(f);
  if (f.phase === FERRY.RESULT) return 1;
  return 0;
}
export { BOARDING_SECONDS };
