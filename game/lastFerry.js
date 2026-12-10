// THE LAST FERRY — wizard mode logic (variant I.4, rebuilt staged:
// parts 1 logic + 5 score first, verified before any visual work).
//
// Pure state machine, no DOM, no rendering. The harbour's last ferry
// only sails on the fifth night, at full ember tide, after three
// furnace orders have been worked off. When she primes, the molten
// tide rises for 3 s, then boarding opens for 30 s: every named shot
// puts one manifest soul aboard (a lit shot puts two), and the wager
// is the hold frozen at mode start, paid once per passenger aboard.
// Souls left on the quay are lost points, printed live. The first
// 10 s of boarding carry a ball save; a drain after that sails her
// early. Departure takes 4 s, then the result settles exactly once.
//
// All timers run on the fixed-step rules clock (updateLastFerry is
// called with the same dt as updateRules), and the only randomness
// is a seeded generator used for arc jitter, so a scripted replay
// lands on identical state — the selftest proves it.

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
export const PASSENGER_TOTAL = 12;

/** The twelve manifest souls, in manifest order, each booked against
 * the named shot that puts them aboard. Names and trades match the
 * passenger manifest the result frame prints (game/panels.js). */
export const FERRY_ROSTER = [
  { name: 'MARA VANE', role: 'TEA MERCHANT', shot: 'BUOY BUMPERS' },
  { name: 'TOMAS REED', role: 'ROPE MAKER', shot: 'SLINGSHOTS' },
  { name: 'INES HALD', role: 'LAMP KEEPER', shot: 'HARBOUR BEACON' },
  { name: 'PIETER LUND', role: 'CHART SELLER', shot: 'PROPELLER' },
  { name: 'ANNA KOVAC', role: 'BELL FOUNDER', shot: 'FERRY RAMP' },
  { name: 'JONAS PIKE', role: 'SAIL MAKER', shot: 'TIDE WORD' },
  { name: 'GRETA MOSS', role: 'BRINE COOPER', shot: 'WHARF TARGETS' },
  { name: 'ELIAS VORN', role: 'COMPASS SMITH', shot: 'T-LANE' },
  { name: 'RUTH HARROW', role: 'CHAIN SMITH', shot: 'BALL LOCK' },
  { name: 'NILS BERG', role: 'FLAG SEWER', shot: 'SKILL SHOT' },
  { name: 'SARA LIND', role: 'FISH MONGER', shot: 'WHARF INLANES' },
  { name: 'OTTO FENN', role: 'MAIL CLERK', shot: 'GOLD LANE' },
];

/** Seeded generator (mulberry32): same seed, same stream, always. */
function seededRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createLastFerry(seed = 7) {
  return {
    phase: FERRY.IDLE,
    phaseTime: 0, // seconds spent in the current phase
    clock: 0, // seconds since the mode primed (visual phase source)
    holdAtStart: 0, // the wager: hold frozen the moment she primes
    aboard: [], // roster indexes already on deck, in boarding order
    arcs: [], // souls mid-leap: { index, t, jitter }
    floaters: [], // floating "ROLE ABOARD" lines: { text, t }
    earlySailing: false, // a late drain cut boarding short
    settled: false, // the bonus has been paid into the score
    result: null, // { aboard, bonus, leftBehind } once RESULT lands
    rng: seededRng(seed),
  };
}

/** Is the mode on screen at all (anything past IDLE)? */
export function ferryActive(lf) {
  return lf.phase !== FERRY.IDLE;
}

export function aboardCount(lf) {
  return lf.aboard.length;
}

export function waitingSouls(lf) {
  return FERRY_ROSTER.filter((_, i) => !lf.aboard.includes(i));
}

/** The next soul the quay expects, or null when the deck is full. */
export function nextSoul(lf) {
  const i = FERRY_ROSTER.findIndex((_, idx) => !lf.aboard.includes(idx));
  return i < 0 ? null : { index: i, ...FERRY_ROSTER[i] };
}

