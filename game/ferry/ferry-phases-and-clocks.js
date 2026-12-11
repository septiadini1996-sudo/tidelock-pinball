// Last Ferry phases and clocks: rising tide, thirty seconds
// of boarding, the departing sail, then the counted result.
import { seededRng } from '../replay.js';

export const FERRY = {
  IDLE: 'idle',
  PRIMED: 'primed',
  RISING: 'rising',
  BOARDING: 'boarding',
  DEPARTING: 'departing',
  RESULT: 'result',
};

export const RISING_SECONDS = 3;
export const BOARDING_SECONDS = 30;
export const DEPARTING_SECONDS = 4;
export const BALL_SAVE_SECONDS = 10;

export function createLastFerry(seed = 7) {
  return {
    phase: FERRY.IDLE,
    phaseTime: 0,
    clock: 0,
    holdAtStart: 0,
    aboard: [],
    arcs: [],
    floaters: [],
    earlySailing: false,
    settled: false,
    result: null,
    rng: seededRng(seed),
  };
}

export function setPhase(ferry, phase) {
  ferry.phase = phase;
  ferry.phaseTime = 0;
}

export function ferryActive(ferry) {
  return ferry.phase !== FERRY.IDLE;
}
