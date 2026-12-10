// TIDELOCK rules. Two counters run the game: SCORE (banked, safe) and
// IN THE HOLD (points earned since the last bank, at risk). A FERRY RAMP shot
// banks the hold at full value; a drain keeps only 10% of it — the rest has
// DRIFTED. The TIDE GAUGE is the build-up meter: at full tide the FURNACE GATE
// opens for 20 s and the GOLD LANE pays the FURNACE JACKPOT. applyEvent turns
// physics events into points and returns hardware actions for game.js.

import { createMeta } from './meta.js';
import {
  FERRY, aboardCount, boardingLeft, createLastFerry, ferryObserve,
  ferryShot, ferryWager, updateLastFerry,
} from './lastFerry.js';

export const POINTS = {
  bumper: 100,
  sling: 50,
  laneNew: 250,
  laneLit: 100,
  tideWord: 2500,
  spinnerPass: 60,
  ramp: 1000,
  lock: 500,
  goldLane: 300,
  jackpot: 50000,
  inlane: 150,
  skillShot: 5000,
  target: 200,
  beacon: 40,
};

export const GATE_WINDOW = 20; // seconds the ferry gate stays open at full tide
export const BALL_SAVE = 8; // seconds of drain protection after each serve
export const DRAIN_KEEP = 0.1; // fraction of an unbanked hold kept at a drain

export function createRules(best = 0, savedMeta = null) {
  return {
    score: 0, // banked and safe
    hold: 0, // earned since the last bank, at risk
    best,
    meta: savedMeta ?? createMeta(), // campaign layer (game/meta.js)
    ballNumber: 1,
    ballsTotal: 3,
    over: false,
    tide: 0,
    tidePeak: 0,
    ebbAcc: 0, // seconds accumulated toward the next -1 ebb tick
    ballTierPeak: 0, // best tide tier rank reached this ball (0 SLACK, 1 RISING, 2 FULL)
    wordBonus: 0, // end-of-ball bonus earned by T-I-D-E completions this ball
    order: null, // HARBOUR ORDER chosen for this ball, or null on ball 1
    cargoArmed: false, // LOAD CARGO: the next bank pays x1.5
    ballSaveOverride: null, // LIGHT THE LAMP: ball save seconds for this ball
    nudgeLimit: 3, // RIDE THE STORM: 2 nudges tilt this ball
    stormRide: false, // RIDE THE STORM: a locked ball carries to the next ball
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
    banner: null, // { text, sub, until }
    ballBanked: 0, // hold banked during the current ball (for the drain log)
    shotPoints: {}, // display name -> gross points earned (into the hold)
    shotCounts: {}, // display name -> times hit
    drainLog: [], // newest first: { ball, where, banked, hold, kept, drifted }
    missions: { tideWords: 0, ramps: 0, locks: 0, multiballs: 0, jackpots: 0 },
    ordersDone: 0, // harbour orders worked off (a bank while an order stands)
    lastFerry: createLastFerry(7), // wizard mode (game/lastFerry.js)
  };
}

function fmt(n) {
  return Math.round(n).toLocaleString('en-US');
}

/** The tide's shot-value multiplier: SLACK 0-39 x1, RISING 40-99 x2, FULL 100 x3. */
export function tideMult(state) {
  if (state.gateTimer > 0 || state.tide >= 100) return 3;
  if (state.tide >= 40) return 2;
  return 1;
}

/** Tiered tide state for the HUD dot and the BONUS field: label + colour + xN. */
export function tideTier(state) {
  if (state.gateTimer > 0 || state.tide >= 100) return { label: 'FULL', color: '#37e0ff', mult: 3 };
  if (state.tide >= 40) return { label: 'RISING', color: '#ffd257', mult: 2 };
  return { label: 'SLACK', color: '#8fa3c8', mult: 1 };
}

/** Base shot values are multiplied by the tide tier at the moment of the shot. */
function addPoints(state, source, base) {
  const n = base * tideMult(state);
  state.hold += n;
  state.shotPoints[source] = (state.shotPoints[source] || 0) + n;
  state.shotCounts[source] = (state.shotCounts[source] || 0) + 1;
  // The same hit counts toward the career CARGO MANIFEST (game/meta.js).
  state.meta.career[source] = (state.meta.career[source] || 0) + 1;
  // While THE LAST FERRY boards, a named shot puts its soul aboard;
  // a shot lit by the open gate or a standing letter brings two.
  const lit = state.gateTimer > 0
    || (source.endsWith('-LANE') && state.letters[source[0]]);
  ferryShot(state.lastFerry, source, lit);
}

