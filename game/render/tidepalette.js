// tidepalette.js — Cio's tide palette (variant E, 10 Dec 2026
// night, his reference sheet IMG_5137): five locked colours and
// three named states of the same table. Tide 0% "Biru malam" —
// a deep night-blue field, the ember-orange ramp burning on the
// left, the teal lane cold on the right. Tide 50% "Bara
// berdenyut" — the blue warms, the ember elements pulse brighter,
// the gold inserts light. Tide 100% "Emas cair" — the whole
// playfield runs liquid gold, the teal lane glows against it,
// the bumpers stand dark, the ferry silhouette rides the top.
//
// The palette is not a skin swap: every colour below is a
// function of the live Ember Tide percentage, so the table
// itself is the tide gauge — the mechanic visible in a still
// frame. Renderers ask tideRamp(r.tide) and paint what it says;
// nothing here reads or writes game state.

export const TIDE_INK = {
  night: '#0E2233', // Biru malam — the field at slack tide
  brown: '#3A2618', // deep harbour brown — cabinet, decks, panels
  ember: '#FF7A2E', // the molten left side, pulsing at half tide
  teal: '#3FE0C5',  // the cold right lane, glowing at full tide
  gold: '#FFD36B',  // Emas cair — the field at full tide
};

function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const NIGHT = hexRgb(TIDE_INK.night);
const BROWN = hexRgb(TIDE_INK.brown);
const EMBER = hexRgb(TIDE_INK.ember);
const TEAL = hexRgb(TIDE_INK.teal);
const GOLD = hexRgb(TIDE_INK.gold);

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const scale3 = (a, f) => [a[0] * f, a[1] * f, a[2] * f];
/** Smooth 0→1 between two tide fractions — the flood curve. */
const flood = (t, from, to) => {
  const u = clamp01((t - from) / (to - from));
  return u * u * (3 - 2 * u);
};
export const css = (rgb, alpha = 1) =>
  `rgba(${rgb.map((v) => Math.round(Math.min(255, Math.max(0, v)))).join(',')},${alpha})`;
const gl3 = (rgb) => rgb.map((v) => v / 255);

/**
 * The whole table's colour at a tide percentage (0–100).
 * Returns canvas-ready rgba strings for the floor painter, a GL
 * tint + fog for the 3D world, and a CSS accent for the HUD —
 * one ramp, three renderers, no disagreement between them.
 */
export function tideRamp(tidePct) {
  const t = clamp01(tidePct / 100);
  // The flood: the field holds its night blue through half tide
  // (Bara berdenyut is still a blue table with a burning left
  // side), then liquid gold takes the whole field by full tide.
  const goldFlood = flood(t, 0.55, 1);
  const warm = flood(t, 0.1, 0.6); // blue warming toward brown
  const base = mix3(mix3(NIGHT, scale3(BROWN, 0.92), warm * 0.16), [255, 196, 64], goldFlood);
  // Ember pulse: strongest at half tide, present from the first
  // percent (the left ramp burns even at slack), yielding to
  // gold as the flood completes.
  const pulse = 0.42 + 0.58 * Math.sin(Math.PI * clamp01(t * 1.12));
  const emberAlpha = (0.14 + 0.26 * pulse) * (1 - goldFlood * 0.55);
  // Teal never leaves: the cold lane is the complementary anchor
  // at every state, and it glows hardest against full gold.
  const tealAlpha = 0.78 + 0.22 * t;
  // Gold inserts light in sequence with the tide (the triangle
  // column on Cio's sheet): fraction of the column burning.
  const insertsLit = t;
  // Ferry silhouette sails in over the top arch near full tide.
  const ferryAlpha = flood(t, 0.68, 0.98);
  // World tint for the 3D scene (cabinet, buildings, devices):
  // cool moonlight at slack, neutral at half, hot gold bounce
  // at full — the harbour around the table floods with it.
  const cool = [0.78, 0.90, 1.10];
  const neutral = [1.02, 0.99, 0.94];
  const hot = [1.10, 0.94, 0.66];
  const worldTint = t < 0.5
    ? mix3(cool, neutral, flood(t, 0, 0.5))
    : mix3(neutral, hot, flood(t, 0.5, 1));
  // Fog / clear colour: night harbour → brown dusk → gold haze,
  // kept dark enough that lit windows and lamps still burn.
  const fogRgb = mix3(
    mix3(scale3(NIGHT, 0.72), scale3(BROWN, 0.66), warm),
    scale3(GOLD, 0.34), goldFlood,
  );
  // HUD accent: teal at slack, ember at half, gold at full —
  // the percentage number wears the table's own colour.
  const accent = t < 0.5 ? mix3(TEAL, EMBER, flood(t, 0.05, 0.5))
    : mix3(EMBER, GOLD, flood(t, 0.5, 1));
  return {
    t, goldFlood, pulse,
    floorTop: css(scale3(base, 1.08)),
    floorMid: css(base),
    floorBot: css(scale3(base, 0.82)),
    emberWash: css(EMBER, emberAlpha * 0.7),
    emberCore: css(scale3(EMBER, 1.12), Math.min(0.62, emberAlpha + 0.20)),
    tealWash: css(TEAL, tealAlpha * 0.62),
    tealLane: css(TEAL, tealAlpha),
    tealDeep: css(scale3(TEAL, 0.40), 0.92),
    goldLine: css(GOLD, 0.55 + 0.45 * t),
    brownDeck: css(BROWN, 0.34),
    brownDeep: css(scale3(BROWN, 0.62), 0.88),
    insertLit: css(GOLD, 0.95),
    insertDim: css(scale3(GOLD, 0.42), 0.5),
    insertsLit,
    ferryAlpha,
    ferryInk: css(scale3(BROWN, 0.55), ferryAlpha),
    rivetWarm: css(EMBER, 0.20 + 0.16 * pulse),
    rivetCool: css(TEAL, 0.16 + 0.10 * t),
    scallop: css(mix3(TEAL, GOLD, goldFlood), 0.14),
    poolWarm: css(GOLD, 0.05 + 0.10 * t),
    worldTint,
    fog: gl3(fogRgb),
    accentCss: css(accent),
    barStops: [TIDE_INK.teal, TIDE_INK.ember, TIDE_INK.gold],
  };
}

