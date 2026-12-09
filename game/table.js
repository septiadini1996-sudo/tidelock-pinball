// TIDELOCK table geometry: every wall, bumper, lane and sensor on a 720x1174
// playfield (y grows downward; the HUD and footer strips live outside it).
// Pure data plus builders, no DOM, so the headless selftest imports the same
// table the browser plays on.

import { MARKS_TOTAL, NIGHTS_TOTAL, PIECES_TOTAL } from './meta.js';

export const TABLE = {
  width: 720,
  height: 1174,
  ballRadius: 11,
  gravity: 1500,
  drainY: 1166,
};

/** One wall segment. kind 'wall' | 'oneway' | 'slingL' | 'slingR'. */
function seg(x1, y1, x2, y2, rest = 0.32, kind = 'wall') {
  return { x1, y1, x2, y2, rest, kind };
}

/** The rounded top arch as a fan of short segments, centre (364,330), r 330. */
function archSegments() {
  const out = [];
  const cx = 364;
  const cy = 330;
  const r = 330;
  const steps = 16;
  for (let i = 0; i < steps; i += 1) {
    const a1 = Math.PI - (i / steps) * Math.PI;
    const a2 = Math.PI - ((i + 1) / steps) * Math.PI;
    out.push(seg(cx + r * Math.cos(a1), cy - r * Math.sin(a1), cx + r * Math.cos(a2), cy - r * Math.sin(a2), 0.3));
  }
  return out;
}

export function buildTable() {
  const segments = [
    // Outer walls and the plunger lane (right strip, divider x=650).
    seg(34, 330, 34, 1014),
    seg(694, 330, 694, 1158),
    seg(650, 452, 650, 1128),
    seg(650, 1128, 694, 1158, 0.1), // plunger-lane floor the ball rests on
    // Bottom guides funnelling toward the flippers; gaps outside them drain.
    seg(34, 1014, 242, 1092),
    seg(650, 1014, 478, 1092),
    // Rollover-lane dividers (the T I D E ore lanes) under the arch.
    seg(140, 424, 140, 520),
    seg(232, 416, 232, 520),
    seg(324, 416, 324, 520),
    seg(416, 424, 416, 520),
    // Lane-area right boundary: separates rollovers from the gold-lane mouth.
    seg(452, 424, 452, 762),
    // Gold lane inner guide: the lane runs x 452..556 down to the right inlane.
    seg(556, 458, 556, 830),
    seg(556, 830, 470, 1046, 0.25),
    // Wharf island: a peaked diamond massif filling the right-centre field
    // (x 559..647, y 596..776). Its four slopes shed the ball — no flat top
    // to park on — and the 3 px clearance to the guides on both sides is
    // far under a ball diameter, so the massif reads as one solid body.
    seg(603, 596, 647, 686, 0.35),
    seg(647, 686, 603, 776, 0.35),
    seg(603, 776, 559, 686, 0.35),
    seg(559, 686, 603, 596, 0.35),
    // Mooring rock: a small peaked diamond in the left-lower water, under
    // the orbit guide's foot and beside the cargo crate. Sealed against
    // the left wall (19 px < ball diameter), slopes shed the ball toward
    // the lock or the left outlane.
    seg(75, 778, 97, 800, 0.35),
    seg(97, 800, 75, 822, 0.35),
    seg(75, 822, 53, 800, 0.35),
    seg(53, 800, 75, 778, 0.35),
    // Left orbit guide; the propeller spinner sits at its top, the ramp
    // scoop at its foot.
    seg(106, 492, 106, 682),
    // Slingshot triangles above the flippers (inner faces kick).
    seg(190, 962, 190, 1032),
    seg(190, 1032, 264, 1058, 0.2, 'slingL'),
    seg(264, 1058, 190, 962, 0.2),
    seg(530, 962, 530, 1032),
    seg(530, 1032, 456, 1058, 0.2, 'slingR'),
    seg(456, 1058, 530, 962, 0.2),
    // Lane dividers above the slingshots (outlane | inlane on each side).
    seg(126, 940, 126, 1054),
    seg(588, 940, 588, 1054),
    // Lock saucer cup (left middle): two lips forming a pocket.
    seg(136, 850, 168, 898, 0.1),
    seg(220, 850, 188, 898, 0.1),
    ...archSegments(),
  ];
  const circles = [
    // Pop bumpers (the three harbour buoys).
    { id: 'bumperA', x: 216, y: 630, r: 27, rest: 0.9, kind: 'bumper' },
    { id: 'bumperB', x: 362, y: 586, r: 27, rest: 0.9, kind: 'bumper' },
    { id: 'bumperC', x: 298, y: 756, r: 27, rest: 0.9, kind: 'bumper' },
    // Posts.
    { id: 'postLane', x: 650, y: 444, r: 7, rest: 0.4, kind: 'post' },
    { id: 'postScoop', x: 148, y: 764, r: 8, rest: 0.4, kind: 'post' },
    { id: 'postLock', x: 178, y: 830, r: 7, rest: 0.4, kind: 'post' },
    // Gold-lane light bridges: post pairs on BOTH corridor edges at two
    // heights. The posts are real bodies narrowing the lane from 104 to a
    // clear 72; the drawn lintel crosses between them (render.js), so the
    // corridor reads as a bridged shipping channel, not open water.
    { id: 'bridgeA1', x: 461, y: 540, r: 7, rest: 0.4, kind: 'post' },
    { id: 'bridgeA2', x: 547, y: 540, r: 7, rest: 0.4, kind: 'post' },
    { id: 'bridgeB1', x: 461, y: 742, r: 7, rest: 0.4, kind: 'post' },
    { id: 'bridgeB2', x: 547, y: 742, r: 7, rest: 0.4, kind: 'post' },
    // Harbour beacon hub (left-centre): the rotating boom in devices.js
    // sweeps from this post through the lanes' fall zone.
    { id: 'beaconHub', x: 152, y: 618, r: 9, rest: 0.4, kind: 'post' },
    // Wharf standup targets mounted on the island's west face: they
    // protrude from the slope so balls rolling off the island or shot up
    // the right side strike them squarely.
    { id: 'targetA', x: 572, y: 648, r: 10, rest: 0.55, kind: 'target' },
    { id: 'targetB', x: 572, y: 724, r: 10, rest: 0.55, kind: 'target' },
  ];
  // Round sensors: the ball triggers one when its centre comes within r.
  const sensors = [
    { id: 'laneT', x: 84, y: 478, r: 24 },
    { id: 'laneI', x: 186, y: 472, r: 24 },
    { id: 'laneD', x: 278, y: 472, r: 24 },
    { id: 'laneE', x: 370, y: 478, r: 24 },
    { id: 'spinner', x: 74, y: 512, r: 26 },
    { id: 'rampEntry', x: 120, y: 722, r: 30 },
    { id: 'goldLane', x: 502, y: 600, r: 26 },
    { id: 'lock', x: 178, y: 876, r: 20 },
    { id: 'kickback', x: 76, y: 1000, r: 24 },
    { id: 'inlaneL', x: 166, y: 1000, r: 22 },
    { id: 'inlaneR', x: 614, y: 1000, r: 22 },
  ];
  return { segments, circles, sensors };
}

