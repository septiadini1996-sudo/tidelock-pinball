// THE LAST FERRY — presentation (variant I.4, staged rebuild).
// Painted in the order the mode was rebuilt: liquid tide first
// (part 2, the screenshot seller), then the ferry behind the top
// lane (part 3), souls arcing aboard (part 4), and the HUD boards,
// countdown, formula banner and crew (part 6). Every number and
// name is read from ferry state; this module only paints.
// Colour law: midnight sea-blue floor family, hull wood + brass
// structure, lit accents only where the eye must go — ember for
// the molten tide and hot shots, teal for the tide path, liquid
// gold for the ferry's lit windows and the wager. No purple.

import {
  FERRY, FERRY_ROSTER, aboardCount, boardingLeft,
  ferryCrossing, ferryWager, harbourDim, nextSoul,
  tideLevel, waitingSouls } from '../ferry.js';
import { FONT, INK, STAGE, fmt } from './palette.js';

const SEA = '#0E2233';
const SEA_LIT = '#163A4A';
const WOOD = '#3A2618';
const BRASS = '#B8893A';
const EMBER = '#FF7A2E';
const TEAL = '#3FE0C5';
const GOLD = '#FFD36B';
const CREAM = '#f5ead2';

// Deterministic scatter for veins/windows: same frame every paint.
function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function box(ctx, x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
}

// ---- part 6 backdrop: calm harbour towers, sparse dim windows ----
// The grid-window facades of the old build read as texture noise
// behind the crew; these towers stay dark so boards, crew and
// table own the frame.
function calmTowers(ctx) {
  for (const x0 of [0, 1090]) {
    const g = ctx.createLinearGradient(x0, 82, x0, 670);
    g.addColorStop(0, '#081a29');
    g.addColorStop(1, '#050f1a');
    ctx.fillStyle = g;
    ctx.fillRect(x0, 82, 190, 588);
    // Tower silhouettes stepping toward the table.
    ctx.fillStyle = 'rgba(4,12,20,0.92)';
    const towers = x0 === 0
      ? [[0, 150, 62], [58, 210, 54], [108, 120, 82]]
      : [[0, 120, 82], [78, 210, 54], [128, 150, 62]];
    for (const [tx, ty, tw] of towers) ctx.fillRect(x0 + tx, ty, tw, 670 - ty);
    // A few dim windows only — lamplight, not a grid.
    for (let i = 0; i < 26; i += 1) {
      const wx = x0 + 10 + hash(i * 3 + x0) * 168;
      const wy = 130 + hash(i * 7 + x0) * 500;
      // Window emissive at 30% of the old strength.
      ctx.fillStyle = hash(i + x0) > 0.72
        ? 'rgba(255,211,107,0.17)' : 'rgba(255,180,90,0.06)';
      ctx.fillRect(wx, wy, 7, 10);
    }
    // Dimming wedges flank the cabinet facades, but they must
    // never read as a leftover dark rectangle: alpha falls to
    // zero at the inner edge and the plane runs the full stage
    // height, so no straight edge survives on the table
    // (Cio, 11 Dec 02:59). Lighting strength is unchanged.
    for (const [wx, flip] of [[190, 1], [1090, -1]]) {
      const wg = ctx.createLinearGradient(wx, 0, wx + flip * 150, 0);
      wg.addColorStop(0, 'rgba(4,12,20,0.93)');
      wg.addColorStop(1, 'rgba(4,12,20,0)');
      ctx.fillStyle = wg;
      ctx.fillRect(flip > 0 ? wx : wx - 150, 82, 150, 588);
    }
    // Hull-wood quay edge against the table.
    ctx.fillStyle = WOOD;
    ctx.fillRect(x0 === 0 ? 182 : 1090, 82, 8, 588);
    ctx.fillStyle = BRASS;
    ctx.fillRect(x0 === 0 ? 188 : 1090, 82, 2, 588);
  }
}

