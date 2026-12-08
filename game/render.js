// Renderer: navy + gold harbour-night presentation. Cyan appears ONLY for
// live/actionable info (the NOW line, prompts); muted red only for losses.
// draw(G) paints, in order: HUD strip, the table, the NOW line, the live
// formula chip and banner on play frames, an optional overlay (cover menu /
// drain panel / end ledger from panels.js), and the quantified footer.

import { GATE, RAMP_PATH, TABLE, footerStrip } from './table.js';
import { formulaLine, gateIsOpen, statusLine, tideMult, tideTier } from './rules.js';

export const VIEW = { width: 720, height: 1280, hud: 56, footer: 50 };
export const SCREEN = { COVER: 'cover', PLAY: 'play', OVER: 'over' };

export const INK = {
  base: '#0d1526', panel: '#0a1020', gold: '#ffd257', amber: '#ffb340',
  cream: '#f5ead2', muted: '#8fa3c8', cyan: '#37e0ff', red: '#c0453e',
  wood: '#5d4423', water: '#274b73',
};

const FONT = '"Avenir Next", "Segoe UI", system-ui, sans-serif';

export function fmt(n) {
  return Math.round(n).toLocaleString('en-US');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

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

  function drawTable(G) {
    const r = G.rules;
    ctx.save();
    const shake = G.devices.shake > 0 ? ((r.now * 53) % 3) - 1.5 : 0;
    ctx.translate(shake, VIEW.hud);
    ctx.fillStyle = '#131e36';
    ctx.fillRect(0, 0, TABLE.width, TABLE.height);
    ctx.fillStyle = 'rgba(245,234,210,0.05)';
    for (let gx = 20; gx < TABLE.width; gx += 36) for (let gy = 20; gy < TABLE.height; gy += 36) ctx.fillRect(gx, gy, 2, 2);
    ctx.beginPath();
    ctx.arc(632, 50, 15, 0, Math.PI * 2);
    ctx.fillStyle = INK.cream;
    ctx.fill();
    // The rising water: a steel-blue band whose surface climbs with the tide.
    const waterTop = 1140 - (r.tide / 100) * 620;
    ctx.fillStyle = 'rgba(39,75,115,0.35)';
    ctx.fillRect(30, waterTop, 640, 1140 - waterTop);
    ctx.fillStyle = 'rgba(255,210,87,0.5)';
    ctx.fillRect(30, waterTop, 640, 2);
    for (const s of G.table.segments) {
      strokeSeg(s, INK.wood, 9);
      strokeSeg(s, 'rgba(255,210,87,0.35)', 2);
    }
    ctx.strokeStyle = G.rampActive ? INK.gold : 'rgba(255,210,87,0.55)';
    ctx.lineWidth = G.rampActive ? 6 : 4;
    ctx.beginPath();
    ctx.moveTo(RAMP_PATH[0].x, RAMP_PATH[0].y);
    for (const p of RAMP_PATH.slice(1)) ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.save();
    ctx.translate(46, 490);
    ctx.rotate(-Math.PI / 2);
    text('FERRY RAMP', 0, 0, 11, INK.muted, 'center', 700);
    ctx.restore();
    drawLanes(r);
    drawGoldLane(G);
    drawDevices(G);
    for (const f of [G.flippers.left, G.flippers.right]) {
      strokeSeg(f.segment, INK.gold, 17);
      strokeSeg(f.segment, INK.cream, 5);
    }
    drawGauge(r);
    for (const ball of G.balls) drawBall(ball);
    ctx.restore();
  }

  function drawLanes(r) {
    const lanes = [
      ['T', 84, r.letters.T], ['I', 186, r.letters.I],
      ['D', 278, r.letters.D], ['E', 370, r.letters.E],
    ];
    for (const [ch, x, lit] of lanes) {
      ctx.beginPath();
      ctx.arc(x, 478, 17, 0, Math.PI * 2);
      ctx.fillStyle = lit ? INK.gold : '#1b2947';
      ctx.fill();
      ctx.strokeStyle = INK.gold;
      ctx.lineWidth = 2;
      ctx.stroke();
      text(ch, x, 479, 16, lit ? '#0d1526' : INK.muted, 'center', 800);
    }
  }

  function drawGoldLane(G) {
    const open = gateIsOpen(G.rules);
    if (open) {
      ctx.strokeStyle = 'rgba(255,210,87,0.32)';
      ctx.lineWidth = 52;
      ctx.beginPath();
      ctx.moveTo(504, 470);
      ctx.lineTo(504, 830);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(532, 660);
    ctx.rotate(Math.PI / 2);
    text('GOLD LANE', 0, 0, 13, open ? INK.gold : INK.muted, 'center', 800);
    ctx.restore();
    const g = G.devices.gate;
    strokeSeg(g.segment, INK.cream, 11);
    ctx.beginPath();
    ctx.arc(GATE.pivot.x, GATE.pivot.y, 9, 0, Math.PI * 2);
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
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fillStyle = flash > 0.3 ? '#fff6da' : '#1d2c4d'; ctx.fill();
      ctx.strokeStyle = INK.gold; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.arc(c.x, c.y, 12, 0, Math.PI * 2);
      ctx.fillStyle = INK.amber; ctx.fill();
    }
    text('BUOYS', 290, 706, 11, INK.muted, 'center');
    // Slingshot faces get a filled body so the triangles read as devices.
    ctx.fillStyle = 'rgba(255,210,87,0.13)';
    for (const tri of [[[190, 962], [190, 1032], [264, 1058]], [[530, 962], [530, 1032], [456, 1058]]]) {
      ctx.beginPath();
      ctx.moveTo(tri[0][0], tri[0][1]); ctx.lineTo(tri[1][0], tri[1][1]); ctx.lineTo(tri[2][0], tri[2][1]);
      ctx.closePath(); ctx.fill();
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
    text('PROPELLER', 74, 552, 10, INK.muted, 'center');
    ctx.beginPath();
    ctx.arc(178, 876, 22, 0, Math.PI * 2);
    ctx.strokeStyle = r.lockCount ? INK.gold : INK.muted;
    ctx.lineWidth = 3;
    ctx.stroke();
    text(r.lockCount ? 'LOCKED!' : 'LOCK', 178, 922, 11, r.lockCount ? INK.gold : INK.muted, 'center', 700);
    ctx.beginPath();
    ctx.arc(76, 1000, 13, 0, Math.PI * 2);
    ctx.fillStyle = devices.kickbackArmed ? INK.gold : '#1b2947';
    ctx.fill();
    text('WALL', 76, 1030, 9, INK.muted, 'center', 700);
    const ch = devices.plunger.charge;
    ctx.fillStyle = INK.cream;
    ctx.fillRect(662, 1124 - ch * 26, 18, 12 + ch * 26);
    ctx.fillStyle = INK.gold;
    ctx.fillRect(650, 1010, 6, 92);
    ctx.fillStyle = INK.amber;
    ctx.fillRect(650, 1102 - ch * 92, 6, ch * 92);
  }

  function drawGauge(r) {
    const x = 44;
    const top = 620;
    const h = 340;
    ctx.fillStyle = 'rgba(10,16,32,0.8)';
    ctx.fillRect(x - 15, top - 34, 36, h + 64);
    ctx.strokeStyle = INK.gold;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x - 15, top - 34, 36, h + 64);
    const fillH = (r.tide / 100) * h;
    ctx.fillStyle = INK.water;
    ctx.fillRect(x - 8, top + h - fillH, 22, fillH);
    ctx.fillStyle = INK.gold;
    for (let i = 0; i < 10; i += 1) {
      const y = top + h - (i + 0.5) * (h / 10);
      ctx.globalAlpha = r.tide >= (i + 1) * 10 ? 1 : 0.22;
      ctx.fillRect(x - 8, y - 2, 22, 4);
    }
    ctx.globalAlpha = 1;
    text(`TIDE ${Math.round(r.tide)}%`, x + 3, top + h + 24, 12, INK.gold, 'center', 800);
  }

  function drawBall(ball) {
    if (ball.mode === 'gone') return;
    for (let i = 0; i < ball.trail.length; i += 1) {
      const p = ball.trail[i];
      ctx.globalAlpha = (i / ball.trail.length) * 0.25;
      ctx.beginPath();
      ctx.arc(p.x, p.y, TABLE.ballRadius - 2, 0, Math.PI * 2);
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
