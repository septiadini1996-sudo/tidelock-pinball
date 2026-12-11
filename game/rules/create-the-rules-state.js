// The whole rules state in one object: score, hold, tide,
// letters, gate clock, orders, missions and the last ferry.
import { createMeta } from '../meta.js';
import { createLastFerry } from '../ferry.js';

export function createRules(best = 0, meta = null) {
  return {
    score: 0,
    hold: 0,
    best,
    meta: meta ?? createMeta(),
    ballNumber: 1,
    ballsTotal: 3,
    over: false,
    tide: 0,
    tidePeak: 0,
    tideFullAt: null,
    ebbAcc: 0,
    ballTierPeak: 0,
    wordBonus: 0,
    order: null,
    cargoArmed: false,
    ballSaveOverride: null,
    nudgeLimit: 3,
    stormRide: false,
    letters: { T: false, I: false, D: false, E: false },
    gateTimer: 0,
    multiball: false,
    lockCount: 0,
    now: 0,
    serveAt: -99,
    saveUsed: false,
    launchCharge: -1,
    launchAt: -99,
    tilted: false,
    nudgeTimes: [],
    spinsSinceKick: 0,
    banner: null,
    ballBanked: 0,
    shotPoints: {},
    shotCounts: {},
    drainLog: [],
    missions: { tideWords: 0, ramps: 0, locks: 0, multiballs: 0, jackpots: 0 },
    ordersDone: 0,
    lastFerry: createLastFerry(7),
  };
}

export function showBanner(rules, text, sub, seconds = 2.2) {
  rules.banner = { text, sub, until: rules.now + seconds };
}
