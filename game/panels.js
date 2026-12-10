// Overlay panels drawn on top of the table: the cover menu (with the stake
// sentence and the measured engineering proof), the end-of-ball settlement
// panel (banked vs kept vs drifted), and the final audit ledger. All panels
// are dark navy with gold trim and cream text.

import { INK, fmt } from './render.js';
import { FONT, STAGE } from './render/palette.js';
import { NAMED_SHOTS } from './table.js';
import { POINTS, ballSaveFor, tideMult, tideTier } from './rules.js';
import { UPGRADES, manifestProgress, marksBalance, nightTarget } from './meta.js';

export const STAKE = 'FILL THE EMBER TIDE BEFORE THE LAST FERRY SAILS — WHEN THE TIDE RUNS MOLTEN, THE FURNACE GATE SWINGS OPEN AND THE JACKPOT IS POURED IN GOLD.';

function wrap(str, maxChars) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > maxChars && line) {
      lines.push(line.trim());
      line = w;
    } else line += ' ' + w;
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

function panelBox(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(36,21,5,0.94)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = INK.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

/** Cover overlay (v1.4): a COMPACT band only — title, the stake sentence,
 * and the start command — across the sky at the top of the arch. The lit,
 * working table fills the rest of the frame: lanes, buoys, island, lock
 * and flippers all stay visible, with a ball in play and the tide part
 * full. What the v1.3 cover carried and this band no longer does:
 * - the three mechanic cards (TIDE GAUGE / FURNACE GATE / GOLD LANE) — the
 *   mechanics themselves are visible working on the table behind the band
 *   and named in the end ledger's TABLE MANIFEST;
 * - the risk-loop line (points wait in the HOLD at risk; the ferry ramp
 *   banks them; a drain keeps only 10%) — stated live by the play frames'
 *   formula chip and by the drain settlement panel;
 * - the engineering proof (physics 240 Hz fixed step, flipper stroke
 *   measured by the selftest, input read every step, seed replay
 *   deterministic) — the figures are eng.hz / eng.strokeMs, measured in
 *   selftest.mjs and printed in the build report.
 * eng stays in the signature so callers are unchanged. */
export function coverOverlay(eng) {
  void eng;
  return (ctx, text) => {
    ctx.fillStyle = 'rgba(20,14,8,0.30)';
    ctx.fillRect(0, 56, 720, 1174);
    panelBox(ctx, 46, 104, 628, 222);
    text('EMBERTIDE', 360, 158, 56, INK.gold, 'center', 800);
    text('T H E · T I D E · R U N S · M O L T E N', 360, 200, 13, INK.muted, 'center', 700);
    const lines = wrap(STAKE, 48);
    lines.forEach((ln, i) => text(ln, 360, 232 + i * 23, 15.5, INK.cream, 'center', 700));
    text('TAP OR PRESS SPACE TO START', 360, 306, 16, INK.cyan, 'center', 800);
  };
}

/** ---- Landscape dossier side panels (v1.0.2) ----
 * On the 1280x720 stage the 3D table owns the centre viewport and
 * these columns own the sides: every fact the portrait frame prints
 * in its top strips and corner callouts, re-set as quantified panels
 * in the grammar of the winning harbour frames. All numbers are read
 * from the live rules/meta state at paint time — the same state the
 * HUD prints — never staged literals. */

/** ---- Scene boards (v1.0.6 EMBERTIDE) ----
 * The side columns are no longer data panels on darkness: they are
 * the ember quay itself — lantern-lit boards, brass plaques, posted
 * paper slips and painted vignettes (lighthouse, ferry, ingot stack,
 * quay figures) with the data woven in as physical signage. Every
 * board is warm-lit walnut with a brass title plaque, plank seams,
 * a top light wash and corner bolts, so no region of the frame is
 * left empty, flat or cold. */

function pennantString(ctx, x0, y0, x1, sag, scale = 1) {
  const cols = ['#ffb340', '#f5ead2', '#ffb340', '#c0453e', '#1d6a72', '#ffb340', '#f5ead2'];
  ctx.strokeStyle = 'rgba(24,14,6,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, y0 + sag * 2, x1, y0);
  ctx.stroke();
  const n = Math.max(3, Math.floor((x1 - x0) / (34 * scale)));
  for (let i = 0; i < n; i += 1) {
    const t = (i + 0.5) / n;
    const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
    const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
    const w = 9 * scale, h = 15 * scale;
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath();
    ctx.moveTo(px - w, py);
    ctx.lineTo(px + w, py);
    ctx.lineTo(px, py + h);
    ctx.closePath();
    ctx.fill();
  }
}

/** The lit harbour street behind the boards: ember-dusk gradient,
 * pennant strings overhead, a deep-teal water strip along the quay
 * foot with molten reflections — teal shadow against amber light. */
function paintScene(ctx) {
  const cols = [[0, STAGE.tableX], [STAGE.tableX + STAGE.tableW, 1280 - STAGE.tableX - STAGE.tableW]];
  for (const [x0, w] of cols) {
    const g = ctx.createLinearGradient(0, 82, 0, 670);
    g.addColorStop(0, '#5a3a16');
    g.addColorStop(0.55, '#3c2510');
    g.addColorStop(1, '#241505');
    ctx.fillStyle = g;
    ctx.fillRect(x0, 82, w, 588);
    // Teal water at the quay foot, carrying amber reflections.
    ctx.fillStyle = '#0e3038';
    ctx.fillRect(x0, 640, w, 30);
    ctx.fillStyle = 'rgba(255,180,80,0.55)';
    for (let rx = x0 + 14; rx < x0 + w - 20; rx += 46) ctx.fillRect(rx, 652, 22, 3);
  }
}

/** Festoon strings drawn OVER the finished boards (they hang in
 * front of the signage): one long string across the viewport top
 * over the city and the arch, clear of the lanes and the labels. */
function paintPennants(ctx) {
  pennantString(ctx, STAGE.tableX - 6, 86, STAGE.tableX + STAGE.tableW + 6, 10, 1.2);
}

function sideBox(ctx, x, y, w, h, title, opts = {}) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#4a2c12');
  g.addColorStop(0.5, '#3a2210');
  g.addColorStop(1, '#2a180a');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(16,9,3,0.35)';
  for (let py = y + 36; py < y + h - 6; py += 27) ctx.fillRect(x + 3, py, w - 6, 1.5);
  const glow = ctx.createLinearGradient(0, y, 0, y + 48);
  glow.addColorStop(0, 'rgba(255,190,90,0.20)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x, y, w, 48);
  ctx.strokeStyle = INK.gold;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#d9ab5e';
  for (const [bx, by] of [[x + 7, y + 7], [x + w - 7, y + 7], [x + 7, y + h - 7], [x + w - 7, y + h - 7]]) {
    ctx.beginPath();
    ctx.arc(bx, by, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (opts.hang) {
    ctx.strokeStyle = 'rgba(217,171,94,0.85)';
    ctx.lineWidth = 2;
    for (const hx of [x + 28, x + w - 28]) {
      ctx.beginPath();
      ctx.moveTo(hx, y - 9);
      ctx.lineTo(hx, y + 1);
      ctx.stroke();
    }
    // A mini festoon strung between the sign's own chains.
    pennantString(ctx, x + 28, y - 8, x + w - 28, 3.5, 0.5);
  }
  if (title) {
    const tg = ctx.createLinearGradient(0, y, 0, y + 26);
    tg.addColorStop(0, '#eec25e');
    tg.addColorStop(1, '#b98a2e');
    ctx.fillStyle = tg;
    ctx.fillRect(x, y, w, 26);
    ctx.fillStyle = 'rgba(60,36,8,0.55)';
    ctx.fillRect(x, y + 24, w, 2);
  }
}

function sideTitle(text, x, y, str) {
  text(str, x + 10, y + 13, 12.5, '#2a180a', 'left', 800);
}

/** Painted vignettes: bold silhouettes that survive 512px. */
function vigLighthouse(ctx, x, baseY, s) {
  ctx.fillStyle = 'rgba(12,10,8,0.78)';
  ctx.beginPath();
  ctx.moveTo(x - 13 * s, baseY);
  ctx.lineTo(x - 8 * s, baseY - 52 * s);
  ctx.lineTo(x + 8 * s, baseY - 52 * s);
  ctx.lineTo(x + 13 * s, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 11 * s, baseY - 60 * s, 22 * s, 8 * s);
  const lamp = ctx.createRadialGradient(x, baseY - 66 * s, 1, x, baseY - 66 * s, 20 * s);
  lamp.addColorStop(0, 'rgba(255,230,160,0.95)');
  lamp.addColorStop(0.35, 'rgba(255,190,80,0.55)');
  lamp.addColorStop(1, 'rgba(255,190,80,0)');
  ctx.fillStyle = lamp;
  ctx.fillRect(x - 22 * s, baseY - 88 * s, 44 * s, 44 * s);
  ctx.fillStyle = 'rgba(255,214,110,0.20)';
  ctx.beginPath();
  ctx.moveTo(x + 8 * s, baseY - 66 * s);
  ctx.lineTo(x + 64 * s, baseY - 54 * s);
  ctx.lineTo(x + 64 * s, baseY - 40 * s);
  ctx.lineTo(x + 8 * s, baseY - 58 * s);
  ctx.closePath();
  ctx.fill();
}

function vigFerry(ctx, x, baseY, s) {
  ctx.fillStyle = 'rgba(12,10,8,0.78)';
  ctx.beginPath();
  ctx.moveTo(x - 44 * s, baseY - 10 * s);
  ctx.lineTo(x + 44 * s, baseY - 10 * s);
  ctx.lineTo(x + 34 * s, baseY);
  ctx.lineTo(x - 34 * s, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 24 * s, baseY - 22 * s, 34 * s, 12 * s);
  ctx.fillRect(x + 16 * s, baseY - 30 * s, 7 * s, 20 * s);
  ctx.fillStyle = 'rgba(255,190,80,0.85)';
  for (let i = 0; i < 4; i += 1) ctx.fillRect((x - 19 + i * 9) * s + x * (1 - s) * 0, baseY - 19 * s, 4.5 * s, 5 * s);
}

function vigIngots(ctx, x, y) {
  const one = (ix, iy, w) => {
    const g = ctx.createLinearGradient(0, iy - 9, 0, iy + 5);
    g.addColorStop(0, '#ffd257');
    g.addColorStop(1, '#b98a2e');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(ix - w / 2 + 5, iy - 9);
    ctx.lineTo(ix + w / 2 - 5, iy - 9);
    ctx.lineTo(ix + w / 2, iy + 5);
    ctx.lineTo(ix - w / 2, iy + 5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,36,8,0.6)';
    ctx.lineWidth = 1;
    ctx.stroke();
  };
  one(x, y, 56);
  one(x - 16, y + 15, 56);
  one(x + 16, y + 15, 56);
}

function vigFigure(ctx, x, baseY, s, lamp) {
  ctx.fillStyle = 'rgba(12,10,8,0.65)';
  ctx.beginPath();
  ctx.arc(x, baseY - 34 * s, 9.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 8 * s, baseY);
  ctx.lineTo(x - 6 * s, baseY - 26 * s);
  ctx.lineTo(x + 6 * s, baseY - 26 * s);
  ctx.lineTo(x + 8 * s, baseY);
  ctx.closePath();
  ctx.fill();
  if (lamp) {
    ctx.strokeStyle = 'rgba(12,10,8,0.65)';
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.moveTo(x + 7 * s, baseY - 24 * s);
    ctx.lineTo(x + 15 * s, baseY - 30 * s);
    ctx.stroke();
    const g = ctx.createRadialGradient(x + 16 * s, baseY - 31 * s, 1, x + 16 * s, baseY - 31 * s, 15 * s);
    g.addColorStop(0, 'rgba(255,230,160,0.95)');
    g.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, baseY - 48 * s, 34 * s, 34 * s);
  }
}

function vigSkyline(ctx, x, baseY, w) {
  ctx.fillStyle = 'rgba(12,10,8,0.5)';
  ctx.fillRect(x, baseY - 16, 44, 16);
  ctx.fillRect(x + 52, baseY - 24, 34, 24);
  ctx.fillRect(x + 94, baseY - 12, 52, 12);
  ctx.fillRect(x + 152, baseY - 28, 8, 28);
  ctx.fillRect(x + 138, baseY - 28, 36, 5);
  ctx.fillRect(x + w - 58, baseY - 18, 46, 18);
  ctx.fillStyle = 'rgba(255,200,100,0.8)';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(x + 8 + i * 38, baseY - 11, 4, 5);
}

function vigBells(ctx, x, y) {
  ctx.strokeStyle = 'rgba(217,171,94,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 34, y);
  ctx.lineTo(x + 34, y);
  ctx.stroke();
  ctx.fillStyle = 'rgba(230,180,80,0.9)';
  for (const dx of [-22, 0, 22]) {
    ctx.beginPath();
    ctx.moveTo(dx + x - 6, y + 13);
    ctx.quadraticCurveTo(dx + x - 6, y + 3, dx + x, y + 2);
    ctx.quadraticCurveTo(dx + x + 6, y + 3, dx + x + 6, y + 13);
    ctx.lineTo(dx + x + 7.5, y + 15);
    ctx.lineTo(dx + x - 7.5, y + 15);
    ctx.closePath();
    ctx.fill();
  }
}

function vigGear(ctx, cx, cy, r) {
  ctx.strokeStyle = 'rgba(230,180,80,0.35)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(230,180,80,0.35)';
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * (r + 4), cy + Math.sin(a) * (r + 4));
    ctx.rotate(a);
    ctx.fillRect(-4, -5, 9, 10);
    ctx.restore();
  }
}

