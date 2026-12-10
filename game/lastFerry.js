// THE LAST FERRY — EMBERTIDE's wizard mode (Cio's ace card,
// 11 Dec 2026). State flow, one module, read top to bottom:
//
//   IDLE -> PRIMED -> RISING (3 s) -> BOARDING (30 s)
//        -> DEPARTING (4 s) -> RESULT -> IDLE
//
// PRIMED needs the fifth night, a full 100% tide and three
// harbour orders completed; the next Ferry Ramp shot starts
// the mode instead of banking. The liquid tide floods the
// playfield from the drain upward (a shader sheet, visual
// only — physics never feels it), the ferry crosses behind
// the top lane, and every named shot sends the next manifest
// passenger arcing aboard (a lit shot sends two). The wager:
// FERRY BONUS = the hold at mode start x passengers aboard;
// souls left behind are points visibly lost. Ball save covers
// the first 10 s of boarding; a later drain sails her early.
// All timers run on the fixed-step rules clock, all chance on
// the seeded RNG below, so a replayed seed scores identically.

import { MeshBuilder } from './render3d/gl.js';
import { STAGE } from './render/palette.js';

/** The twelve souls booked on the last ferry, in manifest
 * order — the same cast the result gallery prints. */
export const PASSENGERS = [
  { name: 'MARA VANE', role: 'TEA MERCHANT', coat: '#7a4a2b', hat: 'cap', skin: '#e8b98a' },
  { name: 'TOMAS REED', role: 'ROPE MAKER', coat: '#5d6b4a', hat: 'bare', skin: '#c98a5a' },
  { name: 'INES HALD', role: 'LAMP KEEPER', coat: '#8a6a24', hat: 'hood', skin: '#f0c8a0' },
  { name: 'PIETER LUND', role: 'CHART SELLER', coat: '#3e5a6b', hat: 'cap', skin: '#e8b98a' },
  { name: 'ANNA KOVAC', role: 'BELL FOUNDER', coat: '#6b3a4a', hat: 'bonnet', skin: '#f0c8a0' },
  { name: 'JONAS PIKE', role: 'SAIL MAKER', coat: '#4a5d7a', hat: 'bare', skin: '#8a5a3a' },
  { name: 'GRETA MOSS', role: 'BRINE COOPER', coat: '#71563a', hat: 'bonnet', skin: '#e8b98a' },
  { name: 'ELIAS VORN', role: 'COMPASS SMITH', coat: '#54486b', hat: 'cap', skin: '#c98a5a' },
  { name: 'RUTH HARROW', role: 'CHAIN SMITH', coat: '#5a3a3a', hat: 'hood', skin: '#8a5a3a' },
  { name: 'NILS BERG', role: 'FLAG SEWER', coat: '#3a6b5d', hat: 'cap', skin: '#f0c8a0' },
  { name: 'SARA LIND', role: 'FISH MONGER', coat: '#6b5a2e', hat: 'bonnet', skin: '#c98a5a' },
  { name: 'OTTO FENN', role: 'MAIL CLERK', coat: '#44506b', hat: 'cap', skin: '#e8b98a' },
];

/** Where each named shot stands on the table (table coords),
 * so a boarding passenger leaps from the shot that sent them. */
export const SHOT_POS = {
  'SKILL SHOT': [150, 210], 'T-LANE': [238, 150], 'I-LANE': [312, 138],
  'D-LANE': [408, 138], 'E-LANE': [478, 152], 'PROPELLER': [556, 330],
  'FERRY RAMP': [150, 470], 'GOLD LANE': [502, 560], 'BALL LOCK': [178, 876],
  'HARBOUR WALL': [92, 1010], 'WHARF INLANES': [205, 990],
  'BUOY BUMPERS': [360, 400], 'WHARF TARGETS': [150, 640],
  'HARBOUR BEACON': [360, 250],
};

export const LF = { RISING: 3, BOARDING: 30, DEPARTING: 4, RESULT: 5, SAVE: 10, ARC: 0.6 };

