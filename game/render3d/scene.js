// scene.js — builds the gen3d world from the frozen table data: the
// cabinet and every device as volume geometry, the ferry-ramp ribbon,
// and the harbour environment OUTSIDE the cabinet (city blocks, light-
// house, crane, ferry) so the table sits in a port instead of wearing
// one as wallpaper. Static geometry is merged per material; moving
// parts (flippers, gate, beacon, spinner, balls) are unit meshes the
// renderer poses with model matrices.

import { NAMED_SHOTS, RAMP_PATH, TABLE } from '../table.js';
import { STAGE } from '../render/palette.js';
import { MeshBuilder } from './gl.js';

export const W = (x, y) => [x - TABLE.width / 2, y - TABLE.height / 2]; // table -> world xz

// v1.0.5 relight: materials re-based for lantern light — the ramp
// deck goes warm bronze (it was cold steel), timber and brass come
// up a stop, shadows fall warm. Geometry and staging untouched.
const C = {
  wood: [0.43, 0.3, 0.13], woodDark: [0.22, 0.15, 0.07], woodLight: [0.68, 0.51, 0.26],
  brass: [0.66, 0.51, 0.2], gold: [1.0, 0.84, 0.36], cream: [0.96, 0.92, 0.82],
  steel: [0.58, 0.47, 0.35], steelDark: [0.2, 0.16, 0.12],
  bumper: [0.80, 0.42, 0.14],
  bumperCap: [1.0, 1.0, 1.0],
  rock: [0.24, 0.22, 0.24], water: [0.04, 0.08, 0.15],
  stone: [0.56, 0.52, 0.47], dark: [0.05, 0.045, 0.04],
  target: [0.84, 0.3, 0.2], amber: [1.0, 0.7, 0.25],
  // v1.0.8 table colour: complementary enamel set. Ember-orange
  // (molten side) against teal-water (cold side) on violet depth —
  // the hue diversity the monochrome-gold table lacked.
  ember: [1.32, 0.40, 0.04],
  emberDeep: [0.85, 0.26, 0.05],
  teal: [0.02, 0.72, 0.82],
  tealDeep: [0.02, 0.44, 0.56],
  violet: [0.34, 0.16, 0.66],
  red: [1.05, 0.14, 0.10],
};

// Variant F colour discipline (Cio, 10 Dec 2026 22:42 WIB): the
// 30% structure is dark hull wood #3A2618 with brass trim
// #B8893A; bright gold survives ONLY as a lit accent (ball,
// glow, gate, jackpot hardware). Violet — TEMPER's field colour
// — leaves the table entirely; unlit hardware falls to dim
// dark amber, and only what must be shot burns bright.
let DISCIPLINED = Boolean(0);
let PIXEL = false;
let TRIM = C['gold'];
const applyDiscipline = () => {
  DISCIPLINED = ['F', 'G'].includes(STAGE.hud);
  PIXEL = ['G'].includes(STAGE.hud);
  if (DISCIPLINED === false) return;
  const hullWood = [0.19, 0.115, 0.065];
  C.wood = hullWood;
  C.woodDark = [0.16, 0.10, 0.06];
  C.woodLight = [0.36, 0.255, 0.125];
  C.brass = [0.50, 0.365, 0.155];
  C.cream = [0.60, 0.53, 0.40];
  C.steel = [0.30, 0.36, 0.40];      // blue-grey iron
  C.steelDark = [0.10, 0.13, 0.16];
  const seaBlue = [0.08, 0.18, 0.26];
  C.bumper = PIXEL ? seaBlue : hullWood;
  C.bumperCap = [0.55, 0.48, 0.38];
  C.violet = PIXEL ? seaBlue : hullWood;
  C.red = [1.0, 0.48, 0.18];         // hot shots burn ember
  C.ember = [1.0, 0.48, 0.18];       // #FF7A2E Ferry Ramp
  C.emberDeep = [0.55, 0.24, 0.08];
  C.teal = [0.25, 0.88, 0.77];       // #3FE0C5 tide path
  C.tealDeep = [0.08, 0.34, 0.36];
  C.target = [0.55, 0.24, 0.08];     // unlit targets: dim amber
  C.amber = [0.42, 0.26, 0.10];      // unlit lamp amber
  C.water = [0.03, 0.09, 0.13];      // midnight sea around hull
  C.stone = [0.34, 0.32, 0.30];
  C.gold = [1.0, 0.83, 0.42];        // #FFD36B, lit accents only
  TRIM = C['brass'];
  if (PIXEL) {
    // G pixel law: dressing, decks and harbour masses go
    // midnight sea-blue; hull wood + brass keep only the true
    // structure (cabinet skirt, rails, arch) inside the 30%.
    C.water = [0.05, 0.13, 0.19];
    C.stone = [0.16, 0.24, 0.30];
    C.cream = [0.42, 0.50, 0.55];
    C.woodLight = [0.30, 0.22, 0.11];
    C.dark = [0.04, 0.08, 0.12];
  }
};