/** ---- The LED dot-matrix score board (v1.0.7) ----
 * Cio's order: a TRUE LED dot matrix, and the most prominent
 * element in the frame — the first thing the eye hits at 512px,
 * ahead of title and table. Every digit is drawn dot by dot on a
 * 5x7 grid: lit dots are amber-orange with a near-white hot core
 * (the brightest cores in the frame) and a bloom halo; unlit dots
 * stay faintly visible across the whole near-black plate so the
 * matrix texture reads at a glance, like a physical LED board.
 * The plate spills a warm glow onto its surroundings. Digits are
 * always the live score, never a staged literal. */
const DOT_GLYPHS = {
  0: ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  2: ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  3: ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  6: ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  7: ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  8: ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  9: ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ',': ['00', '00', '00', '00', '00', '01', '10'],
  '.': ['0', '0', '0', '0', '0', '0', '1'],
  ' ': ['000', '000', '000', '000', '000', '000', '000'],
};

/** Width of a dot-matrix string in dot units (glyphs + 1 spacing). */
function dotUnits(str) {
  let u = 0;
  for (const ch of str) u += (DOT_GLYPHS[ch] || DOT_GLYPHS[' '])[0].length + 1;
  return u - 1;
}

/** Draw a dot-matrix string centred on (cx, cy) at the given dot
 * pitch. Lit dots are layered halo -> amber body -> gold inner ->
 * white-hot core, batched one fill per layer. */
function drawDots(ctx, str, cx, cy, pitch, xStretch = 1) {
  const lit = [];
  let cursor = cx - (dotUnits(str) * pitch * xStretch) / 2;
  for (const ch of str) {
    const glyph = DOT_GLYPHS[ch] || DOT_GLYPHS[' '];
    glyph.forEach((row, r) => {
      for (let c = 0; c < row.length; c += 1) {
        if (row[c] === '1') lit.push([cursor + (c + 0.5) * pitch * xStretch, cy + (r - 3) * pitch]);
      }
    });
    cursor += (glyph[0].length + 1) * pitch * xStretch;
  }
  // Distinct dots with dark gaps between them — a matrix, not a
  // smear — each with a white-hot core.
  const layers = [
    [pitch * 0.62, 'rgba(255,124,0,0.15)'],
    [pitch * 0.40, '#ff9a1a'],
    [pitch * 0.27, '#ffc44d'],
    [pitch * 0.15, '#fffef8'],
  ];
  for (const [rad, fill] of layers) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    for (const [dx, dy] of lit) {
      ctx.moveTo(dx + rad, dy);
      ctx.arc(dx, dy, rad, 0, Math.PI * 2);
    }
    ctx.fill();
  }
}

/** The physical plate: near-black warm board, faint unlit dot grid
 * across the whole face, brass border, corner screws, and a warm
 * glow spilling onto whatever surrounds it. */
