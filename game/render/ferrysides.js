// THE LAST FERRY side harbour (variant I.1, Cio's critique:
// "terlalu kosong di kiri kanannya"). While the wizard mode
// sails, the slim gameplay panels stand down — variant I left
// the two side columns as dark voids. This module fills them
// with the living dock the mode is about: the aboard roster
// and the waiting queue read straight from mode state, the
// souls still ashore standing in line with their lanterns,
// crates of bells and ingots waiting to load, mooring posts,
// gulls over lit windows, and the harbour crew at the table's
// edge reacting to the boarding. Every printed number is the
// engine's; the dressing is EMBERTIDE's own harbour.

import { PASSENGERS, boardingLeft, ferryBonus, ferryLost } from '../lastFerry.js';
import { FONT, INK, STAGE, fmt } from './palette.js';

const SEA = '#0d2233';
const SEA_LIT = '#16344a';
const BRASS = '#B8893A';
const EMBER = '#FF7A2E';
const TEAL = '#3FE0C5';
const GOLD = '#FFD36B';
const HULL = '#3A2618';

/** The roster split the side boards print: who is on deck,
 * who is still ashore — both straight from mode state. */
export function ferryRoster(rules) {
  const aboard = rules.lastFerry.boarded.map((i) => PASSENGERS[i]);
  const waiting = PASSENGERS.filter((_, i) => !rules.lastFerry.boarded.includes(i));
  return { aboard, waiting };
}

function board(ctx, x, y, w, h, edge) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, SEA_LIT);
  g.addColorStop(0.55, SEA);
  g.addColorStop(1, '#0a1a29');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 9);
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(184,137,58,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 4, w - 8, h - 8, 6);
  ctx.stroke();
}

function soulDot(ctx, x, y, coat, aboard) {
  ctx.beginPath();
  ctx.arc(x, y, 8, 0, Math.PI * 2);
  ctx.fillStyle = coat;
  ctx.fill();
  ctx.strokeStyle = aboard ? TEAL : EMBER;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y - 1, 3.4, 0, Math.PI * 2);
  ctx.fillStyle = '#f0c8a0';
  ctx.fill();
}

function rosterRows(ctx, text, rows, x, y, aboard) {
  if (STAGE.hudI2) {
    // Variant I.2: one clean line per soul — role at 15px,
    // check or waiting dot. I.1's two-line 12px rows were
    // texture-noise at judge size; names live in the manifest.
    rows.slice(0, 6).forEach((p, i) => {
      const yy = y + i * 30;
      soulDot(ctx, x + 16, yy, p.coat, aboard);
      text(p.role, x + 34, yy, 15, INK.cream, 'left', 800);
      text(aboard ? '✓' : '·', x + 162, yy, 20, aboard ? TEAL : EMBER, 'center', 800);
    });
    return;
  }
  rows.slice(0, 7).forEach((p, i) => {
    const yy = y + i * 27;
    soulDot(ctx, x + 14, yy, p.coat, aboard);
    text(p.role, x + 30, yy - 6, 12, INK.cream, 'left', 700);
    text(p.name, x + 30, yy + 8, 12, aboard ? TEAL : '#ffb340', 'left', 600);
    text(aboard ? '✓' : '·', x + 158, yy, 17, aboard ? TEAL : EMBER, 'center', 800);
  });
  if (rows.length > 7) {
    text(`+${rows.length - 7} MORE`, x + 30, y + 7 * 27, 12, INK.muted, 'left', 700);
  }
}

/** Backdrop for one side column: night harbour gradient,
 * warehouse silhouettes with lit windows, a lantern string,
 * gulls, and the quay boards along the foot. `flip` mirrors
 * the dressing so the two sides are cousins, not copies. */
