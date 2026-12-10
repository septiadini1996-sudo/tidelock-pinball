// TIDELOCK meta systems — the campaign layer that runs across games:
// the CARGO MANIFEST (48 collectable harbour pieces in 12 categories,
// each earned by real hits on a named shot, each carrying harbour
// marks), FERRY PASSENGERS (souls carried by real banks and jackpots),
// HARBOUR NIGHTS (a 5-night campaign advanced by banked-score targets)
// and THE HARBOUR LEDGER (marks spent on upgrades that change the
// rules). Pure data and pure functions of the counters rules.js keeps —
// no DOM — so the headless selftest exercises the same code the
// browser plays with. Every number a frame prints comes from here.

/** One category: the shot source whose hits load it, and its four
 * pieces. `need` is the cumulative career hit count that loads the
 * piece; `marks` is the harbour marks the piece carries. */
function cat(name, sources, pieces) {
  return { name, sources, pieces: pieces.map(([pname, marks, need]) => ({ name: pname, marks, need })) };
}

export const CARGO_CATEGORIES = [
  cat('TEA CRATES', ['BUOY BUMPERS'], [
    ['DARJEELING CHEST', 2, 60], ['ASSAM STRONGBOX', 3, 150], ['KEEMUN CASKET', 3, 260], ['OOLONG BUNDLE', 4, 380],
  ]),
  cat('ROPE COILS', ['SLINGSHOTS'], [
    ['TARRED HEMP COIL', 2, 30], ['MANILA SPOOL', 3, 80], ['DOCKLINE RING', 3, 140], ['MOORING BRAID', 4, 210],
  ]),
  cat('LAMP OIL', ['HARBOUR BEACON'], [
    ['WHALE OIL TIN', 2, 8], ['KEROSENE CAN', 3, 20], ['WICK TRIMMER KIT', 3, 36], ['STORM LAMP FLASK', 4, 55],
  ]),
  cat('CHART TUBES', ['PROPELLER'], [
    ['HARBOUR CHART', 2, 25], ['TIDE TABLE SCROLL', 3, 60], ['CHANNEL SURVEY', 3, 105], ['ADMIRALTY MAP', 4, 160],
  ]),
  cat('FERRY BELLS', ['FERRY RAMP'], [
    ['DEPARTURE BELL', 2, 2], ['FOG BELL', 3, 5], ['GANGWAY BELL', 3, 8], ["CAPTAIN'S BELL", 4, 12],
  ]),
  cat('SAILCLOTH', ['TIDE WORD'], [
    ['CANVAS BOLT', 2, 1], ['SPINNAKER PANEL', 3, 2], ['STORM SAIL PATCH', 3, 4], ['MAINSAIL LENGTH', 4, 6],
  ]),
  cat('BRINE BARRELS', ['WHARF TARGETS'], [
    ['SALT PORK CASK', 2, 4], ['PICKLE BARREL', 3, 10], ['BRINE TUB', 3, 17], ['HERRING KEG', 4, 26],
  ]),
  cat('COMPASS PARTS', ['T-LANE', 'I-LANE', 'D-LANE', 'E-LANE'], [
    ['NEEDLE AND PIVOT', 2, 15], ['CARD RING', 3, 35], ['GIMBAL MOUNT', 3, 60], ['LODESTONE BOX', 4, 90],
  ]),
  cat('ANCHOR CHAIN', ['BALL LOCK'], [
    ['STUD LINK', 2, 1], ['SHACKLE PAIR', 3, 2], ['SWIVEL HOOK', 3, 4], ['CHAIN LENGTH', 4, 6],
  ]),
  cat('SIGNAL FLAGS', ['SKILL SHOT'], [
    ['STORM CONE', 2, 1], ['PILOT ENSIGN', 3, 2], ['QUARANTINE FLAG', 3, 4], ['HARBOUR PENNANT', 4, 6],
  ]),
  cat('DRIED FISH', ['WHARF INLANES'], [
    ['COD STRINGS', 2, 15], ['SALT HERRING NET', 3, 40], ['SMOKED EEL BUNDLE', 3, 70], ['STOCKFISH RACK', 4, 105],
  ]),
  cat('MAIL SACKS', ['GOLD LANE'], [
    ['LETTER POUCH', 2, 6], ['PARCEL SACK', 3, 15], ['DISPATCH BAG', 3, 28], ['CONSULAR MAIL', 4, 45],
  ]),
];

export const PIECES_TOTAL = CARGO_CATEGORIES.reduce((n, c) => n + c.pieces.length, 0); // 48
export const MARKS_TOTAL = CARGO_CATEGORIES.reduce((n, c) => n + c.pieces.reduce((m, p) => m + p.marks, 0), 0); // 144