// ----------------------------------------------------------------
// Variant F — Cio's colour discipline (10 Dec 2026, 22:42 WIB,
// approved "Boleh"). The 60/30/10 law, verbatim in structure:
//   floor 60%     midnight sea-blue #0E2233 -> #163A4A, dark
//                 blue-teal, never violet (not TEMPER's purple)
//   structure 30% dark hull wood #3A2618, brass trim #B8893A
//                 replacing bright gold everywhere structural
//   lit accent    ember #FF7A2E (Ferry Ramp + hot shots), teal
//   10% only      #3FE0C5 (tide path + right lane), liquid gold
//                 #FFD36B (jackpot + lit shots ONLY)
// Lamp law: an unlit lamp is dim dark amber; a lit lamp burns
// bright with glow. Only what must be shot is bright.
//
// The tide no longer floods the floor gold (variant E's pale
// wash). The floor stays deep blue-teal at EVERY tide state, so
// contrast explodes instead of washing out; the transformation
// is carried by lit-accent intensity, the teal tide lane, and
// the insert column lighting in sequence.
export const DISCIPLINE_INK = {
  floorDeep: '#0E2233', // midnight sea, far end of the field
  floorNear: '#163A4A', // blue-teal lift toward the flippers
  hull: '#3A2618',      // dark ship-hull wood, all structure
  brass: '#B8893A',     // trim that replaced bright gold
  ember: '#FF7A2E',     // Ferry Ramp and hot shots
  teal: '#3FE0C5',      // tide path and the right lane
  gold: '#FFD36B',      // jackpot and lit shots, nothing else
  lampOff: '#4A2E12',   // unlit lamp: dim dark amber
};

const FLOOR_DEEP = hexRgb(DISCIPLINE_INK.floorDeep);
const FLOOR_NEAR = hexRgb(DISCIPLINE_INK.floorNear);
const HULL = hexRgb(DISCIPLINE_INK.hull);
const BRASS = hexRgb(DISCIPLINE_INK.brass);
const LAMP_OFF = hexRgb(DISCIPLINE_INK.lampOff);

/**
 * The disciplined table at a tide percentage. Same return shape
 * the floor painter and renderer already consume, so variant F
 * is a palette decision, not a renderer fork. Accent alphas —
 * never the floor — carry the tide: ember pulse peaks at half,
 * teal lane and gold inserts climb to full.
 */