function paintHarbourSide(ctx, x, flip) {
  const g = ctx.createLinearGradient(0, 82, 0, 670);
  g.addColorStop(0, '#12334d');
  g.addColorStop(0.45, '#0b2136');
  g.addColorStop(0.78, '#0a1a29');
  g.addColorStop(1, '#241505');
  ctx.fillStyle = g;
  ctx.fillRect(x, 82, 190, 588);

  // Warehouse silhouettes against the sky, windows lit.
  const sheds = flip
    ? [[6, 150, 62, 210], [74, 118, 54, 242], [134, 168, 52, 192]]
    : [[4, 168, 52, 192], [62, 118, 54, 242], [122, 150, 62, 210]];
  for (const [sx, sy, sw, sh] of sheds) {
    ctx.fillStyle = '#081826';
    ctx.fillRect(x + sx, sy, sw, sh);
    ctx.beginPath();
    ctx.moveTo(x + sx - 3, sy);
    ctx.lineTo(x + sx + sw / 2, sy - 22);
    ctx.lineTo(x + sx + sw + 3, sy);
    ctx.closePath();
    ctx.fill();
    // Variant I.3 taste: calm dark towers — sparse, dim
    // windows, no grid texture-noise behind the boards.
    const stepY = STAGE.hudI3 ? 56 : 34;
    const stepX = STAGE.hudI3 ? 36 : 22;
    for (let wy = sy + 26; wy < sy + sh - 18; wy += stepY) {
      for (let wx = sx + 10; wx < sx + sw - 12; wx += stepX) {
        const lit = STAGE.hudI3 ? ((wx * 7 + wy * 13) % 4) === 0 : ((wx * 7 + wy * 13) % 5) !== 0;
        ctx.fillStyle = lit ? (STAGE.hudI3 ? 'rgba(255,190,90,0.30)' : STAGE.hudI2 ? 'rgba(255,190,90,0.45)' : 'rgba(255,190,90,0.85)') : 'rgba(70,100,120,0.35)';
        ctx.fillRect(x + wx, wy, 10, 14);
      }
    }
  }

  if (STAGE.hudI3) return; // I.3: no lantern-string/gull noise
  // Lantern string sagging across the column head.
  ctx.strokeStyle = 'rgba(20,12,4,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 2, 96);
  ctx.quadraticCurveTo(x + 95, 138, x + 188, 96);
  ctx.stroke();
  for (let i = 0; i < 7; i += 1) {
    const u = (i + 0.5) / 7;
    const lx = x + 2 + 186 * u;
    const ly = 96 + 42 * 4 * u * (1 - u) * 0.5 + 8;
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 26);
    glow.addColorStop(0, i % 2 ? 'rgba(63,224,197,0.55)' : 'rgba(255,170,70,0.65)');
    glow.addColorStop(1, 'rgba(255,170,70,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i % 2 ? TEAL : '#ffb340';
    ctx.beginPath();
    ctx.arc(lx, ly, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241505';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // Gulls over the water gap.
  ctx.strokeStyle = 'rgba(245,234,210,0.8)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  const gulls = flip ? [[42, 392], [96, 368], [140, 402]] : [[50, 402], [104, 368], [148, 392]];
  for (const [gx, gy] of gulls) {
    ctx.beginPath();
    ctx.arc(x + gx - 9, gy, 9, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(x + gx + 9, gy, 9, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }

  // Water band under the boards: reflection streaks and a
  // moored rowboat silhouette, so the mid-column lives too.
  ctx.fillStyle = '#0a2a3f';
  ctx.fillRect(x, 428, 190, 178);
  for (let i = 0; i < 26; i += 1) {
    const ry = 442 + (i * 37) % 150;
    const rx = x + ((i * 53) % 150);
    ctx.fillStyle = i % 3 ? 'rgba(255,170,70,0.35)' : 'rgba(63,224,197,0.35)';
    ctx.fillRect(rx, ry, 18 + (i % 4) * 7, 3);
  }
  ctx.fillStyle = '#07131f';
  ctx.beginPath();
  ctx.moveTo(x + 18, 548);
  ctx.lineTo(x + 172, 548);
  ctx.lineTo(x + 148, 578);
  ctx.lineTo(x + 44, 578);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 18, 548); ctx.lineTo(x + 172, 548);
  ctx.stroke();
  ctx.strokeStyle = '#2e1d10';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 95, 548); ctx.lineTo(x + 95, 478);
  ctx.stroke();
  ctx.fillStyle = 'rgba(245,234,210,0.9)';
  ctx.beginPath();
  ctx.moveTo(x + 99, 482);
  ctx.lineTo(x + 99, 540);
  ctx.lineTo(x + 140, 540);
  ctx.closePath();
  ctx.fill();
  const boatGlow = ctx.createRadialGradient(x + 62, 532, 2, x + 62, 532, 30);
  boatGlow.addColorStop(0, 'rgba(255,190,90,0.8)');
  boatGlow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = boatGlow;
  ctx.beginPath(); ctx.arc(x + 62, 532, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd257';
  ctx.beginPath(); ctx.arc(x + 62, 532, 5, 0, Math.PI * 2); ctx.fill();

  // Quay boards and the water line at the foot.
  ctx.fillStyle = HULL;
  ctx.fillRect(x, 606, 190, 64);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 1.4;
  for (let px = 0; px <= 190; px += 24) {
    ctx.beginPath();
    ctx.moveTo(x + px, 606);
    ctx.lineTo(x + px - 8, 670);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(63,224,197,0.20)';
  ctx.fillRect(x, 600, 190, 6);
}

/** A crate of cast bells / gold ingots waiting to load. */
function crate(ctx, x, y, kind) {
  ctx.fillStyle = '#4a3016';
  ctx.fillRect(x, y, 56, 42);
  ctx.strokeStyle = '#241505';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, 56, 42);
  ctx.beginPath();
  ctx.moveTo(x, y + 14); ctx.lineTo(x + 56, y + 14);
  ctx.moveTo(x, y + 28); ctx.lineTo(x + 56, y + 28);
  ctx.stroke();
  if (kind === 'bell') {
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(x + 28, y - 4, 15, Math.PI, 0);
    ctx.lineTo(x + 46, y + 4);
    ctx.lineTo(x + 10, y + 4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 28, y + 8, 5, 0, Math.PI * 2);
    ctx.fillStyle = EMBER;
    ctx.fill();
  } else {
    ctx.fillStyle = GOLD;
    for (const [ix, iy] of [[8, -10], [30, -10], [19, -20]]) {
      ctx.beginPath();
      ctx.moveTo(x + ix, y + iy + 10);
      ctx.lineTo(x + ix + 5, y + iy);
      ctx.lineTo(x + ix + 17, y + iy);
      ctx.lineTo(x + ix + 22, y + iy + 10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#8a6a24';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }
}

function barrel(ctx, x, y) {
  ctx.fillStyle = '#5d3d1c';
  ctx.beginPath();
  ctx.roundRect(x, y, 34, 48, 9);
  ctx.fill();
  ctx.strokeStyle = '#241505';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 3;
  for (const by of [y + 10, y + 24, y + 38]) {
    ctx.beginPath();
    ctx.moveTo(x + 1, by);
    ctx.lineTo(x + 33, by);
    ctx.stroke();
  }
}

/** A waiting soul in the dock queue: coat, faced head, hat,
 * a lantern held low. Small, but a person, not a dot. */
function queueSoul(ctx, cx, feetY, p, s = 0.78) {
  ctx.save();
  ctx.translate(cx, feetY);
  ctx.scale(s, s);
  const glow = ctx.createRadialGradient(20, -34, 2, 20, -34, 34);
  glow.addColorStop(0, 'rgba(255,180,64,0.5)');
  glow.addColorStop(1, 'rgba(255,180,64,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(20, -34, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.coat;
  ctx.beginPath();
  ctx.moveTo(-15, 0); ctx.lineTo(-11, -52); ctx.lineTo(11, -52); ctx.lineTo(15, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,6,2,0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = p.coat;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(10, -46); ctx.lineTo(20, -34);
  ctx.moveTo(-10, -46); ctx.lineTo(-18, -26);
  ctx.stroke();
  ctx.fillStyle = '#241505';
  ctx.fillRect(14, -34, 12, 16);
  ctx.fillStyle = '#ffd257';
  ctx.fillRect(17, -30, 6, 8);
  ctx.fillStyle = p.skin;
  ctx.beginPath();
  ctx.arc(0, -66, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#241505';
  for (const ex of [-5, 5]) {
    ctx.beginPath();
    ctx.arc(ex, -68, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#1c1206';
  ctx.fillRect(-17, -82, 34, 6);
  ctx.beginPath();
  ctx.arc(0, -82, 11, Math.PI, 0);
  ctx.fill();
  ctx.restore();
}

/** Harbour crew at the table's edge, large and reacting:
 * arms thrown up while souls board, lantern raised high. */
function crewFigure(ctx, text, cx, feetY, name, coat, s, cheer) {
  ctx.save();
  ctx.translate(cx, feetY);
  ctx.scale(s, s);
  const glow = ctx.createRadialGradient(0, -56, 4, 0, -56, 66);
  glow.addColorStop(0, cheer ? 'rgba(255,211,107,0.6)' : 'rgba(255,180,64,0.34)');
  glow.addColorStop(1, 'rgba(255,180,64,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -56, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-19, 0); ctx.lineTo(-14, -62); ctx.lineTo(14, -62); ctx.lineTo(19, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,6,2,0.9)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  if (STAGE.hudI2) {
    // Two-tone shading + scarf so the crew read modelled,
    // not flat stickers (I.1 failure).
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, -62); ctx.lineTo(14, -62); ctx.lineTo(19, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FF7A2E';
    ctx.fillRect(-13, -66, 26, 7);
  }
  ctx.fillStyle = '#241505';
  ctx.fillRect(-15, -28, 30, 7);
  ctx.fillStyle = GOLD;
  for (const by of [-52, -42]) {
    ctx.beginPath();
    ctx.arc(0, by, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = coat;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (cheer) {
    ctx.moveTo(-13, -56); ctx.lineTo(-34, -90);
    ctx.moveTo(13, -56); ctx.lineTo(34, -90);
  } else {
    ctx.moveTo(-13, -56); ctx.lineTo(-27, -32);
    ctx.moveTo(13, -56); ctx.lineTo(31, -70);
  }
  ctx.stroke();
  ctx.fillStyle = '#e8b98a';
  const hands = cheer ? [[-34, -90], [34, -90]] : [[-27, -32], [31, -70]];
  for (const [hx, hy] of hands) {
    ctx.beginPath();
    ctx.arc(hx, hy, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const [lx, ly] = cheer ? [34, -76] : [31, -56];
  ctx.fillStyle = '#241505';
  ctx.fillRect(lx - 7, ly, 14, 18);
  ctx.fillStyle = cheer ? '#fff3c4' : GOLD;
  ctx.fillRect(lx - 4.5, ly + 4, 9, 10);
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -80, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,6,2,0.9)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#241505';
  for (const ex of [-6.5, 6.5]) {
    ctx.beginPath();
    ctx.arc(ex, -82, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#7a4a20';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, cheer ? -74 : -72, 6.5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = '#1c1206';
  ctx.fillRect(-20, -99, 40, 6.5);
  ctx.beginPath();
  ctx.arc(0, -99, 13, Math.PI, 0);
  ctx.fill();
  ctx.restore();
  ctx.font = `700 12px ${FONT}`;
  const w = ctx.measureText(name).width + 14;
  ctx.fillStyle = 'rgba(10,20,32,0.92)';
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, feetY + 3, w, 20, 5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,211,107,0.65)';
  ctx.lineWidth = 1;
  ctx.stroke();
  text(name, cx, feetY + 13, 12, INK.cream, 'center', 700);
}

function mooring(ctx, x, y, flip) {
  ctx.fillStyle = '#2e1d10';
  ctx.fillRect(x, y, 16, 58);
  ctx.fillStyle = BRASS;
  ctx.fillRect(x - 3, y - 6, 22, 10);
  ctx.strokeStyle = 'rgba(245,234,210,0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 8);
  ctx.quadraticCurveTo(x + (flip ? -52 : 52), y + 34, x + (flip ? -96 : 96), y + 14);
  ctx.stroke();
}

/** Fill both side columns for the boarding frame. Called by
 * render.js only while THE LAST FERRY is rising/boarding
 * under variant I.1; every other frame is untouched. */
export function drawLastFerrySides(ctx, text, G) {
  const r = G.rules;
  const lf = r.lastFerry;
  const { aboard, waiting } = ferryRoster(r);
  const left = boardingLeft(lf);
  const clock = `0:${String(Math.ceil(left)).padStart(2, '0')}`;
  const cheer = lf.phase === 'BOARDING';

  paintHarbourSide(ctx, 0, false);
  paintHarbourSide(ctx, 1090, true);
  // Inner harbour shoulders: the table arch narrows at the
  // top, leaving dark wedges between board and cabinet —
  // warehouse walls, lit windows and lantern posts fill them.
  for (const [sx, flip] of [[190, false], [1018, true]]) {
    const g = ctx.createLinearGradient(0, 82, 0, 520);
    g.addColorStop(0, '#0e2c44');
    g.addColorStop(1, '#081826');
    ctx.fillStyle = g;
    ctx.beginPath();
    if (flip) {
      ctx.moveTo(sx, 82); ctx.lineTo(sx + 72, 82);
      ctx.lineTo(sx + 72, 520); ctx.lineTo(sx + 30, 520);
      ctx.lineTo(sx, 300);
    } else {
      ctx.moveTo(sx, 82); ctx.lineTo(sx + 72, 82);
      ctx.lineTo(sx + 72, 300); ctx.lineTo(sx + 42, 520);
      ctx.lineTo(sx, 520);
    }
    ctx.closePath();
    ctx.fill();
    for (let wy = 120; wy < 470; wy += 42) {
      for (let wx = 12; wx < 58; wx += 24) {
        const lit = ((wx * 11 + wy * 7) % 4) !== 0;
        ctx.fillStyle = lit ? 'rgba(255,190,90,0.8)' : 'rgba(70,100,120,0.45)';
        ctx.fillRect(sx + wx, wy, 11, 16);
      }
    }
    const postX = flip ? sx + 58 : sx + 8;
    ctx.fillStyle = '#1c1206';
    ctx.fillRect(postX, 300, 7, 230);
    const lg = ctx.createRadialGradient(postX + 3, 292, 2, postX + 3, 292, 42);
    lg.addColorStop(0, 'rgba(255,190,90,0.85)');
    lg.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(postX + 3, 292, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241505';
    ctx.fillRect(postX - 6, 278, 19, 26);
    ctx.fillStyle = '#ffd257';
    ctx.fillRect(postX - 3, 283, 13, 16);
  }

  // Left board: who is already on deck.
  board(ctx, 10, 96, 170, 332, TEAL);
  text('ABOARD', 95, 120, 17, TEAL, 'center', 800);
  text(`${aboard.length} OF 12`, 95, 152, 34, INK.cream, 'center', 800);
  ctx.strokeStyle = 'rgba(63,224,197,0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(24, 176); ctx.lineTo(166, 176); ctx.stroke();
  rosterRows(ctx, text, aboard, 14, 202, true);
  if (waiting.length) {
    text(`NEXT: ${waiting[0].role}`, 95, 410, 12.5, GOLD, 'center', 800);
  }

  // Right board: the clock, who still waits, the wager.
  board(ctx, 1100, 96, 170, 332, EMBER);
  text(clock, 1185, 128, 42, INK.cream, 'center', 800);
  text(lf.phase === 'BOARDING' && lf.t < 10 ? 'BALL SAVE LIVE' : 'DRAIN SAILS HER EARLY',
    1185, 160, 12, '#ffb340', 'center', 800);
  ctx.strokeStyle = 'rgba(255,122,46,0.5)';
  ctx.beginPath(); ctx.moveTo(1114, 178); ctx.lineTo(1256, 178); ctx.stroke();
  text(`WAITING ${waiting.length}`, 1185, 196, 15, EMBER, 'center', 800);
  rosterRows(ctx, text, waiting, 1104, STAGE.hudI2 ? 216 : 224, false);
  text(`HOLD ${fmt(lf.holdAtStart)}`, 1185, 388, 14, INK.cream, 'center', 800);
  text(`BONUS ${fmt(ferryBonus(r))}`, 1185, 408, 14, GOLD, 'center', 800);
  text(`AT RISK ${fmt(ferryLost(r))}`, 1185, 428 - 8, 12.5, '#ff9a5c', 'center', 700);

  // Variant I.2 declutter: queue souls, crates, barrels and
  // mooring ropes were competing noise at the frame foot —
  // removed; two large crew figures own the corners instead.
  if (!STAGE.hudI2) {
  waiting.slice(0, 3).forEach((p, i) => {
    queueSoul(ctx, 38 + i * 54, 566 - (i % 2) * 14, p, 0.82);
  });
  waiting.slice(3, 6).forEach((p, i) => {
    queueSoul(ctx, 1242 - i * 54, 566 - (i % 2) * 14, p, 0.82);
  });

  // Cargo waiting to load + mooring posts framing the table.
  crate(ctx, 10, 584, 'bell');
  barrel(ctx, 148, 586);
  crate(ctx, 1214, 584, 'ingot');
  barrel(ctx, 1098, 586);
  mooring(ctx, 168, 520, false);
  mooring(ctx, 1096, 520, true);
  }

  // Crew large at the table's edge, reacting to the boarding,
  // feet and name plates clear of banner, footer and edges.
  // Correction (Cio 01:43): the crew are FINE and stay —
  // what had to calm down was the grid-window building
  // behind them (paintHarbourSide above), not the figures.
  if (STAGE.hudI2) {
    crewFigure(ctx, text, 95, 638, 'THE FERRYMAN', '#1d4258', 1.35, cheer);
    crewFigure(ctx, text, 1185, 638, 'THE LAMPLIGHTER', '#175263', 1.35, cheer);
  } else {
    crewFigure(ctx, text, 66, 640, 'HARBOURMASTER', '#16344a', 0.9, cheer);
    crewFigure(ctx, text, 148, 644, 'THE FERRYMAN', '#1d4258', 1.12, cheer);
    crewFigure(ctx, text, 1132, 644, 'THE LAMPLIGHTER', '#175263', 1.12, cheer);
    crewFigure(ctx, text, 1214, 640, 'THE CAPTAIN', '#3A2618', 0.9, cheer);
  }
}