function carryPassengers(state, n) {
  state.meta.passengersTonight += n;
  state.meta.passengersTotal += n;
}

function noteTier(state) {
  state.ballTierPeak = Math.max(state.ballTierPeak, tideMult(state) - 1);
}

function showBanner(state, text, sub, seconds = 2.2) {
  state.banner = { text, sub, until: state.now + seconds };
}

export function gateIsOpen(state) {
  return state.gateTimer > 0;
}

function raiseTide(state, amount) {
  if (state.gateTimer > 0) return; // already full while the gate is open
  state.tide = Math.min(100, state.tide + amount);
  state.tidePeak = Math.max(state.tidePeak, state.tide);
  noteTier(state);
  if (state.tide >= 100) {
    state.gateTimer = GATE_WINDOW;
    showBanner(state, 'FULL TIDE!', 'THE FURNACE GATE IS OPEN — SHOOT THE GOLD LANE', 2.6);
  }
}

/** Bank the whole hold into the safe score. Returns the banked amount. */
export function bankHold(state) {
  const banked = state.cargoArmed ? Math.round(state.hold * 1.5) : state.hold;
  state.cargoArmed = false; // LOAD CARGO pays on the next bank only
  state.score += banked;
  state.ballBanked += banked;
  state.hold = 0;
  return banked;
}

/** Settle the hold at a drain: the TIDE WORD bonus is paid, 10% of the hold
 * is kept, the rest drifts, and the tide itself costs 25. Logs the ball. */
export function settleDrain(state, where) {
  const kept = Math.round(state.hold * DRAIN_KEEP);
  const drifted = state.hold - kept;
  const wordBonus = state.wordBonus;
  state.score += kept + wordBonus;
  const entry = {
    ball: state.ballNumber, where, banked: state.ballBanked, hold: state.hold,
    kept, drifted, wordBonus,
    tier: ['SLACK', 'RISING', 'FULL'][state.ballTierPeak],
    order: state.order ?? '—',
  };
  state.drainLog.unshift(entry);
  state.hold = 0;
  state.ballBanked = 0;
  state.wordBonus = 0;
  state.multiball = false;
  state.tide = Math.max(0, state.tide - 25);
  state.ballTierPeak = tideMult(state) - 1;
  // Per-ball order effects expire with the ball.
  state.cargoArmed = false;
  state.ballSaveOverride = null;
  state.nudgeLimit = 3;
  state.stormRide = false;
  state.order = null;
  return entry;
}

export function updateRules(state, dt) {
  state.now += dt;
  // THE LAST FERRY rides the same fixed-step clock: watch for the
  // priming conditions, advance the mode, and pay the settled bonus
  // into the safe score exactly once.
  const lf = state.lastFerry;
  if (ferryObserve(lf, {
    night: state.meta.night, tide: state.tide,
    ordersDone: state.ordersDone, hold: state.hold,
  })) {
    showBanner(state, 'THE LAST FERRY!', 'THE TIDE RUNS MOLTEN — BOARD HER SOULS', 3);
  }
  const ferryEvent = updateLastFerry(lf, dt);
  if (ferryEvent === 'boarding') {
    showBanner(state, 'BOARD THE LAST FERRY', 'EVERY NAMED SHOT PUTS A SOUL ABOARD', 2.6);
  } else if (ferryEvent === 'result' && !lf.settled) {
    lf.settled = true;
    state.score += lf.result.bonus;
    carryPassengers(state, lf.result.aboard);
    showBanner(state, 'THE LAST FERRY SAILED',
      `${lf.result.aboard} OF 12 ABOARD · FERRY BONUS +${fmt(lf.result.bonus)}`, 3.4);
  }
  if (state.gateTimer > 0) {
    state.gateTimer -= dt;
    if (state.gateTimer <= 0) {
      state.gateTimer = 0;
      state.tide = 55; // the tide falls once the ferry has gone
    }
  } else if (state.tide > 0) {
    // The tide ebbs while the gate is shut: -1 per 3 seconds of play.
    state.ebbAcc += dt;
    while (state.ebbAcc >= 3) {
      state.ebbAcc -= 3;
      state.tide = Math.max(0, state.tide - 1);
    }
  }
  if (state.banner && state.now > state.banner.until) state.banner = null;
}

/** Effective ball-save seconds for the current ball (LIGHT THE LAMP: 14;
 * the ledger's LONGER LAMPLIGHT upgrade raises the base 8 s to 11 s). */