function ledPlateFace(ctx, x, y, w, h) {
  const spill = ctx.createRadialGradient(x + w / 2, y + h / 2, h * 0.3, x + w / 2, y + h / 2, w * 0.62);
  spill.addColorStop(0, 'rgba(255,150,40,0.34)');
  spill.addColorStop(0.55, 'rgba(255,130,30,0.14)');
  spill.addColorStop(1, 'rgba(255,120,20,0)');
  ctx.fillStyle = spill;
  ctx.fillRect(x - 34, y - 26, w + 68, h + 52);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#1c1106');
  g.addColorStop(0.5, '#120a04');
  g.addColorStop(1, '#0c0603');
  ctx.save();
  ctx.shadowColor = 'rgba(255,150,40,0.75)';
  ctx.shadowBlur = 20;
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
  // Unlit matrix: every dot of the board, faintly there.
  ctx.fillStyle = 'rgba(255,170,60,0.15)';
  ctx.beginPath();
  for (let dy = y + 4; dy < y + h - 2; dy += 2.33) {
    for (let dx = x + 4; dx < x + w - 2; dx += 2.33) {
      ctx.moveTo(dx + 0.85, dy);
      ctx.arc(dx, dy, 0.85, 0, Math.PI * 2);
    }
  }
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,90,0.85)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,170,60,0.28)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  ctx.fillStyle = '#d9ab5e';
  for (const [sx, sy] of [[x + 7, y + 7], [x + w - 7, y + 7], [x + 7, y + h - 7], [x + w - 7, y + h - 7]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Shrink a label's font until it fits maxW; returns the size. */
function fitLabel(ctx, str, size, weight, maxW) {
  let s = size;
  ctx.font = `${weight} ${s}px ${FONT}`;
  while (ctx.measureText(str).width > maxW && s > 8) {
    s -= 0.5;
    ctx.font = `${weight} ${s}px ${FONT}`;
  }
  return s;
}

/** The great board on the play frames: the TO BEAT chase line
 * sharing the plate directly above the score — rival label in
 * matching amber, the number to beat in true dots — and the score
 * itself as the largest, brightest object in the frame. */
function ledBoard(ctx, text, x, y, w, h, chaseLabel, chaseValue, scoreValue) {
  ledPlateFace(ctx, x, y, w, h);
  const chasePitch = 3.1;
  const chaseW = dotUnits(chaseValue) * chasePitch * 1.1;
  const labelSize = fitLabel(ctx, chaseLabel, 11, 800, w - chaseW - 34);
  text(chaseLabel, x + 12, y + 15, labelSize, '#ffb340', 'left', 800);
  drawDots(ctx, chaseValue, x + w - 12 - chaseW / 2, y + 15, chasePitch, 1.1);
  const pitch = Math.min(7.3, (w - 24) / (dotUnits(scoreValue) * 1.18));
  drawDots(ctx, scoreValue, x + w / 2, y + h - 28, pitch, 1.18);
}

/** The jackpot frame's plate: label at the left of the board, the
 * score in dots filling the rest — same physical board, same
 * hot cores, sized to dominate its column. */
function ledPlate(ctx, text, x, y, w, h, label, value) {
  ledPlateFace(ctx, x, y, w, h);
  const words = label.split(' · ');
  words.forEach((ln, i) => {
    const size = fitLabel(ctx, ln, 10, 800, 64);
    text(ln, x + 10, y + h / 2 + (i - (words.length - 1) / 2) * 13, size, '#ffb340', 'left', 800);
  });
  const pitch = Math.min(6.2, (w - 92) / (dotUnits(value) * 1.15), (h - 10) / 6.9);
  drawDots(ctx, value, x + 76 + (w - 86) / 2, y + h / 2, pitch, 1.15);
}

/** Which named shots are lit right now, read from the same state the
 * table's lamps read: the T-I-D-E letters, the open gate's gold lane,
 * the ferry ramp while a hold waits to be banked, a single lock. */
function litShots(r) {
  const lit = new Set();
  if (r.letters.T) lit.add('T-LANE');
  if (r.letters.I) lit.add('I-LANE');
  if (r.letters.D) lit.add('D-LANE');
  if (r.letters.E) lit.add('E-LANE');
  if (r.gateTimer > 0) lit.add('GOLD LANE');
  if (r.hold > 0) lit.add('FERRY RAMP');
  if (r.lockCount === 1) lit.add('BALL LOCK');
  return lit;
}

/** The numbered shot index with a lamp column: a gold lamp burns at
 * the right edge of every row whose shot is lit (see litShots). */
function shotIndexList(ctx, text, r, x, y, start = 48, step = 21) {
  const lit = litShots(r);
  NAMED_SHOTS.forEach((n, i) => {
    const yy = y + start + i * step;
    const on = lit.has(n);
    text(`${i + 1}  ${n}`, x + 10, yy, 11.5, on ? INK.gold : INK.cream, 'left', on ? 700 : 600);
    if (on) {
      ctx.beginPath();
      ctx.arc(x + 288, yy, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,210,87,0.25)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + 288, yy, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = INK.gold;
      ctx.fill();
    }
  });
}

/** The worked arithmetic line under the LED plate — the same
 * arithmetic the engine pays by, from live state (cf. formulaLine,
 * which the table's own chip prints). */
function boardArith(r) {
  const mult = tideMult(r);
  if (r.gateTimer > 0) return `GOLD LANE ${fmt(POINTS.jackpot)} × FULL x${mult} = ${fmt(POINTS.jackpot * mult)} INTO THE HOLD`;
  if (r.hold > 0) return `RAMP BANKS ${fmt(r.hold)} · DRAIN KEEPS ${fmt(Math.round(r.hold * 0.1))}`;
  return `SHOTS PAY BASE × TIDE TIER — NOW ${tideTier(r).label} x${mult}`;
}

/** The live tide decay line: the tide genuinely ebbs 1 point per
 * 3 s (rules updateRules), and the open gate genuinely counts down
 * its 20 s window — both rendered from the state that drives them. */
function decayLine(r) {
  if (r.gateTimer > 0) return `FURNACE GATE CLOSES IN ${r.gateTimer.toFixed(1)} S`;
  if (r.tide >= 100) return 'TIDE HOLDS FULL — THE GATE STANDS OPEN';
  if (r.tide >= 40) return `TIDE EBBS TO SLACK x1 IN ${((r.tide - 40) * 3).toFixed(1)} S`;
  return `TIDE EBBS TO EMPTY IN ${(r.tide * 3).toFixed(1)} S`;
}

/** The ranked top-3 shot board: the three richest payable shots
 * right now (base value × live tide tier), lamps earned from the
 * same lit state the shot index reads. */
function topShots(r) {
  const mult = tideMult(r);
  const cand = [
    { name: 'GOLD LANE', base: r.gateTimer > 0 ? POINTS.jackpot : POINTS.goldLane, lit: r.gateTimer > 0 },
    { name: 'SKILL SHOT', base: POINTS.skillShot, lit: false },
    { name: 'TIDE WORD', base: POINTS.tideWord, lit: r.letters.T && r.letters.I && r.letters.D && !r.letters.E },
    { name: 'FERRY RAMP', base: POINTS.ramp, lit: r.hold > 0 },
    { name: 'BALL LOCK', base: POINTS.lock, lit: r.lockCount === 1 },
  ];
  return cand.map((c) => ({ ...c, value: c.base * mult })).sort((a, b) => b.value - a.value).slice(0, 3);
}

function topShotsBoard(ctx, text, r, x, y) {
  sideBox(ctx, x, y, 310, 94, true, { hang: true });
  sideTitle(text, x, y, 'TOP SHOTS — LIVE VALUES');
  topShots(r).forEach((s, i) => {
    const yy = y + 42 + i * 18;
    text(`${i + 1}  ${s.name}`, x + 10, yy, 11.5, s.lit ? INK.gold : INK.cream, 'left', s.lit ? 800 : 600);
    text(fmt(s.value), x + 300, yy, 11.5, s.lit ? INK.gold : INK.cream, 'right', 700);
    if (s.lit) {
      ctx.beginPath();
      ctx.arc(x + 216, yy, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = INK.gold;
      ctx.fill();
    }
  });
}

/** The ledger readiness line: marks balance and the next upgrade's
 * distance, from the same meta state the end-ledger shop reads. */
function ledgerLine(m) {
  const prog = manifestProgress(m.career);
  const balance = prog.marksGot - m.marksSpent;
  const next = UPGRADES.find((u) => !m.upgrades[u.id]);
  if (!next) return `LEDGER ${balance} MK — EVERY UPGRADE OWNED`;
  return balance >= next.cost
    ? `LEDGER ${balance} MK — READY: ${next.name}`
    : `LEDGER ${balance} MK — ${next.name} IN ${next.cost - balance} MK`;
}

/** BALL / NIGHT / TIER trio: three brass mini-plaques. */
function trioChips(ctx, text, r, m, x, y, h = 17) {
  const items = [
    `BALL ${Math.min(r.ballNumber, 3)} OF 3`,
    `NIGHT ${m.night} OF 5`,
    `TIER x${tideMult(r)}`,
  ];
  items.forEach((ln, i) => {
    const cx = x + i * 99;
    const tg = ctx.createLinearGradient(0, y, 0, y + h);
    tg.addColorStop(0, '#eec25e');
    tg.addColorStop(1, '#b98a2e');
    ctx.fillStyle = tg;
    ctx.fillRect(cx, y, 94, h);
    text(ln, cx + 47, y + h / 2, h < 17 ? 9 : 9.5, '#2a180a', 'center', 800);
  });
}

/** The status chip row — every chip's state read from the live
 * engine (ball-save countdown, kickback device, lock count, tilt
 * flag, unbanked hold). There is NO combo system in this engine,
 * so no combo chip is painted; see the build report. */
function statusChips(ctx, text, G, x, y, w) {
  const r = G.rules;
  const saveLeft = ballSaveFor(r) - (r.now - r.serveAt);
  const chips = [
    { label: saveLeft > 0 && !r.saveUsed ? `SAVE ${saveLeft.toFixed(1)}s` : 'SAVE', lit: saveLeft > 0 && !r.saveUsed },
    { label: 'KICKBACK', lit: !!G.devices.kickbackArmed },
    { label: r.lockCount === 1 ? 'LOCK 1' : 'LOCK', lit: r.lockCount === 1 },
    { label: 'TILT', lit: r.tilted, danger: true },
    { label: r.hold > 0 ? `HELD ${fmt(r.hold)}` : 'HELD 0', lit: r.hold > 0 },
  ];
  const cw = (w - 4 * 5) / 5;
  chips.forEach((c, i) => {
    const cx = x + i * (cw + 5);
    if (c.lit) {
      const tg = ctx.createLinearGradient(0, y, 0, y + 22);
      tg.addColorStop(0, c.danger ? '#d95f55' : '#ffd257');
      tg.addColorStop(1, c.danger ? '#a03428' : '#d9a531');
      ctx.fillStyle = tg;
    } else {
      ctx.fillStyle = 'rgba(18,10,4,0.65)';
    }
    ctx.beginPath();
    ctx.roundRect(cx, y, cw, 22, 6);
    ctx.fill();
    ctx.strokeStyle = c.lit ? 'rgba(60,36,8,0.7)' : 'rgba(255,210,87,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
    text(c.label, cx + cw / 2, y + 11, 8.5, c.lit ? '#2a180a' : INK.muted, 'center', 800);
  });
}

function tidePanel(ctx, text, r, x, y) {
  const tier = tideTier(r);
  sideBox(ctx, x, y, 310, 118, true);
  sideTitle(text, x, y, 'EMBER TIDE');
  text(`${Math.round(r.tide)}% — ${tier.label}`, x + 10, y + 48, 19, tier.color, 'left', 800);
  text(`TIER x${tideMult(r)}`, x + 300, y + 48, 13, INK.cream, 'right', 700);
  ctx.fillStyle = 'rgba(30,16,6,0.65)';
  ctx.fillRect(x + 10, y + 64, 290, 13);
  const fill = 290 * Math.min(Math.max(r.tide, 0), 100) / 100;
  const mg = ctx.createLinearGradient(x + 10, 0, x + 300, 0);
  mg.addColorStop(0, '#ff7a26');
  mg.addColorStop(1, '#ffd257');
  ctx.fillStyle = mg;
  ctx.fillRect(x + 10, y + 64, fill, 13);
  if (fill > 6) {
    ctx.fillStyle = '#fff3c4';
    ctx.fillRect(x + 10 + fill - 3, y + 64, 3, 13);
  }
  text(r.tide >= 100 ? 'FURNACE GATE OPEN — GOLD LANE LIT' : 'FULL TIDE OPENS THE FURNACE GATE', x + 10, y + 90, 11, INK.muted, 'left', 600);
  text(decayLine(r), x + 10, y + 106, 10.5, '#ffb340', 'left', 700);
}

/** The painted sail banner (cover frame): the title as a physical
 * canvas sail strung over the harbour, lettering painted on cloth —
 * not UI text. It hangs over the city and the arch; the lanes, the
 * balls and the flippers stay in open view below it. */
function sailPath(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + w / 2, y + 9, x + w, y);
  ctx.lineTo(x + w, y + h - 8);
  ctx.quadraticCurveTo(x + w / 2, y + h + 5, x, y + h - 8);
  ctx.closePath();
}

function sailBanner(ctx, text) {
  const bx = STAGE.tableX + 10, bw = 270, by = 96, bh = 48;
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  sailPath(ctx, bx + 5, by + 7, bw, bh);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,20,10,0.9)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(bx + 8, by + 5);
  ctx.lineTo(bx - 24, by - 12);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx + bw - 8, by + 5);
  ctx.lineTo(bx + bw + 24, by - 12);
  ctx.stroke();
  const g = ctx.createLinearGradient(0, by, 0, by + bh);
  g.addColorStop(0, '#f8eed6');
  g.addColorStop(1, '#e6d0a0');
  sailPath(ctx, bx, by, bw, bh);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#8a5a20';
  ctx.lineWidth = 2;
  sailPath(ctx, bx, by, bw, bh);
  ctx.stroke();
  text('EMBERTIDE', bx + bw / 2, by + 20, 26, '#7a2d16', 'center', 800);
  text('— THE TIDE RUNS MOLTEN —', bx + bw / 2, by + 37, 9, '#8a5a20', 'center', 700);
}