// ---- part 2: the liquid tide --------------------------------------
// Ember veins crawl over the midnight-blue floor from the drain
// toward the arch; the glowing edge is the flood line itself.
// Alpha stays low enough that every device reads through it —
// the tide sells the frame, it must not drown the table.
function liquidTide(ctx, lf) {
  const level = tideLevel(lf);
  if (level <= 0.01) return;
  const topY = 118;
  const footY = 612;
  const edgeY = footY - (footY - topY) * level;
  ctx.save();
  // Clip to the cabinet trapezoid so veins never spill on panels.
  ctx.beginPath();
  ctx.moveTo(452, 104);
  ctx.lineTo(828, 104);
  ctx.lineTo(1026, 616);
  ctx.lineTo(254, 616);
  ctx.closePath();
  ctx.clip();
  // No fog, no wash over the table (Cio, 11 Dec 02:47): the
  // uTide shader floor is already liquid gold at full tide and
  // must stay sharp at full contrast. Only a few ember veins
  // ride it — max two diagonal lines, opacity 0.3 (Cio,
  // 11 Dec 03:11).
  ctx.lineCap = 'round';
  for (let i = 0; i < 2; i += 1) {
    const seed = i * 13.7;
    const x0 = 330 + hash(seed) * 620;
    const reach = 0.35 + hash(seed + 1) * 0.65;
    const yTop = Math.max(edgeY + 6, footY - (footY - edgeY) * reach);
    ctx.strokeStyle = 'rgba(255,122,46,0.3)';
    const veinWidth = 3.2;
    ctx.lineWidth = veinWidth;
    ctx.beginPath();
    ctx.moveTo(x0, footY);
    let x = x0;
    const steps = 5;
    for (let sIdx = 1; sIdx <= steps; sIdx += 1) {
      x += (hash(seed + sIdx) - 0.5) * 64;
      ctx.lineTo(x, footY - (footY - yTop) * (sIdx / steps));
    }
    ctx.stroke();
  }
  // Ember pools gather where the molten tide meets devices.
  for (let i = 0; i < 9; i += 1) {
    const px = 360 + hash(i * 31) * 560;
    const py = edgeY + 40 + hash(i * 17) * Math.max(60, footY - edgeY - 70);
    const pr = 26 + hash(i * 7) * 44;
    const pool = ctx.createRadialGradient(px, py, 2, px, py, pr);
    pool.addColorStop(0, 'rgba(255,140,50,0.18)');
    pool.addColorStop(1, 'rgba(255,140,50,0)');
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(px, py, pr, pr * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Glowing flood edge, wavy like a real waterline.
  ctx.beginPath();
  for (let x = 260; x <= 1020; x += 20) {
    const y = edgeY + Math.sin(x * 0.021 + lf.clock * 2.2) * 4;
    if (x === 260) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = 'rgba(255,150,60,0.28)';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.restore();
  // The harbour dims around the flood while she rises.
  const dim = harbourDim(lf);
  if (dim > 0) {
    ctx.fillStyle = `rgba(4,10,18,${0.30 * dim})`;
    ctx.fillRect(0, 82, 190, 588);
    ctx.fillRect(1090, 82, 190, 588);
  }
}

// ---- part 3: the ferry behind the top lane -------------------------
// A readable ship — tapered hull, lit cabin windows, smoking
// funnel, brass deck rail, souls on deck — sailing in the skyline
// band above the arch. She never covers the playfield: her
// waterline sits above the top lane and the table stays hero.
function ferryShip(ctx, lf) {
  const cross = ferryCrossing(lf);
  const cx = 330 + cross * 620; // centre stage while boarding
  const bob = Math.sin(lf.clock * 1.4) * 2.5;
  // Lowered until her waterline rests on the gold floor at the
  // head of the table, behind the top lane — she sails on the
  // molten tide, never floats over the harbour buildings.
  const waterY = 280 + 2 + bob;
  const hullW = 400 + 60;
  const hullH = 40 + 6;
  ctx.save();
  // Roll = 0, pitch = 0 (Cio, 11 Dec 02:59): the ship stands
  // upright, funnel and mast vertical. The ~18-degree yaw is
  // drawn, not rotated — bow angled toward her sailing line,
  // a lit front face on the cabin, deck edge falling gently
  // toward the viewer at the bow.
  // Orange point light under the ship: the gold floor throws
  // its light up onto the hull underside.
  const point = ctx.createRadialGradient(cx, waterY + 26, 8, cx, waterY + 26, 300);
  point.addColorStop(0, 'rgba(255,122,46,0.55)');
  point.addColorStop(0.5, 'rgba(255,122,46,0.22)');
  point.addColorStop(1, 'rgba(255,122,46,0)');
  ctx.fillStyle = point;
  ctx.fillRect(cx - 310, waterY - 30, 620, 110);
  // Gold ripples under the hull where she meets the molten
  // floor, plus a wake trailing astern (she sails bow-right).
  ctx.strokeStyle = 'rgba(255,211,107,0.65)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    const rx = cx - 205 + i * 52 + hash(i * 7) * 18;
    const ry = waterY + 8 + (i % 3) * 7;
    ctx.beginPath();
    ctx.ellipse(rx, ry, 22 + hash(i * 3) * 14, 4.5, 0, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.lineCap = 'round';
  // Stern wake (Cio, 11 Dec 03:11): 3 thin curved #FFF1C2
  // lines at opacity 0.6, fading backward astern.
  for (let i = 0; i < 3; i += 1) {
    const spread = 6 + i * 9;
    const reach = 46 + i * 20;
    ctx.strokeStyle = `rgba(255,241,194,${0.6 - i * 0.18})`;
    ctx.lineWidth = 2.4 - i * 0.3;
    ctx.beginPath();
    ctx.moveTo(cx - 196, waterY + 3 + i * 2);
    const wakeCtrlA = [cx - 196 - reach * 0.55, waterY + spread * 0.55];
    const wakeEndA = [cx - 196 - reach, waterY + spread];
    ctx.quadraticCurveTo(wakeCtrlA[0], wakeCtrlA[1], wakeEndA[0], wakeEndA[1]);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 196, waterY + 3 + i * 2);
    const wakeCtrlB = [cx - 196 - reach * 0.55, waterY - spread * 0.18];
    const wakeEndB = [cx - 196 - reach, waterY - spread * 0.34];
    ctx.quadraticCurveTo(wakeCtrlB[0], wakeCtrlB[1], wakeEndB[0], wakeEndB[1]);
    ctx.stroke();
  }
  // Wake glow on the molten water.
  const wake = ctx.createRadialGradient(cx, waterY + 8, 10, cx, waterY + 8, 330);
  wake.addColorStop(0, 'rgba(255,140,50,0.30)');
  wake.addColorStop(1, 'rgba(255,140,50,0)');
  ctx.fillStyle = wake;
  ctx.fillRect(cx - 340, waterY - 6, 680, 34);
  // Hull: warm wood, tapered bow and stern, brass sheer line.
  const hull = ctx.createLinearGradient(0, waterY - hullH, 0, waterY);
  const hullTop = '#2b1a0e';
  hull.addColorStop(0, hullTop);
  hull.addColorStop(0.55, '#1c1108');
  const hullUnder = '#3a1e08';
  hull.addColorStop(1, hullUnder);
  ctx.fillStyle = hull;
  ctx.beginPath();
  // Yawed hull: stern farther and a touch higher, bow nearer,
  // lower and tapered toward the sailing direction. The sheer
  // and waterline fall with that perspective; nothing rolls.
  ctx.moveTo(cx - hullW / 2, waterY - hullH - 8);
  ctx.lineTo(cx + hullW / 2 - 78, waterY - hullH + 4);
  ctx.quadraticCurveTo(cx + hullW / 2 + 30, waterY - hullH + 22, cx + hullW / 2 - 52, waterY + 2);
  ctx.lineTo(cx - hullW / 2 + 44, waterY - 6);
  ctx.quadraticCurveTo(cx - hullW / 2 - 6, waterY - 26, cx - hullW / 2, waterY - hullH - 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,5,2,0.9)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Deck surface catching the gold light, stern to bow.
  ctx.fillStyle = 'rgba(255,190,90,0.28)';
  ctx.beginPath();
  ctx.moveTo(cx - hullW / 2, waterY - hullH - 8);
  ctx.lineTo(cx - hullW / 2 + 26, waterY - hullH - 16);
  ctx.lineTo(cx + hullW / 2 - 52, waterY - hullH - 4);
  ctx.lineTo(cx + hullW / 2 - 78, waterY - hullH + 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(cx - hullW / 2, waterY - hullH - 8);
  ctx.lineTo(cx + hullW / 2 - 78, waterY - hullH + 4);
  ctx.stroke();
  // Orange waterline along the hull foot, on the gold surface.
  ctx.strokeStyle = EMBER;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - hullW / 2 + 40, waterY - 10);
  ctx.lineTo(cx + hullW / 2 - 60, waterY - 3);
  ctx.stroke();
  // Portholes burning gold along the hull.
  for (let i = 0; i < 11; i += 1) {
    const px = cx - 200 + 4 + i * 40;
    ctx.beginPath();
    ctx.arc(px, waterY - 21 + i * 0.7, 5, 0, Math.PI * 2);
    ctx.fillStyle = GOLD;
    ctx.fill();
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  // Cabin block with a row of lit windows.
  const cabW = 300 + 30;
  const cabY = waterY - (hullH + 40);
  const cab = ctx.createLinearGradient(0, cabY, 0, cabY + 42);
  cab.addColorStop(0, '#6b4a2a');
  cab.addColorStop(1, '#402a15');
  ctx.fillStyle = cab;
  ctx.fillRect(cx - cabW / 2, cabY, cabW, 42);
  ctx.strokeStyle = 'rgba(10,5,2,0.9)';
  ctx.strokeRect(cx - cabW / 2, cabY, cabW, 42);
  // Lit front face: the yaw made visible. Verticals stay
  // vertical (roll 0); the face steps toward the bow.
  ctx.fillStyle = '#7d5833';
  ctx.beginPath();
  ctx.moveTo(cx + cabW / 2, cabY);
  ctx.lineTo(cx + cabW / 2 + 42, cabY + 10);
  ctx.lineTo(cx + cabW / 2 + 42, cabY + 52);
  ctx.lineTo(cx + cabW / 2, cabY + 42);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,5,2,0.9)';
  ctx.stroke();
  for (let i = 0; i < 2; i += 1) {
    ctx.fillStyle = GOLD;
    ctx.fillRect(cx + cabW / 2 + 8 + i * 17, cabY + 17 + i * 4, 11, 17);
    ctx.strokeStyle = 'rgba(36,20,7,0.95)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(cx + cabW / 2 + 8 + i * 17, cabY + 17 + i * 4, 11, 17);
  }
  ctx.fillStyle = WOOD;
  ctx.fillRect(cx - cabW / 2 - 10, cabY - 7, cabW + 20, 8);
  ctx.fillStyle = BRASS;
  ctx.fillRect(cx - cabW / 2 - 10, cabY - 7, cabW + 20, 2.5);
  ctx.fillStyle = WOOD;
  ctx.beginPath();
  ctx.moveTo(cx + cabW / 2 + 10, cabY - 7);
  ctx.lineTo(cx + cabW / 2 + 50, cabY + 3);
  ctx.lineTo(cx + cabW / 2 + 50, cabY + 10);
  ctx.lineTo(cx + cabW / 2 + 10, cabY + 1);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 9; i += 1) {
    const wx = cx - (cabW / 2 - 18) + i * 36;
    ctx.fillStyle = i % 3 === 1 ? '#fff3c4' : GOLD;
    const winBox = [wx, cabY + 11, 22, 20];
    ctx.fillRect(...winBox);
    ctx.strokeStyle = 'rgba(36,20,7,0.95)';
    ctx.lineWidth = 2;
    ctx.strokeRect(...winBox);
    ctx.beginPath();
    const mullionX = wx + 11;
    ctx.moveTo(mullionX, cabY + 11);
    ctx.lineTo(mullionX, cabY + 11 + 20);
    ctx.stroke();
  }
  // Funnel with deterministic smoke puffs.
  const fx = cx; // funnel amidships, dead vertical, smoke wired
  ctx.fillStyle = '#1c2733';
  ctx.fillRect(fx - 15, cabY - 30, 30, 32);
  ctx.fillStyle = EMBER;
  ctx.fillRect(fx - 15, cabY - 30, 30, 9);
  for (let i = 0; i < 5; i += 1) {
    const t = (lf.clock * 0.22 + i / 5) % 1;
    ctx.beginPath();
    ctx.arc(fx + 8 + t * 60, cabY - 38 - t * 26, 6 + t * 13, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(200,190,175,${0.34 * (1 - t)})`;
    ctx.fill();
  }
  // Stern mast + lantern, vertical like the funnel.
  ctx.strokeStyle = '#241407';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 208, waterY - hullH - 6);
  ctx.lineTo(cx - 208, cabY - 34);
  ctx.stroke();
  const lampGlow = ctx.createRadialGradient(cx - 208, cabY - 38, 2, cx - 208, cabY - 38, 30);
  lampGlow.addColorStop(0, 'rgba(255,211,107,0.85)');
  lampGlow.addColorStop(1, 'rgba(255,211,107,0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath();
  const lampAt = [cx - 208, cabY - 38];
  ctx.arc(lampAt[0], lampAt[1], 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(lampAt[0], lampAt[1], 5, 0, Math.PI * 2);
  ctx.fill();
  // Souls on deck: one silhouette per passenger aboard, lanterns lit.
  const aboard = aboardCount(lf);
  for (let i = 0; i < aboard; i += 1) {
    const sx = cx - (150 - i * 30);
    const sy = waterY - (hullH + 2) + i * 0.8;
    ctx.fillStyle = '#14100c';
    ctx.beginPath();
    ctx.arc(sx, sy - 17, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(sx - 6, sy - 12, 12, 12);
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(sx + 9, sy - 8, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  const deckY = waterY - (hullH + 20);
  return { cx, deckY };
}

// ---- part 4: souls arcing aboard + floating lines ------------------
function soulFigure(ctx, x, y, scale, coat) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-8, 12);
  ctx.lineTo(-5, -8);
  ctx.lineTo(5, -8);
  ctx.lineTo(8, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -15, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241505';
  ctx.fillRect(-9, -22, 18, 3.5);
  ctx.beginPath();
  ctx.arc(0, -22, 6, Math.PI, 0);
  ctx.fill();
  ctx.restore();
}

const COATS = ['#7a4a2b', '#5d6b4a', '#8a6a24', '#3e5a6b', '#6b3a4a', '#4a5d7a',
  '#71563a', '#44506b', '#5a3a3a', '#3a6b5d', '#6b5a2e', '#54486b'];

// ---- part 4b: the waiting queue on the dock (Task 4) ---------------
// Souls not yet aboard stand on a small plank dock at the top edge
// of the table, beside the ship, in queue order with the next soul
// at the front nearest her stern. Same figure grammar as the
// Manifest gallery (coat, hat by trade, face, signature icon in
// hand), shrunk to dock scale. Idle motion is a deterministic wave
// and hop off the mode clock — no randomness, same frame every
// paint. The dock sits clear of both side boards (which end at
// x=158), the top banner (y<=122) and the hull (stern from x=410).
const DOCK = { frontX: 372, stepX: 31, feetY: 292 };
const SOUL_LOOK = [
  { hat: 'cap', skin: '#e8b98a' }, { hat: 'bare', skin: '#c98a5a' },
  { hat: 'hood', skin: '#f0c8a0' }, { hat: 'cap', skin: '#e8b98a' },
  { hat: 'bonnet', skin: '#f0c8a0' }, { hat: 'bare', skin: '#8a5a3a' },
  { hat: 'bonnet', skin: '#e8b98a' }, { hat: 'cap', skin: '#c98a5a' },
  { hat: 'hood', skin: '#8a5a3a' }, { hat: 'cap', skin: '#f0c8a0' },
  { hat: 'bonnet', skin: '#c98a5a' }, { hat: 'cap', skin: '#e8b98a' },
];

/** Signature trade icon, one per roster soul, drawn in a badge. */
function signatureIcon(ctx, index, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#3a2812';
  ctx.fillStyle = '#3a2812';
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  switch (index) {
    case 0: // tea crate
      ctx.strokeRect(-5, -4, 10, 8);
      ctx.moveTo(-5, -4); ctx.lineTo(5, 4);
      ctx.moveTo(5, -4); ctx.lineTo(-5, 4);
      ctx.stroke();
      break;
    case 1: // rope coil
      ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, Math.PI * 2); ctx.stroke();
      break;
    case 2: // lamp
      ctx.moveTo(-2.5, -5.5); ctx.lineTo(2.5, -5.5);
      ctx.lineTo(4, 2.5); ctx.lineTo(-4, 2.5); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -0.5, 1.3, 0, Math.PI * 2); ctx.fill();
      break;
    case 3: // chart tube
      ctx.strokeRect(-6.5, -2.5, 9, 5);
      ctx.beginPath(); ctx.arc(3.5, 0, 2.5, 0, Math.PI * 2); ctx.stroke();
      break;
    case 4: // bell
      ctx.moveTo(-4, 3.5);
      ctx.quadraticCurveTo(-4, -3.5, 0, -5);
      ctx.quadraticCurveTo(4, -3.5, 4, 3.5);
      ctx.lineTo(5.5, 5); ctx.lineTo(-5.5, 5); ctx.closePath(); ctx.stroke();
      break;
    case 5: // sail
      ctx.moveTo(0, -6); ctx.lineTo(5, 4.5); ctx.lineTo(0, 4.5); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-1.5, 4.5); ctx.lineTo(-5, 4.5); ctx.lineTo(-1.5, -2.5); ctx.stroke();
      break;
    case 6: // brine barrel
      ctx.moveTo(-4, -5); ctx.lineTo(4, -5);
      ctx.quadraticCurveTo(6.5, 0, 4, 5);
      ctx.lineTo(-4, 5);
      ctx.quadraticCurveTo(-6.5, 0, -4, -5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-5.4, -1.8); ctx.lineTo(5.4, -1.8);
      ctx.moveTo(-5.4, 1.8); ctx.lineTo(5.4, 1.8);
      ctx.stroke();
      break;
    case 7: // compass
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -3.8); ctx.lineTo(1.7, 0); ctx.lineTo(0, 3.8); ctx.lineTo(-1.7, 0);
      ctx.closePath(); ctx.fill();
      break;
    case 8: // anchor chain
      ctx.moveTo(0, -3); ctx.lineTo(0, 5);
      ctx.moveTo(-3.5, -1); ctx.lineTo(3.5, -1);
      ctx.moveTo(-5, 1); ctx.quadraticCurveTo(-5, 6, 0, 6);
      ctx.quadraticCurveTo(5, 6, 5, 1);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -4.6, 1.6, 0, Math.PI * 2); ctx.stroke();
      break;
    case 9: // signal flag
      ctx.moveTo(-4, -6); ctx.lineTo(-4, 6); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-4, -6); ctx.lineTo(5.5, -3.8); ctx.lineTo(-4, -1.6);
      ctx.closePath(); ctx.fill();
      break;
    case 10: // dried fish
      ctx.moveTo(-6, 0);
      ctx.quadraticCurveTo(-1.5, -4.2, 2.5, 0);
      ctx.quadraticCurveTo(-1.5, 4.2, -6, 0);
      ctx.moveTo(2.5, 0); ctx.lineTo(6, -3.4); ctx.lineTo(6, 3.4); ctx.closePath();
      ctx.stroke();
      ctx.beginPath(); ctx.arc(-3, -0.4, 0.9, 0, Math.PI * 2); ctx.fill();
      break;
    default: // mail sack
      ctx.moveTo(-3.5, -2.5);
      ctx.quadraticCurveTo(-4.8, 5, 0, 5);
      ctx.quadraticCurveTo(4.8, 5, 3.5, -2.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-3.5, -2.5); ctx.lineTo(-4.4, -5.5);
      ctx.moveTo(3.5, -2.5); ctx.lineTo(4.4, -5.5);
      ctx.moveTo(-4, -2.5); ctx.lineTo(4, -2.5);
      ctx.stroke();
  }
  ctx.restore();
}

/** One waiting soul at dock scale: Manifest figure, waving. */
function waitingFigure(ctx, index, cx, feetY, clock) {
  const look = SOUL_LOOK[index];
  const coat = COATS[index];
  const phase = clock * 3.1 + index * 1.37;
  const hop = Math.max(0, Math.sin(phase)) * 3;
  const y = feetY - hop;
  ctx.save();
  // Lantern-warm halo so the queue reads against the dark quay.
  const glow = ctx.createRadialGradient(cx, y - 28, 3, cx, y - 28, 34);
  glow.addColorStop(0, 'rgba(255,190,90,0.38)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 36, y - 64, 72, 68);
  // Legs and boots.
  ctx.fillStyle = '#2a1c10';
  ctx.fillRect(cx - 6.5, y - 17, 5, 16);
  ctx.fillRect(cx + 1.5, y - 17, 5, 16);
  ctx.fillRect(cx - 8, y - 2, 7.5, 2.4);
  ctx.fillRect(cx + 0.5, y - 2, 7.5, 2.4);
  // Coat, belted, lit edge toward the ship.
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(cx - 9.5, y - 16);
  ctx.lineTo(cx - 7.5, y - 40);
  ctx.quadraticCurveTo(cx, y - 44.5, cx + 7.5, y - 40);
  ctx.lineTo(cx + 9.5, y - 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,5,2,0.75)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,214,140,0.35)';
  ctx.fillRect(cx + 5.5, y - 39, 2.2, 21);
  ctx.fillStyle = 'rgba(20,12,4,0.55)';
  ctx.fillRect(cx - 8, y - 26, 16, 2.6);
  // Left arm down, holding the signature icon badge.
  ctx.strokeStyle = coat;
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 7, y - 37);
  ctx.lineTo(cx - 13, y - 25);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx - 15, y - 21, 9.5, 0, Math.PI * 2);
  ctx.fillStyle = CREAM;
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  signatureIcon(ctx, index, cx - 15, y - 21);
  // Right arm waving at the ship, deterministic swing.
  const wave = Math.sin(phase * 1.7) * 0.45;
  const handX = cx + 13 + Math.sin(wave) * 7;
  const handY = y - 52 - Math.cos(wave) * 4;
  ctx.strokeStyle = coat;
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(cx + 7, y - 37);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  ctx.fillStyle = look.skin;
  ctx.beginPath();
  ctx.arc(handX, handY, 3.4, 0, Math.PI * 2);
  ctx.fill();
  // Head, face, hat by trade — the Manifest grammar.
  ctx.fillStyle = look.skin;
  ctx.beginPath();
  ctx.arc(cx, y - 47, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241505';
  ctx.beginPath();
  ctx.arc(cx - 2.4, y - 48, 1, 0, Math.PI * 2);
  ctx.arc(cx + 2.4, y - 48, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(36,21,5,0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, y - 44.4, 2.3, 0.25, Math.PI - 0.25);
  ctx.stroke();
  ctx.fillStyle = '#33240f';
  if (look.hat === 'cap') {
    ctx.beginPath();
    ctx.arc(cx, y - 50, 7.4, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(cx + 1.5, y - 51, 9, 2);
  } else if (look.hat === 'bonnet') {
    ctx.beginPath();
    ctx.arc(cx, y - 48.5, 8.6, Math.PI * 0.95, Math.PI * 2.05);
    ctx.lineTo(cx + 7.5, y - 41.5);
    ctx.lineTo(cx - 7.5, y - 41.5);
    ctx.closePath();
    ctx.fill();
  } else if (look.hat === 'hood') {
    ctx.strokeStyle = coat;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.arc(cx, y - 47, 9, Math.PI * 0.85, Math.PI * 2.15);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(cx, y - 49.5, 7, Math.PI * 1.05, Math.PI * 1.95);
    ctx.lineTo(cx + 6.5, y - 48.5);
    ctx.lineTo(cx - 6.5, y - 48.5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** The small dock and its queue. Front of the queue (next aboard)
 * stands nearest the stern; a soul who boards vanishes from the
 * dock the same step their leap arc starts, so the queue is
 * always exactly the WAITING list. */
function waitingDock(ctx, lf) {
  if (lf.phase !== FERRY.BOARDING && lf.phase !== FERRY.RISING) return;
  const waiting = FERRY_ROSTER
    .map((soul, index) => index)
    .filter((index) => !lf.aboard.includes(index));
  if (!waiting.length) return;
  ctx.save();
  // Plank deck in slight perspective, posts down into the gold.
  const deck = ctx.createLinearGradient(0, DOCK.feetY, 0, DOCK.feetY + 16);
  deck.addColorStop(0, '#5a3d22');
  deck.addColorStop(1, WOOD);
  ctx.fillStyle = deck;
  ctx.beginPath();
  ctx.moveTo(198, DOCK.feetY);
  ctx.lineTo(402, DOCK.feetY);
  ctx.lineTo(412, DOCK.feetY + 15);
  ctx.lineTo(188, DOCK.feetY + 15);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,5,2,0.85)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(20,12,4,0.55)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 7; i += 1) {
    const px = 212 + i * 30;
    ctx.beginPath();
    ctx.moveTo(px, DOCK.feetY + 1);
    ctx.lineTo(px - 3, DOCK.feetY + 14);
    ctx.stroke();
  }
  ctx.fillStyle = '#241407';
  for (const px of [204, 300, 396]) ctx.fillRect(px, DOCK.feetY + 12, 7, 20);
  // Brass edge toward the ship, gold ripples under the posts.
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(198, DOCK.feetY);
  ctx.lineTo(402, DOCK.feetY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,211,107,0.55)';
  ctx.lineWidth = 1.8;
  for (const px of [207, 303, 399]) {
    ctx.beginPath();
    ctx.ellipse(px, DOCK.feetY + 34, 17, 3.6, 0, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  // Queue back-to-front so the front soul paints last, on top.
  for (let slot = waiting.length - 1; slot >= 0; slot -= 1) {
    const queueX = DOCK.frontX - slot * DOCK.stepX;
    waitingFigure(ctx, waiting[slot], queueX, DOCK.feetY, lf.clock);
  }
  ctx.restore();
}

function boardingArcs(ctx, text, G, lf, ship) {
  for (const arc of lf.arcs) {
    // The leap starts at the front of the dock queue (Task 4):
    // the soul vanishes from the dock and arcs 0.6 s to the deck.
    const from = { x: DOCK.frontX, y: DOCK.feetY - 30 };
    const slot = lf.aboard.indexOf(arc.index);
    const deckSlotX = ship.cx - 150 + Math.max(slot, 0) * 30;
    const to = { x: deckSlotX, y: ship.deckY };
    const t = Math.min(1, arc.t);
    const midX = (from.x + to.x) / 2;
    const arcPeak = Math.min(from.y, to.y) - 30 - arc.jitter * 30;
    const midY = Math.max(185, arcPeak);
    const x = (1 - t) * (1 - t) * from.x + 2 * (1 - t) * t * midX + t * t * to.x;
    const y = (1 - t) * (1 - t) * from.y + 2 * (1 - t) * t * midY + t * t * to.y;
    // Dotted leap path.
    ctx.fillStyle = 'rgba(255,211,107,0.75)';
    for (let i = 0; i <= 10; i += 1) {
      const u = (i / 10) * t;
      const px = (1 - u) * (1 - u) * from.x + 2 * (1 - u) * u * midX + u * u * to.x;
      const py = (1 - u) * (1 - u) * from.y + 2 * (1 - u) * u * midY + u * u * to.y;
      ctx.beginPath();
      ctx.arc(px, py, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    soulFigure(ctx, x, y, 1.25, COATS[arc.index]);
  }
  lf.floaters.forEach((floater, i) => {
    const y = 330 - (floater.t * 34 + i * 30);
    ctx.font = `800 21px ${FONT}`;
    const w = ctx.measureText(floater.text).width + 30;
    box(ctx, 640 - w / 2, y - 17, w, 34, 'rgba(13,34,51,0.92)', BRASS);
    text(floater.text, 640, y, 21, GOLD, 'center', 800);
  });
}

// ---- part 6: boards, countdown, formula, crew ----------------------
function rosterBoard(ctx, text, lf) {
  const x = 8;
  box(ctx, x, 94, 150, 408, 'rgba(13,34,51,0.96)', TEAL);
  text('ABOARD', x + 75, 118, 15, TEAL, 'center', 800);
  text(`${aboardCount(lf)} OF 12`, x + 75, 152, 34, CREAM, 'center', 800);
  lf.aboard.forEach((index, i) => {
    const y = 192 + i * 24;
    ctx.beginPath();
    ctx.arc(x + 18, y, 7, 0, Math.PI * 2);
    ctx.fillStyle = TEAL;
    ctx.fill();
    text('✓', x + 18, y + 0.5, 11, SEA, 'center', 800);
    text(FERRY_ROSTER[index].role, x + 32, y, 12.5, CREAM, 'left', 700);
  });
  const next = nextSoul(lf);
  if (next) {
    text('NEXT ABOARD', x + 75, 468, 12, INK.muted, 'center', 700);
    text(next.role, x + 75, 488, 13.5, GOLD, 'center', 800);
  }
}

function wagerBoard(ctx, text, lf) {
  const x = 1122;
  const w = ferryWager(lf);
  box(ctx, x, 94, 150, 408, 'rgba(13,34,51,0.96)', EMBER);
  const left = Math.ceil(boardingLeft(lf));
  text(`0:${String(left).padStart(2, '0')}`, x + 75, 132, 40, CREAM, 'center', 800);
  text('DRAIN SAILS HER EARLY', x + 75, 162, 11, EMBER, 'center', 800);
  text(`WAITING ${w.waiting}`, x + 75, 192, 15, GOLD, 'center', 800);
  waitingSouls(lf).slice(0, 6).forEach((soul, i) => {
    const y = 220 + i * 24;
    ctx.beginPath();
    ctx.arc(x + 18, y, 6, 0, Math.PI * 2);
    ctx.strokeStyle = EMBER;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(soul.role, x + 32, y, 12.5, CREAM, 'left', 700);
  });
  text('HOLD WAGERED', x + 75, 382, 12, INK.muted, 'center', 700);
  text(fmt(w.hold), x + 75, 406, 24, CREAM, 'center', 800);
  text('BONUS NOW', x + 75, 436, 12, INK.muted, 'center', 700);
  text(fmt(w.bonus), x + 75, 460, 24, GOLD, 'center', 800);
  text(`AT RISK ${fmt(w.atRisk)}`, x + 75, 486, 12.5, EMBER, 'center', 800);
}

function crewFigure(ctx, text, cx, feetY, name, coat, cheer) {
  const glow = ctx.createRadialGradient(cx, feetY - 62, 4, cx, feetY - 62, 66);
  glow.addColorStop(0, cheer ? 'rgba(255,211,107,0.50)' : 'rgba(255,180,64,0.26)');
  glow.addColorStop(1, 'rgba(255,180,64,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, feetY - 62, 66, 0, Math.PI * 2);
  ctx.fill();
  // Shaded coat: lit side and shadow side, brass buttons.
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(cx - 20, feetY);
  ctx.lineTo(cx - 15, feetY - 68);
  ctx.lineTo(cx + 15, feetY - 68);
  ctx.lineTo(cx + 20, feetY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.moveTo(cx, feetY);
  ctx.lineTo(cx, feetY - 68);
  ctx.lineTo(cx + 15, feetY - 68);
  ctx.lineTo(cx + 20, feetY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,5,2,0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#1c1206';
  ctx.fillRect(cx - 16, feetY - 30, 32, 7);
  ctx.fillStyle = GOLD;
  for (const by of [-56, -44]) {
    ctx.beginPath();
    ctx.arc(cx, feetY + by, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Arms up in cheer while she boards; lamp in the raised hand.
  ctx.strokeStyle = coat;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (cheer) {
    ctx.moveTo(cx - 13, feetY - 60);
    ctx.lineTo(cx - 34, feetY - 96);
    ctx.moveTo(cx + 13, feetY - 60);
    ctx.lineTo(cx + 34, feetY - 96);
  } else {
    ctx.moveTo(cx - 13, feetY - 60);
    ctx.lineTo(cx - 27, feetY - 34);
    ctx.moveTo(cx + 13, feetY - 60);
    ctx.lineTo(cx + 31, feetY - 50);
  }
  ctx.stroke();
  const hand = cheer ? [cx + 34, feetY - 96] : [cx + 31, feetY - 50];
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(hand[0], hand[1], 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241505';
  ctx.fillRect(hand[0] - 7, hand[1] + 4, 14, 17);
  ctx.fillStyle = '#fff3c4';
  ctx.fillRect(hand[0] - 4.5, hand[1] + 7.5, 9, 10);
  // Head with hat and a readable face.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(cx, feetY - 86, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,5,2,0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#241505';
  for (const ex of [-7, 7]) {
    ctx.beginPath();
    ctx.arc(cx + ex, feetY - 88, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#7a4a20';
  ctx.beginPath();
  ctx.arc(cx, feetY - 79, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = '#241505';
  ctx.fillRect(cx - 22, feetY - 106, 44, 7);
  ctx.beginPath();
  ctx.arc(cx, feetY - 106, 14, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = EMBER;
  ctx.fillRect(cx - 14, feetY - 108, 28, 4);
  // Name plate.
  ctx.font = `700 12px ${FONT}`;
  const w = ctx.measureText(name).width + 16;
  box(ctx, cx - w / 2, feetY + 5, w, 21, 'rgba(10,20,32,0.92)', BRASS);
  text(name, cx, feetY + 16, 12, CREAM, 'center', 700);
}

function topBanner(ctx, text, lf) {
  const left = Math.ceil(boardingLeft(lf));
  const label = lf.phase === FERRY.RISING
    ? 'THE LAST FERRY — SHE COMES'
    : lf.phase === FERRY.DEPARTING
      ? 'THE LAST FERRY SAILS'
      : `THE LAST FERRY — 0:${String(left).padStart(2, '0')}`;
  const bannerPaint = 'rgba(13,34,51,0.96)';
  box(ctx, 640 - 250, 84, 500, 38, bannerPaint, BRASS);
  text(label, 640, 84 + 19, 26, GOLD, 'center', 800);
}

function formulaBanner(ctx, text, lf) {
  const w = ferryWager(lf);
  const line = `${w.aboard} PASSENGERS × HOLD ${fmt(w.hold)} = ${fmt(w.bonus)}`;
  box(ctx, 640 - 400, 620, 800, 46, 'rgba(10,26,40,0.96)', BRASS);
  text(line, 640, 643, 27, CREAM, 'center', 800);
}

// Foreground pinball tell: giant ember flippers plus the gold
// ball loom over the foot of the table, clear of the formula
// banner — pinball must read instantly at contact-sheet size.
function foregroundPinball(ctx, lf) {
  const flipper = (pivotX, tipX, pivotY, tipY) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(20,8,2,0.55)';
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY + 7);
    ctx.lineTo(tipX, tipY + 7);
    ctx.stroke();
    const g = ctx.createLinearGradient(pivotX, pivotY, tipX, tipY);
    g.addColorStop(0, '#c93a1e');
    g.addColorStop(1, EMBER);
    ctx.strokeStyle = g;
    ctx.lineWidth = 30;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.strokeStyle = '#fff3c4';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY - 6);
    ctx.lineTo(tipX, tipY - 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, 13, 0, Math.PI * 2);
    ctx.fillStyle = BRASS;
    ctx.fill();
    ctx.strokeStyle = '#241407';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#241407';
    ctx.fill();
    ctx.restore();
  };
  // The drain gap: a dark throat between the flipper tips.
  ctx.fillStyle = 'rgba(4,8,14,0.88)';
  ctx.beginPath();
  ctx.moveTo(548, 540);
  ctx.lineTo(732, 540);
  ctx.lineTo(688, 620);
  ctx.lineTo(592, 620);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2;
  ctx.stroke();
  flipper(322, 540, 586, 548);
  flipper(958, 740, 586, 548);
  // The gold ball, just struck, halo and hot highlight.
  const bx = 486;
  const by = 512 + Math.sin(lf.clock * 2) * 2;
  const halo = ctx.createRadialGradient(bx, by, 4, bx, by, 58);
  halo.addColorStop(0, 'rgba(255,180,70,0.55)');
  halo.addColorStop(1, 'rgba(255,180,70,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(bx, by, 58, 0, Math.PI * 2);
  ctx.fill();
  const ballGrad = ctx.createRadialGradient(bx - 12, by - 14, 3, bx, by, 37);
  ballGrad.addColorStop(0, '#fff8dc');
  ballGrad.addColorStop(0.45, GOLD);
  ballGrad.addColorStop(1, '#b06a14');
  ctx.fillStyle = ballGrad;
  ctx.beginPath();
  const ballR = 36;
  ctx.arc(bx, by, ballR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,30,4,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

/** Paint the whole mode over the living table. Landscape dossier
 * grammar; in portrait play only banner + formula ride the table. */
export function drawLastFerry(ctx, text, G) {
  const lf = G.rules.lastFerry;
  if (!lf || lf.phase === FERRY.IDLE || lf.phase === FERRY.RESULT) return;
  if (!STAGE.landscape) {
    liquidTide(ctx, lf);
    topBanner(ctx, text, lf);
    formulaBanner(ctx, text, lf);
    return;
  }
  calmTowers(ctx);
  liquidTide(ctx, lf);
  const ship = ferryShip(ctx, lf);
  waitingDock(ctx, lf);
  boardingArcs(ctx, text, G, lf, ship);
  const foreground = foregroundPinball;
  foreground(ctx, lf);
  rosterBoard(ctx, text, lf);
  wagerBoard(ctx, text, lf);
  const cheer = lf.phase === FERRY.BOARDING;
  const crewPair = [
    [172, 'THE FERRYMAN', '#1d4258'],
    [1108, 'THE LAMPLIGHTER', '#175263'],
  ];
  for (const [crewX, crewName, crewCoat] of crewPair) {
    crewFigure(ctx, text, crewX, 596, crewName, crewCoat, cheer);
  }
  topBanner(ctx, text, lf);
  formulaBanner(ctx, text, lf);
}