/** Live wager arithmetic, true at every instant of the mode. */
export function ferryWager(lf) {
  const aboard = aboardCount(lf);
  return {
    hold: lf.holdAtStart,
    aboard,
    waiting: PASSENGER_TOTAL - aboard,
    bonus: lf.holdAtStart * aboard,
    atRisk: lf.holdAtStart * (PASSENGER_TOTAL - aboard),
  };
}

/** Seconds left on the boarding clock (0 outside BOARDING). */
export function boardingLeft(lf) {
  if (lf.phase !== FERRY.BOARDING) return 0;
  return Math.max(0, BOARDING_SECONDS - lf.phaseTime);
}

/** Liquid-tide level 0..1: climbs through RISING, stands full while
 * boarding, ebbs back as she departs. The renderer paints from this
 * number alone, so the flood is state, never decoration. */
export function tideLevel(lf) {
  switch (lf.phase) {
    case FERRY.RISING: return Math.min(1, lf.phaseTime / RISING_SECONDS);
    case FERRY.BOARDING: return 1;
    case FERRY.DEPARTING: return 1 - 0.65 * Math.min(1, lf.phaseTime / DEPARTING_SECONDS);
    case FERRY.RESULT: return 0.35;
    default: return 0;
  }
}

/** How far the harbour lights dim while the tide rises (0..1). */
export function harbourDim(lf) {
  if (lf.phase === FERRY.RISING) return Math.min(1, lf.phaseTime / RISING_SECONDS);
  if (lf.phase === FERRY.BOARDING) return 1;
  if (lf.phase === FERRY.DEPARTING) return 1 - Math.min(1, lf.phaseTime / DEPARTING_SECONDS);
  return 0;
}

/** Ferry crossing progress 0..1 across the back of the table:
 * she slides in during RISING, holds centre while boarding (the
 * screenshot moment), and sails off through DEPARTING. */
export function ferryCrossing(lf) {
  switch (lf.phase) {
    case FERRY.RISING: return 0.5 * Math.min(1, lf.phaseTime / RISING_SECONDS);
    case FERRY.BOARDING: return 0.5;
    case FERRY.DEPARTING: return 0.5 + 0.5 * Math.min(1, lf.phaseTime / DEPARTING_SECONDS);
    case FERRY.RESULT: return 1;
    default: return 0;
  }
}

function enterPhase(lf, phase) {
  lf.phase = phase;
  lf.phaseTime = 0;
}

/** Watch the table for the priming conditions. Called every rules
 * step with the live facts; primes exactly once per game. Returns
 * true on the step she primes. */
export function ferryObserve(lf, facts) {
  if (lf.phase !== FERRY.IDLE) return false;
  const ready = facts.night >= 5 && facts.tide >= 100 && facts.ordersDone >= 3;
  if (!ready) return false;
  lf.holdAtStart = Math.max(0, Math.round(facts.hold));
  enterPhase(lf, FERRY.PRIMED);
  return true;
}

function settle(lf) {
  const wager = ferryWager(lf);
  lf.result = {
    aboard: wager.aboard,
    bonus: wager.bonus,
    leftBehind: wager.atRisk,
    early: lf.earlySailing,
  };
  enterPhase(lf, FERRY.RESULT);
}

/** Advance the mode by one fixed step. Returns event strings the
 * caller may announce ('rising', 'boarding', 'departing', 'result'). */