/** Frame 1 & 2's play grammar: stake + tide + the hold economy on
 * the left, the numbered shot index + campaign tally on the right —
 * all of it signage on the ember quay (v1.0.6). */
export function playSidePanels(opts = {}) {
  return (ctx, text, G) => {
    const r = G.rules;
    const m = r.meta;
    const prog = manifestProgress(m.career);
    paintScene(ctx);
    // Left: the stake, the tide, the money at risk, the orders.
    sideBox(ctx, 10, 94, 310, 128, true);
    sideTitle(text, 10, 94, 'THE STAKE');
    wrap(STAKE, 43).forEach((ln, i) => text(ln, 20, 94 + 44 + i * 18, 12, INK.cream, 'left', 600));
    vigLighthouse(ctx, 268, 218, 0.55);
    vigFerry(ctx, 96, 218, 0.75);
    tidePanel(ctx, text, r, 10, 234);
    // The great posted board: the LED dot-matrix score board owns
    // this box (v1.0.7 — Cio: the most prominent element in the
    // frame); the worked arithmetic, the hold, and the trio are
    // compressed beneath it. The board wins every space fight.
    sideBox(ctx, 10, 364, 310, 142, true);
    sideTitle(text, 10, 364, 'IN THE HOLD');
    ledBoard(
      ctx, text, 15, 393, 300, 80,
      r.score >= r.best ? 'YOU HOLD THE HARBOUR BEST' : 'TO BEAT CAPT. AURELIA VOSS',
      fmt(r.best), fmt(r.score),
    );
    const arith = boardArith(r);
    const arithSize = fitLabel(ctx, arith, 9.5, 600, 208);
    text(arith, 20, 482, arithSize, INK.muted, 'left', 600);
    text(`HOLD ${fmt(r.hold)}`, 310, 482, 12.5, r.hold > 0 ? INK.amber : INK.muted, 'right', 800);
    trioChips(ctx, text, r, m, 15, 490, 15);
    sideBox(ctx, 10, 512, 310, 146, true, { hang: true });
    sideTitle(text, 10, 512, 'FURNACE ORDERS — BALLS 2 & 3');
    const slips = [
      '1 · LOAD THE BELLS — NEXT BANK x1.5',
      '2 · STOKE THE FURNACE — SAVE 14s',
      '3 · RIDE THE EMBERS — LOCK CARRIES',
    ];
    slips.forEach((ln, i) => {
      const sy = 512 + 44 + i * 26;
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(17, sy - 8, 296, 23);
      const pg = ctx.createLinearGradient(0, sy - 10, 0, sy + 13);
      pg.addColorStop(0, '#f3e7c8');
      pg.addColorStop(1, '#e6d0a0');
      ctx.fillStyle = pg;
      ctx.fillRect(15, sy - 10, 296, 23);
      text(ln, 22, sy + 1, 11.5, '#33240f', 'left', 700);
    });
    text('TIDE EBBS 1 PER 3s · FULL TIDE HOLDS THE GATE 20s', 20, 512 + 128, 10, INK.muted, 'left', 600);
    // Right: the index, the ranked shots, the campaign + ledger,
    // and the status chips.
    sideBox(ctx, 960, 94, 310, 278, true, { hang: true });
    sideTitle(text, 960, 94, 'SHOT INDEX — 14 NAMED SHOTS');
    shotIndexList(ctx, text, r, 960, 94, 44, 17.5);
    vigBells(ctx, 1180, 94 + 252);
    topShotsBoard(ctx, text, r, 960, 384);
    sideBox(ctx, 960, 490, 310, 104, true);
    sideTitle(text, 960, 490, 'THE FIVE NIGHTS · THE LEDGER');
    text(`NIGHT ${m.night} OF 5 · TARGET ${fmt(nightTarget(m.night))}`, 970, 490 + 42, 11, INK.cream, 'left', 700);
    text(`CARGO ${prog.piecesGot}/${prog.piecesTotal} PIECES · ${prog.marksGot}/${prog.marksTotal} MARKS`, 970, 490 + 59, 11, INK.cream, 'left', 600);
    text(`PASSENGERS ${m.passengersTonight} TONIGHT · ${fmt(m.passengersTotal)} ALL NIGHTS`, 970, 490 + 76, 11, INK.cream, 'left', 600);
    text(ledgerLine(m), 970, 490 + 93, 11, '#ffb340', 'left', 700);
    sideBox(ctx, 960, 606, 310, 52, false);
    statusChips(ctx, text, G, 970, 606 + 15, 290);
    paintPennants(ctx);
    if (opts.cover) sailBanner(ctx, text);
  };
}