/** Flat disc fan lying in the floor plane (for sensor lamps / glows). */
function disc(mb, cx, cz, r, y, col, segs = 20) {
  for (let i = 0; i < segs; i += 1) {
    const a1 = (i / segs) * Math.PI * 2, a2 = ((i + 1) / segs) * Math.PI * 2;
    mb.tri([cx, y, cz],
      [cx + r * Math.cos(a2), y, cz + r * Math.sin(a2)],
      [cx + r * Math.cos(a1), y, cz + r * Math.sin(a1)], col,
      [0.5, 0.5],
      [0.5 + 0.5 * Math.cos(a2), 0.5 + 0.5 * Math.sin(a2)],
      [0.5 + 0.5 * Math.cos(a1), 0.5 + 0.5 * Math.sin(a1)]);
  }
}

/** Ramp deck heights at each RAMP_PATH point (the ferry ramp climbs
 * from the scoop, runs along the arch, and drops to the right inlane). */
export const RAMP_HEIGHTS = [6, 26, 44, 56, 60, 60, 48, 30];

export function rampHeightAt(x, y) {
  let best = null;
  for (let i = 0; i < RAMP_PATH.length - 1; i += 1) {
    const a = RAMP_PATH[i], b = RAMP_PATH[i + 1];
    const dx = b.x - a.x, dy = b.y - a.y;
    const len2 = dx * dx + dy * dy || 1;
    let t = ((x - a.x) * dx + (y - a.y) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    const px = a.x + dx * t, py = a.y + dy * t;
    const d = Math.hypot(x - px, y - py);
    if (!best || d < best.d) best = { d, h: RAMP_HEIGHTS[i] + (RAMP_HEIGHTS[i + 1] - RAMP_HEIGHTS[i]) * t };
  }
  return best ? best.h : 0;
}

function buildRamp(mb) {
  const half = 19;
  const pts = RAMP_PATH.map((p, i) => {
    const q = RAMP_PATH[Math.min(i + 1, RAMP_PATH.length - 1)];
    const p0 = RAMP_PATH[Math.max(i - 1, 0)];
    let dx = q.x - p0.x, dy = q.y - p0.y;
    const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const [wx, wz] = W(p.x, p.y);
    return { cx: wx, cz: wz, nx: -dy, nz: dx, h: RAMP_HEIGHTS[i] };
  });
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i], b = pts[i + 1];
    const strip = (off0, off1, lift, col) => {
      mb.quad(
        [a.cx + a.nx * off1, a.h + lift, a.cz + a.nz * off1],
        [b.cx + b.nx * off1, b.h + lift, b.cz + b.nz * off1],
        [b.cx + b.nx * off0, b.h + lift, b.cz + b.nz * off0],
        [a.cx + a.nx * off0, a.h + lift, a.cz + a.nz * off0], col);
    };
    // Deck centre + gold edge rails standing 3 units proud.
    // v1.0.8: the ferry ramp is the EMBER ramp — saturated molten
    // orange deck, the complementary pole to the teal gold-lane.
    strip(-half + 5, half - 5, 0, C.ember);
    const railEdges = [[-half, -half + 5], [half - 5, half]];
    for (const [off0, off1] of railEdges) strip(off0, off1, 3, TRIM);
    // Skirts down toward the floor on both edges.
    for (const s of [-1, 1]) {
      mb.quad(
        [a.cx + a.nx * half * s, 0, a.cz + a.nz * half * s],
        [b.cx + b.nx * half * s, 0, b.cz + b.nz * half * s],
        [b.cx + b.nx * half * s, b.h, b.cz + b.nz * half * s],
        [a.cx + a.nx * half * s, a.h, a.cz + a.nz * half * s], C.steelDark);
    }
  }
}

