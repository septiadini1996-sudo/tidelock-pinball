// Renderer: navy + gold harbour-night presentation. Cyan appears ONLY for
// live/actionable info (the NOW line, prompts); muted red only for losses.
// draw(G) paints, in order: HUD strip, the table, the NOW line, the live
// formula chip and banner on play frames, an optional overlay (cover menu /
// drain panel / end ledger from panels.js), and the quantified footer.
//
// The table itself is painted in layers: a deep-water surface (wave pattern
// over navy), a harbour backdrop across the top arch (city silhouette with
// lit windows, a lighthouse with a soft beam, a ferry at the horizon), the
// rising tide as a translucent water fill on the lower playfield (warm gold
// at FULL tide), wooden rails, solid lamp-glow devices, and a glossy ball.

import { GATE, RAMP_PATH, TABLE, footerStrip } from './table.js';
import { formulaLine, gateIsOpen, statusLine, tideMult, tideTier } from './rules.js';

export const VIEW = { width: 720, height: 1280, hud: 56, footer: 50 };
export const SCREEN = { COVER: 'cover', PLAY: 'play', OVER: 'over' };

export const INK = {
  base: '#0d1526', panel: '#0a1020', gold: '#ffd257', amber: '#ffb340',
  cream: '#f5ead2', muted: '#8fa3c8', cyan: '#37e0ff', red: '#c0453e',
  wood: '#5d4423', water: '#274b73',
  // Render-layer tones for the filled table (surface, rails, devices).
  deep: '#131e36', sky: '#1d3350', silhouette: '#0a101d',
  woodDark: '#3a2812', woodMid: '#6b4c24', woodLight: '#c49854',
  teal: '#175263', brass: '#7d5f1e',
};

const FONT = '"Avenir Next", "Segoe UI", system-ui, sans-serif';

/** City blocks along the horizon: [x, width, height], baseline y = 336. */
const BUILDINGS = [
  [30, 44, 58], [142, 62, 48], [210, 44, 96], [260, 70, 58],
  [336, 48, 78], [384, 54, 44], [620, 44, 72], [668, 30, 52],
];

export function fmt(n) {
  return Math.round(n).toLocaleString('en-US');
}