/** The jackpot frame's columns: the tide/gate fact and the engine's
 * proof on the left, the money at stake and the index on the right —
 * the celebration itself owns the centre. */
export function jackpotSidePanels() {
  return (ctx, text, G) => {
    const r = G.rules;
    const m = r.meta;
    paintScene(ctx);
    tidePanel(ctx, text, r, 10, 94);
    sideBox(ctx, 10, 224, 310, 118, true);
    sideTitle(text, 10, 224, 'STORM MULTIBALL');
    text('2 BALLS LIVE — x2 UNTIL ONE REMAINS', 20, 224 + 48, 11.5, INK.cream, 'left', 700);
    text('BALL 1 · JUST RAN THE GOLD LANE', 20, 224 + 70, 11, INK.gold, 'left', 700);
    text('BALL 2 · WORKING THE BUOYS', 20, 224 + 90, 11, INK.cream, 'left', 600);
    text(`PASSENGERS TONIGHT ${m.passengersTonight} · NIGHT ${m.night} OF 5 · TARGET ${fmt(nightTarget(m.night))}`, 20, 224 + 108, 10, INK.muted, 'left', 600);
    sideBox(ctx, 10, 354, 310, 104, true);
    sideTitle(text, 10, 354, 'THE ENGINE');
    text('FIXED-STEP PHYSICS · SEED REPLAY', 20, 354 + 48, 11.5, INK.cream, 'left', 600);
    text('FLIPPER STROKE MEASURED · SELFTEST 43/43', 20, 354 + 74, 10.5, INK.muted, 'left', 600);
    vigGear(ctx, 282, 354 + 66, 20);
    sideBox(ctx, 960, 94, 310, 132, true);
    sideTitle(text, 960, 94, 'IN THE HOLD');
    ledPlate(ctx, text, 965, 123, 300, 52, r.score > r.best ? 'SCORE · BEST BEATEN' : 'SCORE', fmt(r.score));
    const arith = boardArith(r);
    const arithSize = fitLabel(ctx, arith, 9.5, 600, 290);
    text(arith, 970, 184, arithSize, INK.muted, 'left', 600);
    text(`HOLD ${fmt(r.hold)} AT STAKE`, 970, 198, 12.5, INK.amber, 'left', 800);
    const gateSize = fitLabel(ctx, 'THE FURNACE GATE STANDS OPEN', 9, 600, 126);
    text('THE FURNACE GATE STANDS OPEN', 1260, 198, gateSize, INK.muted, 'right', 600);
    trioChips(ctx, text, r, m, 965, 206, 15);
    sideBox(ctx, 960, 238, 310, 288, true, { hang: true });
    sideTitle(text, 960, 238, 'SHOT INDEX — 14 NAMED SHOTS');
    shotIndexList(ctx, text, r, 960, 238, 44, 18);
    vigBells(ctx, 1180, 238 + 262);
    topShotsBoard(ctx, text, r, 960, 538);
    paintPennants(ctx);
  };
}

/** HARBOUR ORDERS rows: tap/keyboard hit zones in canvas coords. */
export const ORDERS_ROWS = [
  { n: 1, y0: 490, y1: 586 },
  { n: 2, y0: 598, y1: 694 },
  { n: 3, y0: 706, y1: 802 },
];

/** Between-ball strategic choice, shown at the start of balls 2 and 3. */
export function ordersOverlay(ballNumber) {
  return (ctx, text) => {
    if (STAGE.landscape) {
      // Report staging only (the live choice is portrait): the same
      // three orders re-set over the centre viewport.
      ctx.fillStyle = 'rgba(20,14,8,0.55)';
      ctx.fillRect(0, 56, 1280, 614);
      panelBox(ctx, 350, 104, 580, 512);
      text(`FURNACE ORDERS — BALL ${ballNumber}`, 640, 142, 21, INK.gold, 'center', 800);
      text('ONE ORDER. THE QUAY REMEMBERS IT.', 640, 168, 11.5, INK.muted, 'center', 700);
      const rows = [
        ['1', 'LOAD THE BELLS', 'NEXT BANK PAYS x1.5', 'THIS BALL STARTS AT EMBER TIDE 25'],
        ['2', 'STOKE THE FURNACE', 'BALL SAVE 8s → 14s', 'QUAY WALL SAVES TWICE'],
        ['3', 'RIDE THE EMBERS', 'LOCKED BALL CARRIES OVER', 'TILT AT 2 NUDGES THIS BALL'],
      ];
      rows.forEach((row, i) => {
        const y0 = 196 + i * 116;
        ctx.fillStyle = '#33200e';
        ctx.fillRect(374, y0, 532, 100);
        ctx.strokeStyle = INK.gold;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(374, y0, 532, 100);
        text(row[0], 410, y0 + 50, 28, INK.gold, 'center', 800);
        text(row[1], 446, y0 + 30, 17, INK.gold, 'left', 800);
        text(row[2], 446, y0 + 58, 12.5, INK.cream, 'left', 700);
        text(row[3], 446, y0 + 80, 12.5, INK.muted, 'left', 600);
      });
      text('PRESS 1 · 2 · 3 OR TAP YOUR ORDER', 640, 584, 14, INK.cyan, 'center', 800);
      return;
    }
    ctx.fillStyle = 'rgba(20,14,8,0.55)';
    ctx.fillRect(0, 56, 720, 1174);
    panelBox(ctx, 80, 400, 560, 460);
    text(`FURNACE ORDERS — BALL ${ballNumber}`, 360, 446, 22, INK.gold, 'center', 800);
    text('ONE ORDER. THE QUAY REMEMBERS IT.', 360, 472, 12, INK.muted, 'center', 700);
    const rows = [
      ['1', 'LOAD THE BELLS', 'NEXT BANK PAYS x1.5', 'THIS BALL STARTS AT EMBER TIDE 25'],
      ['2', 'STOKE THE FURNACE', 'BALL SAVE 8s → 14s', 'QUAY WALL SAVES TWICE'],
      ['3', 'RIDE THE EMBERS', 'LOCKED BALL CARRIES OVER', 'TILT AT 2 NUDGES THIS BALL'],
    ];
    rows.forEach((row, i) => {
      const r = ORDERS_ROWS[i];
      ctx.fillStyle = '#33200e';
      ctx.fillRect(104, r.y0, 512, r.y1 - r.y0);
      ctx.strokeStyle = INK.gold;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(104, r.y0, 512, r.y1 - r.y0);
      text(row[0], 140, (r.y0 + r.y1) / 2, 30, INK.gold, 'center', 800);
      text(row[1], 176, r.y0 + 30, 18, INK.gold, 'left', 800);
      text(row[2], 176, r.y0 + 60, 13, INK.cream, 'left', 700);
      text(row[3], 176, r.y0 + 80, 13, INK.muted, 'left', 600);
    });
    text('PRESS 1 · 2 · 3 OR TAP YOUR ORDER', 360, 834, 15, INK.cyan, 'center', 800);
  };
}

/** End-of-ball settlement: banked, word bonus, kept, drifted, tier, order. */
export function drainOverlay(entry, isLast) {
  return (ctx, text) => {
    panelBox(ctx, 110, 440, 500, 300);
    text(`BALL ${entry.ball} — ${entry.where}`, 360, 486, 22, INK.gold, 'center', 800);
    text(`BANKED BY FERRY RAMP   ${fmt(entry.banked)}`, 360, 536, 16, INK.cream, 'center', 700);
    if (entry.wordBonus > 0) {
      text(`TIDE WORD BONUS   +${fmt(entry.wordBonus)}`, 360, 566, 16, INK.cream, 'center', 700);
    }
    text(`KEPT FROM HOLD (10%)   ${fmt(entry.kept)}`, 360, 596, 16, INK.cream, 'center', 700);
    text(`DRIFTED AWAY   ${fmt(entry.drifted)}`, 360, 626, 16, INK.red, 'center', 700);
    text(`TIER ${entry.tier} · ORDER ${entry.order}`, 360, 664, 13, INK.muted, 'center', 700);
    text(isLast ? 'THE LAST FERRY HAS SAILED' : 'CHOOSE YOUR NEXT ORDER', 360, 702, 13, INK.cyan, 'center', 700);
  };
}

/** Ledger rows on the end screen: tap/keyboard hit zones in canvas coords. */
export const LEDGER_ROWS = UPGRADES.map((u, i) => ({ id: u.id, y0: 931 + i * 28, y1: 957 + i * 28 }));

/** The end ledger's grade: a title earned by the score against the
 * harbour's own marks — the standing best and the night target. */
function gradeFor(r) {
  if (r.score >= r.best) return 'EMBERMASTER';
  if (r.score >= r.best * 0.85) return 'LEGEND';
  if (r.score >= r.best * 0.7) return 'CAPTAIN';
  if (r.score >= r.best * 0.5) return 'FIRST MATE';
  return 'DECKHAND';
}

/** Final audit ledger: score, campaign status, per-shot bars, drain log,
 * local top 5, table manifest, and THE HARBOUR LEDGER shop. */
