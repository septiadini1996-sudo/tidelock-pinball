// Overlay panels drawn on top of the table: the cover menu (with the stake
// sentence and the measured engineering proof), the end-of-ball settlement
// panel (banked vs kept vs drifted), and the final audit ledger. All panels
// are dark navy with gold trim and cream text.

import { INK, fmt } from './render.js';
import { FONT, STAGE } from './render/palette.js';
import { NAMED_SHOTS } from './table.js';
import { POINTS, ballSaveFor, tideMult, tideTier } from './rules.js';
import { UPGRADES, manifestProgress, nightTarget } from './meta.js';

const SILHOUETTE = 'rgba(12,10,8,0.78)';
const VEIL_55 = 'rgba(20,14,8,0.55)';
const VEIL_22 = 'rgba(20,14,8,0.22)';
const CARD_BROWN = '#33200e';
const FULL_GOLD = '#b98a2e';
const PART_GREY = '#a79a85';
const ORDERS_SUB = 'ONE ORDER. THE QUAY REMEMBERS IT.';
const ORDER_ROWS = [
  ['1', 'LOAD THE BELLS', 'NEXT BANK PAYS x1.5', 'THIS BALL STARTS AT EMBER TIDE 25'],
  ['2', 'STOKE THE FURNACE', 'BALL SAVE 8s → 14s', 'QUAY WALL SAVES TWICE'],
  ['3', 'RIDE THE EMBERS', 'LOCKED BALL CARRIES OVER', 'TILT AT 2 NUDGES THIS BALL'],
];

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
  // Variant G pixel law: dossier panels join the sea-blue family.
  const panelPaint = STAGE.hud === 'G' ? 'rgba(13,34,51,0.96)' : 'rgba(36,21,5,0.94)';
  ctx.fillStyle = panelPaint;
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
 * - the three mechanic cards (gauge / gate / gold lane) — the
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
    const coverVeil = 'rgba(20,14,8,0.30)';
    ctx.fillStyle = coverVeil;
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
  ctx.fillStyle = SILHOUETTE;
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
  ctx.fillStyle = SILHOUETTE;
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
    const boardHead = r.score >= r.best
      ? 'YOU HOLD THE HARBOUR BEST' : 'TO BEAT CAPT. AURELIA VOSS';
    ledBoard(ctx, text, 15, 393, 300, 80, boardHead, fmt(r.best), fmt(r.score));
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
    const pennants = paintPennants;
    pennants(ctx);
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
    const pennants = paintPennants;
    pennants(ctx);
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
      ctx.fillStyle = VEIL_55;
      ctx.fillRect(0, 56, 1280, 614);
      panelBox(ctx, 350, 104, 580, 512);
      const ordersTitle = `FURNACE ORDERS — BALL ${ballNumber}`;
      text(ordersTitle, 640, 142, 21, INK.gold, 'center', 800);
      text(ORDERS_SUB, 640, 168, 11.5, INK.muted, 'center', 700);
      const rows = ORDER_ROWS;
      rows.forEach((row, i) => {
        const y0 = 196 + i * 116;
        ctx.fillStyle = STAGE.hud === 'G' ? '#16344a' : CARD_BROWN;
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
    ctx.fillStyle = VEIL_55;
    ctx.fillRect(0, 56, 720, 1174);
    panelBox(ctx, 80, 400, 560, 460);
    const ordersTitle = `FURNACE ORDERS — BALL ${ballNumber}`;
    text(ordersTitle, 360, 446, 22, INK.gold, 'center', 800);
    text(ORDERS_SUB, 360, 472, 12, INK.muted, 'center', 700);
    const rows = ORDER_ROWS;
    rows.forEach((row, i) => {
      const r = ORDERS_ROWS[i];
      ctx.fillStyle = CARD_BROWN;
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
  const topGrade = 'EMBERMASTER';
  if (r.score >= r.best) return topGrade;
  if (r.score >= r.best * 0.85) return 'LEGEND';
  if (r.score >= r.best * 0.7) return 'CAPTAIN';
  if (r.score >= r.best * 0.5) return 'FIRST MATE';
  return 'DECKHAND';
}

/** Final audit ledger: score, campaign status, per-shot bars, drain log,
 * local top 5, table manifest, and THE HARBOUR LEDGER shop. */
/** The twelve souls booked on the last ferry (v1.0.9): one named
 * passenger per cargo category, in CARGO_CATEGORIES order. The
 * figure's four checkboxes are that category's four pieces, filled
 * from the real manifest state — the gallery is the manifest with
 * people in it, not a second set of numbers. */
const SOULS = [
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

/** One passenger figure, lantern-lit against the board: glow,
 * coat, face, hat, and the category's own glyph carried in hand.
 * Feet at (cx, feetY); the figure stands ~76 px tall so the face
 * and silhouette survive the 512 px contact sheet. */
function soulFigure(ctx, soul, category, cx, feetY, scale = 1.14) {
  ctx.save();
  ctx.translate(cx, feetY);
  ctx.scale(scale, scale);
  ctx.translate(-cx, -feetY);
  const glow = ctx.createRadialGradient(cx, feetY - 38, 4, cx, feetY - 38, 52);
  const glowCore = 'rgba(255,190,90,0.44)';
  glow.addColorStop(0, glowCore);
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  const glowBox = [cx - 54, feetY - 92, 108, 100];
  ctx.fillRect(...glowBox);
  // Legs and boots.
  ctx.fillStyle = '#2a1c10';
  ctx.fillRect(cx - 9, feetY - 24, 7, 22);
  ctx.fillRect(cx + 2, feetY - 24, 7, 22);
  ctx.fillRect(cx - 11, feetY - 3, 10, 3);
  ctx.fillRect(cx + 1, feetY - 3, 10, 3);
  // Coat: shoulders to hem, belted, lit edge on the lantern side.
  ctx.fillStyle = soul.coat;
  ctx.beginPath();
  ctx.moveTo(cx - 13, feetY - 22);
  ctx.lineTo(cx - 10, feetY - 56);
  ctx.quadraticCurveTo(cx, feetY - 62, cx + 10, feetY - 56);
  ctx.lineTo(cx + 13, feetY - 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,214,140,0.35)';
  ctx.fillRect(cx + 8, feetY - 54, 3, 30);
  ctx.fillStyle = 'rgba(20,12,4,0.55)';
  ctx.fillRect(cx - 11, feetY - 36, 22, 3.5);
  // Arms: one down, one raised carrying the category's glyph.
  ctx.strokeStyle = soul.coat;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 10, feetY - 52);
  ctx.lineTo(cx - 16, feetY - 34);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 10, feetY - 52);
  ctx.lineTo(cx + 19, feetY - 42);
  ctx.stroke();
  ctx.save();
  ctx.translate(cx + 24, feetY - 44);
  const glyphScale = 1.9;
  ctx.scale(glyphScale, glyphScale);
  glyph(ctx, category, 0, 0, INK.gold);
  ctx.restore();
  // Head and face.
  ctx.fillStyle = soul.skin;
  ctx.beginPath();
  ctx.arc(cx, feetY - 66, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241505';
  ctx.beginPath();
  ctx.arc(cx - 3.2, feetY - 67, 1.3, 0, Math.PI * 2);
  ctx.arc(cx + 3.2, feetY - 67, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(36,21,5,0.7)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, feetY - 62.5, 3, 0.25, Math.PI - 0.25);
  ctx.stroke();
  // Hat by trade.
  ctx.fillStyle = '#33240f';
  if (soul.hat === 'cap') {
    ctx.beginPath();
    ctx.arc(cx, feetY - 70, 10, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(cx + 2, feetY - 71.5, 12, 2.6);
  } else if (soul.hat === 'bonnet') {
    ctx.beginPath();
    ctx.arc(cx, feetY - 68, 11.5, Math.PI * 0.95, Math.PI * 2.05);
    ctx.lineTo(cx + 10, feetY - 58);
    ctx.lineTo(cx - 10, feetY - 58);
    ctx.closePath();
    ctx.fill();
  } else if (soul.hat === 'hood') {
    ctx.strokeStyle = soul.coat;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, feetY - 66, 12, Math.PI * 0.85, Math.PI * 2.15);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(cx, feetY - 69, 9.5, Math.PI * 1.05, Math.PI * 1.95);
    ctx.lineTo(cx + 9, feetY - 68);
    ctx.lineTo(cx - 9, feetY - 68);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
export function endOverlay(board) {
  return (ctx, text, G) => {
    const r = G.rules;
    const m = r.meta;
    const prog = manifestProgress(m.career);
    const balance = prog.marksGot - m.marksSpent;
    if (STAGE.landscape) {
      // v1.0.9: the end frame rebuilt in the ORDER BOOK anatomy
      // (Cio's order, after kiencx's 19:06 TEMPER end frame): the
      // numbered shot map on the living table at the left, the
      // PASSENGER MANIFEST gallery of named souls in the centre,
      // and the title / giant LED score / collection stat cards
      // on the right. Every figure the v1.0.8 sheet printed is
      // still here, re-homed: the account (banked + kept +
      // bonuses = final, drifted written off) under the stat
      // cards, points-by-shot and the manifest counts inside the
      // numbered legend, grade in the trio row, marks in the
      // cards, the ledger shop and the board as foot lines, the
      // drain caption and restart prompt over the table. All
      // numbers are summed from the drain log / meta state at
      // paint time.
      const last = r.drainLog[0];
      const banked = r.drainLog.reduce((n, d) => n + d.banked, 0);
      const kept = r.drainLog.reduce((n, d) => n + d.kept, 0);
      const bonuses = r.drainLog.reduce((n, d) => n + d.wordBonus, 0);
      const drifted = r.drainLog.reduce((n, d) => n + d.drifted, 0);
      // The drain caption chip and restart prompt over the lower
      // table, clear of the drained ball in the centre gap.
      if (last) {
        const chip = `BALL ${last.ball} · ${last.tier} TIDE · ${last.where}`;
        ctx.font = `700 13px ${FONT}`;
        const cw = ctx.measureText(chip).width + 28;
        const chipPaint = 'rgba(36,21,5,0.88)';
        ctx.fillStyle = chipPaint;
        const chipBox = [190 - cw / 2, 498, cw, 34];
        ctx.fillRect(...chipBox);
        ctx.strokeStyle = INK.gold;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(...chipBox);
        const chipAt = [190, 515];
        text(chip, chipAt[0], chipAt[1], 13, INK.cream, 'center', 700);
      }
      const againPrompt = 'PLAY AGAIN — TAP OR PRESS SPACE';
      text(againPrompt, 190, 576, 12.5, INK.cyan, 'center', 800);
      // Centre: THE PASSENGER MANIFEST.
      const CX = 388, CW = 512;
      panelBox(ctx, CX, 84, CW, 578);
      pennantString(ctx, CX + 16, 62, CX + CW - 16, 7, 0.75);
      const GL = CX + 20, GR = CX + CW - 20;
      text('THE PASSENGER MANIFEST', GL, 116, 27, INK.gold, 'left', 800);
      text('12 souls booked on the last ferry · 4 pieces each', GL, 140, 12.5, INK.cream, 'left', 600);
      text('EVERY PIECE CARRIES ITS MARKS —', GL, 158, 11, INK.muted, 'left', 700);
      ctx.font = `700 11px ${FONT}`;
      const marksLead = ctx.measureText('EVERY PIECE CARRIES ITS MARKS — ').width;
      text(`${prog.marksTotal} IN ALL`, GL + marksLead, 158, 11, INK.gold, 'left', 800);
      // The gallery: 4 souls across, 3 rows; checkboxes are the
      // category's four pieces in loading order.
      prog.categories.forEach((c, i) => {
        const soul = SOULS[i];
        const cellX = GL + (i % 4) * 118;
        const rowY = 174 + Math.floor(i / 4) * 98;
        const figureAt = [cellX + 34, rowY + 80];
        soulFigure(ctx, soul, c.name, figureAt[0], figureAt[1]);
        c.pieces.forEach((p, j) => {
          const bx = cellX + 82, by = rowY + 8 + j * 17;
          if (p.got) {
            ctx.fillStyle = INK.gold;
            ctx.fillRect(bx, by, 13, 13);
          } else {
            ctx.strokeStyle = 'rgba(167,154,133,0.75)';
            ctx.lineWidth = 1.4;
            ctx.strokeRect(bx, by, 13, 13);
          }
        });
      });
      // Role labels last, over the next row's lantern glow.
      prog.categories.forEach((c, i) => {
        const cellX = GL + (i % 4) * 118;
        const rowY = 174 + Math.floor(i / 4) * 98;
        text(SOULS[i].role, cellX + 2, rowY + 93, 10.5, INK.gold, 'left', 800);
      });
      // Loaded so far: the two hardest pieces actually aboard,
      // named with the soul who shipped them and the shot that
      // loaded them — derived, never staged.
      const aboard = prog.categories
        .flatMap((c, i) => c.pieces.filter((p) => p.got).map((p) => ({ ...p, cat: c, soul: SOULS[i] })))
        .sort((a, b) => b.need - a.need)
        .filter((p, i, arr) => arr.findIndex((q) => q.cat === p.cat) === i)
        .slice(0, 2);
      const loadedHead = 'LOADED SO FAR';
      text(loadedHead, GL, 480, 12, INK.gold, 'left', 800);
      aboard.forEach((p, i) => {
        const y = 480 + 17 + i * 30;
        text(`${p.soul.name} · ${p.soul.role.toLowerCase()} — ${p.name}`, GL, y, 11.5, INK.cream, 'left', 700);
        text(`loaded by ${p.cat.sources.join(' + ').toLowerCase()} · ${p.cat.hits} hits · ${p.marks} marks`,
          GL, y + 15, 10.5, INK.muted, 'left', 600);
      });
      // The numbered legend, keyed to the map badges: every named
      // shot with its hit count and the points it paid this game.
      const numberedHead = 'THE TABLE, NUMBERED — SHOTS × HITS · POINTS';
      text(numberedHead, GL, 556, 11, INK.gold, 'left', 800);
      NAMED_SHOTS.forEach((n, i) => {
        const colX = GL + Math.floor(i / 7) * 246;
        const y = 556 + 15 + (i % 7) * 13;
        text(`${i + 1}`, colX, y, 10, INK.gold, 'left', 800);
        text(`${n} ×${countFor(r, n)}`, colX + 22, y, 10, INK.cream, 'left', 600);
        const pts = r.shotPoints[n];
        const ptsLabel = pts ? fmt(pts) : '—';
        text(ptsLabel, colX + 226, y, 10, INK.muted, 'right', 700);
      });
      // Right: title, the giant LED score with the rival gap, the
      // trio, the collection cards, the account.
      const RX = 908, RW = 348;
      panelBox(ctx, RX, 84, RW, 578);
      pennantString(ctx, RX + 16, 62, RX + RW - 16, 7, 0.75);
      const RL = RX + 16, RR = RX + RW - 16, RC = RX + RW / 2;
      text('EMBERTIDE', RC, 114, 30, INK.gold, 'center', 800);
      text('T H E · T I D E · R U N S · M O L T E N', RC, 136, 10, INK.muted, 'center', 700);
      text('Lit shots fill the tide. The gate pours gold.', RC, 154, 11.5, INK.cream, 'center', 600);
      // The LED plate: rival gap on the chase line, the final
      // score in true dots, GAME OVER beneath — his anatomy, our
      // arithmetic (the gap is score against the board's best).
      const rival = board.find((row) => !row.you) || { name: 'CAPT. AURELIA VOSS', score: r.best };
      const gap = r.score - rival.score;
      const gapLabel = gap >= 0 ? `AHEAD OF ${rival.name}` : `BEHIND ${rival.name}`;
      const gapValue = fmt(Math.abs(gap));
      ledPlateFace(ctx, RL, 168, RR - RL, 116);
      const gapPitch = 3.1;
      const gapW = dotUnits(gapValue) * gapPitch * 1.1;
      const gapSize = fitLabel(ctx, gapLabel, 11, 800, RR - RL - gapW - 34);
      text(gapLabel, RL + 12, 188, gapSize, '#ffb340', 'left', 800);
      drawDots(ctx, gapValue, RR - 12 - gapW / 2, 188, gapPitch, 1.1);
      const scoreStr = fmt(r.score);
      const scorePitch = Math.min(7.6, (RR - RL - 24) / (dotUnits(scoreStr) * 1.18));
      drawDots(ctx, scoreStr, RC, 232, scorePitch, 1.18);
      text('GAME OVER', RC, 270, 12, '#ffb340', 'center', 800);
      // The trio: ball, night, grade.
      const trio = [
        ['BALL', `${r.ballNumber} OF 3`],
        ['NIGHT', `${m.night} OF 5`],
        ['GRADE', gradeFor(r)],
      ];
      trio.forEach(([label, value], i) => {
        const cx = RL + (RR - RL) * (i + 0.5) / 3;
        text(label, cx, 302, 10, INK.muted, 'center', 700);
        text(value, cx, 320, 15, INK.cream, 'center', 800);
      });
      // The collection cards, 2×2: pieces, marks, passengers.
      const cards = [
        [`${prog.piecesGot} OF ${prog.piecesTotal}`, 'PIECES LOADED'],
        [`${prog.marksGot} OF ${prog.marksTotal}`, 'MARKS STAMPED'],
        [`${m.passengersTonight}`, 'PASSENGERS TONIGHT'],
        [`${fmt(m.passengersTotal)}`, 'SOULS ALL NIGHTS'],
      ];
      cards.forEach(([value, caption], i) => {
        const x = RL + (i % 2) * 162, y = 334 + Math.floor(i / 2) * 66;
        ctx.fillStyle = CARD_BROWN;
        ctx.fillRect(x, y, 154, 58);
        ctx.strokeStyle = INK.gold;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, y, 154, 58);
        text(value, x + 77, y + 24, 23, INK.gold, 'center', 800);
        text(caption, x + 77, y + 45, 9.5, INK.muted, 'center', 700);
      });
      // The account the drains sum to, line by line — banked,
      // kept and bonuses make the final score; the drifted is
      // written off in the red banner beneath it.
      const acct = (label, value, y, color, size, weight) => {
        text(label, RL, y, size, color, 'left', weight);
        text(fmt(value), RR, y, size, color, 'right', 700);
      };
      acct('BANKED BY FERRY RAMP', banked, 478, INK.cream, 11.5, 600);
      acct('+ KEPT FROM HOLDS (10%)', kept, 496, INK.cream, 11.5, 600);
      acct('+ TIDE WORD BONUSES', bonuses, 514, INK.cream, 11.5, 600);
      acct('= THE FINAL SCORE', r.score, 534, INK.gold, 13.5, 800);
      ctx.fillStyle = 'rgba(120,30,28,0.55)';
      ctx.fillRect(RL, 546, RR - RL, 26);
      ctx.strokeStyle = INK.red;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(RL, 546, RR - RL, 26);
      text(`DRIFTED AWAY — ${fmt(drifted)} LOST TO THE DRAINS`, RC, 559, 11, INK.cream, 'center', 800);
      // The ledger shop and the board, as foot lines: balance,
      // what is owned, what the next pieces cost, who leads.
      text(`THE EMBER LEDGER — BALANCE ${balance} MK · NIGHT TARGET ${fmt(nightTarget(m.night))}`,
        RL, 590, fitLabel(ctx, `THE EMBER LEDGER — BALANCE ${balance} MK · NIGHT TARGET ${fmt(nightTarget(m.night))}`, 10.5, 800, RR - RL), INK.gold, 'left', 800);
      const shopLine = UPGRADES.map((u) => m.upgrades[u.id] ? `${u.name} OWNED` : `${u.name} ${u.cost} MK`).join(' · ');
      text(shopLine, RL, 606, fitLabel(ctx, shopLine, 10, 600, RR - RL), INK.muted, 'left', 600);
      const boardLine = board.slice(0, 3).map((row, i) => `${i + 1} ${row.name} ${fmt(row.score)}`).join(' · ');
      text(`TOP EMBERMASTERS — ${boardLine}`, RL, 630,
        fitLabel(ctx, `TOP EMBERMASTERS — ${boardLine}`, 10, 700, RR - RL), INK.cream, 'left', 700);
      text(`PEAK TIDE ${Math.round(r.tidePeak)}% · TIDE WORDS x${r.missions.tideWords} · MULTIBALLS ${r.missions.multiballs} · JACKPOTS ${r.missions.jackpots}`,
        RL, 646, fitLabel(ctx, `PEAK TIDE ${Math.round(r.tidePeak)}% · TIDE WORDS x${r.missions.tideWords} · MULTIBALLS ${r.missions.multiballs} · JACKPOTS ${r.missions.jackpots}`, 10, 600, RR - RL), INK.muted, 'left', 600);
      // Left: the numbered shot map on the living table — the
      // renderer projects the same badge anchors the play frame
      // uses; here they are the map key to the centre legend.
      if (G.__badges) {
        for (const b of G.__badges) {
          ctx.beginPath();
          ctx.arc(b.x, b.y, 15, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,210,87,0.22)';
          ctx.fill();
          ctx.beginPath();
          ctx.arc(b.x, b.y, 11.5, 0, Math.PI * 2);
          ctx.fillStyle = '#241505';
          ctx.fill();
          ctx.strokeStyle = INK.gold;
          ctx.lineWidth = 2.6;
          ctx.stroke();
          text(`${b.n}`, b.x, b.y + 0.5, 11, INK.gold, 'center', 800);
        }
      }
      return;
    }
    const ledgerVeil = 'rgba(20,14,8,0.6)';
    ctx.fillStyle = ledgerVeil;
    ctx.fillRect(0, 56, 720, 1174);
    panelBox(ctx, 36, 96, 648, 1088);
    text('FINAL SCORE', 360, 140, 15, INK.muted, 'center', 700);
    text(fmt(r.score), 360, 182, 52, INK.gold, 'center', 800);
    text(`PEAK TIDE ${Math.round(r.tidePeak)}% · TIDE WORDS x${r.missions.tideWords} · MULTIBALLS ${r.missions.multiballs} · JACKPOTS ${r.missions.jackpots}`,
      360, 218, 12.5, INK.cream, 'center', 700);
    // Campaign status: the night just played, its target, the manifest
    // count and the ferry's passengers — all read from game/meta.js.
    const target = nightTarget(m.night);
    const nightHead = `EMBER NIGHT ${m.night} OF 5 — TARGET ${fmt(target)}`;
    const nightLine = m.pendingAdvance
      ? `${nightHead} MET · NIGHT ${m.night + 1} BEGINS NEXT GAME`
      : `${nightHead} · BANKED ${fmt(r.score)}`;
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
    const topHead = 'TOP 5 EMBERMASTERS';
    text(topHead, 64, 614, 14, INK.gold, 'left', 800);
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
    const ledgerHead = `THE EMBER LEDGER — MARKS BALANCE ${balance}`;
    text(ledgerHead, 64, 916, 14, INK.gold, 'left', 800);
    UPGRADES.forEach((u, i) => {
      const y = 944 + i * 28;
      const owned = m.upgrades[u.id];
      const status = owned ? 'OWNED' : balance >= u.cost ? `PRESS ${4 + i} OR TAP TO BUY` : `${u.cost - balance} MARKS SHORT`;
      text(`${u.name} — ${u.desc} · ${u.cost} MARKS · ${status}`, 64, y, 12, owned ? INK.muted : INK.cream, 'left', 600);
    });
    const scoresNote = 'SCORES ARE KEPT ON THIS DEVICE — TOP THE BOARD TO BE EMBERMASTER';
    text(scoresNote, 360, 1040, 12, INK.muted, 'center');
    text('PLAY AGAIN — TAP OR PRESS SPACE', 360, 1086, 17, INK.cyan, 'center', 800);
  };
}

/** Result left panel: the last ferry sailing away. Dark night sky,
 * dim distant skyline, liquid-gold tide surface with stern ripples,
 * the same dark hull / lit cabin / funnel as the boarding scene,
 * passenger silhouettes on deck matching the aboard count. */
function sailingAway(ctx, text, aboard) {
  const X = 24, Y = 84, W = 340, H = 578;
  ctx.save();
  ctx.beginPath();
  ctx.rect(X, Y, W, H);
  ctx.clip();
  // Night sky.
  const sky = ctx.createLinearGradient(0, Y, 0, Y + 330);
  sky.addColorStop(0, '#081826');
  sky.addColorStop(1, '#163A4A');
  ctx.fillStyle = sky;
  ctx.fillRect(X, Y, W, 330);
  // Dim skyline in the distance.
  ctx.fillStyle = 'rgba(10,24,38,0.9)';
  const towers = [[0, 120, 34], [40, 84, 26], [72, 140, 30], [250, 96, 28], [284, 132, 32], [318, 78, 22]];
  towers.forEach(([dx, h, w]) => ctx.fillRect(X + dx, Y + 330 - h, w, h));
  ctx.fillStyle = 'rgba(255,211,107,0.35)';
  towers.forEach(([dx, h], i) => {
    for (let k = 0; k < 4; k += 1) {
      ctx.fillRect(X + dx + 6 + (k % 2) * 12, Y + 330 - h + 14 + k * 22 + (i % 3) * 5, 5, 7);
    }
  });
  // Liquid-gold tide surface (tide 100%).
  const sea = ctx.createLinearGradient(0, Y + 330, 0, Y + H);
  sea.addColorStop(0, '#E08A2A');
  sea.addColorStop(0.35, '#c96f1e');
  sea.addColorStop(1, '#7A3E0E');
  ctx.fillStyle = sea;
  ctx.fillRect(X, Y + 330, W, H - 330);
  ctx.strokeStyle = 'rgba(255,211,107,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    const y = Y + 352 + i * 30;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin((x + i * 37) / 26) * 3;
      if (x === 0) ctx.moveTo(X + x, yy); else ctx.lineTo(X + x, yy);
    }
    ctx.stroke();
  }
  // Ferry from behind-side, sailing toward the horizon (right).
  const cx = X + 168, waterY = Y + 356;
  // Stern wake ripples.
  ctx.strokeStyle = 'rgba(255,241,194,0.6)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(cx - 92 - i * 26, waterY + 8 + i * 7, 34 + i * 20, 6 + i * 3, 0, Math.PI * 0.15, Math.PI * 0.95);
    ctx.stroke();
  }
  // Hull: dark, tapered bow to the right, orange waterline.
  ctx.fillStyle = '#1d130b';
  ctx.beginPath();
  ctx.moveTo(cx - 108, waterY - 34);
  ctx.lineTo(cx + 78, waterY - 34);
  ctx.lineTo(cx + 118, waterY - 12);
  ctx.lineTo(cx + 84, waterY + 4);
  ctx.lineTo(cx - 84, waterY + 4);
  ctx.lineTo(cx - 108, waterY - 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#FF7A2E';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 96, waterY - 2);
  ctx.lineTo(cx + 96, waterY - 6);
  ctx.stroke();
  // Cabin with lit windows.
  ctx.fillStyle = '#2c1c10';
  ctx.fillRect(cx - 78, waterY - 78, 132, 46);
  ctx.fillStyle = '#3a2618';
  ctx.fillRect(cx - 84, waterY - 86, 144, 10);
  ctx.fillStyle = '#FFD36B';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(cx - 68 + i * 21, waterY - 68, 13, 18);
  // Funnel amidships + smoke drifting astern.
  ctx.fillStyle = '#1d130b';
  ctx.fillRect(cx - 8, waterY - 122, 22, 40);
  ctx.fillStyle = '#FF7A2E';
  ctx.fillRect(cx - 8, waterY - 122, 22, 8);
  ctx.fillStyle = 'rgba(220,225,230,0.5)';
  [[-22, -138, 13], [-48, -150, 17], [-80, -160, 21], [-116, -168, 25]].forEach(([dx, dy, r]) => {
    ctx.beginPath();
    ctx.arc(cx + dx, waterY + dy, r, 0, Math.PI * 2);
    ctx.fill();
  });
  // Passenger silhouettes on deck — count matches souls aboard.
  ctx.fillStyle = '#0b0f14';
  ctx.strokeStyle = 'rgba(255,211,107,0.85)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < aboard; i += 1) {
    const px = cx - 64 + i * 16;
    const py = waterY - 34; // feet on deck, bodies against lit cabin
    ctx.beginPath();
    ctx.arc(px, py - 26, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(px - 5, py - 20, 10, 20);
    ctx.strokeRect(px - 5, py - 20, 10, 20);
  }
  // Caption under the scene.
  ctx.fillStyle = 'rgba(8,20,32,0.88)';
  ctx.fillRect(X, Y + H - 74, W, 74);
  text(`THE LAST FERRY SAILS — ${aboard} OF 12 ABOARD`, X + W / 2, Y + H - 44, 15, '#FFD36B', 'center', 800);
  text('PLAY AGAIN · SPACE', X + W / 2, Y + H - 18, 13, INK.cyan, 'center', 800);
  ctx.restore();
  ctx.strokeStyle = INK.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(X, Y, W, H);
}

/** Variant C result frame (Cio's decision, 10 Dec 2026 night):
 * B's manifest, slimmed. The numbered 14-shot table and every
 * small detail line beneath it (account micro-lines, ledger
 * shop, board footers, loaded-so-far notes) are gone. What
 * stands: the 12-character passenger grid, the giant LED score
 * with its rival gap, and the big collection cards headed by
 * the pieces count — every remaining font enlarged into the
 * freed space, nothing under 12 px on this 720p stage
 * (= 18 px at 1080p). All numbers from live meta/rules state. */
export function slimManifestOverlay(board) {
  return (ctx, text, G) => {
    const r = G.rules;
    const m = r.meta;
    const prog = manifestProgress(m.career);
    // Left panel: the ferry sailing away toward the horizon — same
    // ship as the Last Ferry scene, smaller, seen from behind-side,
    // on the liquid-gold tide. Silhouettes on deck = souls aboard.
    const aboard = r.lastFerry && r.lastFerry.result ? r.lastFerry.result.aboard : 9;
    sailingAway(ctx, text, aboard);
    // Centre: the passenger grid, figures and type grown.
    const CX = 388, CW = 512;
    panelBox(ctx, CX, 84, CW, 578);
    pennantString(ctx, CX + 16, 62, CX + CW - 16, 7, 0.75);
    const GL = CX + 20;
    text('THE PASSENGER MANIFEST', GL, 122, 34, INK.gold, 'left', 800);
    text('12 souls booked on the last ferry · 4 pieces each', GL, 152, 15, INK.cream, 'left', 600);
    prog.categories.forEach((c, i) => {
      const soul = SOULS[i];
      const cellX = GL + (i % 4) * 118;
      const rowY = 172 + Math.floor(i / 4) * 160;
      const ferryState = r.lastFerry;
      const leftBehind = ferryState && ferryState.result && !ferryState.aboard.includes(i);
      if (leftBehind) ctx.globalAlpha = 0.5;
      soulFigure(ctx, soul, c.name, cellX + 30, rowY + 112, 1.5);
      ctx.globalAlpha = 1;
      c.pieces.forEach((p, j) => {
        const bx = cellX + 94, by = rowY + 12 + j * 24;
        if (p.got) {
          ctx.fillStyle = INK.gold;
          ctx.fillRect(bx, by, 17, 17);
        } else {
          ctx.strokeStyle = 'rgba(167,154,133,0.75)';
          ctx.lineWidth = 1.6;
          ctx.strokeRect(bx, by, 17, 17);
        }
      });
      text(soul.name, cellX + 2, rowY + 130, 14, INK.cream, 'left', 800);
      text(soul.role, cellX + 2, rowY + 149, 12, INK.gold, 'left', 700);
      // THE LAST FERRY stamps the souls she carried; the ones
      // left on the quay stay unstamped, their cost in the banner.
      const lf = r.lastFerry;
      if (lf && lf.result && lf.aboard.includes(i)) {
        ctx.save();
        ctx.translate(cellX + 86, rowY + 14);
        ctx.rotate(-0.22);
        ctx.strokeStyle = '#3FE0C5';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-17, -6, 34, 12);
        text('SAILED', 0, 0.5, 7, '#3FE0C5', 'center', 800);
        ctx.restore();
      }
    });
    if (r.lastFerry && r.lastFerry.result) {
      const res = r.lastFerry.result;
      const sailedPaint = 'rgba(13,34,51,0.97)';
      ctx.fillStyle = sailedPaint;
      ctx.beginPath();
      ctx.roundRect(CX + 26, 84 + 578 - 52, CW - 52, 42, 8);
      ctx.fill();
      ctx.strokeStyle = '#B8893A';
      ctx.lineWidth = 2;
      ctx.stroke();
      const sailedLine = `LAST FERRY SAILED — ${res.aboard} OF 12 ABOARD · BONUS +${fmt(res.bonus)}`;
      const sailedY = 84 + 578 - 31;
      text(sailedLine, CX + CW / 2, sailedY, 16, '#FFD36B', 'center', 800);
    }
    // Right: title, giant LED score + rival gap, trio, big cards.
    const RX = 908, RW = 348;
    panelBox(ctx, RX, 84, RW, 578);
    pennantString(ctx, RX + 16, 62, RX + RW - 16, 7, 0.75);
    const RL = RX + 16, RR = RX + RW - 16, RC = RX + RW / 2;
    text('EMBERTIDE', RC, 120, 38, INK.gold, 'center', 800);
    text('Lit shots fill the tide. The gate pours gold.', RC, 148, 13, INK.cream, 'center', 600);
    const rival = board.find((row) => !row.you) || { name: 'CAPT. AURELIA VOSS', score: r.best };
    const gap = r.score - rival.score;
    const gapLabel = gap >= 0 ? `AHEAD OF ${rival.name}` : `BEHIND ${rival.name}`;
    const gapValue = fmt(Math.abs(gap));
    ledPlateFace(ctx, RL, 164, RR - RL, 152);
    const gapPitch = 3.8;
    const gapW = dotUnits(gapValue) * gapPitch * 1.1;
    const gapSize = fitLabel(ctx, gapLabel, 13, 800, RR - RL - gapW - 34);
    text(gapLabel, RL + 12, 190, gapSize, '#ffb340', 'left', 800);
    drawDots(ctx, gapValue, RR - 12 - gapW / 2, 190, gapPitch, 1.1);
    const scoreStr = fmt(r.score);
    const scorePitch = Math.min(9.2, (RR - RL - 24) / (dotUnits(scoreStr) * 1.18));
    drawDots(ctx, scoreStr, RC, 244, scorePitch, 1.18);
    text('GAME OVER', RC, 292, 15, '#ffb340', 'center', 800);
    const trio = [
      ['BALL', `${r.ballNumber} OF 3`],
      ['NIGHT', `${m.night} OF 5`],
      ['GRADE', gradeFor(r)],
    ];
    trio.forEach(([label, value], i) => {
      const cx = RL + (RR - RL) * (i + 0.5) / 3;
      text(label, cx, 338, 12, INK.muted, 'center', 700);
      text(value, cx, 360, 18, INK.cream, 'center', 800);
    });
    const cards = [
      [`${prog.piecesGot}/${prog.piecesTotal}`, 'PIECES LOADED'],
      [`${prog.marksGot} OF ${prog.marksTotal}`, 'MARKS STAMPED'],
      [`${m.passengersTonight}`, 'PASSENGERS TONIGHT'],
      [`${fmt(m.passengersTotal)}`, 'SOULS ALL NIGHTS'],
    ];
    cards.forEach(([value, caption], i) => {
      const x = RL + (i % 2) * 162, y = 386 + Math.floor(i / 2) * 104;
      ctx.fillStyle = CARD_BROWN;
      ctx.fillRect(x, y, 154, 92);
      ctx.strokeStyle = INK.gold;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, 154, 92);
      text(value, x + 77, y + 36, 32, INK.gold, 'center', 800);
      text(caption, x + 77, y + 68, 12, INK.muted, 'center', 700);
    });
    // CAPTAIN'S LOG (Task 5): three template lines composed from
    // this run's own state — night, the second the tide first ran
    // molten, the first soul left on the quay, and the rival gap
    // arithmetic. No random text: replay prints the same log.
    const titleCase = (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
    const clock = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
    const leftIndex = SOULS.findIndex((_, i) => !(r.lastFerry && r.lastFerry.aboard.includes(i)));
    const logLines = [
      r.tideFullAt != null
        ? `Night ${m.night}. The tide ran molten at ${clock(r.tideFullAt)}.`
        : `Night ${m.night}. The tide never ran molten.`,
      leftIndex >= 0
        ? `${titleCase(SOULS[leftIndex].name)} missed the gangway by a breath.`
        : 'Every soul made the gangway.',
      gap >= 0
        ? `${titleCase(rival.name)} left ${fmt(gap)} behind.`
        : `${titleCase(rival.name)} finished ${fmt(-gap)} ahead.`,
    ];
    ctx.fillStyle = CARD_BROWN;
    ctx.fillRect(RL, 588, RR - RL, 66);
    ctx.strokeStyle = INK.gold;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(RL, 588, RR - RL, 66);
    text("CAPTAIN'S LOG", RL + 12, 602, 11.5, INK.gold, 'left', 800);
    logLines.forEach((line, i) => {
      text(line, RL + 12, 619 + i * 15, 11.5, INK.cream, 'left', 600);
    });
  };
}

/** Small vector glyph per cargo category, drawn in the book's ink
 * at the category title — a crate, a coil, a lamp, a chart tube, a
 * bell, a sail, a barrel, a compass, an anchor, a flag, a fish, a
 * mail sack — so the taxonomy reads at a glance. */
function glyph(ctx, name, cx, cy, ink = '#3a2812') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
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
      ctx.fillStyle = VEIL_22;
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
        ctx.fillStyle = c.got === 4 ? FULL_GOLD : PART_GREY;
        ctx.fillRect(x, y + 26, colW * (c.got / 4), 9);
        c.pieces.forEach((p, j) => {
          const py = y + 52 + j * 21;
          text(`${p.got ? '■' : '□'} ${p.name}`, x, py, 11, p.got ? '#2a2118' : paperFaint, 'left', 600);
          text(p.got ? `${p.marks} MK` : `NEEDS ${p.need}`, x + colW, py, 9.5, p.got ? brass : paperFaint, 'right', 600);
        });
      });
      return;
    }
    ctx.fillStyle = VEIL_22;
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
      ctx.fillStyle = c.got === 4 ? FULL_GOLD : PART_GREY;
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