export function updateLastFerry(lf, dt) {
  if (lf.phase === FERRY.IDLE) return null;
  lf.clock += dt;
  lf.phaseTime += dt;
  for (const arc of lf.arcs) arc.t += dt / 0.6; // a 0.6 s leap aboard
  lf.arcs = lf.arcs.filter((arc) => arc.t < 1);
  for (const floater of lf.floaters) floater.t += dt / 1.6;
  lf.floaters = lf.floaters.filter((floater) => floater.t < 1);

  switch (lf.phase) {
    case FERRY.PRIMED:
      enterPhase(lf, FERRY.RISING);
      return 'rising';
    case FERRY.RISING:
      if (lf.phaseTime >= RISING_SECONDS) {
        enterPhase(lf, FERRY.BOARDING);
        return 'boarding';
      }
      return null;
    case FERRY.BOARDING:
      if (lf.phaseTime >= BOARDING_SECONDS || aboardCount(lf) >= PASSENGER_TOTAL) {
        enterPhase(lf, FERRY.DEPARTING);
        return 'departing';
      }
      return null;
    case FERRY.DEPARTING:
      if (lf.phaseTime >= DEPARTING_SECONDS) {
        settle(lf);
        return 'result';
      }
      return null;
    default:
      return null;
  }
}

function boardOne(lf, index) {
  lf.aboard.push(index);
  lf.arcs.push({ index, t: 0, jitter: lf.rng() });
  lf.floaters.push({ text: `${FERRY_ROSTER[index].role} ABOARD`, t: 0 });
  return { index, ...FERRY_ROSTER[index] };
}

/** A named shot lands while boarding: the soul booked against that
 * shot comes aboard (or the next waiting soul, if theirs already
 * sailed); a lit shot brings one more soul with them. Returns the
 * souls who boarded on this hit, in order. */
export function ferryShot(lf, shotName, lit = false) {
  if (lf.phase !== FERRY.BOARDING) return [];
  const boarded = [];
  const booked = FERRY_ROSTER.findIndex(
    (soul, i) => soul.shot === shotName && !lf.aboard.includes(i),
  );
  const first = booked >= 0 ? booked : nextSoul(lf)?.index;
  if (first == null) return boarded;
  boarded.push(boardOne(lf, first));
  if (lit) {
    const extra = nextSoul(lf);
    if (extra) boarded.push(boardOne(lf, extra.index));
  }
  return boarded;
}

/** The ball drains during the mode. Inside the first 10 s of
 * boarding the ferry herself saves it; after that she sails early.
 * Returns 'saved', 'early', or null when the drain is ordinary. */
export function ferryDrain(lf) {
  if (lf.phase !== FERRY.BOARDING) return null;
  if (lf.phaseTime <= BALL_SAVE_SECONDS) return 'saved';
  lf.earlySailing = true;
  enterPhase(lf, FERRY.DEPARTING);
  return 'early';
}

/** Stage the mode deterministically for the dossier hooks: boarding
 * at a chosen second with a chosen number already aboard. This is
 * the same state real play reaches — only the clock is posed. */
export function stageLastFerry(lf, { hold = 48300, aboard = 6, boardingSecond = 12 } = {}) {
  lf.holdAtStart = hold;
  lf.aboard = [];
  lf.arcs = [];
  lf.floaters = [];
  lf.earlySailing = false;
  lf.settled = false;
  lf.result = null;
  for (let i = 0; i < Math.min(aboard, PASSENGER_TOTAL); i += 1) lf.aboard.push(i);
  lf.clock = RISING_SECONDS + boardingSecond;
  enterPhase(lf, FERRY.BOARDING);
  lf.phaseTime = boardingSecond;
  // The most recent soul is still mid-leap, floater standing, so the
  // staged frame shows boarding happening, not already done.
  if (aboard > 0) {
    lf.arcs.push({ index: aboard - 1, t: 0.45, jitter: 0.5 });
    lf.floaters.push({ text: `${FERRY_ROSTER[aboard - 1].role} ABOARD`, t: 0.25 });
  }
  return lf;
}

/** Stage the settled result (ferry sailed, stamps ready). */
export function stageLastFerryResult(lf, { hold = 48300, aboard = 9 } = {}) {
  stageLastFerry(lf, { hold, aboard, boardingSecond: BOARDING_SECONDS });
  lf.arcs = [];
  lf.floaters = [];
  settle(lf);
  lf.phaseTime = 1;
  return lf;
}
