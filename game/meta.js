// EMBERTIDE campaign: cargo catalogue, five nights, upgrades.
export {
  CARGO_CATEGORIES, MARKS_TOTAL, PIECES_TOTAL,
} from './meta/cargo-catalogue-of-48-pieces.js';
export {
  NIGHT_TARGETS, NIGHTS_TOTAL, nightTarget, nightTargetMet,
} from './meta/five-nights-of-targets.js';
export { UPGRADES, buyUpgrade } from './meta/ledger-upgrades-for-marks.js';
export {
  applyNightAdvance, createMeta, reviveMeta,
} from './meta/career-state-create-and-revive.js';
export { manifestProgress, marksBalance } from './manifest.js';