/** A tileable deep-water pattern: soft dots plus scalloped wave rows. */
function makeWaterPattern(ctx) {
  const tile = document.createElement('canvas');
  tile.width = 72;
  tile.height = 72;
  const t = tile.getContext('2d');
  t.strokeStyle = 'rgba(96,166,198,0.08)';
  t.lineWidth = 2;
  for (const [rowY, off] of [[22, 0], [58, 36]]) {
    for (let cx = off - 36; cx < 108; cx += 36) {
      t.beginPath();
      t.arc(cx, rowY, 13, 0.15 * Math.PI, 0.85 * Math.PI);
      t.stroke();
    }
  }
  t.fillStyle = 'rgba(140,195,230,0.055)';
  for (const [dx, dy] of [[10, 8], [46, 30], [24, 52], [62, 66]]) {
    t.beginPath();
    t.arc(dx, dy, 1.6, 0, Math.PI * 2);
    t.fill();
  }
  return ctx.createPattern(tile, 'repeat');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const waterPattern = makeWaterPattern(ctx);

  function text(str, x, y, size, color, align = 'left', weight = 600) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function drawHud(r) {
    ctx.fillStyle = INK.panel;
    ctx.fillRect(0, 0, VIEW.width, VIEW.hud);
    ctx.fillStyle = INK.gold;
    ctx.fillRect(0, VIEW.hud - 2, VIEW.width, 2);
    const y = VIEW.hud / 2;
    text('TIDELOCK', 12, y, 19, INK.gold, 'left', 800);
    text(`BALL ${Math.min(r.ballNumber, 3)} OF 3`, 116, y, 12.5, INK.cream);
    text(`SCORE ${fmt(r.score)}`, 200, y, 14, INK.cream, 'left', 700);
    const tier = tideTier(r);
    ctx.beginPath();
    ctx.arc(352, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = tier.color;
    ctx.fill();
    text(tier.label, 364, y, 11, tier.color, 'left', 700);
    text(`HOLD ${fmt(r.hold)}`, 470, y, 13.5, r.hold > 0 ? INK.amber : INK.muted, 'left', 700);
    text(`TIER x${tideMult(r)}`, 576, y, 12.5, INK.cream, 'left', 700);
    text(`HI ${fmt(Math.max(r.best, r.score))}`, 708, y, 11, INK.muted, 'right');
  }

  function drawNowLine(r) {
    ctx.fillStyle = 'rgba(10,16,32,0.85)';
    ctx.fillRect(0, VIEW.hud, VIEW.width, 26);
    text(`NOW: ${statusLine(r)}`, 12, VIEW.hud + 13, 13, INK.cyan, 'left', 700);
  }

  function drawFooter(screen) {
    const y0 = VIEW.height - VIEW.footer;
    ctx.fillStyle = INK.panel;
    ctx.fillRect(0, y0, VIEW.width, VIEW.footer);
    ctx.fillStyle = INK.gold;
    ctx.fillRect(0, y0, VIEW.width, 2);
    text(footerStrip(), 12, y0 + 25, 11, INK.gold, 'left', 700);
    if (screen === SCREEN.PLAY) {
      text('ARROWS FLIP · DOWN PLUNGE · Z/M NUDGE', 708, y0 + 25, 10.5, INK.muted, 'right');
    }
  }

  function strokeSeg(s, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
    ctx.stroke();
  }

  /** Playfield base: navy filled with the repeating deep-water pattern. */
  function drawSurface() {
    ctx.fillStyle = INK.deep;
    ctx.fillRect(0, 0, TABLE.width, TABLE.height);
    ctx.fillStyle = waterPattern;
    ctx.fillRect(0, 0, TABLE.width, TABLE.height);
  }

  /** Harbour backdrop across the top arch: sky, stars, moon, the city
   * silhouette with lit windows, a lighthouse and its beam, a ferry. */
  function drawBackdrop() {
    const sky = ctx.createLinearGradient(0, 0, 0, 336);
    sky.addColorStop(0, '#0a1322');
    sky.addColorStop(0.75, '#16283f');
    sky.addColorStop(1, INK.sky);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, TABLE.width, 336);
    // Stars (fixed arithmetic scatter, deterministic).
    ctx.fillStyle = INK.cream;
    for (let i = 0; i < 42; i += 1) {
      const sx = ((i * 167) % 690) + 12;
      const sy = ((i * 89) % 175) + 8;
      if (sx > 76 && sx < 128 && sy > 130) continue; // keep the lighthouse clear
      if (Math.hypot(sx - 632, sy - 50) < 34) continue; // keep the moon clear
      ctx.globalAlpha = 0.16 + (i % 3) * 0.14;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
    // Moon with a soft halo.
    const halo = ctx.createRadialGradient(632, 50, 6, 632, 50, 36);
    halo.addColorStop(0, 'rgba(245,234,210,0.35)');
    halo.addColorStop(1, 'rgba(245,234,210,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(596, 14, 72, 72);
    ctx.beginPath();
    ctx.arc(632, 50, 15, 0, Math.PI * 2);
    ctx.fillStyle = INK.cream;
    ctx.fill();
    drawCity();
    drawLighthouse();
    drawFerry();
  }

  function drawCity() {
    ctx.fillStyle = INK.silhouette;
    for (const [bx, bw, bh] of BUILDINGS) ctx.fillRect(bx, 336 - bh, bw, bh);
    // Lit windows, deterministic per block.
    for (const [bx, bw, bh] of BUILDINGS) {
      for (let wx = bx + 6; wx < bx + bw - 5; wx += 11) {
        for (let wy = 336 - bh + 8; wy < 326; wy += 14) {
          ctx.fillStyle = ((wx * 7 + wy * 13) % 5) < 3
            ? 'rgba(245,234,210,0.8)' : 'rgba(245,234,210,0.12)';
          ctx.fillRect(wx, wy, 4, 5);
        }
      }
    }
  }

  function drawLighthouse() {
    // Beam first (behind the tower), a soft wedge sweeping right.
    ctx.beginPath();
    ctx.moveTo(110, 188);
    ctx.lineTo(452, 128);
    ctx.lineTo(452, 202);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,240,190,0.05)';
    ctx.fill();
    // Tower: a tapered silhouette with two pale bands.
    ctx.beginPath();
    ctx.moveTo(86, 336);
    ctx.lineTo(118, 336);
    ctx.lineTo(110, 208);
    ctx.lineTo(94, 208);
    ctx.closePath();
    ctx.fillStyle = '#101b30';
    ctx.fill();
    ctx.fillStyle = 'rgba(245,234,210,0.20)';
    ctx.fillRect(90, 250, 24, 7);
    ctx.fillRect(88, 294, 28, 7);
    // Lamp room and its glow.
    const glow = ctx.createRadialGradient(102, 194, 2, 102, 194, 20);
    glow.addColorStop(0, 'rgba(255,243,196,0.5)');
    glow.addColorStop(1, 'rgba(255,243,196,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(82, 174, 40, 40);
    ctx.fillStyle = '#101b30';
    ctx.fillRect(92, 182, 20, 24);
    ctx.beginPath();
    ctx.moveTo(89, 182);
    ctx.lineTo(115, 182);
    ctx.lineTo(102, 167);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(102, 194, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#fff3c4';
    ctx.fill();
  }

  function drawFerry() {
    ctx.fillStyle = INK.silhouette;
    ctx.beginPath(); // hull
    ctx.moveTo(452, 330);
    ctx.lineTo(614, 330);
    ctx.lineTo(598, 311);
    ctx.lineTo(468, 311);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(486, 295, 96, 16); // deck
    ctx.fillRect(506, 277, 54, 18); // cabin
    ctx.fillRect(520, 256, 12, 21); // funnel
    ctx.fillRect(584, 268, 3, 43); // mast
    ctx.fillStyle = 'rgba(245,234,210,0.8)';
    for (let wx = 512; wx < 556; wx += 11) ctx.fillRect(wx, 283, 5, 6);
    ctx.fillStyle = INK.gold;
    for (const lx of [458, 606]) {
      ctx.beginPath();
      ctx.arc(lx, 325, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /** The tide on the table: a translucent water fill whose wavy surface
   * climbs with the tide; near FULL the whole lower playfield glows gold. */
  function drawTideWater(r) {
    const waterTop = 1140 - (r.tide / 100) * 620;
    const grad = ctx.createLinearGradient(0, waterTop, 0, 1140);
    grad.addColorStop(0, 'rgba(52,104,146,0.34)');
    grad.addColorStop(1, 'rgba(22,52,86,0.58)');
    ctx.fillStyle = grad;
    ctx.fillRect(30, waterTop, 640, 1140 - waterTop);
    const goldGlow = Math.max(0, Math.min(1, (r.tide - 85) / 15)) * 0.34;
    if (goldGlow > 0) {
      const gg = ctx.createLinearGradient(0, waterTop, 0, 1140);
      gg.addColorStop(0, `rgba(255,186,73,${goldGlow})`);
      gg.addColorStop(1, `rgba(255,150,40,${goldGlow * 0.35})`);
      ctx.fillStyle = gg;
      ctx.fillRect(30, waterTop, 640, 1140 - waterTop);
    }
    // Wavy surface line.
    ctx.beginPath();
    for (let x = 30; x <= 670; x += 10) {
      const y = waterTop + Math.sin(x * 0.055) * 3;
      if (x === 30) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = r.tide >= 99 ? 'rgba(255,210,87,0.95)' : 'rgba(140,190,225,0.55)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  /** Every wall segment as a wooden rail: dark base, warm body, lit edge. */
  function drawRails(G) {
    for (const pass of [[12, INK.woodDark], [8, INK.woodMid], [2.5, 'rgba(196,152,84,0.85)']]) {
      for (const s of G.table.segments) strokeSeg(s, pass[1], pass[0]);
    }
  }

  function drawRamp(G) {
    const passes = G.rampActive
      ? [[10, '#2c4a6e'], [5, INK.gold]]
      : [[10, '#2c4a6e'], [5, 'rgba(127,166,201,0.8)']];
    for (const [w, color] of passes) {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(RAMP_PATH[0].x, RAMP_PATH[0].y);
      for (const p of RAMP_PATH.slice(1)) ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(46, 490);
    ctx.rotate(-Math.PI / 2);
    text('FERRY RAMP', 0, 0, 11, INK.muted, 'center', 700);
    ctx.restore();
  }

  function drawTable(G) {
    const r = G.rules;
    ctx.save();
    const shake = G.devices.shake > 0 ? ((r.now * 53) % 3) - 1.5 : 0;
    ctx.translate(shake, VIEW.hud);
    drawSurface();
    drawBackdrop();
    drawTideWater(r);
    drawGoldLaneFill(G);
    drawRails(G);
    drawRamp(G);
    drawLanes(r);
    drawGoldLane(G);
    drawDevices(G);
    for (const f of [G.flippers.left, G.flippers.right]) {
      strokeSeg(f.segment, INK.brass, 17);
      strokeSeg(f.segment, INK.cream, 11);
    }
    drawGauge(r);
    for (const ball of G.balls) drawBall(ball);
    ctx.restore();
  }

  /** Lamp-lens lane inserts: bright glowing gold when lit, dark lens when not. */
  function drawLanes(r) {
    const lanes = [
      ['T', 84, r.letters.T], ['I', 186, r.letters.I],
      ['D', 278, r.letters.D], ['E', 370, r.letters.E],
    ];
    for (const [ch, x, lit] of lanes) {
      if (lit) {
        const halo = ctx.createRadialGradient(x, 478, 4, x, 478, 32);
        halo.addColorStop(0, 'rgba(255,210,87,0.5)');
        halo.addColorStop(1, 'rgba(255,210,87,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(x - 32, 446, 64, 64);
      }
      const lens = ctx.createRadialGradient(x - 5, 472, 2, x, 478, 17);
      if (lit) {
        lens.addColorStop(0, '#fff3c4');
        lens.addColorStop(1, INK.gold);
      } else {
        lens.addColorStop(0, '#22345c');
        lens.addColorStop(1, '#141f38');
      }
      ctx.beginPath();
      ctx.arc(x, 478, 17, 0, Math.PI * 2);
      ctx.fillStyle = lens;
      ctx.fill();
      ctx.strokeStyle = lit ? INK.brass : 'rgba(255,210,87,0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
      text(ch, x, 479, 16, lit ? '#0d1526' : INK.muted, 'center', 800);
    }
  }

  /** The gold lane's glowing fill (under the rails); gate + label come later. */
  function drawGoldLaneFill(G) {
    const open = gateIsOpen(G.rules);
    const grad = ctx.createLinearGradient(0, 462, 0, 830);
    if (open) {
      grad.addColorStop(0, 'rgba(255,210,87,0.42)');
      grad.addColorStop(1, 'rgba(255,178,64,0.20)');
    } else {
      grad.addColorStop(0, 'rgba(255,210,87,0.06)');
      grad.addColorStop(1, 'rgba(255,210,87,0.03)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(454, 462, 100, 368);
    if (open) {
      ctx.strokeStyle = 'rgba(255,210,87,0.75)';
      ctx.lineWidth = 3;
      for (const gx of [456, 552]) {
        ctx.beginPath();
        ctx.moveTo(gx, 466);
        ctx.lineTo(gx, 826);
        ctx.stroke();
      }
    }
  }

  function drawGoldLane(G) {
    const open = gateIsOpen(G.rules);
    ctx.save();
    ctx.translate(532, 660);
    ctx.rotate(Math.PI / 2);
    text('GOLD LANE', 0, 0, 13, open ? INK.gold : INK.muted, 'center', 800);
    ctx.restore();
    // The ferry gate as a solid brass paddle on its pivot hub.
    const g = G.devices.gate;
    strokeSeg(g.segment, INK.brass, 15);
    strokeSeg(g.segment, INK.gold, 10);
    strokeSeg(g.segment, '#fff3c4', 4);
    ctx.beginPath();
    ctx.arc(GATE.pivot.x, GATE.pivot.y, 10, 0, Math.PI * 2);
    ctx.fillStyle = INK.base;
    ctx.fill();
    ctx.strokeStyle = INK.gold;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(GATE.pivot.x, GATE.pivot.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = open ? INK.cyan : INK.gold;
    ctx.fill();
    text(open ? 'GATE OPEN' : 'FERRY GATE', GATE.pivot.x + 70, GATE.pivot.y - 16, 11,
      open ? INK.cyan : INK.muted, 'center', 700);
  }

  function drawDevices(G) {
    const r = G.rules;
    const devices = G.devices;
    for (const c of G.table.circles) {
      if (c.kind !== 'bumper') continue;
      const flash = devices.bumperFlash[c.id] || 0;
      if (flash > 0) {
        const glow = ctx.createRadialGradient(c.x, c.y, c.r * 0.4, c.x, c.y, c.r + 20);
        glow.addColorStop(0, `rgba(255,210,87,${0.55 * flash})`);
        glow.addColorStop(1, 'rgba(255,210,87,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(c.x - c.r - 20, c.y - c.r - 20, (c.r + 20) * 2, (c.r + 20) * 2);
      }
      // Solid buoy: cream body, brass ring, amber cap.
      const body = ctx.createRadialGradient(c.x - 7, c.y - 7, 3, c.x, c.y, c.r);
      body.addColorStop(0, flash > 0.3 ? '#fffbee' : '#fdf6dd');
      body.addColorStop(0.6, '#e8d194');
      body.addColorStop(1, '#b98f3e');
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fillStyle = body;
      ctx.fill();
      ctx.strokeStyle = INK.brass;
      ctx.lineWidth = 3;
      ctx.stroke();
      const cap = ctx.createRadialGradient(c.x - 3, c.y - 3, 1, c.x, c.y, 12);
      cap.addColorStop(0, flash > 0.3 ? '#fff0b8' : '#ffcf6e');
      cap.addColorStop(1, '#e08e1d');
      ctx.beginPath();
      ctx.arc(c.x, c.y, 12, 0, Math.PI * 2);
      ctx.fillStyle = cap;
      ctx.fill();
    }
    text('BUOYS', 290, 706, 11, INK.muted, 'center');
    // Slingshots as solid filled triangles, deep teal with gold trim.
    for (const tri of [[[190, 962], [190, 1032], [264, 1058]], [[530, 962], [530, 1032], [456, 1058]]]) {
      ctx.beginPath();
      ctx.moveTo(tri[0][0], tri[0][1]); ctx.lineTo(tri[1][0], tri[1][1]); ctx.lineTo(tri[2][0], tri[2][1]);
      ctx.closePath();
      ctx.fillStyle = INK.teal;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,210,87,0.8)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(74, 512);
    ctx.rotate(G.spinnerAngle);
    ctx.strokeStyle = INK.cream;
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i += 1) {
      ctx.rotate((Math.PI * 2) / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -20);
      ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.arc(74, 512, 6, 0, Math.PI * 2);
    ctx.fillStyle = INK.gold;
    ctx.fill();
    text('PROPELLER', 74, 552, 10, INK.muted, 'center');
    // Lock saucer: a filled cup that glows once a ball is held.
    if (r.lockCount) {
      const glow = ctx.createRadialGradient(178, 876, 6, 178, 876, 36);
      glow.addColorStop(0, 'rgba(255,210,87,0.45)');
      glow.addColorStop(1, 'rgba(255,210,87,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(142, 840, 72, 72);
    }
    ctx.beginPath();
    ctx.arc(178, 876, 22, 0, Math.PI * 2);
    ctx.fillStyle = '#101c33';
    ctx.fill();
    ctx.strokeStyle = r.lockCount ? INK.gold : INK.muted;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(178, 876, 12, 0, Math.PI * 2);
    ctx.fillStyle = r.lockCount ? INK.gold : '#1b2947';
    ctx.fill();
    text(r.lockCount ? 'LOCKED!' : 'LOCK', 178, 922, 11, r.lockCount ? INK.gold : INK.muted, 'center', 700);
    // Harbour-wall kickback lamp.
    if (devices.kickbackArmed) {
      const glow = ctx.createRadialGradient(76, 1000, 3, 76, 1000, 24);
      glow.addColorStop(0, 'rgba(255,210,87,0.45)');
      glow.addColorStop(1, 'rgba(255,210,87,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(52, 976, 48, 48);
    }
    ctx.beginPath();
    ctx.arc(76, 1000, 13, 0, Math.PI * 2);
    ctx.fillStyle = devices.kickbackArmed ? INK.gold : '#1b2947';
    ctx.fill();
    ctx.strokeStyle = INK.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
    text('WALL', 76, 1030, 9, INK.muted, 'center', 700);
    const ch = devices.plunger.charge;
    ctx.fillStyle = INK.cream;
    ctx.fillRect(662, 1124 - ch * 26, 18, 12 + ch * 26);
    ctx.fillStyle = INK.gold;
    ctx.fillRect(650, 1010, 6, 92);
    ctx.fillStyle = INK.amber;
    ctx.fillRect(650, 1102 - ch * 92, 6, ch * 92);
  }

  /** Tide gauge: a panel that fully contains its TIDE label and % readout. */
  function drawGauge(r) {
    const cx = 49;
    const top = 620;
    const h = 340;
    ctx.fillStyle = 'rgba(10,16,32,0.82)';
    ctx.fillRect(cx - 23, top - 36, 46, h + 62);
    ctx.strokeStyle = INK.gold;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - 23, top - 36, 46, h + 62);
    text('TIDE', cx, top - 20, 10, INK.gold, 'center', 800);
    ctx.fillStyle = 'rgba(245,234,210,0.08)';
    ctx.fillRect(cx - 11, top, 22, h);
    const fillH = (r.tide / 100) * h;
    const grad = ctx.createLinearGradient(0, top, 0, top + h);
    grad.addColorStop(0, '#3a6ea5');
    grad.addColorStop(1, '#1d3f63');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - 11, top + h - fillH, 22, fillH);
    ctx.fillStyle = INK.gold;
    for (let i = 0; i < 10; i += 1) {
      const y = top + h - (i + 0.5) * (h / 10);
      ctx.globalAlpha = r.tide >= (i + 1) * 10 ? 1 : 0.22;
      ctx.fillRect(cx - 11, y - 2, 22, 4);
    }
    ctx.globalAlpha = 1;
    text(`${Math.round(r.tide)}%`, cx, top + h + 14, 11.5, INK.gold, 'center', 800);
  }

  function drawBall(ball) {
    if (ball.mode === 'gone') return;
    for (let i = 0; i < ball.trail.length; i += 1) {
      const p = ball.trail[i];
      const k = (i + 1) / ball.trail.length;
      ctx.globalAlpha = k * 0.38;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3 + k * (TABLE.ballRadius - 5), 0, Math.PI * 2);
      ctx.fillStyle = INK.amber;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const g = ctx.createRadialGradient(ball.x - 4, ball.y - 4, 2, ball.x, ball.y, TABLE.ballRadius);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.55, INK.cream);
    g.addColorStop(1, '#c9a86a');
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, TABLE.ballRadius, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ball.x - 4, ball.y - 5, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fill();
  }

  function drawChip(r) {
    const line = formulaLine(r);
    ctx.font = `700 13px ${FONT}`;
    const w = ctx.measureText(line).width + 28;
    const x = (VIEW.width - w) / 2;
    const y = VIEW.height - VIEW.footer - 46;
    ctx.fillStyle = 'rgba(10,16,32,0.88)';
    ctx.fillRect(x, y, w, 30);
    ctx.strokeStyle = INK.gold;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, 30);
    text(line, VIEW.width / 2, y + 15, 13, INK.cream, 'center', 700);
  }

  function drawBanner(r) {
    if (!r.banner) return;
    const b = r.banner;
    const bad = b.text.includes('TILT');
    ctx.fillStyle = 'rgba(10,16,32,0.9)';
    ctx.fillRect(90, 526, 540, 104);
    ctx.strokeStyle = bad ? INK.red : INK.gold;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(90, 526, 540, 104);
    text(b.text, 360, 564, 34, bad ? INK.red : INK.gold, 'center', 800);
    text(b.sub, 360, 604, 14, INK.cream, 'center', 600);
  }

  function draw(G) {
    ctx.fillStyle = INK.base;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    drawHud(G.rules);
    drawTable(G);
    drawNowLine(G.rules);
    if (G.screen === SCREEN.PLAY) {
      drawChip(G.rules);
      drawBanner(G.rules);
    }
    if (G.overlay) G.overlay(ctx, text, G);
    drawFooter(G.screen);
  }

  return { draw, text };
}
