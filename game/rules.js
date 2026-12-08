// TIDELOCK rules. Two counters run the game: SCORE (banked, safe) and
// IN THE HOLD (points earned since the last bank, at risk). A FERRY RAMP shot
// banks the hold at full value; a drain keeps only 10% of it — the rest has
// DRIFTED. The TIDE GAUGE is the build-up meter: at full tide the FERRY GATE
// opens for 20 s and the GOLD LANE pays the HARBOUR JACKPOT. applyEvent turns
// physics events into points and returns hardware actions for game.js.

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
};

export const GATE_WINDOW = 20; // seconds the ferry gate stays open at full tide
export const BALL_SAVE = 8; // seconds of drain protection after each serve
export const DRAIN_KEEP = 0.1; // fraction of an unbanked hold kept at a drain

export function createRules(best = 0) {
  return {
    score: 0, // banked and safe
    hold: 0, // earned since the last bank, at risk
    best,
    ballNumber: 1,
    ballsTotal: 3,
    over: false,
    tide: 0,
    tidePeak: 0,
    letters: { T: false, I: false, D: false, E: false },
    multiplier: 1,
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
  };
}

function fmt(n) {
  return Math.round(n).toLocaleString('en-US');
}

function addPoints(state, source, n) {
  state.hold += n;
  state.shotPoints[source] = (state.shotPoints[source] || 0) + n;
  state.shotCounts[source] = (state.shotCounts[source] || 0) + 1;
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
  if (state.tide >= 100) {
    state.gateTimer = GATE_WINDOW;
    showBanner(state, 'FULL TIDE!', 'THE FERRY GATE IS OPEN — SHOOT THE GOLD LANE', 2.6);
  }
}

/** Bank the whole hold into the safe score. Returns the banked amount. */
export function bankHold(state) {
  const banked = state.hold;
  state.score += banked;
  state.ballBanked += banked;
  state.hold = 0;
  return banked;
}

/** Settle the hold at a drain: 10% is kept, the rest drifts. Logs the ball. */
export function settleDrain(state, where) {
  const kept = Math.round(state.hold * DRAIN_KEEP);
  const drifted = state.hold - kept;
  state.score += kept;
  const entry = {
    ball: state.ballNumber, where, banked: state.ballBanked, hold: state.hold, kept, drifted,
  };
  state.drainLog.unshift(entry);
  state.hold = 0;
  state.ballBanked = 0;
  state.multiball = false;
  return entry;
}

export function updateRules(state, dt) {
  state.now += dt;
  if (state.gateTimer > 0) {
    state.gateTimer -= dt;
    if (state.gateTimer <= 0) {
      state.gateTimer = 0;
      state.tide = 55; // the tide falls once the ferry has gone
    }
  }
  if (state.banner && state.now > state.banner.until) state.banner = null;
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

/** Third hard nudge inside 4 s is a TILT: the ball is lost, flippers dead. */
export function onNudge(state) {
  state.nudgeTimes = state.nudgeTimes.filter((t) => state.now - t < 4);
  state.nudgeTimes.push(state.now);
  if (state.nudgeTimes.length >= 3) {
    state.tilted = true;
    showBanner(state, 'TILT!', 'THE TABLE GOES DARK — BALL LOST', 2);
    return true;
  }
  return false;
}

/** Tiered tide state for the HUD dot: label + colour. */
export function tideTier(state) {
  if (state.gateTimer > 0) return { label: 'FULL TIDE', color: '#37e0ff' };
  if (state.tide >= 70) return { label: 'HIGH WATER', color: '#ffb340' };
  if (state.tide >= 35) return { label: 'RISING', color: '#ffd257' };
  return { label: 'LOW WATER', color: '#8fa3c8' };
}

/** The cyan NOW line: the single most urgent true fact about the table. */
export function statusLine(state) {
  if (state.over) return 'GAME OVER — THE HARBOUR SLEEPS';
  if (state.tilted) return 'TILT — TABLE DARK, BALL LOST';
  if (state.gateTimer > 0) return `FERRY GATE OPEN ${Math.ceil(state.gateTimer)}s — GOLD LANE LIT`;
  if (state.multiball) return 'STORM MULTIBALL — TWO BALLS LIVE';
  if (state.now - state.serveAt < BALL_SAVE && state.ballNumber > 0) {
    return `BALL SAVE ${Math.ceil(BALL_SAVE - (state.now - state.serveAt))}s`;
  }
  if (state.lockCount === 1) return 'ONE BALL LOCKED — ONE MORE FOR STORM MULTIBALL';
  if (state.hold > 0) return `HOLD AT RISK — FERRY RAMP BANKS ${fmt(state.hold)}`;
  return 'RAISE THE TIDE — BUMPERS +6 · LANES +8';
}

/** The live arithmetic chip: what the lit shot pays, from current state. */
export function formulaLine(state) {
  if (state.gateTimer > 0) {
    return `GOLD LANE ${fmt(POINTS.jackpot)} × MULTIPLIER x${state.multiplier} = ${fmt(POINTS.jackpot * state.multiplier)} · INTO THE HOLD`;
  }
  if (state.hold > 0) {
    return `FERRY RAMP BANKS ${fmt(state.hold)} → SCORE · A DRAIN KEEPS ONLY ${fmt(state.hold * DRAIN_KEEP)}`;
  }
  return `BUOY ${fmt(POINTS.bumper)} · LANE ${fmt(POINTS.laneNew)} · SPINNER ${fmt(POINTS.spinnerPass)} → RAISE THE TIDE`;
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
    case 'sensor':
      applySensor(state, ev, actions);
      break;
    case 'rampDone': {
      addPoints(state, 'FERRY RAMP', POINTS.ramp);
      state.missions.ramps += 1;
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
      addPoints(state, LANE_NAME[ev.id], POINTS.laneNew);
      raiseTide(state, 8);
      if (Object.values(state.letters).every(Boolean)) {
        state.letters = { T: false, I: false, D: false, E: false };
        addPoints(state, 'TIDE WORD', POINTS.tideWord);
        state.multiplier = Math.min(5, state.multiplier + 1);
        state.missions.tideWords += 1;
        raiseTide(state, 25);
        showBanner(state, 'TIDE COMPLETE!', `MULTIPLIER x${state.multiplier}`, 2);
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
        const pay = POINTS.jackpot * state.multiplier;
        addPoints(state, 'HARBOUR JACKPOT', pay);
        state.missions.jackpots += 1;
        state.gateTimer = 0;
        state.tide = 35;
        showBanner(state, 'HARBOUR JACKPOT!', `+${fmt(pay)} INTO THE HOLD`, 3.2);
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
