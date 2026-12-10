// Things that live on the field and answer the ball: buoy bumpers,
// wharf standup targets, the sweeping beacon, slingshots, propeller
// spinner, lock saucer, kickback lamp and plunger — plus the tide
// gauge on the left rail and the ball itself with its trail. Painting
// only; every radius here mirrors the collision geometry, never moves it.

import {
  TABLE,
} from '../table.js';
import {
  INK,
} from './palette.js';

export const createFieldDevices = (S) => {
  const c = S.ctx;
  const TAU = Math.PI * 2;

  function disc(x, y, r, paint) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fillStyle = paint;
    c.fill();
  }
  function arcStroke(x, y, r, from, to, paint, width) {
    c.beginPath();
    c.arc(x, y, r, from, to);
    c.strokeStyle = paint;
    c.lineWidth = width;
    c.stroke();
  }
  function halo(x, y, inner, outer, peak) {
    const g = c.createRadialGradient(x, y, inner, x, y, outer);
    g.addColorStop(0, `rgba(255,210,87,${peak})`);
    g.addColorStop(1, 'rgba(255,210,87,0)');
    c.fillStyle = g;
    c.fillRect(x - outer, y - outer, outer * 2, outer * 2);
  }
  function drumWall(x, y, r, depth, stops) {
    const g = c.createLinearGradient(0, y, 0, y + depth);
    for (const [at, colour] of stops) g.addColorStop(at, colour);
    c.beginPath();
    c.moveTo(x - r, y);
    c.lineTo(x - r, y + depth);
    c.arc(x, y + depth, r, Math.PI, 0, true);
    c.lineTo(x + r, y);
    c.closePath();
    c.fillStyle = g;
    c.fill();
  }
  function ellipse(x, y, rx, ry, paint) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU);
    c.fillStyle = paint;
    c.fill();
  }

  function drawDevices(G) {
    const r = G.rules;
    const devices = G.devices;

    // Buoy bumpers: cream drums with brass rings and amber caps,
    // flashing gold when struck.
    for (const b of G.table.circles) {
      if (b.kind !== 'bumper') continue;
      const flash = devices.bumperFlash[b.id] || 0;
      if (flash > 0) halo(b.x, b.y, b.r * 0.4, b.r + 20, 0.55 * flash);
      // Squashed contact shadow grounds the drum on the field.
      c.save();
      c.translate(b.x, b.y + b.r * 0.6);
      c.scale(1, 0.5);
      const shadow = c.createRadialGradient(0, 0, 2, 0, 0, b.r * 1.15);
      shadow.addColorStop(0, 'rgba(3,8,18,0.40)');
      shadow.addColorStop(1, 'rgba(3,8,18,0)');
      disc(0, 0, b.r * 1.15, shadow);
      c.restore();
      // Cylinder wall under the cap: dark at the foot, lit at the lip.
      drumWall(b.x, b.y, b.r, 12, [[0, '#caa452'], [0.35, '#a37c31'], [1, '#6e5016']]);
      const body = c.createRadialGradient(b.x - 7, b.y - 7, 3, b.x, b.y, b.r);
      body.addColorStop(0, flash > 0.3 ? '#fffbee' : '#fdf6dd');
      body.addColorStop(0.5, '#ecd79c');
      body.addColorStop(0.82, '#c79c46');
      body.addColorStop(1, '#96702c');
      disc(b.x, b.y, b.r, body);
      // Skirt shade across the lower arc, clipped to the body.
      c.save();
      c.beginPath();
      c.arc(b.x, b.y, b.r, 0, TAU);
      c.clip();
      c.fillStyle = 'rgba(96,66,18,0.28)';
      c.fillRect(b.x - b.r, b.y + b.r * 0.42, b.r * 2, b.r * 0.58);
      c.restore();
      arcStroke(b.x, b.y, b.r, 0, TAU, INK.brass, 3);
      // Cap rim: shade below, light above.
      arcStroke(b.x, b.y, b.r - 2, Math.PI * 0.15, Math.PI * 0.85, 'rgba(80,54,10,0.45)', 3);
      arcStroke(b.x, b.y, b.r - 2, Math.PI * 1.15, Math.PI * 1.85, 'rgba(255,246,214,0.5)', 3);
      // Specular streak, upper left.
      c.save();
      c.translate(b.x - b.r * 0.36, b.y - b.r * 0.4);
      c.rotate(-0.6);
      c.scale(1, 0.55);
      disc(0, 0, b.r * 0.2, 'rgba(255,255,255,0.55)');
      c.restore();
      const cap = c.createRadialGradient(b.x - 3, b.y - 3, 1, b.x, b.y, 12);
      cap.addColorStop(0, flash > 0.3 ? '#fff0b8' : '#ffcf6e');
      cap.addColorStop(1, '#e08e1d');
      disc(b.x, b.y, 12, cap);
      disc(b.x - 4, b.y - 4, 2.2, 'rgba(255,255,255,0.8)');
    }
    const buoysLabel = 'BUOYS';
    S.text(buoysLabel, 290, 706, 11, INK.muted, 'center');

    // Wharf standup targets on the island's west face.
    for (const t of G.table.circles) {
      if (t.kind !== 'target') continue;
      const flash = devices.targetFlash[t.id] || 0;
      if (flash > 0) halo(t.x, t.y, 3, t.r + 16, 0.6 * flash);
      disc(t.x + 4, t.y + 6, t.r, 'rgba(3,8,18,0.30)');
      drumWall(t.x, t.y, t.r, 8, [[0, '#a87f33'], [1, '#5d3f0e']]);
      const face = c.createRadialGradient(t.x - 3, t.y - 3, 1, t.x, t.y, t.r);
      face.addColorStop(0, flash > 0.3 ? '#fff3c4' : '#f7c873');
      face.addColorStop(1, '#b97e1e');
      disc(t.x, t.y, t.r, face);
      arcStroke(t.x, t.y, t.r, 0, TAU, '#5d4510', 2);
      arcStroke(t.x, t.y, t.r - 1.5, Math.PI * 0.15, Math.PI * 0.85, 'rgba(70,46,8,0.5)', 2);
      disc(t.x, t.y, 4, '#181209');
    }

    // Harbour beacon: dashed sweep circle, brass-and-gold boom, hub,
    // and the lamp riding the boom's outer tip.
    {
      const b = devices.beacon;
      c.save();
      c.setLineDash([4, 7]);
      arcStroke(152, 618, 34, 0, TAU, 'rgba(255,210,87,0.35)', 1.5);
      c.restore();
      c.save();
      c.translate(4, 5);
      const boomShadow = 'rgba(3,8,18,0.30)';
      S.strokeSeg(b.segment, boomShadow, 11);
      c.restore();
      disc(156, 623, 9, 'rgba(3,8,18,0.30)');
      const boomPasses = [[INK.brass, 11], [INK.gold, 6]];
      for (const [paint, width] of boomPasses) S.strokeSeg(b.segment, paint, width);
      disc(152, 618, 9, INK.gold);
      arcStroke(152, 618, 9, 0, TAU, '#8a6d1f', 2);
      disc(152, 618, 3.5, INK.base);
      disc(b.segment.x2, b.segment.y2, 4, '#fff3c4');
      const beaconLabel = 'BEACON';
      S.text(beaconLabel, 152, 676, 9.5, INK.muted, 'center', 700);
    }

    // Slingshots: solid deep-teal triangles with gold trim and a bevel
    // that follows the one consistent light from the upper left.
    const slings = [
      [[190, 962], [190, 1032], [264, 1058]],
      [[530, 962], [530, 1032], [456, 1058]],
    ];
    for (const tri of slings) {
      const [a, b2, d] = tri;
      c.beginPath();
      c.moveTo(a[0] + 6, a[1] + 8);
      c.lineTo(b2[0] + 6, b2[1] + 8);
      c.lineTo(d[0] + 6, d[1] + 8);
      c.closePath();
      c.fillStyle = 'rgba(3,8,18,0.35)';
      c.fill();
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b2[0], b2[1]);
      c.lineTo(d[0], d[1]);
      c.closePath();
      c.fillStyle = INK.teal;
      c.fill();
      c.strokeStyle = 'rgba(255,210,87,0.8)';
      c.lineWidth = 2;
      c.stroke();
      const edge = (p, q, paint) => {
        c.beginPath();
        c.moveTo(p[0], p[1]);
        c.lineTo(q[0], q[1]);
        c.strokeStyle = paint;
        c.lineWidth = 2;
        c.stroke();
      };
      edge(a, d, 'rgba(255,235,180,0.55)');
      edge(a, b2, a[0] < 360 ? 'rgba(255,235,180,0.55)' : 'rgba(0,0,0,0.30)');
      edge(b2, d, 'rgba(0,0,0,0.45)');
    }

    // Propeller spinner: three cream blades over a contact shadow.
    ellipse(78, 518, 20, 8, 'rgba(3,8,18,0.30)');
    c.save();
    c.translate(74, 512);
    c.rotate(G.spinnerAngle);
    c.strokeStyle = INK.cream;
    c.lineWidth = 5;
    for (let i = 0; i < 3; i += 1) {
      c.rotate(TAU / 3);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, -20);
      c.stroke();
    }
    c.restore();
    disc(74, 512, 6, INK.gold);
    const propellerLabel = 'PROPELLER';
    S.text(propellerLabel, 74, 552, 10, INK.muted, 'center');

    // Lock saucer: a recessed cup that glows once a ball is held.
    if (r.lockCount) halo(178, 876, 6, 36, 0.45);
    ellipse(183, 886, 24, 10, 'rgba(3,8,18,0.35)');
    disc(178, 876, 22, '#101c33');
    arcStroke(178, 876, 22, 0, TAU, r.lockCount ? INK.gold : INK.muted, 3);
    arcStroke(178, 876, 17, Math.PI * 0.95, Math.PI * 1.55, 'rgba(255,255,255,0.20)', 2);
    arcStroke(178, 876, 17, Math.PI * 0.15, Math.PI * 0.6, 'rgba(0,0,0,0.40)', 2);
    disc(178, 876, 12, r.lockCount ? INK.gold : '#2a2015');
    S.text(r.lockCount ? 'LOCKED!' : 'LOCK', 178, 922, 11,
      r.lockCount ? INK.gold : INK.muted, 'center', 700);

    // Harbour-wall kickback lamp.
    if (devices.kickbackArmed) halo(76, 1000, 3, 24, 0.45);
    disc(79, 1005, 13, 'rgba(3,8,18,0.30)');
    disc(76, 1000, 13, devices.kickbackArmed ? INK.gold : '#2a2015');
    arcStroke(76, 1000, 13, 0, TAU, INK.brass, 2);
    const wallLabel = 'WALL';
    S.text(wallLabel, 76, 1030, 9, INK.muted, 'center', 700);

    // Plunger: cream knob and the charge meter beside the lane.
    const charge = devices.plunger.charge;
    c.fillStyle = INK.cream;
    c.fillRect(662, 1124 - charge * 26, 18, 12 + charge * 26);
    c.fillStyle = INK.gold;
    c.fillRect(650, 1010, 6, 92);
    c.fillStyle = INK.amber;
    c.fillRect(650, 1102 - charge * 92, 6, charge * 92);
  }

  /** Tide gauge panel: label, column and percentage all contained. */
  function drawGauge(r) {
    const cx = 49;
    const top = 620;
    const h = 340;
    c.fillStyle = 'rgba(3,8,18,0.35)';
    c.fillRect(cx - 18, top - 29, 46, h + 62);
    c.fillStyle = 'rgba(16,11,6,0.82)';
    c.fillRect(cx - 23, top - 36, 46, h + 62);
    c.strokeStyle = INK.gold;
    c.lineWidth = 1.5;
    c.strokeRect(cx - 23, top - 36, 46, h + 62);
    const tideLabel = 'TIDE';
    S.text(tideLabel, cx, top - 20, 10, INK.gold, 'center', 800);
    c.fillStyle = 'rgba(245,234,210,0.08)';
    c.fillRect(cx - 11, top, 22, h);
    const fillH = (r.tide / 100) * h;
    const water = c.createLinearGradient(0, top, 0, top + h);
    water.addColorStop(0, '#3a6ea5');
    water.addColorStop(1, '#1d3f63');
    c.fillStyle = water;
    c.fillRect(cx - 11, top + h - fillH, 22, fillH);
    c.fillStyle = INK.gold;
    for (let i = 0; i < 10; i += 1) {
      const y = top + h - (i + 0.5) * (h / 10);
      c.globalAlpha = r.tide >= (i + 1) * 10 ? 1 : 0.22;
      c.fillRect(cx - 11, y - 2, 22, 4);
    }
    c.globalAlpha = 1;
    const tidePctLabel = `${Math.round(r.tide)}%`;
    S.text(tidePctLabel, cx, top + h + 14, 11.5, INK.gold, 'center', 800);
  }

  function drawBall(ball) {
    if (ball.mode === 'gone') return;
    ball.trail.forEach((p, i) => {
      const k = (i + 1) / ball.trail.length;
      c.globalAlpha = k * 0.38;
      disc(p.x, p.y, 3 + k * (TABLE.ballRadius - 5), INK.amber);
    });
    c.globalAlpha = 1;
    const skin = c.createRadialGradient(ball.x - 4, ball.y - 4, 2, ball.x, ball.y, TABLE.ballRadius);
    skin.addColorStop(0, '#ffffff');
    skin.addColorStop(0.55, INK.cream);
    skin.addColorStop(1, '#c9a86a');
    disc(ball.x, ball.y, TABLE.ballRadius, skin);
    disc(ball.x - 4, ball.y - 5, 2.4, 'rgba(255,255,255,0.9)');
  }

  const api = { drawDevices, drawGauge, drawBall };
  return api;
};