export function createLastFerry(seed = 7) {
  return {
    phase: 'IDLE', // IDLE PRIMED RISING BOARDING DEPARTING RESULT
    t: 0, // seconds inside the current phase, fixed-step only
    holdAtStart: 0, // the wager: hold captured as the mode began
    boarded: [], // passenger indices already on deck
    arcs: [], // { index, from:[x,y], t } passengers mid-leap
    texts: [], // { text, index, t } floating "… ABOARD" lines
    bonus: 0, // paid at departure
    lost: 0, // hold value the left-behind souls cost
    early: false, // sailed early on a drain
    rngState: seed >>> 0,
  };
}

/** Seeded RNG (mulberry32): smoke, sparks and any mode chance
 * draw from here, never Math.random, so replays are exact. */
export function lfRandom(lf) {
  lf.rngState = (lf.rngState + 0x6d2b79f5) >>> 0;
  let z = lf.rngState;
  z = Math.imul(z ^ (z >>> 15), z | 1);
  z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
  return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
}

/** The three keys that prime the mode: night five, full tide,
 * three harbour orders completed. */
export function lastFerryPrimed(state) {
  return state.meta.night >= 5 && state.tide >= 100 && (state.meta.ordersDone || 0) >= 3;
}

export function lastFerryActive(state) {
  const p = state.lastFerry.phase;
  return p === 'RISING' || p === 'BOARDING' || p === 'DEPARTING' || p === 'RESULT';
}

/** The wager arithmetic, printed live on the formula banner. */
export function ferryBonus(state) {
  const lf = state.lastFerry;
  return lf.holdAtStart * lf.boarded.length;
}
export function ferryLost(state) {
  const lf = state.lastFerry;
  return lf.holdAtStart * (PASSENGERS.length - lf.boarded.length);
}

/** Ferry Ramp while PRIMED: the tide starts to rise and the
 * hold becomes the stake instead of banking. */
export function startLastFerry(state) {
  const lf = state.lastFerry;
  lf.phase = 'RISING';
  lf.t = 0;
  lf.holdAtStart = state.hold;
  lf.boarded = [];
  lf.arcs = [];
  lf.texts = [];
  lf.bonus = 0;
  lf.lost = 0;
  lf.early = false;
  state.banner = {
    text: 'THE LAST FERRY', sub: 'THE TIDE IS RISING — BOARD THE TWELVE SOULS',
    until: state.now + 3,
  };
}

/** A named shot during BOARDING sends the next soul aboard;
 * a lit shot sends two. Returns the names that boarded. */
export function boardPassenger(state, shotName, lit = false) {
  const lf = state.lastFerry;
  if (lf.phase !== 'BOARDING') return [];
  const sent = [];
  const count = lit ? 2 : 1;
  for (let i = 0; i < count && lf.boarded.length < PASSENGERS.length; i += 1) {
    const index = lf.boarded.length;
    lf.boarded.push(index);
    lf.arcs.push({ index, from: SHOT_POS[shotName] || [360, 600], t: 0 });
    lf.texts.push({ text: `${PASSENGERS[index].role} ABOARD`, index, t: 0 });
    sent.push(PASSENGERS[index].name);
  }
  return sent;
}

/** She sails: the bonus banks into the score, the boarded
 * souls are stamped SAILED in the manifest, the rest is lost. */
export function departLastFerry(state, early = false) {
  const lf = state.lastFerry;
  if (lf.phase !== 'BOARDING') return 0;
  lf.bonus = ferryBonus(state);
  lf.lost = ferryLost(state);
  lf.early = early;
  state.score += lf.bonus;
  state.meta.sailed = lf.boarded.map((i) => PASSENGERS[i].name);
  state.meta.passengersTonight += lf.boarded.length;
  state.meta.passengersTotal += lf.boarded.length;
  lf.phase = 'DEPARTING';
  lf.t = 0;
  state.banner = {
    text: 'THE LAST FERRY SAILS',
    sub: `${lf.boarded.length} OF 12 ABOARD · BONUS +${lf.bonus.toLocaleString('en-US')}`,
    until: state.now + 4,
  };
  return lf.bonus;
}

/** Advance the mode one fixed step. Called from updateRules
 * with the same dt physics uses — no wall clock anywhere. */