function buildEnvironment(mb, mb2, mbPlain) {
  // Harbour water around the cabinet.
  mbPlain.quad([-2600, -3, -2600], [-2600, -3, 2600], [2600, -3, 2600], [2600, -3, -2600], C.water);
  // City blocks behind (far z) — textured in the facade pass, split
  // across two facade seeds so neighbouring towers differ.
  const blocks = [
    // back row
    [-1250, -1150, 300, 520, 240], [-880, -1250, 240, 680, 220], [-560, -1120, 200, 430, 200],
    [-260, -1220, 260, 620, 260], [60, -1140, 220, 480, 210], [380, -1240, 280, 700, 240],
    [720, -1130, 240, 520, 220], [1060, -1210, 300, 640, 250], [1420, -1140, 260, 460, 220],
    // left wrap (close enough to peek into the portrait main frame)
    [-700, -520, 220, 430, 200], [-590, -120, 210, 540, 200], [-610, 300, 220, 420, 200],
    // right wrap
    [710, -500, 230, 470, 210], [600, -80, 220, 580, 210], [620, 320, 230, 440, 200],
  ];
  const blockTint = PIXEL ? [0.62, 0.78, 0.95] : [1.02, 0.96, 0.86];
  blocks.forEach(([x, z, w, h, d], i) => {
    (i % 2 ? mb2 : mb).box(x, h / 2 - 4, z, w, h, d, blockTint);
  });
  // Waterfront row: low blocks just behind the cabinet — the only city
  // a steep main camera can see, standing over the arch.
  const front = [
    [-640, -740, 190, 170], [-430, -720, 170, 220], [-225, -745, 180, 150],
    [0, -725, 170, 200], [225, -740, 185, 165], [435, -720, 175, 215], [645, -745, 195, 180],
  ];
  const frontTint = PIXEL ? [0.66, 0.82, 0.98] : [1.12, 1.02, 0.86];
  front.forEach(([x, z, w, h], i) => {
    (i % 2 ? mb2 : mb).box(x, h / 2 - 4, z, w, h, 130, frontTint);
  });
  // Ferry at the horizon.
  mbPlain.box(0, 16, -870, 430, 38, 74, C.dark);
  mbPlain.box(-40, 50, -870, 240, 32, 54, C.cream);
  mbPlain.box(120, 66, -870, 60, 62, 40, C.dark);
  // Crane silhouette, back-right.
  mbPlain.box(760, 150, -760, 26, 300, 26, C.dark);
  mbPlain.box(560, 292, -760, 440, 22, 22, C.dark);
  mbPlain.box(430, 210, -760, 6, 150, 6, C.dark);
  mbPlain.box(430, 128, -760, 54, 22, 40, C.woodDark);
  // Lighthouse, back-left: stone tower + gallery (lamp is dynamic-lit mesh).
  mbPlain.cylinder(-660, -820, 40, -3, 300, C.stone, C.stone, 14);
  mbPlain.cylinder(-660, -820, 54, 292, 16, C.dark, C.dark, 14);
}

/** Lamp glow spots (world coords): posed by the renderer each frame. */
export const LAMPS = [];
/** Harbour crew figures (world coords): name + head position, which
 * the renderer projects to screen-space labels. */
export const CREW = [];

const ROPE = [0.4, 0.3, 0.14];
const IRON = [0.13, 0.12, 0.11];

function barrel(mb, tx, ty, baseY) {
  const [x, z] = W(tx, ty);
  mb.cylinder(x, z, 13, baseY, 24, C.wood, C.woodLight, 14);
  mb.cylinder(x, z, 13.6, baseY + 5, 3, IRON, IRON, 14);
  mb.cylinder(x, z, 13.6, baseY + 16, 3, IRON, IRON, 14);
}
function crate(mb, tx, ty, s, baseY) {
  const [x, z] = W(tx, ty);
  mb.box(x, baseY + s / 2, z, s, s, s, C.wood, C.woodLight);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    mb.box(x + sx * (s / 2 - 3), baseY + s / 2, z + sz * (s / 2 - 3), 5, s, 5, C.woodDark);
  }
}
function bollard(mb, tx, ty, baseY, r = 6) {
  const [x, z] = W(tx, ty);
  mb.cylinder(x, z, r, baseY, 9, C.brass, C.gold, 10);
}
function ropeCoil(mb, tx, ty, baseY, r = 10) {
  const [x, z] = W(tx, ty);
  mb.cylinder(x, z, r, baseY, 4, ROPE, ROPE, 16);
  mb.cylinder(x, z, r * 0.55, baseY + 3, 3, ROPE, ROPE, 12);
}
function lampPost(mb, lit, tx, ty, baseY, h) {
  const [x, z] = W(tx, ty);
  mb.cylinder(x, z, 2.5, baseY, h, IRON, IRON, 8);
  const lampHeart = [1.0, 0.97, 0.88];
  lit.sphere(x, baseY + h + 4, z, 10, lampHeart, 8, 10);
  LAMPS.push({ x, y: baseY + h + 4, z });
}
function deckBox(mb, tx, ty, w, d, h) {
  // v1.0.8: dressing decks painted by side — emberDeep on the
  // molten left, tealDeep on the cold right, wood tops retained.
  const [x, z] = W(tx, ty);
  const sideTone = PIXEL ? [0.07, 0.16, 0.22] : tx < 360 ? C.emberDeep : C.tealDeep;
  const topTone = PIXEL ? [0.10, 0.22, 0.30] : DISCIPLINED ? C.wood : C.woodLight;
  mb.box(x, h / 2, z, w, h, d, sideTone, topTone);
}

/** The 2D build's playfield dressing raised into props: the jetty
 * complex by the lock, the lower dock under the wharf, the bottom
 * quay, and the cargo that floated in the quiet water. Positions are
 * the 2D modules' own (game/render/playfield.js). Decoration only —
 * the physics table is untouched, exactly as in 2D. */
