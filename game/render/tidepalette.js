// The tide palette: five locked colours, and every painted colour
// on the table derived from the live Ember Tide percentage, so the
// table itself is the tide gauge — the mechanic visible in a still
// frame. Three ramps share one return shape: the original flood
// ramp, the 60/30/10 discipline ramp, and the pixel-law ramp that
// reassigns the large quiet areas to the floor family. Renderers
// ask a ramp and paint what it says; nothing here touches game state.

export const TIDE_INK = {
  night: '#0E2233',
  brown: '#3A2618',
  ember: '#FF7A2E',
  teal: '#3FE0C5',
  gold: '#FFD36B',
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
const flood = (t, from, to) => {
  const u = clamp01((t - from) / (to - from));
  return u * u * (3 - 2 * u);
};
export const css = (rgb, alpha = 1) =>
  `rgba(${rgb.map((v) => Math.round(Math.min(255, Math.max(0, v)))).join(',')},${alpha})`;
const gl3 = (rgb) => rgb.map((v) => v / 255);
const accentAt = (t) => (t < 0.5
  ? mix3(TEAL, EMBER, flood(t, 0.05, 0.5))
  : mix3(EMBER, GOLD, flood(t, 0.5, 1)));

/** Original flood ramp: night blue holds through half tide while
 * the ember side pulses, then liquid gold takes the whole field by
 * full tide. One ramp feeds floor painter, 3D world and HUD. */
export function tideRamp(tidePct) {
  const t = clamp01(tidePct / 100);
  const goldFlood = flood(t, 0.55, 1.0);
  const warm = flood(t, 0.1, 0.6);
  const warmedNight = mix3(NIGHT, scale3(BROWN, 0.92), warm * 0.16);
  const base = mix3(warmedNight, [255, 196, 64], goldFlood);
  const pulse = 0.42 + 0.58 * Math.sin(Math.PI * clamp01(t * 1.12));
  const emberPeak = 0.14 + 0.26 * pulse;
  const emberAlpha = emberPeak * (1 - goldFlood * 0.55);
  const tealAlpha = 0.78 + t * 0.22;
  const ferryAlpha = flood(t, 0.68, 0.98);
  const worldTint = t < 0.5
    ? mix3([0.78, 0.90, 1.10], [1.02, 0.99, 0.94], flood(t, 0, 0.5))
    : mix3([1.02, 0.99, 0.94], [1.10, 0.94, 0.66], flood(t, 0.5, 1));
  const fogBase = mix3(scale3(NIGHT, 0.72), scale3(BROWN, 0.66), warm);
  const fogRgb = mix3(fogBase, scale3(GOLD, 0.34), goldFlood);
  return {
    t, goldFlood, pulse,
    floorTop: css(scale3(base, 1.08), 1),
    floorMid: css(base),
    floorBot: css(scale3(base, 0.82)),
    emberWash: css(EMBER, emberAlpha * 0.70),
    emberCore: css(scale3(EMBER, 1.12), Math.min(0.62, emberAlpha + 0.2)),
    tealWash: css(TEAL, tealAlpha * 0.62),
    tealLane: css(TEAL, tealAlpha),
    tealDeep: css(scale3(TEAL, 0.4), 0.92),
    goldLine: css(GOLD, 0.55 + 0.45 * t),
    brownDeck: css(BROWN, 0.34 * 1),
    brownDeep: css(scale3(BROWN, 0.62), 0.88),
    insertLit: css(GOLD, 0.95),
    insertDim: css(scale3(GOLD, 0.42), 0.5),
    insertsLit: t,
    ferryAlpha,
    ferryInk: css(scale3(BROWN, 0.55), ferryAlpha),
    rivetWarm: css(EMBER, 0.20 + 0.16 * pulse),
    rivetCool: css(TEAL, 0.16 + 0.10 * t),
    scallop: css(mix3(TEAL, GOLD, goldFlood), 0.14),
    poolWarm: css(GOLD, 0.05 + t * 0.10),
    worldTint,
    fog: gl3(fogRgb),
    accentCss: css(accentAt(t)),
    barStops: [TIDE_INK.teal, TIDE_INK.ember, TIDE_INK.gold],
  };
}

// The 60/30/10 discipline: floor 60% midnight sea-blue, structure
// 30% dark hull wood with brass trim, lit accent at most 10% —
// ember for the ramp and hot shots, teal for the tide path and
// right lane, liquid gold for jackpot and lit shots only. An unlit
// lamp is dim dark amber; only what must be shot is bright. The
// floor stays deep blue-teal at every tide state, so contrast
// explodes instead of washing out; accent intensity carries the tide.
export const DISCIPLINE_INK = {
  floorDeep: '#0E2233',
  floorNear: '#163A4A',
  hull: '#3A2618',
  brass: '#B8893A',
  ember: '#FF7A2E',
  teal: '#3FE0C5',
  gold: '#FFD36B',
  lampOff: '#4A2E12',
};

const FLOOR_DEEP = hexRgb(DISCIPLINE_INK.floorDeep);
const FLOOR_NEAR = hexRgb(DISCIPLINE_INK.floorNear);
const HULL = hexRgb(DISCIPLINE_INK.hull);
const BRASS = hexRgb(DISCIPLINE_INK.brass);
const LAMP_OFF = hexRgb(DISCIPLINE_INK.lampOff);

/** Disciplined ramp: same return shape as the flood ramp, so the
 * palette is a decision, not a renderer fork. Ember pulse peaks at
 * half tide; teal lane and gold inserts climb to full. */
export function disciplineRamp(tidePct) {
  const t = clamp01(tidePct / 100);
  const pulse = 0.35 + 0.65 * Math.sin(Math.PI * clamp01(t * 1.08));
  const emberAlpha = 0.10 + 0.30 * pulse * (0.4 + 0.6 * t);
  const tealAlpha = 0.45 + 0.55 * t;
  const worldTint = mix3([0.82, 0.92, 1.06], [0.98, 0.96, 0.90], flood(t, 0, 1));
  const fogRgb = mix3(scale3(FLOOR_DEEP, 0.66), scale3(HULL, 0.5), 0.35);
  return {
    t, goldFlood: 0, pulse,
    floorTop: css(scale3(FLOOR_DEEP, 0.58), 1),
    floorMid: css(scale3(mix3(FLOOR_DEEP, FLOOR_NEAR, 0.55), 0.58)),
    floorBot: css(scale3(FLOOR_NEAR, 0.58), 1),
    emberWash: css(EMBER, emberAlpha),
    emberCore: css(EMBER, Math.min(0.55, emberAlpha + 0.16)),
    tealWash: css(TEAL, tealAlpha * 0.16 * 1),
    tealLane: css(TEAL, tealAlpha),
    tealDeep: css(scale3(mix3(FLOOR_NEAR, TEAL, 0.2), 0.7), 0.95),
    goldLine: css(BRASS, 0.85),
    brownDeck: css(HULL, 0.2),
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
    accentCss: css(accentAt(t)),
    barStops: [DISCIPLINE_INK.teal, DISCIPLINE_INK.ember, DISCIPLINE_INK.gold],
  };
}

// Pixel law: the discipline obeyed per element but measured only a
// quarter blue in frame pixels, because walnut columns, brown
// panels and wide decks inflated the wood share. This ramp keeps
// the element law and reassigns the large quiet areas — panels,
// columns, towers, decks — to the floor family, so the measured
// frame itself lands near the 60/30/10 split. The floor gradient
// paints at full ink; accents shrink to cores.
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
