import { BOARDING_SECONDS, DEPARTING_SECONDS, FERRY, RISING_SECONDS }
  from './ferry-phases-and-clocks.js';
const rise = (ferry) => Math.min(1, ferry.phaseTime / RISING_SECONDS);
const sail = (ferry) => Math.min(1, ferry.phaseTime / DEPARTING_SECONDS);
export function tideLevel(ferry) {
  if (ferry.phase === FERRY.RISING) return rise(ferry);
  if (ferry.phase === FERRY.BOARDING) return 1;
  if (ferry.phase === FERRY.DEPARTING) return 1 - 0.65 * sail(ferry);
  if (ferry.phase === FERRY.RESULT) return 0.35;
  return 0;
}
export function harbourDim(ferry) {
  if (ferry.phase === FERRY.RISING) return rise(ferry);
  if (ferry.phase === FERRY.BOARDING) return 1;
  if (ferry.phase === FERRY.DEPARTING) return 1 - sail(ferry);
  return 0;
}
export function ferryCrossing(ferry) {
  if (ferry.phase === FERRY.RISING) return 0.5 * rise(ferry);
  if (ferry.phase === FERRY.BOARDING) return 0.5;
  if (ferry.phase === FERRY.DEPARTING) return 0.5 + 0.5 * sail(ferry);
  if (ferry.phase === FERRY.RESULT) return 1;
  return 0;
}
export { BOARDING_SECONDS };