export function updateLastFerry(state, dt) {
  const lf = state.lastFerry;
  lf.t += dt;
  for (const arc of lf.arcs) arc.t += dt;
  lf.arcs = lf.arcs.filter((a) => a.t < LF.ARC);
  for (const tx of lf.texts) tx.t += dt;
  lf.texts = lf.texts.filter((tx) => tx.t < 1.6);
  switch (lf.phase) {
    case 'IDLE':
      if (lastFerryPrimed(state)) { lf.phase = 'PRIMED'; lf.t = 0; }
      break;
    case 'PRIMED':
      if (!lastFerryPrimed(state)) { lf.phase = 'IDLE'; lf.t = 0; }
      break;
    case 'RISING':
      if (lf.t >= LF.RISING - 1e-9) {
        lf.phase = 'BOARDING';
        lf.t = 0;
        // Ball save covers the first ten seconds of boarding.
        state.serveAt = state.now;
        state.saveUsed = false;
        state.banner = {
          text: 'BOARD THE LAST FERRY', sub: 'EVERY NAMED SHOT SENDS A SOUL ABOARD',
          until: state.now + 2.4,
        };
      }
      break;
    case 'BOARDING':
      if (lf.t >= LF.BOARDING - 1e-9) departLastFerry(state, false);
      break;
    case 'DEPARTING':
      if (lf.t >= LF.DEPARTING - 1e-9) { lf.phase = 'RESULT'; lf.t = 0; }
      break;
    case 'RESULT':
      if (lf.t >= LF.RESULT - 1e-9) { lf.phase = 'IDLE'; lf.t = 0; }
      break;
    default:
      break;
  }
}

/** Liquid-tide level 0..1: eases up over RISING, full through
 * boarding and departure, settles as the result is read. */
export function tideLevel(lf) {
  if (lf.phase === 'RISING') {
    const u = Math.min(lf.t / LF.RISING, 1);
    return 1 - Math.pow(1 - u, 3); // easeOutCubic
  }
  if (lf.phase === 'BOARDING' || lf.phase === 'DEPARTING') return 1;
  if (lf.phase === 'RESULT') return Math.max(0.55, 1 - lf.t * 0.09);
  return 0;
}

/** Seconds left on the boarding clock, for the countdown. */
export function boardingLeft(lf) {
  if (lf.phase === 'RISING') return LF.BOARDING;
  if (lf.phase === 'BOARDING') return Math.max(0, LF.BOARDING - lf.t);
  return 0;
}

// --- Visual builders (render-only; the state above is law) ---

function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** The liquid tide sheet: one playfield-sized plane just over
 * the floor, additive, depth-write off, drawn under ball and
 * flippers. The flood mask climbs the table's long axis from
 * the drain (uv.y 0) to the arch (uv.y 1) — the plane itself
 * never rises, so the ball stays visible through the glow. */
export function createTideMaterial(gl) {
  const vert = `
    attribute vec3 aPos; attribute vec2 aUv;
    uniform mat4 uMVP; varying vec2 vUv;
    void main() { vUv = aUv; gl_Position = uMVP * vec4(aPos, 1.0); }`;
  const frag = `
    precision mediump float;
    varying vec2 vUv; uniform float uTime; uniform float uLevel; uniform float uRich;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
                 mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
    }
    float fbm(vec2 p) {
      float v = 0.0, a = 0.55;
      for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.1; a *= 0.5; }
      return v;
    }
    void main() {
      float n = fbm(vUv * 6.0 + vec2(0.0, uTime * 0.15));
      float edge = smoothstep(uLevel, uLevel - 0.04, vUv.y);
      // uRich 2 (variant I.2 polish): the I/I.1 wash lifted the
      // whole floor to pale mint-gold — muddy, the frame's main
      // ugliness. The flood now reads as deep ember veins over
      // the midnight floor: darker reds, far less alpha, the
      // glowing edge line kept as the one bright accent.
      float deepMix = clamp(uRich, 0.0, 1.0);
      vec3 deep = mix(vec3(0.55, 0.12, 0.02), vec3(0.42, 0.06, 0.00), deepMix);
      vec3 hot = mix(vec3(1.0, 0.78, 0.25), vec3(0.95, 0.34, 0.02), deepMix);
      vec3 col = mix(deep, hot, n * n);
      col += vec3(1.0, 0.82, 0.38) * smoothstep(0.03, 0.0, abs(vUv.y - uLevel)) * 1.6;
      float alpha = uRich > 1.5 ? 0.045 + 0.055 * n
        : mix(0.16 + 0.10 * n, 0.13 + 0.08 * n, uRich);
      gl_FragColor = vec4(col, edge * alpha);
    }`;
  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error('tide shader: ' + gl.getShaderInfoLog(sh));
    }
    return sh;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vert));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog);
  // Playfield sheet in world space: x across, z drain(+560)
  // to arch(-560); uv.y 0 at the drain so the flood climbs.
  const verts = new Float32Array([
    -332, 1.6, 560, 0, 0, 332, 1.6, 560, 1, 0, 332, 1.6, -560, 1, 1,
    -332, 1.6, 560, 0, 0, 332, 1.6, -560, 1, 1, -332, 1.6, -560, 0, 1,
  ]);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
  return {
    prog, buf,
    aPos: gl.getAttribLocation(prog, 'aPos'),
    aUv: gl.getAttribLocation(prog, 'aUv'),
    uMVP: gl.getUniformLocation(prog, 'uMVP'),
    uTime: gl.getUniformLocation(prog, 'uTime'),
    uLevel: gl.getUniformLocation(prog, 'uLevel'),
    uRich: gl.getUniformLocation(prog, 'uRich'),
  };
}