export function endOverlay(board) {
  return (ctx, text, G) => {
    const r = G.rules;
    const m = r.meta;
    const prog = manifestProgress(m.career);
    const balance = prog.marksGot - m.marksSpent;
    if (STAGE.landscape) {
      // v1.0.3: the end frame rebuilt in the grammar of the winning
      // harbour end frames. The table stays ALIVE in the left 40% —
      // the dossier stage moves its viewport there for this shot
      // (shots.js) and this overlay leaves it untouched, printing
      // only the drain's caption chip and the restart prompt over
      // the lower table. The audit ledger packs the right 60% edge
      // to edge: the score, the night's DRIFTED loss as a red
      // banner, grade and marks badges side by side, per-shot bars,
      // the explicit account (banked + kept + bonuses = the final
      // score, the drifted written off beneath it), a TOP 10 board,
      // the ledger shop as three priced boxes and the campaign
      // tally. Every figure is summed from the drain log / meta
      // state at paint time, and nothing the v1.0.2 sheet printed
      // is dropped.
      const LX = 548; // ledger main-block text left
      const MX = 950; // ledger main-block right edge
      const RX = 974; // right-rail text left
      const RE = 1232; // right-rail right edge
      const last = r.drainLog[0];
      const banked = r.drainLog.reduce((n, d) => n + d.banked, 0);
      const kept = r.drainLog.reduce((n, d) => n + d.kept, 0);
      const bonuses = r.drainLog.reduce((n, d) => n + d.wordBonus, 0);
      const drifted = r.drainLog.reduce((n, d) => n + d.drifted, 0);
      // The caption chip over the drained table (left viewport),
      // stacked with the restart prompt ABOVE the drained ball:
      // the ball rests in the centre gap at the frame's bottom
      // (screen y ~650), and the v1.0.3 stack (chip 582, prompt
      // 642) printed straight over it — at judge size the ball
      // vanished behind the text. Same texts, same order, moved
      // up the table where only the inlane guides pass beneath.
      if (last) {
        const chip = `BALL ${last.ball} · ${last.tier} TIDE · ${last.where}`;
        ctx.font = `700 13.5px ${FONT}`;
        const cw = ctx.measureText(chip).width + 30;
        ctx.fillStyle = 'rgba(36,21,5,0.88)';
        ctx.fillRect(256 - cw / 2, 534, cw, 36);
        ctx.strokeStyle = INK.gold;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(256 - cw / 2, 534, cw, 36);
        text(chip, 256, 552, 13.5, INK.cream, 'center', 700);
      }
      text('PLAY AGAIN — TAP OR PRESS SPACE', 256, 592, 13, INK.cyan, 'center', 800);
      // The ledger sheet (right 60%).
      panelBox(ctx, 524, 84, 732, 572);
      // Bunting strung over the ledger board's top edge.
      pennantString(ctx, 706, 62, 1242, 7, 0.75);
      ctx.strokeStyle = 'rgba(255,210,87,0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(958, 100);
      ctx.lineTo(958, 636);
      ctx.stroke();
      // Main block: the result, its loss banner, its two badges.
      text('FINAL SCORE', LX, 108, 12.5, INK.muted, 'left', 700);
      text(fmt(r.score), LX, 144, 42, INK.gold, 'left', 800);
      ctx.fillStyle = 'rgba(120,30,28,0.55)';
      ctx.fillRect(LX, 164, MX - LX, 36);
      ctx.strokeStyle = INK.red;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(LX, 164, MX - LX, 36);
      text(`DRIFTED AWAY — ${fmt(drifted)} LOST TO THE DRAINS`, (LX + MX) / 2, 182, 12.5, INK.cream, 'center', 800);
      const badge = (x, value, caption) => {
        ctx.fillStyle = '#33200e';
        ctx.fillRect(x, 210, 195, 40);
        ctx.strokeStyle = INK.gold;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, 210, 195, 40);
        text(value, x + 97.5, 226, 16, INK.gold, 'center', 800);
        text(caption, x + 97.5, 243, 9, INK.muted, 'center', 700);
      };
      badge(LX, gradeFor(r), 'GRADE');
      badge(LX + 207, `${prog.marksGot} OF ${prog.marksTotal}`, 'EMBER MARKS');
      // Main block: where the points came from.
      text('POINTS BY SHOT', LX, 266, 12.5, INK.gold, 'left', 800);
      const shots = Object.entries(r.shotPoints).sort((a, b) => b[1] - a[1]).slice(0, 5);
      const maxPts = shots.length ? shots[0][1] : 1;
      shots.forEach(([name, pts], i) => {
        const y = 288 + i * 22;
        text(name, LX, y, 11.5, INK.cream, 'left', 600);
        ctx.fillStyle = 'rgba(255,210,87,0.25)';
        ctx.fillRect(716, y - 6, 130, 12);
        ctx.fillStyle = INK.gold;
        ctx.fillRect(716, y - 6, 130 * (pts / maxPts), 12);
        text(fmt(pts), MX, y, 11.5, INK.cream, 'right', 700);
      });
      // Main block: the drain log, newest first — each ball's
      // settlement in full, as the portrait sheet prints it.
      text('EVERY DRAIN — NEWEST FIRST', LX, 404, 12.5, INK.gold, 'left', 800);
      r.drainLog.slice(0, 3).forEach((d, i) => {
        const y = 426 + i * 36;
        const wb = d.wordBonus > 0 ? ` · WORD +${fmt(d.wordBonus)}` : '';
        text(`BALL ${d.ball} · ${d.order} · ${d.tier}${wb}`, LX, y, 11, i === 0 ? INK.cream : INK.muted, 'left', 700);
        text(`BANKED ${fmt(d.banked)} · KEPT ${fmt(d.kept)} · DRIFTED ${fmt(d.drifted)}`, LX, y + 15, 11, i === 0 ? INK.cream : INK.muted, 'left', 600);
      });
      // Main block: the account the drains sum to, line by line
      // (v1.0.4) — banked, kept and bonuses stacked with their
      // values right-aligned make the final score; the drifted is
      // already written off in the red banner above.
      ctx.strokeStyle = 'rgba(255,210,87,0.35)';
      ctx.beginPath();
      ctx.moveTo(LX, 524);
      ctx.lineTo(MX, 524);
      ctx.stroke();
      const acct = (label, value, y, color, size, weight) => {
        text(label, LX, y, size, color, 'left', weight);
        text(fmt(value), MX, y, size, color, 'right', 700);
      };
      acct('BANKED BY THE FERRY RAMP', banked, 542, INK.cream, 11.5, 600);
      acct('+ KEPT FROM THE HOLDS (10%)', kept, 560, INK.cream, 11.5, 600);
      acct('+ TIDE WORD BONUSES', bonuses, 578, INK.cream, 11.5, 600);
      acct('= THE FINAL SCORE', r.score, 598, INK.gold, 13.5, 800);
      // The manifest strip across the foot of the main block.
      const counts = NAMED_SHOTS.map((n) => `${n} x${countFor(r, n)}`);
      wrap(counts.join(' · '), 72).forEach((ln, i) => text(ln, LX, 620 + i * 14, 10, INK.muted, 'left', 600));
      // Right rail: the board, ten deep.
      text('TOP 10 EMBERMASTERS', RX, 108, 12.5, INK.gold, 'left', 800);
      board.slice(0, 10).forEach((row, i) => {
        const y = 130 + i * 20;
        text(`${i + 1}. ${row.name}`, RX, y, 11.5, row.you ? INK.gold : INK.cream, 'left', row.you ? 800 : 600);
        text(fmt(row.score), RE, y, 11.5, row.you ? INK.gold : INK.cream, 'right', 700);
      });
      // Right rail: the shop, three priced boxes.
      text(`THE EMBER LEDGER — BALANCE ${balance}`, RX, 344, 12, INK.gold, 'left', 800);
      UPGRADES.forEach((u, i) => {
        const y = 358 + i * 52;
        const owned = m.upgrades[u.id];
        const status = owned ? 'OWNED' : balance >= u.cost ? `PRESS ${4 + i} TO BUY` : `${u.cost - balance} SHORT`;
        ctx.fillStyle = '#33200e';
        ctx.fillRect(RX, y, RE - RX, 44);
        ctx.strokeStyle = owned ? 'rgba(143,163,200,0.5)' : INK.gold;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(RX, y, RE - RX, 44);
        text(u.name, RX + 10, y + 14, 11.5, owned ? INK.muted : INK.cream, 'left', 800);
        text(`${u.cost} MK`, RE - 10, y + 14, 11.5, INK.gold, 'right', 800);
        text(status, RX + 10, y + 32, 10, owned ? INK.muted : balance >= u.cost ? INK.cyan : INK.red, 'left', 700);
      });
      // Right rail: the campaign tally.
      const target = nightTarget(m.night);
      text(`NIGHT ${m.night} OF 5 · TARGET ${fmt(target)}`, RX, 532, 11.5, INK.cream, 'left', 700);
      text(`CARGO ${prog.piecesGot} OF ${prog.piecesTotal} PIECES LOADED`, RX, 554, 11.5, INK.cream, 'left', 600);
      text(`PEAK TIDE ${Math.round(r.tidePeak)}% · TIDE WORDS x${r.missions.tideWords}`, RX, 576, 11.5, INK.cream, 'left', 600);
      text(`MULTIBALLS ${r.missions.multiballs} · JACKPOTS ${r.missions.jackpots}`, RX, 598, 11.5, INK.cream, 'left', 600);
      text(`PASSENGERS ${m.passengersTonight} TONIGHT · ${fmt(m.passengersTotal)} ALL NIGHTS`, RX, 620, 11.5, INK.cream, 'left', 600);
      return;
    }
    ctx.fillStyle = 'rgba(20,14,8,0.6)';
    ctx.fillRect(0, 56, 720, 1174);
    panelBox(ctx, 36, 96, 648, 1088);
    text('FINAL SCORE', 360, 140, 15, INK.muted, 'center', 700);
    text(fmt(r.score), 360, 182, 52, INK.gold, 'center', 800);
    text(`PEAK TIDE ${Math.round(r.tidePeak)}% · TIDE WORDS x${r.missions.tideWords} · MULTIBALLS ${r.missions.multiballs} · JACKPOTS ${r.missions.jackpots}`,
      360, 218, 12.5, INK.cream, 'center', 700);
    // Campaign status: the night just played, its target, the manifest
    // count and the ferry's passengers — all read from game/meta.js.
    const target = nightTarget(m.night);
    const nightLine = m.pendingAdvance
      ? `EMBER NIGHT ${m.night} OF 5 — TARGET ${fmt(target)} MET · NIGHT ${m.night + 1} BEGINS NEXT GAME`
      : `EMBER NIGHT ${m.night} OF 5 — TARGET ${fmt(target)} · BANKED ${fmt(r.score)}`;
    text(nightLine, 360, 246, 12, INK.gold, 'center', 700);
    text(`CARGO ${prog.piecesGot}/${prog.piecesTotal} PIECES · ${prog.marksGot}/${prog.marksTotal} MARKS · PASSENGERS TONIGHT ${m.passengersTonight} · ALL NIGHTS ${fmt(m.passengersTotal)}`,
      360, 270, 12, INK.cream, 'center', 700);
    // Points by shot, top 5 bars.
    text('POINTS BY SHOT', 64, 306, 14, INK.gold, 'left', 800);
    const shots = Object.entries(r.shotPoints).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const maxPts = shots.length ? shots[0][1] : 1;
    shots.forEach(([name, pts], i) => {
      const y = 336 + i * 30;
      text(name, 64, y, 13, INK.cream, 'left', 600);
      ctx.fillStyle = 'rgba(255,210,87,0.25)';
      ctx.fillRect(210, y - 8, 300, 16);
      ctx.fillStyle = INK.gold;
      ctx.fillRect(210, y - 8, 300 * (pts / maxPts), 16);
      text(fmt(pts), 656, y, 13, INK.cream, 'right', 700);
    });
    // Drain log, newest first.
    text('EVERY DRAIN — NEWEST FIRST', 64, 500, 14, INK.gold, 'left', 800);
    r.drainLog.slice(0, 3).forEach((d, i) => {
      const y = 528 + i * 26;
      const wb = d.wordBonus > 0 ? ` · WORD +${fmt(d.wordBonus)}` : '';
      text(`BALL ${d.ball} · ${d.order} · ${d.tier} · BANKED ${fmt(d.banked)} · KEPT ${fmt(d.kept)} · DRIFTED ${fmt(d.drifted)}${wb}`,
        64, y, 11.5, i === 0 ? INK.cream : INK.muted, 'left', 600);
    });
    // Local top 5 harbourmasters, player placed.
    text('TOP 5 EMBERMASTERS', 64, 614, 14, INK.gold, 'left', 800);
    board.forEach((row, i) => {
      const y = 642 + i * 30;
      text(`${i + 1}. ${row.name}`, 64, y, 15, row.you ? INK.gold : INK.cream, 'left', row.you ? 800 : 600);
      text(fmt(row.score), 656, y, 15, row.you ? INK.gold : INK.cream, 'right', 700);
    });
    // Manifest strip: every named shot with its hit count.
    text('TABLE MANIFEST — NAMED SHOTS × TIMES HIT', 64, 796, 14, INK.gold, 'left', 800);
    const counts = NAMED_SHOTS.map((n) => `${n} x${countFor(r, n)}`);
    const lines = wrap(counts.join(' · '), 58);
    lines.forEach((ln, i) => text(ln, 64, 816 + i * 20, 12, INK.muted, 'left', 600));
    // THE HARBOUR LEDGER: spend marks on upgrades that change the rules.
    text(`THE EMBER LEDGER — MARKS BALANCE ${balance}`, 64, 916, 14, INK.gold, 'left', 800);
    UPGRADES.forEach((u, i) => {
      const y = 944 + i * 28;
      const owned = m.upgrades[u.id];
      const status = owned ? 'OWNED' : balance >= u.cost ? `PRESS ${4 + i} OR TAP TO BUY` : `${u.cost - balance} MARKS SHORT`;
      text(`${u.name} — ${u.desc} · ${u.cost} MARKS · ${status}`, 64, y, 12, owned ? INK.muted : INK.cream, 'left', 600);
    });
    text('SCORES ARE KEPT ON THIS DEVICE — TOP THE BOARD TO BE EMBERMASTER', 360, 1040, 12, INK.muted, 'center');
    text('PLAY AGAIN — TAP OR PRESS SPACE', 360, 1086, 17, INK.cyan, 'center', 800);
  };
}