export function ballSaveFor(state) {
  if (state.ballSaveOverride != null) return state.ballSaveOverride;
  return state.meta.upgrades.lamplight ? BALL_SAVE + 3 : BALL_SAVE;
}

export function onServe(state) {
  state.serveAt = state.now;
  state.saveUsed = false;
  state.tilted = false;
  state.nudgeTimes = [];
  state.launchCharge = -1;
}

export function onLaunch(state, charge) {
  state.launchCharge = charge;
  state.launchAt = state.now;
}

/** A TILT is the Nth hard nudge inside 4 s (3, or 2 on RIDE THE STORM). */
export function onNudge(state) {
  state.nudgeTimes = state.nudgeTimes.filter((t) => state.now - t < 4);
  state.nudgeTimes.push(state.now);
  if (state.nudgeTimes.length >= state.nudgeLimit) {
    state.tilted = true;
    showBanner(state, 'TILT!', 'THE TABLE GOES DARK — BALL LOST', 2);
    return true;
  }
  return false;
}

/** The cyan NOW line: the single most urgent true fact about the table. */
export function statusLine(state) {
  const lf = state.lastFerry;
  if (lf.phase === FERRY.BOARDING) {
    return `BOARD THE LAST FERRY — ${aboardCount(lf)} OF 12 ABOARD · ${Math.ceil(boardingLeft(lf))}s`;
  }
  if (lf.phase === FERRY.RISING) return 'THE MOLTEN TIDE RISES — THE LAST FERRY COMES';
  if (lf.phase === FERRY.DEPARTING) return 'THE LAST FERRY SAILS — COUNT HER SOULS';
  if (state.over) return 'GAME OVER — THE EMBERS SLEEP';
  if (state.tilted) return 'TILT — TABLE DARK, BALL LOST';
  if (state.gateTimer > 0) return `FURNACE GATE OPEN ${Math.ceil(state.gateTimer)}s — GOLD LANE LIT`;
  if (state.multiball) return 'STORM MULTIBALL — TWO BALLS LIVE';
  const save = ballSaveFor(state);
  if (state.now - state.serveAt < save && state.ballNumber > 0) {
    return `BALL SAVE ${Math.ceil(save - (state.now - state.serveAt))}s`;
  }
  if (state.lockCount === 1) return 'ONE BALL LOCKED — ONE MORE FOR STORM MULTIBALL';
  if (state.hold > 0) return `HOLD AT RISK — FERRY RAMP BANKS ${fmt(state.hold)}`;
  return 'RAISE THE TIDE — BUMPERS +6 · LANES +8';
}

/** The live arithmetic chip: what the lit shot pays, from current state. */
export function formulaLine(state) {
  const lf = state.lastFerry;
  if (lf.phase === FERRY.BOARDING || lf.phase === FERRY.DEPARTING) {
    const w = ferryWager(lf);
    return `${w.aboard} PASSENGERS × HOLD ${fmt(w.hold)} = ${fmt(w.bonus)} · ${fmt(w.atRisk)} LEFT BEHIND`;
  }
  if (state.gateTimer > 0) {
    const pay = POINTS.jackpot * tideMult(state);
    return `GOLD LANE ${fmt(POINTS.jackpot)} × TIDE FULL x${tideMult(state)} = ${fmt(pay)} · INTO THE HOLD`;
  }
  if (state.hold > 0) {
    return `FERRY RAMP BANKS ${fmt(state.hold)} → SCORE · A DRAIN KEEPS ONLY ${fmt(state.hold * DRAIN_KEEP)}`;
  }
  const t = tideTier(state);
  return `SHOTS PAY BASE × TIDE TIER — NOW ${t.label} x${t.mult} · BUOY ${fmt(POINTS.bumper * t.mult)}`;
}

const LANE_LETTER = { laneT: 'T', laneI: 'I', laneD: 'D', laneE: 'E' };
const LANE_NAME = { laneT: 'T-LANE', laneI: 'I-LANE', laneD: 'D-LANE', laneE: 'E-LANE' };

