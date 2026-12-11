// The ferry wager: every soul aboard pays the whole starting
// hold again; every soul left behind leaves it on the quay.
import { aboardCount } from './who-is-aboard-and-who-waits.js';
import { BOARDING_SECONDS, FERRY } from './ferry-phases-and-clocks.js';

export function ferryWager(ferry) {
  const aboard = aboardCount(ferry);
  return {
    hold: ferry.holdAtStart,
    aboard,
    waiting: 12 - aboard,
    bonus: ferry.holdAtStart * aboard,
    atRisk: ferry.holdAtStart * (12 - aboard),
  };
}

export function boardingLeft(ferry) {
  if (ferry.phase !== FERRY.BOARDING) return 0;
  return Math.max(0, BOARDING_SECONDS - ferry.phaseTime);
}
