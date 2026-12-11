import { CARGO_CATEGORIES, MARKS_TOTAL, PIECES_TOTAL }
  from '../meta/cargo-catalogue-of-48-pieces.js';
import { NIGHTS_TOTAL as NIGHTS } from '../meta/five-nights-of-targets.js';
import { PASSENGER_TOTAL } from '../ferry/twelve-souls-on-the-roster.js';
import { UPGRADES } from '../meta/ledger-upgrades-for-marks.js';
export const NAMED_SHOTS = [
  'SKILL SHOT', 'T-LANE', 'I-LANE', 'D-LANE', 'E-LANE',
  'PROPELLER', 'FERRY RAMP', 'GOLD LANE', 'BALL LOCK',
  'HARBOUR WALL', 'WHARF INLANES', 'BUOY BUMPERS',
  'WHARF TARGETS', 'HARBOUR BEACON',
];
export const LAMP_COUNT = 37;
export function footerStrip() {
  return `${NAMED_SHOTS.length} NAMED SHOTS · ${LAMP_COUNT} LAMPS · 1 RAMP`
    + ` · 1 LOCK · MULTIBALL · ${PIECES_TOTAL} PIECES`
    + ` · ${MARKS_TOTAL} MARKS · ${NIGHTS} NIGHTS`
    + ` · ${PASSENGER_TOTAL} SOULS · ${UPGRADES.length} UPGRADES`
    + ` · ${CARGO_CATEGORIES.length} CARGO KINDS · 5 MISSIONS`
    + ' · WAREHOUSE 5 · BRIDGE · MAGNET · 6 CONTRACTS'
    + ' · TIER-2 RIVAL 45s · FLOOD SURGE +100% · 12 HONOURS';
}