/** Draw the tide sheet. Caller restores program/blend after. */
export function drawTide(gl, mat, mvp, time, level, rich = 0) {
  gl.useProgram(mat.prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, mat.buf);
  gl.enableVertexAttribArray(mat.aPos);
  gl.enableVertexAttribArray(mat.aUv);
  gl.vertexAttribPointer(mat.aPos, 3, gl.FLOAT, false, 20, 0);
  gl.vertexAttribPointer(mat.aUv, 2, gl.FLOAT, false, 20, 12);
  gl.uniformMatrix4fv(mat.uMVP, false, mvp);
  gl.uniform1f(mat.uTime, time);
  gl.uniform1f(mat.uLevel, level);
  gl.uniform1f(mat.uRich, rich);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE); // additive molten glow
  gl.depthMask(false);
  gl.drawArrays(gl.TRIANGLES, 0, 6);
  gl.depthMask(true);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
}

/** The ferry herself: tapered dark hull, cabin with lit
 * windows, funnel, mast lantern — low-poly, built once.
 * Local frame: bow +x, deck top at y=64, length ~470. */
export function createFerry(gl) {
  // Variant I.2: hull lifted from near-black slab to warm
  // hull-wood with a brass deck line, so she reads as a ship.
  const hull = STAGE.hudI2 ? [0.23, 0.15, 0.09] : [0.10, 0.07, 0.05];
  const hullTop = STAGE.hudI2 ? [0.72, 0.54, 0.23] : [0.19, 0.12, 0.07];
  const cabin = STAGE.hudI2 ? [0.30, 0.20, 0.12] : [0.16, 0.11, 0.07];
  const roof = STAGE.hudI2 ? [0.45, 0.30, 0.15] : [0.30, 0.20, 0.10];
  const mb = new MeshBuilder();
  // Hull: three boxes stepping to a tapered bow and stern.
  mb.box(-150, 22, 0, 180, 44, 92, hull, hullTop);
  mb.box(20, 22, 0, 170, 44, 100, hull, hullTop);
  mb.box(150, 20, 0, 110, 40, 74, hull, hullTop);
  mb.box(218, 16, 0, 46, 32, 40, hull, hullTop); // bow wedge
  mb.box(-232, 18, 0, 30, 36, 64, hull, hullTop); // stern
  mb.box(0, 47, 0, 470, 6, 104, hullTop, hullTop); // deck rim
  // Cabin block + roof, set aft of midships.
  mb.box(-70, 78, 0, 230, 56, 78, cabin, roof);
  mb.box(-70, 110, 0, 246, 8, 88, roof, roof);
  // Wheelhouse forward, funnel aft with a brass cap.
  mb.box(95, 72, 0, 74, 44, 64, cabin, roof);
  mb.box(95, 97, 0, 84, 6, 72, roof, roof);
  mb.cylinder(-168, 0, 17, 104, 58, [0.08, 0.06, 0.05], [0.5, 0.36, 0.15], 12);
  // Mast + lantern post at the bow.
  mb.cylinder(196, 0, 3.5, 44, 92, hull, hull, 8);
  mb.cylinder(-238, 0, 3, 36, 56, hull, hull, 8);
  const body = mb.build(gl);
  // Lit windows: a warm row along cabin and wheelhouse, drawn
  // unlit so she reads as a lit ship against the dark harbour.
  const win = new MeshBuilder();
  const warm = [1.0, 0.72, 0.30];
  for (let i = 0; i < 7; i += 1) win.box(-160 + i * 30, 82, 40, 17, 20, 3, warm, warm);
  for (let i = 0; i < 3; i += 1) win.box(72 + i * 24, 80, 33, 15, 18, 3, warm, warm);
  win.sphere(196, 140, 0, 7, [1.0, 0.83, 0.42], 8, 10); // bow lantern
  win.sphere(-238, 96, 0, 5.5, [1.0, 0.72, 0.30], 8, 10); // stern lantern
  const windows = win.build(gl);
  return { body, windows };
}