function buildDressing(mb, lit) {
  // Jetty complex (left-centre, around the lock and beacon).
  deckBox(mb, 186, 705, 132, 18, 10);
  deckBox(mb, 236, 789, 24, 94, 8);
  deckBox(mb, 276, 704, 44, 52, 8);
  deckBox(mb, 155, 828, 74, 16, 6);
  deckBox(mb, 198, 793, 84, 15, 6);
  for (const px of [130, 180, 242]) {
    const [x, z] = W(px, 718);
    mb.cylinder(x, z, 4.5, -10, 20, C.woodDark, C.woodDark, 8);
  }
  { // the moored boat under the deck — teal hull, ember cabin (v1.0.8)
    const [x, z] = W(186, 730);
    mb.box(x, 5, z, 116, 10, 20, C.tealDeep, C.teal);
    mb.box(x - 20, 13, z, 30, 6, 14, C.emberDeep, C.ember);
  }
  crate(mb, 146, 687, 18, 10);
  barrel(mb, 205, 677, 10);
  bollard(mb, 132, 705, 10, 5);
  bollard(mb, 240, 705, 10, 5);
  ropeCoil(mb, 276, 664, 8, 9);
  bollard(mb, 276, 704, 8, 7);
  bollard(mb, 130, 828, 6, 4);
  bollard(mb, 180, 828, 6, 4);
  bollard(mb, 168, 793, 6, 4);
  bollard(mb, 228, 793, 6, 4);
  ropeCoil(mb, 200, 764, 0, 10);
  lampPost(mb, lit, 236, 850, 0, 42);
  // Lower dock under the wharf island.
  deckBox(mb, 606, 865, 80, 138, 8);
  bollard(mb, 584, 820, 8, 7);
  bollard(mb, 628, 820, 8, 7);
  bollard(mb, 584, 908, 8, 7);
  bollard(mb, 628, 908, 8, 7);
  ropeCoil(mb, 606, 864, 8, 12);
  lampPost(mb, lit, 574, 806, 8, 38);
  lampPost(mb, lit, 638, 924, 8, 38);
  // Bottom quay bands and their corners.
  deckBox(mb, 143, 1131, 206, 62, 5);
  deckBox(mb, 560, 1131, 172, 62, 5);
  for (const px of [72, 132, 192, 512, 572, 624]) bollard(mb, px, 1138, 5, 7);
  ropeCoil(mb, 80, 948, 0, 11);
  bollard(mb, 114, 974, 0, 6);
  bollard(mb, 620, 948, 0, 6);
  crate(mb, 64, 1072, 26, 0);
  crate(mb, 632, 1072, 26, 0);
  // Floating cargo in the quiet water.
  barrel(mb, 408, 800, 0);
  crate(mb, 120, 795, 38, 0);
  // Wharf island interior: warehouse and its cargo.
  {
    const [x, z] = W(603, 689);
    mb.box(x, 11, z, 38, 22, 20, C.dark, C.dark);
    const roofTone = PIXEL ? [0.06, 0.14, 0.20] : C.woodDark;
    mb.prism(x - 19, z, x + 19, z, 22, 7, 24, roofTone, roofTone);
  }
  crate(mb, 588, 732, 26, 0);
  barrel(mb, 620, 718, 0);
  crate(mb, 603, 752, 14, 0);
  ropeCoil(mb, 603, 638, 0, 10);
  lampPost(mb, lit, 596, 614, 0, 24);
}

/** A low-poly harbour crew figure built from boxes, cylinders and a
 * sphere head, scaled by k (k=1 → ~83 units tall; the front-quay pair
 * is built at k=1.75 → ~145 units, with a simple face — two eyes and
 * a mouth — so it reads as a character, not an icon). */
function crewFigure(mb, x, z, baseY, coat, hat, k = 1) {
  const skin = [0.85, 0.65, 0.5];
  for (const s of [-1, 1]) mb.box(x + s * 6 * k, baseY + 13 * k, z, 7 * k, 26 * k, 8 * k, C.dark);
  mb.box(x, baseY + 43 * k, z, 26 * k, 34 * k, 13 * k, coat, C.cream);
  for (const s of [-1, 1]) mb.box(x + s * 17 * k, baseY + 42 * k, z, 7 * k, 28 * k, 7 * k, coat);
  mb.sphere(x, baseY + 68 * k, z, 8.5 * k, skin, 8, 10);
  if (k > 1.2) { // simple face on the camera side of the head
    for (const s of [-1, 1]) mb.box(x + s * 3.4 * k, baseY + 70 * k, z + 7.6 * k, 2.2 * k, 2.8 * k, 1.8 * k, C.dark);
    mb.box(x, baseY + 63.5 * k, z + 8 * k, 4.4 * k, 1.4 * k, 1.8 * k, C.dark);
  }
  mb.cylinder(x, z, 11 * k, baseY + 74 * k, 3 * k, hat, hat, 12);
  mb.cylinder(x, z, 7.5 * k, baseY + 76 * k, 7 * k, hat, hat, 10);
}