/** The ferry-ramp rail: a ball captured at the scoop rides this polyline. */
export const RAMP_PATH = [
  { x: 120, y: 722 },
  { x: 72, y: 548 },
  { x: 86, y: 436 },
  { x: 174, y: 364 },
  { x: 334, y: 330 },
  { x: 512, y: 336 },
  { x: 592, y: 388 },
  { x: 604, y: 492 },
];

/** Ferry gate: a paddle on a pivot at the gold lane's mouth. */
export const GATE = {
  pivot: { x: 458, y: 428 },
  length: 56,
  radius: 7,
  closedAngle: 0.96,
  openAngle: -1.15,
  swingSpeed: 6.5,
};

/** The ferry beacon: a rotating boom on the beaconHub post. */
export const BEACON = { x: 152, y: 618, length: 34, omega: 1.05 };

/** The table's named shots (manifest for the footer strip and end ledger).
 * v1.4 adds WHARF TARGETS (island standups) and HARBOUR BEACON (the boom);
 * the original twelve are unchanged. */
export const NAMED_SHOTS = [
  'SKILL SHOT', 'T-LANE', 'I-LANE', 'D-LANE', 'E-LANE', 'PROPELLER',
  'FERRY RAMP', 'GOLD LANE', 'BALL LOCK', 'HARBOUR WALL',
  'WHARF INLANES', 'BUOY BUMPERS', 'WHARF TARGETS', 'HARBOUR BEACON',
];

/** Lamp count, counted from the build: 4 lane + 3 buoy + 10 tide-gauge +
 * 1 gold + 1 lock + 1 kickback + 1 gate + 2 wharf targets + 1 beacon hub +
 * 4 gold-lane bridge lamps (v1.4) + 4 gold-lane floor arrow lamps (v1.5)
 * + 3 art lamps the device count missed (jetty lantern, wharf apex lamp,
 * wharf heart lamp) + 2 dock lamp posts (gen3d dressing). */
export const LAMP_COUNT = 4 + 3 + 10 + 1 + 1 + 1 + 1 + 2 + 1 + 4 + 4 + 3 + 2;

/** One-line quantified depth strip shown on every frame. The manifest
 * figures are the CARGO MANIFEST's real totals (game/meta.js). */
export function footerStrip() {
  return `${NAMED_SHOTS.length} NAMED SHOTS · ${LAMP_COUNT} LAMPS · 1 RAMP · 1 LOCK · MULTIBALL · ${PIECES_TOTAL} PIECES · ${MARKS_TOTAL} MARKS · ${NIGHTS_TOTAL} NIGHTS`;
}