export function disciplineRamp(tidePct) {
  const t = clamp01(tidePct / 100);
  const pulse = 0.35 + 0.65 * Math.sin(Math.PI * clamp01(t * 1.08));
  const emberAlpha = 0.10 + 0.30 * pulse * (0.4 + 0.6 * t);
  const tealAlpha = 0.45 + 0.55 * t;
  const goldAlpha = 0.35 + 0.65 * flood(t, 0.45, 1);
  // World tint stays a cool harbour night at every tide; the
  // harbour does not flood, only the lamps answer the tide.
  const worldTint = mix3([0.82, 0.92, 1.06], [0.98, 0.96, 0.90], flood(t, 0, 1));
  const fogRgb = mix3(scale3(FLOOR_DEEP, 0.66), scale3(HULL, 0.5), 0.35);
  const accent = t < 0.5 ? mix3(TEAL, EMBER, flood(t, 0.05, 0.5))
    : mix3(EMBER, GOLD, flood(t, 0.5, 1));
  return {
    t, goldFlood: 0, pulse,
    floorTop: css(scale3(FLOOR_DEEP, 0.58)),
    floorMid: css(scale3(mix3(FLOOR_DEEP, FLOOR_NEAR, 0.55), 0.58)),
    floorBot: css(scale3(FLOOR_NEAR, 0.58)),
    emberWash: css(EMBER, emberAlpha),
    emberCore: css(EMBER, Math.min(0.55, emberAlpha + 0.16)),
    tealWash: css(TEAL, tealAlpha * 0.16),
    tealLane: css(TEAL, tealAlpha),
    tealDeep: css(scale3(mix3(FLOOR_NEAR, TEAL, 0.20), 0.7), 0.95),
    goldLine: css(BRASS, 0.85),
    brownDeck: css(HULL, 0.20),
    brownDeep: css(scale3(HULL, 0.66), 0.92),
    insertLit: css(GOLD, 0.97),
    insertDim: css(LAMP_OFF, 0.9),
    insertsLit: t,
    ferryAlpha: flood(t, 0.68, 0.98),
    ferryInk: css(scale3(HULL, 0.6), flood(t, 0.68, 0.98)),
    rivetWarm: css(BRASS, 0.20),
    rivetCool: css(TEAL, 0.10 + 0.08 * t),
    scallop: css(TEAL, 0.10),
    poolWarm: css(GOLD, 0.03 + 0.05 * t),
    worldTint,
    fog: gl3(fogRgb),
    accentCss: css(accent),
    barStops: [DISCIPLINE_INK.teal, DISCIPLINE_INK.ember, DISCIPLINE_INK.gold],
  };
}

// ----------------------------------------------------------------
// Variant G — the pixel law (Cio, 10 Dec 2026 22:51 WIB: "Coba
// kenakan piksel frame-nya dulu"). Variant F obeyed the 60/30/10
// discipline per element but measured only ~25% blue in frame
// pixels: walnut columns, brown panels, facade towers and wide
// dressing decks inflated the wood share. G keeps F's element law
// and reassigns the LARGE quiet areas to the floor family —
// midnight sea-blue panels, columns, towers and decks — so the
// measured frame itself lands near 60% blue / 30% hull wood +
// brass / <=10% lit accent. Wood survives where structure is:
// cabinet skirt, rails, banner trim, crates. The floor gradient
// is painted at full ink (F dimmed it to 0.58, which read brown
// under the warm world tint); accents shrink to cores.
export function pixelRamp(tidePct) {
  const base = disciplineRamp(tidePct);
  const t = base.t;
  return {
    ...base,
    floorTop: css(scale3(FLOOR_DEEP, 1.12)),
    floorMid: css(mix3(FLOOR_DEEP, FLOOR_NEAR, 0.55)),
    floorBot: css(scale3(FLOOR_NEAR, 1.08)),
    emberWash: css(EMBER, 0.05 + 0.10 * base.pulse * t),
    emberCore: css(EMBER, 0.16 + 0.14 * t),
    tealWash: css(TEAL, 0.05 + 0.05 * t),
    tealLane: css(TEAL, 0.55 + 0.45 * t),
    tealDeep: css(mix3(FLOOR_NEAR, TEAL, 0.10), 0.96),
    brownDeck: css(mix3(FLOOR_DEEP, FLOOR_NEAR, 0.4), 0.30),
    brownDeep: css(scale3(FLOOR_DEEP, 0.9), 0.94),
    rivetWarm: css(BRASS, 0.13),
    rivetCool: css(TEAL, 0.07 + 0.05 * t),
    scallop: css(TEAL, 0.07),
    poolWarm: css(GOLD, 0.015 + 0.025 * t),
    worldTint: mix3([0.86, 0.95, 1.08], [0.95, 0.98, 1.0], flood(t, 0, 1)),
    fog: gl3(scale3(FLOOR_DEEP, 0.85)),
    ferryInk: css(scale3(FLOOR_DEEP, 0.55), base.ferryAlpha),
  };
}