function buildCrew(mb) {
  // The HARBOURMASTER keeps the rear quay strip behind the cabinet —
  // the stretch of harbour the portrait main camera sees past the
  // table (side docks fall outside its frustum entirely).
  const quaySide = PIXEL ? [0.06, 0.14, 0.20] : C.woodDark;
  const quayTop = PIXEL ? [0.09, 0.20, 0.28] : C.wood;
  mb.box(0, 0, -640, 920, 12, 54, quaySide, quayTop);
  crewFigure(mb, 0, -640, 6, [0.2, 0.27, 0.44], C.dark);
  CREW.push({ name: 'THE HARBOURMASTER', x: 0, y: 6 + 88, z: -640 });
  // THE FERRYMAN and THE LAMPLIGHTER stand on stacked-crate platforms
  // on the bottom quay decks at the front corners of the cabinet,
  // flanking the flippers — raised (deck 5 + crates 38 + 28 = base 71)
  // and scaled k=2.3, so under the lowered main camera the pair
  // projects ~162 screen px from feet (71,1091) to hat (262,928):
  // full figures with faces and role props, not icons. Positions are
  // the dressing decks' own (table 180/540, 1131 → world ∓180, z 560;
  // platforms centred table 180/540, 1147). The pair stands inboard
  // of the old ±215 spots: at the new height the perspective pushes
  // raised figures outward, and ±215 clipped the frame edges.
  // Variant D gameplay: the D camera reveals the table foot, and
  // this raised pair — built to flank the flippers under the old
  // camera — now stands ON them, backs to the judge, hiding both
  // flippers and the drain Cio asked to see. Clear them; the 2D
  // Ferryman/Lamplighter/Harbourmaster at the table edge (spec
  // point 7) carry the crew presence in these frames.
  if (STAGE.crewClear) return;
  const K = 2.3;
  const BASE = 71;
  for (const tx of [180, 540]) {
    crate(mb, tx, 1147, 38, 5); // platform step 1: top at y=43
    crate(mb, tx, 1147, 28, 43); // platform step 2: top at y=71
  }
  crewFigure(mb, -180, 560, BASE, [0.75, 0.55, 0.2], C.dark, K);
  CREW.push({ name: 'THE FERRYMAN', x: -180, y: BASE + Math.round(88 * K), z: 560 });
  crewFigure(mb, 180, 560, BASE, [0.34, 0.45, 0.6], C.dark, K);
  CREW.push({ name: 'THE LAMPLIGHTER', x: 180, y: BASE + Math.round(88 * K), z: 560 });
  // The ferryman's boat hook: a tall iron gaff in his outer hand with
  // a brass tip, and a rope coil at his feet beside the platform.
  mb.cylinder(-180 - 17 * K, 566, 2.4, BASE, 122, IRON, IRON, 8);
  mb.sphere(-180 - 17 * K, BASE + 128, 566, 3.6, C.brass, 6, 8);
  ropeCoil(mb, 146, 1155, 5, 9);
  // The lamplighter's hand lamp: pole in his outer hand + gold lamp,
  // registered in LAMPS so the renderer halos it like the posts.
  mb.cylinder(180 + 17 * K, 566, 2.2, BASE + 38, 68, IRON, IRON, 8);
  mb.sphere(180 + 17 * K, BASE + 114, 566, 7, C.gold, 8, 10);
  LAMPS.push({ x: 180 + 17 * K, y: BASE + 114, z: 566 });
}

/** Numbered shot badges for the play frame: one anchor (table coords)
 * per NAMED_SHOTS entry, in the same order — the renderer projects
 * them to screen space and the overlay draws glowing number chips,
 * keyed to the shot index strip in the HUD. Anchors sit just off
 * each device so the chip points at it without covering it. */
export const SHOT_BADGES = [
  [672, 392], // 1 SKILL SHOT — head of the plunger lane
  [84, 424], // 2 T-LANE
  [186, 424], // 3 I-LANE
  [278, 424], // 4 D-LANE
  [370, 424], // 5 E-LANE
  [116, 552], // 6 PROPELLER — beside the spinner
  [423, 300], // 7 FERRY RAMP — above the top run
  [504, 505], // 8 GOLD LANE — the corridor mouth
  [138, 826], // 9 BALL LOCK — beside the lock cup
  [104, 1104], // 10 HARBOUR WALL — the kickback lane's mouth (moved from the wall run: the raised ferryman owns that projection now)
  [596, 915], // 11 WHARF INLANES — above the right inlane entrance (clear of the lamplighter's hat)
  [362, 536], // 12 BUOY BUMPERS — above the middle buoy
  [574, 602], // 13 WHARF TARGETS — above the standups
  [112, 576], // 14 HARBOUR BEACON — beside the hub
].map(([x, y], i) => ({ n: i + 1, name: NAMED_SHOTS[i], x, y }));

