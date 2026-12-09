// scene.js — builds the gen3d world from the frozen table data: the
// cabinet and every device as volume geometry, the ferry-ramp ribbon,
// and the harbour environment OUTSIDE the cabinet (city blocks, light-
// house, crane, ferry) so the table sits in a port instead of wearing
// one as wallpaper. Static geometry is merged per material; moving
// parts (flippers, gate, beacon, spinner, balls) are unit meshes the
// renderer poses with model matrices.

import { GATE, RAMP_PATH, TABLE } from '../table.js';
import { MeshBuilder } from './gl.js';

export const W = (x, y) => [x - TABLE.width / 2, y - TABLE.height / 2]; // table -> world xz

const C = {
  wood: [0.36, 0.25, 0.12], woodDark: [0.2, 0.13, 0.06], woodLight: [0.55, 0.4, 0.2],
  brass: [0.55, 0.42, 0.16], gold: [1.0, 0.82, 0.34], cream: [0.96, 0.92, 0.82],
  steel: [0.42, 0.5, 0.62], steelDark: [0.2, 0.25, 0.35],
  bumper: [0.16, 0.32, 0.55], bumperCap: [0.96, 0.92, 0.82],
  rock: [0.23, 0.27, 0.36], water: [0.05, 0.1, 0.19],
  stone: [0.5, 0.56, 0.68], dark: [0.05, 0.08, 0.15],
  target: [0.75, 0.3, 0.24], amber: [1.0, 0.7, 0.25],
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
    strip(-half + 5, half - 5, 0, C.steel);
    strip(-half, -half + 5, 3, C.gold);
    strip(half - 5, half, 3, C.gold);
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

function buildEnvironment(mb, mbPlain) {
  // Harbour water around the cabinet.
  mbPlain.quad([-2600, -3, -2600], [-2600, -3, 2600], [2600, -3, 2600], [2600, -3, -2600], C.water);
  // City blocks behind (far z) — textured in the facade pass.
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
  for (const [x, z, w, h, d] of blocks) mb.box(x, h / 2 - 4, z, w, h, d, [0.92, 0.95, 1.05]);
  // Waterfront row: low blocks just behind the cabinet — the only city
  // a steep main camera can see, standing over the arch.
  const front = [
    [-640, -740, 190, 170], [-430, -720, 170, 220], [-225, -745, 180, 150],
    [0, -725, 170, 200], [225, -740, 185, 165], [435, -720, 175, 215], [645, -745, 195, 180],
  ];
  for (const [x, z, w, h] of front) mb.box(x, h / 2 - 4, z, w, h, 130, [1.0, 1.03, 1.12]);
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

export function buildScene(gl, table, tex) {
  const items = [];
  const add = (mb, opts = {}) => { if (mb.data.length) items.push({ mesh: mb.build(gl), ...opts }); };

  // --- Floor (textured) ---
  {
    const mb = new MeshBuilder();
    mb.quad([-360, 0, -587], [-360, 0, 587], [360, 0, 587], [360, 0, -587], [1, 1, 1],
      [[0, 0], [0, 1], [1, 1], [1, 0]]);
    add(mb, { texture: tex.floor });
  }
  // --- Cabinet + rails from the frozen segment data ---
  {
    const mb = new MeshBuilder();
    for (const s of table.segments) {
      const [ax, az] = W(s.x1, s.y1), [bx, bz] = W(s.x2, s.y2);
      const isArch = s.y1 < 340 && s.y2 < 340 && Math.abs(s.x1 - s.x2) < 90;
      if (isArch) mb.prism(ax, az, bx, bz, 0, 20, 12, C.woodDark, C.wood);
      else if (s.kind === 'slingL' || s.kind === 'slingR') mb.prism(ax, az, bx, bz, 0, 16, 10, C.wood, C.amber);
      else mb.prism(ax, az, bx, bz, 0, 13, 9, C.wood, C.woodLight);
    }
    // Outer cabinet skirt: the trough the table sits in.
    mb.box(-360 - 16, 4, 0, 26, 30, 1230, C.woodDark, C.wood);
    mb.box(360 + 16, 4, 0, 26, 30, 1230, C.woodDark, C.wood);
    mb.box(0, 4, 587 + 16, 770, 30, 26, C.woodDark, C.wood);
    add(mb);
  }
  // --- Circles: bumpers, posts, targets ---
  const bumpers = [];
  {
    const mb = new MeshBuilder();
    for (const cir of table.circles) {
      const [wx, wz] = W(cir.x, cir.y);
      if (cir.kind === 'bumper') {
        mb.cylinder(wx, wz, cir.r, 0, 24, C.bumper, C.bumper, 20);
        mb.cylinder(wx, wz, cir.r - 5, 24, 7, C.bumperCap, C.bumperCap, 20);
        bumpers.push({ x: wx, z: wz, id: cir.id });
      } else if (cir.kind === 'target') {
        mb.box(wx, 13, wz, 15, 26, 15, C.target, C.cream);
      } else {
        mb.cylinder(wx, wz, cir.r, 0, 17, C.brass, C.gold, 10);
      }
    }
    add(mb);
  }
  // --- Medallion coins (textured faces) ---
  {
    const side = new MeshBuilder();
    side.cylinder(...(() => { const [x, z] = W(330, 890); return [x, z]; })(), 84, 0, 10, C.brass, C.brass, 36);
    side.cylinder(...(() => { const [x, z] = W(465, 895); return [x, z]; })(), 30, 0, 9, C.brass, C.brass, 24);
    add(side);
    const face = new MeshBuilder();
    disc(face, ...(() => { const [x, z] = W(330, 890); return [x, z]; })(), 84, 10.6, [1, 1, 1], 36);
    add(face, { texture: tex.compass });
    const face2 = new MeshBuilder();
    disc(face2, ...(() => { const [x, z] = W(465, 895); return [x, z]; })(), 30, 9.6, [1, 1, 1], 24);
    add(face2, { texture: tex.anchor });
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
    const mbPlain = new MeshBuilder();
    buildEnvironment(mbTex, mbPlain);
    add(mbTex, { texture: tex.facade });
    add(mbPlain);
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
    const mb = new MeshBuilder();
    mb.box(33, 8, 0, 66, 16, 21, C.cream, C.gold);
    mb.cylinder(0, 0, 13, 0, 19, C.brass, C.gold, 14);
    dyn.flipper = mb.build(gl);
  }
  {
    const mb = new MeshBuilder();
    mb.box(28, 9, 0, 56, 18, 14, C.gold, C.cream);
    mb.cylinder(0, 0, 10, 0, 20, C.brass, C.brass, 12);
    dyn.gate = mb.build(gl);
  }
  {
    const mb = new MeshBuilder();
    mb.box(0, 22, 0, 70, 6, 9, C.amber, C.gold);
    dyn.beacon = mb.build(gl);
  }
  {
    const mb = new MeshBuilder();
    mb.box(0, 17, 0, 46, 34, 7, C.brass, C.gold);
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
    mb.box(0, 3, -170, 20, 6, 340, [0.25, 0.48, 0.75], [0.35, 0.58, 0.85]);
    dyn.tideBar = mb.build(gl);
  }
  {
    // Translucent tide fill over the lower playfield (unit quad).
    const mb = new MeshBuilder();
    mb.quad([0, 0, 0], [1, 0, 0], [1, 0, -1], [0, 0, -1], [0.3, 0.5, 0.78]);
    dyn.tideFill = mb.build(gl);
  }
  {
    // Soft round glow disc (bumper flashes, gate light, lamp halo).
    const mb = new MeshBuilder();
    disc(mb, 0, 0, 1, 0, C.gold, 24);
    dyn.glow = mb.build(gl);
  }
  {
    // Lane lamp discs: lit and unlit variants.
    const lit = new MeshBuilder(); disc(lit, 0, 0, 24, 0, C.gold, 20);
    const dim = new MeshBuilder(); disc(dim, 0, 0, 24, 0, [0.3, 0.34, 0.42], 20);
    dyn.laneLit = lit.build(gl);
    dyn.laneDim = dim.build(gl);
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