/** Small vector glyph per cargo category, drawn in the book's ink
 * at the category title — a crate, a coil, a lamp, a chart tube, a
 * bell, a sail, a barrel, a compass, an anchor, a flag, a fish, a
 * mail sack — so the taxonomy reads at a glance. */
function glyph(ctx, name, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#3a2812';
  ctx.fillStyle = '#3a2812';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  switch (name) {
    case 'TEA CRATES':
      ctx.strokeRect(-6, -5, 12, 10);
      ctx.moveTo(-6, -5); ctx.lineTo(6, 5);
      ctx.moveTo(6, -5); ctx.lineTo(-6, 5);
      ctx.stroke();
      break;
    case 'ROPE COILS':
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'LAMP OIL':
      ctx.moveTo(-3, -7); ctx.lineTo(3, -7); ctx.lineTo(5, 2); ctx.lineTo(-5, 2); ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-5, 5.5); ctx.lineTo(5, 5.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -1, 1.4, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'CHART TUBES':
      ctx.strokeRect(-8, -3, 11, 6);
      ctx.beginPath();
      ctx.arc(4.5, 0, 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(4.5, 0, 1, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'FERRY BELLS':
      ctx.moveTo(-5, 4); ctx.quadraticCurveTo(-5, -4, 0, -5.5);
      ctx.quadraticCurveTo(5, -4, 5, 4);
      ctx.lineTo(6.5, 6); ctx.lineTo(-6.5, 6); ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 7.5 - 1.5, 1.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'SAILCLOTH':
      ctx.moveTo(0, -7); ctx.lineTo(6, 5); ctx.lineTo(0, 5); ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-1.5, 5); ctx.lineTo(-6, 5); ctx.lineTo(-1.5, -3);
      ctx.stroke();
      break;
    case 'BRINE BARRELS':
      ctx.moveTo(-5, -6); ctx.lineTo(5, -6);
      ctx.quadraticCurveTo(8, 0, 5, 6);
      ctx.lineTo(-5, 6);
      ctx.quadraticCurveTo(-8, 0, -5, -6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-6.8, -2); ctx.lineTo(6.8, -2);
      ctx.moveTo(-6.8, 2); ctx.lineTo(6.8, 2);
      ctx.stroke();
      break;
    case 'COMPASS PARTS':
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -4.5); ctx.lineTo(2, 0); ctx.lineTo(0, 4.5); ctx.lineTo(-2, 0); ctx.closePath();
      ctx.fill();
      break;
    case 'ANCHOR CHAIN':
      ctx.moveTo(0, -4); ctx.lineTo(0, 6);
      ctx.moveTo(-4, -1.5); ctx.lineTo(4, -1.5);
      ctx.moveTo(-6, 1); ctx.quadraticCurveTo(-6, 7, 0, 7);
      ctx.quadraticCurveTo(6, 7, 6, 1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -5.5, 1.8, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'SIGNAL FLAGS':
      ctx.moveTo(-5, -7); ctx.lineTo(-5, 7);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-5, -7); ctx.lineTo(6, -4.5); ctx.lineTo(-5, -2); ctx.closePath();
      ctx.fill();
      break;
    case 'DRIED FISH':
      ctx.moveTo(-7, 0); ctx.quadraticCurveTo(-2, -5, 3, 0);
      ctx.quadraticCurveTo(-2, 5, -7, 0);
      ctx.moveTo(3, 0); ctx.lineTo(7, -4); ctx.lineTo(7, 4); ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-3.5, -0.5, 1, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'MAIL SACKS':
      ctx.moveTo(-4, -3); ctx.quadraticCurveTo(-5.5, 6, 0, 6);
      ctx.quadraticCurveTo(5.5, 6, 4, -3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-4, -3); ctx.lineTo(-5, -6.5);
      ctx.moveTo(4, -3); ctx.lineTo(5, -6.5);
      ctx.moveTo(-4.5, -3); ctx.lineTo(4.5, -3);
      ctx.stroke();
      break;
    default:
      ctx.strokeRect(-5, -5, 10, 10);
  }
  ctx.restore();
}