export function buildScene(gl, table, tex) {
  const discipline = applyDiscipline;
  discipline();
  const trimTone = TRIM;
  const items = [];
  const add = (mb, opts = {}) => { if (mb.data.length) items.push({ mesh: mb.build(gl), ...opts }); };

  // --- Floor (textured) ---
  {
    const mb = new MeshBuilder();
    mb.quad([-360, 0, -587], [-360, 0, 587], [360, 0, 587], [360, 0, -587], [1, 1, 1],
      [[0, 0], [0, 1], [1, 1], [1, 0]]);
    const floorOpts = { texture: tex.floor, floor: true };
    add(mb, floorOpts);
  }
  // --- Cabinet + rails from the frozen segment data ---
  {
    const mb = new MeshBuilder();
    for (const s of table.segments) {
      const [ax, az] = W(s.x1, s.y1), [bx, bz] = W(s.x2, s.y2);
      const isArch = s.y1 < 340 && s.y2 < 340 && Math.abs(s.x1 - s.x2) < 90;
      if (isArch) mb.prism(ax, az, bx, bz, 0, 20, 12, C.woodDark, trimTone);
      // v1.0.8: slingshots wear the complementary pair — ember on
      // the molten left, teal on the cold right, cream striking faces.
      else if (s.kind === 'slingL') mb.prism(ax, az, bx, bz, 0, 16, 10, C.emberDeep, C.ember);
      else if (s.kind === 'slingR') mb.prism(ax, az, bx, bz, 0, 16, 10, C.tealDeep, C.teal);
      else mb.prism(ax, az, bx, bz, 0, 13, 9, C.wood, C.woodLight);
    }
    // Outer cabinet skirt: warm wooden cabinet with a bright gold
    // trim strip along its top edge (v1.0.8).
    mb.box(-360 - 16, 4, 0, 26, 30, 1230, C.woodDark, C.wood);
    mb.box(360 + 16, 4, 0, 26, 30, 1230, C.woodDark, C.wood);
    mb.box(0, 4, 587 + 16, 770, 30, 26, C.woodDark, C.wood);
    const skirtTrims = [
      [-360 - 16, 20.5, 0, 28, 3, 1232],
      [360 + 16, 20.5, 0, 28, 3, 1232],
      [0, 20.5, 587 + 16, 772, 3, 28],
    ];
    for (const t of skirtTrims) mb.box(t[0], t[1], t[2], t[3], t[4], t[5], trimTone, trimTone);
    add(mb);
  }
  // --- Circles: bumpers, posts, targets ---
  const bumpers = [];
  {
    const mb = new MeshBuilder();
    const lit2 = new MeshBuilder();
    for (const cir of table.circles) {
      const [wx, wz] = W(cir.x, cir.y);
      if (cir.id === 'beaconHub') {
        // The beacon's own lamp burns white-hot on its post.
        lit2.sphere(wx, 23, wz, 6, [1.0, 0.97, 0.88], 8, 10);
      }
      if (cir.kind === 'bumper') {
        // v1.0.8: buoy bumpers in the enamel set — violet bodies,
        // caps cycling ember / teal / gold so the cluster reads
        // multicoloured at judge size.
        const capCols = DISCIPLINED
          ? [C.ember, C.teal, C.ember, C.teal]
          : [C.ember, C.teal, C.gold, C.red];
        const cap = capCols[bumpers.length % capCols.length];
        mb.cylinder(wx, wz, cir.r, 0, 24, C.violet, C.violet, 20);
        mb.cylinder(wx, wz, cir.r - 5, 24, 7, cap, C.bumperCap, 20);
        bumpers.push({ x: wx, z: wz, id: cir.id });
      } else if (cir.kind === 'target') {
        // Wharf targets alternate red / teal enamel.
        const tcol = (wx < 0) ? C.red : C.teal;
        mb.box(wx, 13, wz, 15, 26, 15, tcol, C.cream);
      } else {
        mb.cylinder(wx, wz, cir.r, 0, 17, C.brass, trimTone, 10);
      }
    }
    add(mb);
    add(lit2, { unlit: true });
  }
  // --- Medallion coins (textured faces) ---
  {
    const [compassX, compassZ] = W(330, 890);
    const [anchorX, anchorZ] = W(465, 895);
    const side = new MeshBuilder();
    side.cylinder(compassX, compassZ, 84, 0, 10, C.brass, C.brass, 36);
    side.cylinder(anchorX, anchorZ, 30, 0, 9, C.brass, C.brass, 24);
    add(side);
    const face = new MeshBuilder();
    disc(face, compassX, compassZ, 84, 10.6, [1, 1, 1], 36);
    add(face, { texture: tex.compass });
    const face2 = new MeshBuilder();
    disc(face2, anchorX, anchorZ, 30, 9.6, [1, 1, 1], 24);
    add(face2, { texture: tex.anchor });
  }
  // --- Diamond gem inserts (v1.0.8): unlit gem discs on the
  // centre spine over the painted diamonds, red→teal, so the
  // insert column burns like the rival's lamp column.
  {
    const mb = new MeshBuilder();
    const gemCols = [[1, 0.23, 0.19], [1, 0.48, 0.1], [1, 0.7, 0.25], [1, 0.84, 0.36],
      [1, 0.95, 0.77], [0.22, 0.88, 1], [0.07, 0.71, 0.65]];
    gemCols.forEach((col, i) => {
      const [x, z] = W(360, 560 + i * 44);
      // Variant F: dim dark-amber sockets only — the floor's
      // triangle inserts carry the lit sequence, so an unlit
      // rainbow column never shouts over the shots that matter.
      const socketTone = DISCIPLINED ? [0.29, 0.18, 0.07] : col;
      disc(mb, x, z, 13, 2.2, socketTone, 4);
    });
    add(mb, { unlit: true });
  }
  // --- Ferry ramp ribbon ---
  {
    const mb = new MeshBuilder();
    buildRamp(mb);
    // Support posts under the high run.
    for (const i of [2, 3, 5]) {
      const [x, z] = W(RAMP_PATH[i].x, RAMP_PATH[i].y);
      mb.cylinder(x, z, 5, 0, RAMP_HEIGHTS[i], C.woodDark, C.woodDark, 8);
    }
    add(mb);
  }
  // --- Environment: textured city + plain silhouettes ---
  {
    const mbTex = new MeshBuilder();
    const mbTex2 = new MeshBuilder();
    const mbPlain = new MeshBuilder();
    buildEnvironment(mbTex, mbTex2, mbPlain);
    add(mbTex, { texture: tex.facade });
    add(mbTex2, { texture: tex.facade2 });
    add(mbPlain);
  }
  // --- Playfield dressing props + harbour crew (gen3d attacks 2+3) ---
  {
    const mb = new MeshBuilder();
    const lit = new MeshBuilder();
    buildDressing(mb, lit);
    buildCrew(mb);
    add(mb);
    add(lit, { unlit: true });
  }
  // Lighthouse lamp (unlit gold, reads at any distance).
  {
    const mb = new MeshBuilder();
    mb.cylinder(-660, -820, 22, 308, 30, C.gold, C.gold, 12);
    add(mb, { unlit: true });
  }
  // --- Unit meshes for moving parts ---
  const dyn = {};
  {
    // v1.0.8: flippers in red-orange rubber with a cream top —
    // the saturated accent the eye lands on at the drain.
    const mb = new MeshBuilder();
    mb.box(33, 8, 0, 66, 16, 21, C.red, C.cream);
    mb.cylinder(0, 0, 13, 0, 19, C.brass, trimTone, 14);
    dyn.flipper = mb.build(gl);
  }
  {
    // Foreground celebration flipper rebuilt as a MACHINE PART (the
    // plain slab read as a block): a brass pivot barrel with a gold
    // cap and a dark bolt, and a tapered bat — wide at the pivot,
    // narrowing to the tip — whose striking end wears a proud deep-red
    // rubber band. Same local frame as the unit flipper (pivot at the
    // origin, bat along +x) so the renderer's pose formulas carry over.
    const mb = new MeshBuilder();
    mb.cylinder(0, 0, 15, 0, 24, C.brass, C.brass, 20); // pivot barrel
    mb.cylinder(0, 0, 9.5, 24, 5, C.gold, C.gold, 16); // cap
    mb.cylinder(0, 0, 3.2, 29, 4, C.steelDark, C.steelDark, 10); // bolt
    const seg = (x0, hw0, yb0, yt0, x1, hw1, yb1, yt1, col) => {
      mb.quad([x0, yt0, hw0], [x1, yt1, hw1], [x1, yt1, -hw1], [x0, yt0, -hw0], col); // top
      mb.quad([x0, yb0, -hw0], [x1, yb1, -hw1], [x1, yb1, hw1], [x0, yb0, hw0], col); // bottom
      mb.quad([x0, yb0, hw0], [x1, yb1, hw1], [x1, yt1, hw1], [x0, yt0, hw0], col); // +z side
      mb.quad([x1, yb1, -hw1], [x0, yb0, -hw0], [x0, yt0, -hw0], [x1, yt1, -hw1], col); // -z side
      mb.quad([x1, yb1, hw1], [x1, yb1, -hw1], [x1, yt1, -hw1], [x1, yt1, hw1], col); // tip cap
    };
    seg(8, 13, 3, 19, 68, 8.5, 4, 17, C.cream);
    const rubberTone = [0.45, 0.12, 0.1];
    seg(68, 9.2, 3.3, 17.7, 92, 6.7, 4.3, 16.3, rubberTone);
    dyn.flipperFG = mb.build(gl);
  }
  {
    // Gold ball for the celebration foreground (the jackpot ball
    // redrawn large between the foreground flippers).
    const mb = new MeshBuilder();
    mb.sphere(0, 0, 0, TABLE.ballRadius, C.gold, 12, 16);
    dyn.ballGold = mb.build(gl);
  }
  {
    // Gold-lane light strip: one segment of the sequential light flow
    // the renderer runs down the corridor while the gate is open.
    const mb = new MeshBuilder();
    mb.box(0, 1.5, 0, 54, 3, 110, C.gold, C.gold);
    dyn.laneStrip = mb.build(gl);
  }
  {
    // Translucent swept disc for the propeller spinner's motion blur.
    const mb = new MeshBuilder();
    disc(mb, 0, 0, 1, 0, [0.62, 0.58, 0.5], 24);
    dyn.blurDisc = mb.build(gl);
  }
  {
    const mb = new MeshBuilder();
    mb.box(28, 9, 0, 56, 18, 14, C.gold, C.cream);
    mb.cylinder(0, 0, 10, 0, 20, C.brass, C.brass, 12);
    dyn.gate = mb.build(gl);
  }
  {
    const mb = new MeshBuilder();
    mb.box(0, 22, 0, 70, 6, 9, C.amber, trimTone);
    dyn.beacon = mb.build(gl);
  }
  {
    const mb = new MeshBuilder();
    mb.box(0, 17, 0, 46, 34, 7, C.brass, trimTone);
    dyn.spinner = mb.build(gl);
  }
  {
    const mb = new MeshBuilder();
    mb.sphere(0, 0, 0, TABLE.ballRadius, [0.93, 0.87, 0.68], 12, 16);
    dyn.ball = mb.build(gl);
  }
  {
    const mb = new MeshBuilder();
    mb.box(0, 7, 0, 30, 14, 20, C.wood, C.woodLight);
    dyn.plunger = mb.build(gl);
  }
  {
    // Tide gauge fill bar: anchored at the near end (table y 960),
    // extends toward the far end; the renderer scales z by tide %.
    const mb = new MeshBuilder();
    const tideSide = [0.85, 0.42, 0.10];
    const tideTop = [1.0, 0.62, 0.18];
    mb.box(0, 3, -170, 20, 6, 340, tideSide, tideTop);
    dyn.tideBar = mb.build(gl);
  }
  {
    // Translucent tide fill over the lower playfield (unit quad).
    const mb = new MeshBuilder();
    const sheetTone = [1.15, 0.34, 0.05];
    mb.quad([0, 0, 0], [1, 0, 0], [1, 0, -1], [0, 0, -1], sheetTone);
    dyn.tideFill = mb.build(gl);
  }
  {
    // Soft round glow disc (bumper flashes, gate light, lamp halo).
    const mb = new MeshBuilder();
    disc(mb, 0, 0, 1, 0, C.gold, 24);
    dyn.glow = mb.build(gl);
  }
  {
    // White-hot lamp core (v1.0.6): a small near-white disc drawn
    // at each lamp's heart, so the lamps carry genuinely hot points
    // (luminance > 200 after exposure) like the rival's do.
    const mb = new MeshBuilder();
    disc(mb, 0, 0, 1, 0, [1.0, 0.97, 0.88], 16);
    dyn.core = mb.build(gl);
  }
  {
    // Lane lamp discs: lit and unlit variants. v1.0.8 adds the
    // multicoloured lamp set (ember/amber/gold/teal) so the
    // T-I-D-E columns burn in four colours, not one.
    const litTone = [1.0, 0.95, 0.65];
    const lit = new MeshBuilder();
    disc(lit, 0, 0, 38, 0, litTone, 20);
    const dimTone = DISCIPLINED ? [0.29, 0.18, 0.07] : [0.32, 0.3, 0.28];
    const dim = new MeshBuilder();
    disc(dim, 0, 0, 24, 0, dimTone, 20);
    dyn.laneLit = lit.build(gl);
    dyn.laneDim = dim.build(gl);
    const laneTones = DISCIPLINED
      ? [[1.0, 0.48, 0.18], [1.0, 0.83, 0.42], [1.0, 0.83, 0.42], [0.25, 0.88, 0.77]]
      : [[1.0, 0.45, 0.12], [1.0, 0.66, 0.2], [1.0, 0.85, 0.35], [0.15, 0.9, 0.85]];
    dyn.laneCols = laneTones.map((col) => {
      const m = new MeshBuilder();
      disc(m, 0, 0, 38, 0, col, 20);
      return m.build(gl);
    });
  }
  {
    // Lighthouse beam: a long translucent quad pair.
    const mb = new MeshBuilder();
    mb.quad([0, 0, -26], [560, -60, -6], [560, -60, 6], [0, 0, 26], C.gold);
    mb.quad([0, 0, -26], [560, -60, 6], [560, -60, -6], [0, 0, 26], C.gold);
    dyn.beam = mb.build(gl);
  }
  return { items, dyn, bumpers };
}