/** Banked-score target for each harbour night (index night-1). */
export const NIGHT_TARGETS = [50000, 100000, 175000, 250000, 350000];
export const NIGHTS_TOTAL = NIGHT_TARGETS.length; // 5

export function nightTarget(night) {
  return NIGHT_TARGETS[Math.min(Math.max(night, 1), NIGHTS_TOTAL) - 1];
}

/** The ledger's stock: permanent upgrades bought with harbour marks.
 * Each one changes a rule the game actually plays by (see rules.js
 * ballSaveFor / lane values and game.js kickback arming). */
export const UPGRADES = [
  { id: 'lamplight', name: 'LONGER LAMPLIGHT', cost: 30, desc: 'BALL SAVE 8s → 11s, EVERY BALL' },
  { id: 'kickback', name: 'TWIN KICKBACK', cost: 40, desc: 'HARBOUR WALL RE-ARMS WITH 2 SAVES' },
  { id: 'gilded', name: 'GILDED LANES', cost: 50, desc: 'NEW T-I-D-E LETTERS PAY 400, NOT 250' },
];

export function createMeta() {
  return {
    career: {}, // shot display name -> career hit count (drives the manifest)
    night: 1,
    pendingAdvance: false, // last game met its night target; applied at next start
    marksSpent: 0,
    upgrades: { lamplight: false, kickback: false, gilded: false },
    passengersTonight: 0,
    passengersTotal: 0,
    ordersDone: 0, // harbour orders completed (primes THE LAST FERRY)
    sailed: [], // souls stamped SAILED by the last ferry
  };
}

/** Merge a stored meta over fresh defaults (forward-compatible). */
export function reviveMeta(stored) {
  const m = createMeta();
  if (!stored || typeof stored !== 'object') return m;
  if (stored.career && typeof stored.career === 'object') m.career = { ...stored.career };
  if (Number.isFinite(stored.night)) m.night = Math.min(Math.max(1, stored.night), NIGHTS_TOTAL);
  if (Number.isFinite(stored.marksSpent)) m.marksSpent = Math.max(0, stored.marksSpent);
  if (Number.isFinite(stored.passengersTonight)) m.passengersTonight = Math.max(0, stored.passengersTonight);
  if (Number.isFinite(stored.passengersTotal)) m.passengersTotal = Math.max(0, stored.passengersTotal);
  if (Number.isFinite(stored.ordersDone)) m.ordersDone = Math.max(0, stored.ordersDone);
  if (Array.isArray(stored.sailed)) m.sailed = stored.sailed.filter((n) => typeof n === 'string');
  m.pendingAdvance = !!stored.pendingAdvance;
  if (stored.upgrades) for (const u of UPGRADES) m.upgrades[u.id] = !!stored.upgrades[u.id];
  return m;
}

function categoryHits(career, category) {
  return category.sources.reduce((n, s) => n + (career[s] || 0), 0);
}

/** The full manifest state derived from career hit counters. */
export function manifestProgress(career) {
  let piecesGot = 0;
  let marksGot = 0;
  const categories = CARGO_CATEGORIES.map((c) => {
    const hits = categoryHits(career, c);
    const pieces = c.pieces.map((p) => ({ ...p, got: hits >= p.need }));
    const got = pieces.filter((p) => p.got).length;
    const marks = pieces.filter((p) => p.got).reduce((m, p) => m + p.marks, 0);
    piecesGot += got;
    marksGot += marks;
    return { name: c.name, sources: c.sources, hits, pieces, got, marksGot: marks };
  });
  return { categories, piecesGot, piecesTotal: PIECES_TOTAL, marksGot, marksTotal: MARKS_TOTAL };
}

/** Spendable harbour marks: earned by loaded pieces, minus ledger spend. */
export function marksBalance(state) {
  return manifestProgress(state.meta.career).marksGot - state.meta.marksSpent;
}

/** Buy a ledger upgrade. False when owned, unknown or unaffordable. */
export function buyUpgrade(state, id) {
  const u = UPGRADES.find((x) => x.id === id);
  if (!u || state.meta.upgrades[id]) return false;
  if (marksBalance(state) < u.cost) return false;
  state.meta.marksSpent += u.cost;
  state.meta.upgrades[id] = true;
  return true;
}

/** Did the just-finished game meet the current night's target? */
export function nightTargetMet(state) {
  return state.meta.night < NIGHTS_TOTAL && state.score >= nightTarget(state.meta.night);
}

/** Apply a pending night advance (called when the next game starts):
 * the night turns and tonight's passenger count starts fresh. */
export function applyNightAdvance(state) {
  if (!state.meta.pendingAdvance) return false;
  state.meta.pendingAdvance = false;
  state.meta.night = Math.min(NIGHTS_TOTAL, state.meta.night + 1);
  state.meta.passengersTonight = 0;
  return true;
}