/** One manifest soul as a deck figure: coat, head, hat brim.
 * ~52 units tall so silhouettes read at contact-sheet size. */
export function createPassengerMesh(gl, passenger) {
  const coat = hexRgb(passenger.coat);
  const skin = hexRgb(passenger.skin);
  const mb = new MeshBuilder();
  mb.box(0, 20, 0, 21, 40, 13, coat, coat); // coat
  mb.box(0, 3, 0, 17, 6, 11, [0.12, 0.08, 0.05]); // boots shadow
  mb.sphere(0, 47, 0, 8.5, skin, 8, 10); // head
  mb.cylinder(0, 0, 12, 52, 3.5, [0.13, 0.09, 0.05], [0.13, 0.09, 0.05], 12); // hat brim
  mb.cylinder(0, 0, 7.5, 55, 7, [0.13, 0.09, 0.05], [0.13, 0.09, 0.05], 12); // crown
  return mb.build(gl);
}

/** Deck slot i (0..11) in ferry-local space: two rows of six
 * along the rail, facing the table. */
export function deckSlot(i) {
  return { x: -190 + (i % 6) * 72, y: 50, z: i < 6 ? 34 : -30 };
}

/** Catmull-Rom through control points, u in 0..1 — the
 * ferry's crossing path behind the top lane. */
function catmull(points, u) {
  const n = points.length - 1;
  const f = Math.min(u, 0.9999) * n;
  const i = Math.floor(f);
  const t = f - i;
  const p0 = points[Math.max(i - 1, 0)], p1 = points[i];
  const p2 = points[Math.min(i + 1, n)], p3 = points[Math.min(i + 2, n)];
  const t2 = t * t, t3 = t2 * t;
  return [0, 1, 2].map((k) => 0.5 * ((2 * p1[k])
    + (-p0[k] + p2[k]) * t
    + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2
    + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3));
}

/** Ferry pose from mode state: she waits offstage left while
 * the tide rises, crosses left→right through boarding with a
 * gentle bob, then pulls away into the dark on departure. */
export function ferryPose(lf) {
  const bob = Math.sin(lf.t * 2.1) * 2.2; // sin(t) bob, scaled to world
  if (lf.phase === 'RISING') {
    const u = Math.min(lf.t / LF.RISING, 1);
    return { x: -760 + 200 * u, y: -6 + bob, z: -345, ry: 0, visible: true };
  }
  if (lf.phase === 'BOARDING') {
    const u = Math.min(lf.t / LF.BOARDING, 1);
    const [x, , z] = catmull(
      [[-700, 0, -385], [-400, 0, -345], [40, 0, -330], [420, 0, -345], [700, 0, -385]], u);
    return { x, y: -6 + bob, z, ry: Math.sin(u * Math.PI * 2) * 0.03, visible: true };
  }
  if (lf.phase === 'DEPARTING' || lf.phase === 'RESULT') {
    const u = lf.phase === 'RESULT' ? 1 : Math.min(lf.t / LF.DEPARTING, 1);
    return { x: 640 + 520 * u, y: -6 + bob, z: -385 - 260 * u, ry: -0.22 * u, visible: true };
  }
  return { x: -900, y: 0, z: -640, ry: 0, visible: false };
}
