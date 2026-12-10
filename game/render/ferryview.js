// THE LAST FERRY — presentation (variant I.4, staged rebuild).
// Painted in the order the mode was rebuilt: liquid tide first
// (part 2, the screenshot seller), then the ferry behind the top
// lane (part 3), souls arcing aboard (part 4), and the HUD boards,
// countdown, formula banner and crew (part 6). Every number and
// name comes from game/lastFerry.js state; this file only paints.
// Colour law: midnight sea-blue floor family, hull wood + brass
// structure, lit accents only where the eye must go — ember for
// the molten tide and hot shots, teal for the tide path, liquid
// gold for the ferry's lit windows and the wager. No purple.

import {
  FERRY, FERRY_ROSTER, aboardCount, boardingLeft, ferryCrossing,
  ferryWager, harbourDim, nextSoul, tideLevel, waitingSouls,
} from '../lastFerry.js';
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
    // Facade dimming wedges flank the cabinet, but they must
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
    ctx.lineWidth = 3.2;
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
  // Ember pools where the molten tide gathers around devices.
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
  const waterY = 282 + bob;
  const hullW = 460; // ~60% of the table foot
  const hullH = 46;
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
    ctx.quadraticCurveTo(
      cx - 196 - reach * 0.55, waterY + spread * 0.55,
      cx - 196 - reach, waterY + spread,
    );
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 196, waterY + 3 + i * 2);
    ctx.quadraticCurveTo(
      cx - 196 - reach * 0.55, waterY - spread * 0.18,
      cx - 196 - reach, waterY - spread * 0.34,
    );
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
  hull.addColorStop(0, '#2b1a0e');
  hull.addColorStop(0.55, '#1c1108');
  hull.addColorStop(1, '#3a1e08'); // underside lit by the point light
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
    const px = cx - 196 + i * 40;
    ctx.beginPath();
    ctx.arc(px, waterY - 21 + i * 0.7, 5, 0, Math.PI * 2);
    ctx.fillStyle = GOLD;
    ctx.fill();
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  // Cabin block with a row of lit windows.
  const cabW = 330;
  const cabY = waterY - hullH - 40;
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
    const wx = cx - cabW / 2 + 18 + i * 36;
    ctx.fillStyle = i % 3 === 1 ? '#fff3c4' : GOLD;
    ctx.fillRect(wx, cabY + 11, 22, 20);
    ctx.strokeStyle = 'rgba(36,20,7,0.95)';
    ctx.lineWidth = 2;
    ctx.strokeRect(wx, cabY + 11, 22, 20);
    ctx.beginPath();
    ctx.moveTo(wx + 11, cabY + 11);
    ctx.lineTo(wx + 11, cabY + 31);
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
  ctx.arc(cx - 208, cabY - 38, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(cx - 208, cabY - 38, 5, 0, Math.PI * 2);
  ctx.fill();
  // Souls on deck: one silhouette per passenger aboard, lanterns lit.
  const aboard = aboardCount(lf);
  for (let i = 0; i < aboard; i += 1) {
    const sx = cx - 150 + i * 30;
    const sy = waterY - hullH - 2 + i * 0.8; // feet on the yawed deck line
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
  return { cx, deckY: waterY - hullH - 20 };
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

function boardingArcs(ctx, text, G, lf, ship) {
  const badges = G.__badges || [];
  for (const arc of lf.arcs) {
    const soul = FERRY_ROSTER[arc.index];
    const badge = badges.find((b) => b.name === soul.shot);
    const from = badge ? { x: badge.x, y: badge.y } : { x: 560 + arc.index * 14, y: 360 };
    const slot = lf.aboard.indexOf(arc.index);
    const to = { x: ship.cx - 150 + Math.max(slot, 0) * 30, y: ship.deckY };
    const t = Math.min(1, arc.t);
    const midX = (from.x + to.x) / 2;
    const midY = Math.max(185, Math.min(from.y, to.y) - 30 - arc.jitter * 30);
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
    const y = 330 - floater.t * 34 - i * 30; // clear of the lowered hull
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
  box(ctx, 640 - 250, 84, 500, 38, 'rgba(13,34,51,0.96)', BRASS);
  text(label, 640, 103, 26, GOLD, 'center', 800);
}

function formulaBanner(ctx, text, lf) {
  const w = ferryWager(lf);
  const line = `${w.aboard} PASSENGERS × HOLD ${fmt(w.hold)} = ${fmt(w.bonus)}`;
  box(ctx, 640 - 400, 620, 800, 46, 'rgba(10,26,40,0.96)', BRASS);
  text(line, 640, 643, 27, CREAM, 'center', 800);
}

// Foreground pinball tell: giant ember flippers and the gold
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
  // The drain gap itself: a dark throat between the tips.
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
  const ball = ctx.createRadialGradient(bx - 12, by - 14, 3, bx, by, 37);
  ball.addColorStop(0, '#fff8dc');
  ball.addColorStop(0.45, GOLD);
  ball.addColorStop(1, '#b06a14');
  ctx.fillStyle = ball;
  ctx.beginPath();
  ctx.arc(bx, by, 36, 0, Math.PI * 2);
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
  boardingArcs(ctx, text, G, lf, ship);
  foregroundPinball(ctx, lf);
  rosterBoard(ctx, text, lf);
  wagerBoard(ctx, text, lf);
  const cheer = lf.phase === FERRY.BOARDING;
  crewFigure(ctx, text, 172, 596, 'THE FERRYMAN', '#1d4258', cheer);
  crewFigure(ctx, text, 1108, 596, 'THE LAMPLIGHTER', '#175263', cheer);
  topBanner(ctx, text, lf);
  formulaBanner(ctx, text, lf);
}