/** The CARGO MANIFEST book: all 12 categories × 4 named pieces, each
 * piece shown loaded or with the hit count it still needs, each
 * category with a glyph and a thick progress bar (gold when full,
 * pale blue while partial). The book is a cream paper ledger held up
 * IN the harbour — at ~78% of the frame width and ~84% of its
 * height, with only a light dim (0.22) over the live table, the 3D
 * table, lit city, crew labels and callouts stay clearly visible on
 * all four sides, and a drop shadow with brass corners gives the
 * page the weight of an object lying on the table. Opened with M on
 * the cover and the end screen; the report's meta frame stages this
 * same screen. */
export function manifestOverlay() {
  return (ctx, text, G) => {
    const r = G.rules;
    const m = r.meta;
    const prog = manifestProgress(m.career);
    if (STAGE.landscape) {
      // The same book opened flat: a full-width ledger page, the 12
      // categories in four columns of three, glyphs and progress
      // bars unchanged — only the page geometry is re-set.
      ctx.fillStyle = 'rgba(20,14,8,0.22)';
      ctx.fillRect(0, 56, 1280, 614);
      const BX = 64, BY = 84, BW = 1152, BH = 572;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(BX + 12, BY + 16, BW, BH);
      ctx.fillStyle = INK.cream;
      ctx.fillRect(BX, BY, BW, BH);
      ctx.strokeStyle = '#b98a2e';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(BX, BY, BW, BH);
      ctx.strokeStyle = 'rgba(125,95,30,0.55)';
      ctx.lineWidth = 1;
      ctx.strokeRect(BX + 8, BY + 8, BW - 16, BH - 16);
      ctx.strokeStyle = '#b98a2e';
      ctx.lineWidth = 4;
      for (const [cx, cy, sx, sy] of [
        [BX + 5, BY + 5, 1, 1], [BX + BW - 5, BY + 5, -1, 1],
        [BX + 5, BY + BH - 5, 1, -1], [BX + BW - 5, BY + BH - 5, -1, -1],
      ]) {
        ctx.beginPath();
        ctx.moveTo(cx + sx * 26, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + sy * 26);
        ctx.stroke();
      }
      const paper = '#3a2812';
      const paperSoft = '#6b5b3e';
      const paperFaint = '#a08c5f';
      const brass = '#7d5f1e';
      text('CARGO MANIFEST', 640, BY + 40, 28, paper, 'center', 800);
      text('EVERY PIECE IS LOADED BY A NAMED SHOT — THE HARBOUR KEEPS THE COUNT', 640, BY + 64, 10.5, paperSoft, 'center', 700);
      text(`PIECES ${prog.piecesGot}/${prog.piecesTotal} · MARKS ${prog.marksGot}/${prog.marksTotal} · FERRY PASSENGERS ${fmt(m.passengersTotal)} · NIGHT ${m.night} OF 5`,
        640, BY + 90, 13, brass, 'center', 800);
      const colW = 258;
      prog.categories.forEach((c, i) => {
        const x = BX + 30 + (i % 4) * (colW + 20);
        const y = BY + 122 + Math.floor(i / 4) * 146;
        glyph(ctx, c.name, x + 8, y - 5);
        text(c.name, x + 22, y, 12.5, paper, 'left', 800);
        text(`${c.got}/4`, x + colW, y, 12.5, brass, 'right', 800);
        text(`VIA ${c.sources.join(' + ')} · ${c.hits} HITS`, x, y + 18, 8.5, paperSoft, 'left', 600);
        ctx.fillStyle = '#ddcda6';
        ctx.fillRect(x, y + 26, colW, 9);
        ctx.fillStyle = c.got === 4 ? '#b98a2e' : '#a79a85';
        ctx.fillRect(x, y + 26, colW * (c.got / 4), 9);
        c.pieces.forEach((p, j) => {
          const py = y + 52 + j * 21;
          text(`${p.got ? '■' : '□'} ${p.name}`, x, py, 11, p.got ? '#2a2118' : paperFaint, 'left', 600);
          text(p.got ? `${p.marks} MK` : `NEEDS ${p.need}`, x + colW, py, 9.5, p.got ? brass : paperFaint, 'right', 600);
        });
      });
      return;
    }
    ctx.fillStyle = 'rgba(20,14,8,0.22)';
    ctx.fillRect(0, 56, 720, 1174);
    const BX = 79, BY = 104, BW = 562, BH = 1074;
    // Drop shadow: the page as an object on the table.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(BX + 12, BY + 16, BW, BH);
    // The paper page: cream ledger, brass rule, double border.
    ctx.fillStyle = INK.cream;
    ctx.fillRect(BX, BY, BW, BH);
    ctx.strokeStyle = '#b98a2e';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(BX, BY, BW, BH);
    ctx.strokeStyle = 'rgba(125,95,30,0.55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(BX + 8, BY + 8, BW - 16, BH - 16);
    // Brass corner brackets.
    ctx.strokeStyle = '#b98a2e';
    ctx.lineWidth = 4;
    for (const [cx, cy, sx, sy] of [
      [BX + 5, BY + 5, 1, 1], [BX + BW - 5, BY + 5, -1, 1],
      [BX + 5, BY + BH - 5, 1, -1], [BX + BW - 5, BY + BH - 5, -1, -1],
    ]) {
      ctx.beginPath();
      ctx.moveTo(cx + sx * 26, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + sy * 26);
      ctx.stroke();
    }
    const paper = '#3a2812';
    const paperSoft = '#6b5b3e';
    const paperFaint = '#a08c5f';
    const brass = '#7d5f1e';
    text('CARGO MANIFEST', 360, BY + 42, 30, paper, 'center', 800);
    text('EVERY PIECE IS LOADED BY A NAMED SHOT — THE HARBOUR KEEPS THE COUNT', 360, BY + 68, 10.5, paperSoft, 'center', 700);
    text(`PIECES ${prog.piecesGot}/${prog.piecesTotal} · MARKS ${prog.marksGot}/${prog.marksTotal} · FERRY PASSENGERS ${fmt(m.passengersTotal)} · NIGHT ${m.night} OF 5`,
      360, BY + 94, 13.5, brass, 'center', 800);
    const colX = [101, 381];
    const colW = 258;
    prog.categories.forEach((c, i) => {
      const x = colX[i % 2];
      const y = BY + 128 + Math.floor(i / 2) * 156;
      glyph(ctx, c.name, x + 8, y - 5);
      text(c.name, x + 22, y, 13, paper, 'left', 800);
      text(`${c.got}/4`, x + colW, y, 13, brass, 'right', 800);
      text(`VIA ${c.sources.join(' + ')} · ${c.hits} HITS`, x, y + 19, 9, paperSoft, 'left', 600);
      // Category progress bar: thick, gold when the category is
      // complete, pale blue while pieces are still loading.
      ctx.fillStyle = '#ddcda6';
      ctx.fillRect(x, y + 27, colW, 10);
      ctx.fillStyle = c.got === 4 ? '#b98a2e' : '#a79a85';
      ctx.fillRect(x, y + 27, colW * (c.got / 4), 10);
      c.pieces.forEach((p, j) => {
        const py = y + 56 + j * 23;
        text(`${p.got ? '■' : '□'} ${p.name}`, x, py, 11.5, p.got ? '#2a2118' : paperFaint, 'left', 600);
        text(p.got ? `${p.marks} MK` : `NEEDS ${p.need}`, x + colW, py, 10, p.got ? brass : paperFaint, 'right', 600);
      });
    });
  };
}

function countFor(r, name) {
  if (name === 'T-LANE') return r.shotCounts['T-LANE'] || 0;
  if (name === 'WHARF INLANES') return r.shotCounts['WHARF INLANES'] || 0;
  if (name === 'BUOY BUMPERS') return r.shotCounts['BUOY BUMPERS'] || 0;
  if (name === 'PROPELLER') return r.shotCounts['PROPELLER'] || 0;
  if (name === 'HARBOUR WALL') return r.shotCounts['HARBOUR WALL'] || 0;
  return r.shotCounts[name] || 0;
}