export function applyEvent(state, ev, actions) {
  if (state.over) return;
  switch (ev.type) {
    case 'bumper':
      addPoints(state, 'BUOY BUMPERS', POINTS.bumper);
      raiseTide(state, 6);
      break;
    case 'slingL':
    case 'slingR':
      addPoints(state, 'SLINGSHOTS', POINTS.sling);
      raiseTide(state, 1);
      break;
    case 'target':
      addPoints(state, 'WHARF TARGETS', POINTS.target);
      raiseTide(state, 5);
      break;
    case 'beacon':
      addPoints(state, 'HARBOUR BEACON', POINTS.beacon);
      raiseTide(state, 1);
      break;
    case 'sensor':
      applySensor(state, ev, actions);
      break;
    case 'rampDone': {
      addPoints(state, 'FERRY RAMP', POINTS.ramp);
      state.missions.ramps += 1;
      if (state.order) state.ordersDone += 1; // the standing order is worked off
      carryPassengers(state, 5); // a banked hold sends the ferry out loaded
      raiseTide(state, 10);
      const banked = bankHold(state);
      showBanner(state, 'HOLD BANKED!', `FERRY RAMP BANKED +${fmt(banked)}`, 1.8);
      break;
    }
    default:
      break;
  }
}

function applySensor(state, ev, actions) {
  const letter = LANE_LETTER[ev.id];
  if (letter) {
    if (state.launchCharge >= 0.42 && state.launchCharge <= 0.58 && state.now - state.launchAt < 3.5) {
      addPoints(state, 'SKILL SHOT', POINTS.skillShot);
      showBanner(state, 'SKILL SHOT!', `+${fmt(POINTS.skillShot)} INTO THE HOLD`, 1.8);
      state.launchCharge = -1;
    }
    if (!state.letters[letter]) {
      state.letters[letter] = true;
      // GILDED LANES (harbour ledger): new letters pay 400 instead of 250.
      addPoints(state, LANE_NAME[ev.id], state.meta.upgrades.gilded ? 400 : POINTS.laneNew);
      raiseTide(state, 8);
      if (Object.values(state.letters).every(Boolean)) {
        state.letters = { T: false, I: false, D: false, E: false };
        addPoints(state, 'TIDE WORD', POINTS.tideWord);
        state.wordBonus += 5000; // a TIDE completion banks a fixed end-of-ball bonus
        state.missions.tideWords += 1;
        raiseTide(state, 25);
        showBanner(state, 'TIDE COMPLETE!', '+5,000 END-OF-BALL BONUS', 2);
      }
    } else {
      addPoints(state, LANE_NAME[ev.id], POINTS.laneLit);
      raiseTide(state, 3);
    }
    return;
  }
  switch (ev.id) {
    case 'spinner':
      addPoints(state, 'PROPELLER', POINTS.spinnerPass);
      state.spinsSinceKick += 6;
      raiseTide(state, 2);
      if (state.spinsSinceKick >= 10) actions.push({ action: 'armKickback' });
      break;
    case 'goldLane':
      if (gateIsOpen(state)) {
        const pay = POINTS.jackpot * tideMult(state); // FULL tide pays x3
        addPoints(state, 'FURNACE JACKPOT', pay);
        state.missions.jackpots += 1;
        carryPassengers(state, 15); // the jackpot sailing takes a full deck
        state.gateTimer = 0;
        state.tide = 35;
        showBanner(state, 'FURNACE JACKPOT!', `+${fmt(pay)} INTO THE HOLD`, 3.2);
      } else {
        addPoints(state, 'GOLD LANE', POINTS.goldLane);
        raiseTide(state, 4);
      }
      break;
    case 'lock': {
      const speed = Math.hypot(ev.ball.vx, ev.ball.vy);
      if (!state.multiball && speed < 320) {
        addPoints(state, 'BALL LOCK', POINTS.lock);
        state.missions.locks += 1;
        if (state.lockCount === 0) {
          state.lockCount = 1;
          actions.push({ action: 'holdBall', ball: ev.ball }, { action: 'serve' });
          showBanner(state, 'BALL LOCKED', 'ONE MORE LOCK STARTS STORM MULTIBALL', 2);
        } else {
          state.lockCount = 0;
          state.multiball = true;
          state.missions.multiballs += 1;
          actions.push({ action: 'startMultiball', ball: ev.ball });
          showBanner(state, 'STORM MULTIBALL!', 'TWO BALLS ON THE TABLE', 2.4);
        }
      }
      break;
    }
    case 'kickback':
      state.shotCounts['HARBOUR WALL'] = (state.shotCounts['HARBOUR WALL'] || 0) + 1;
      state.meta.career['HARBOUR WALL'] = (state.meta.career['HARBOUR WALL'] || 0) + 1;
      actions.push({ action: 'kickback', ball: ev.ball });
      break;
    case 'inlaneL':
    case 'inlaneR':
      addPoints(state, 'WHARF INLANES', POINTS.inlane);
      break;
    default:
      break;
  }
}
