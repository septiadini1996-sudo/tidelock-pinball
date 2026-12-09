// Field devices (bumpers, targets, spinner, saucer), tide gauge and the ball.
// Split from render.js in v1.16 (mechanical move, no logic change):
// functions receive the shared renderer scope S and call siblings
// in other modules through it.

import { TABLE } from '../table.js';
import { INK } from './palette.js';

export function createFieldDevices(S) {
  function drawDevices(G) {
    const r = G.rules;
    const devices = G.devices;
    for (const c of G.table.circles) {
      if (c.kind !== 'bumper') continue;
      const flash = devices.bumperFlash[c.id] || 0;
      if (flash > 0) {
        const glow = S.ctx.createRadialGradient(c.x, c.y, c.r * 0.4, c.x, c.y, c.r + 20);
        glow.addColorStop(0, `rgba(255,210,87,${0.55 * flash})`);
        glow.addColorStop(1, 'rgba(255,210,87,0)');
        S.ctx.fillStyle = glow;
        S.ctx.fillRect(c.x - c.r - 20, c.y - c.r - 20, (c.r + 20) * 2, (c.r + 20) * 2);
      }
      // Buoy volume: a soft contact shadow grounds the body on the field
      // (the drawn body keeps the collision radius — shading only).
      S.ctx.save();
      S.ctx.translate(c.x, c.y + c.r * 0.6);
      S.ctx.scale(1, 0.5);
      const shadow = S.ctx.createRadialGradient(0, 0, 2, 0, 0, c.r * 1.15);
      shadow.addColorStop(0, 'rgba(3,8,18,0.40)');
      shadow.addColorStop(1, 'rgba(3,8,18,0)');
      S.ctx.fillStyle = shadow;
      S.ctx.beginPath();
      S.ctx.arc(0, 0, c.r * 1.15, 0, Math.PI * 2);
      S.ctx.fill();
      S.ctx.restore();
      // Cylinder wall (v1.10): a shaded band below the cap so the buoy
      // reads as a drum standing on the field, not a flat disc — darker
      // at its foot, catching a little light just under the cap's lip.
      // Shading only: the collision radius above is untouched.
      const WALL = 12;
      const wallGrad = S.ctx.createLinearGradient(0, c.y, 0, c.y + WALL);
      wallGrad.addColorStop(0, '#caa452');
      wallGrad.addColorStop(0.35, '#a37c31');
      wallGrad.addColorStop(1, '#6e5016');
      S.ctx.beginPath();
      S.ctx.moveTo(c.x - c.r, c.y);
      S.ctx.lineTo(c.x - c.r, c.y + WALL);
      S.ctx.arc(c.x, c.y + WALL, c.r, Math.PI, 0, true);
      S.ctx.lineTo(c.x + c.r, c.y);
      S.ctx.closePath();
      S.ctx.fillStyle = wallGrad;
      S.ctx.fill();
      // Solid buoy: cream body shaded to a dark base, brass ring, amber cap.
      const body = S.ctx.createRadialGradient(c.x - 7, c.y - 7, 3, c.x, c.y, c.r);
      body.addColorStop(0, flash > 0.3 ? '#fffbee' : '#fdf6dd');
      body.addColorStop(0.5, '#ecd79c');
      body.addColorStop(0.82, '#c79c46');
      body.addColorStop(1, '#96702c');
      S.ctx.beginPath();
      S.ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      S.ctx.fillStyle = body;
      S.ctx.fill();
      // Skirt shading: a darker band across the body's lower arc.
      S.ctx.save();
      S.ctx.clip();
      S.ctx.fillStyle = 'rgba(96,66,18,0.28)';
      S.ctx.fillRect(c.x - c.r, c.y + c.r * 0.42, c.r * 2, c.r * 0.58);
      S.ctx.restore();
      S.ctx.beginPath();
      S.ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      S.ctx.strokeStyle = INK.brass;
      S.ctx.lineWidth = 3;
      S.ctx.stroke();
      // Cap rim shading (v1.10): shade along the cap's lower edge where
      // it overhangs the wall, light along its upper edge.
      S.ctx.beginPath();
      S.ctx.arc(c.x, c.y, c.r - 2, Math.PI * 0.15, Math.PI * 0.85);
      S.ctx.strokeStyle = 'rgba(80,54,10,0.45)';
      S.ctx.lineWidth = 3;
      S.ctx.stroke();
      S.ctx.beginPath();
      S.ctx.arc(c.x, c.y, c.r - 2, Math.PI * 1.15, Math.PI * 1.85);
      S.ctx.strokeStyle = 'rgba(255,246,214,0.5)';
      S.ctx.lineWidth = 3;
      S.ctx.stroke();
      // Specular highlight, upper left.
      S.ctx.save();
      S.ctx.translate(c.x - c.r * 0.36, c.y - c.r * 0.4);
      S.ctx.rotate(-0.6);
      S.ctx.scale(1, 0.55);
      S.ctx.beginPath();
      S.ctx.arc(0, 0, c.r * 0.2, 0, Math.PI * 2);
      S.ctx.fillStyle = 'rgba(255,255,255,0.55)';
      S.ctx.fill();
      S.ctx.restore();
      const cap = S.ctx.createRadialGradient(c.x - 3, c.y - 3, 1, c.x, c.y, 12);
      cap.addColorStop(0, flash > 0.3 ? '#fff0b8' : '#ffcf6e');
      cap.addColorStop(1, '#e08e1d');
      S.ctx.beginPath();
      S.ctx.arc(c.x, c.y, 12, 0, Math.PI * 2);
      S.ctx.fillStyle = cap;
      S.ctx.fill();
      S.ctx.beginPath();
      S.ctx.arc(c.x - 4, c.y - 4, 2.2, 0, Math.PI * 2);
      S.ctx.fillStyle = 'rgba(255,255,255,0.8)';
      S.ctx.fill();
    }
    S.text('BUOYS', 290, 706, 11, INK.muted, 'center');
    // Wharf standup targets: brass-rimmed discs on the island's west face,
    // flashing gold when struck.
    for (const c of G.table.circles) {
      if (c.kind !== 'target') continue;
      const flash = devices.targetFlash[c.id] || 0;
      if (flash > 0) {
        const glow = S.ctx.createRadialGradient(c.x, c.y, 3, c.x, c.y, c.r + 16);
        glow.addColorStop(0, `rgba(255,210,87,${0.6 * flash})`);
        glow.addColorStop(1, 'rgba(255,210,87,0)');
        S.ctx.fillStyle = glow;
        S.ctx.fillRect(c.x - c.r - 16, c.y - c.r - 16, (c.r + 16) * 2, (c.r + 16) * 2);
      }
      S.ctx.beginPath();
      S.ctx.arc(c.x + 4, c.y + 6, c.r, 0, Math.PI * 2);
      S.ctx.fillStyle = 'rgba(3,8,18,0.30)';
      S.ctx.fill();
      // Cylinder wall (v1.10), a shorter drum than the buoys': the
      // standup target stands proud of the island face it is mounted on.
      const TWALL = 8;
      const tWallGrad = S.ctx.createLinearGradient(0, c.y, 0, c.y + TWALL);
      tWallGrad.addColorStop(0, '#a87f33');
      tWallGrad.addColorStop(1, '#5d3f0e');
      S.ctx.beginPath();
      S.ctx.moveTo(c.x - c.r, c.y);
      S.ctx.lineTo(c.x - c.r, c.y + TWALL);
      S.ctx.arc(c.x, c.y + TWALL, c.r, Math.PI, 0, true);
      S.ctx.lineTo(c.x + c.r, c.y);
      S.ctx.closePath();
      S.ctx.fillStyle = tWallGrad;
      S.ctx.fill();
      const disc = S.ctx.createRadialGradient(c.x - 3, c.y - 3, 1, c.x, c.y, c.r);
      disc.addColorStop(0, flash > 0.3 ? '#fff3c4' : '#f7c873');
      disc.addColorStop(1, '#b97e1e');
      S.ctx.beginPath();
      S.ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      S.ctx.fillStyle = disc;
      S.ctx.fill();
      S.ctx.strokeStyle = '#5d4510';
      S.ctx.lineWidth = 2;
      S.ctx.stroke();
      // Rim shade (v1.10) on the target's lower edge.
      S.ctx.beginPath();
      S.ctx.arc(c.x, c.y, c.r - 1.5, Math.PI * 0.15, Math.PI * 0.85);
      S.ctx.strokeStyle = 'rgba(70,46,8,0.5)';
      S.ctx.lineWidth = 2;
      S.ctx.stroke();
      S.ctx.beginPath();
      S.ctx.arc(c.x, c.y, 4, 0, Math.PI * 2);
      S.ctx.fillStyle = '#0d1526';
      S.ctx.fill();
    }
    // Harbour beacon: a dashed sweep circle, the rotating boom in brass
    // and gold, its hub, and a lamp at the boom's outer tip.
    {
      const b = devices.beacon;
      S.ctx.save();
      S.ctx.setLineDash([4, 7]);
      S.ctx.beginPath();
      S.ctx.arc(152, 618, 34, 0, Math.PI * 2);
      S.ctx.strokeStyle = 'rgba(255,210,87,0.35)';
      S.ctx.lineWidth = 1.5;
      S.ctx.stroke();
      S.ctx.restore();
      // Contact shadows (v1.7) under the boom and its hub.
      S.ctx.save();
      S.ctx.translate(4, 5);
      S.strokeSeg(b.segment, 'rgba(3,8,18,0.30)', 11);
      S.ctx.restore();
      S.ctx.beginPath();
      S.ctx.arc(156, 623, 9, 0, Math.PI * 2);
      S.ctx.fillStyle = 'rgba(3,8,18,0.30)';
      S.ctx.fill();
      S.strokeSeg(b.segment, INK.brass, 11);
      S.strokeSeg(b.segment, INK.gold, 6);
      S.ctx.beginPath();
      S.ctx.arc(152, 618, 9, 0, Math.PI * 2);
      S.ctx.fillStyle = INK.gold;
      S.ctx.fill();
      S.ctx.strokeStyle = '#8a6d1f';
      S.ctx.lineWidth = 2;
      S.ctx.stroke();
      S.ctx.beginPath();
      S.ctx.arc(152, 618, 3.5, 0, Math.PI * 2);
      S.ctx.fillStyle = INK.base;
      S.ctx.fill();
      S.ctx.beginPath();
      S.ctx.arc(b.segment.x2, b.segment.y2, 4, 0, Math.PI * 2);
      S.ctx.fillStyle = '#fff3c4';
      S.ctx.fill();
      S.text('BEACON', 152, 676, 9.5, INK.muted, 'center', 700);
    }
    // Slingshots as solid filled triangles, deep teal with gold trim.
    for (const tri of [[[190, 962], [190, 1032], [264, 1058]], [[530, 962], [530, 1032], [456, 1058]]]) {
      // Contact shadow (v1.7), offset down-right.
      S.ctx.beginPath();
      S.ctx.moveTo(tri[0][0] + 6, tri[0][1] + 8); S.ctx.lineTo(tri[1][0] + 6, tri[1][1] + 8); S.ctx.lineTo(tri[2][0] + 6, tri[2][1] + 8);
      S.ctx.closePath();
      S.ctx.fillStyle = 'rgba(3,8,18,0.35)';
      S.ctx.fill();
      S.ctx.beginPath();
      S.ctx.moveTo(tri[0][0], tri[0][1]); S.ctx.lineTo(tri[1][0], tri[1][1]); S.ctx.lineTo(tri[2][0], tri[2][1]);
      S.ctx.closePath();
      S.ctx.fillStyle = INK.teal;
      S.ctx.fill();
      S.ctx.strokeStyle = 'rgba(255,210,87,0.8)';
      S.ctx.lineWidth = 2;
      S.ctx.stroke();
      // Bevel (v1.7): the long hypotenuse catches the light on both
      // slings; the vertical post edge is lit on the left sling (it
      // faces the light) and shaded on the right; the bottom kick
      // edge falls into shade on both.
      S.ctx.beginPath();
      S.ctx.moveTo(tri[0][0], tri[0][1]);
      S.ctx.lineTo(tri[2][0], tri[2][1]);
      S.ctx.strokeStyle = 'rgba(255,235,180,0.55)';
      S.ctx.lineWidth = 2;
      S.ctx.stroke();
      S.ctx.beginPath();
      S.ctx.moveTo(tri[0][0], tri[0][1]);
      S.ctx.lineTo(tri[1][0], tri[1][1]);
      S.ctx.strokeStyle = tri[0][0] < 360 ? 'rgba(255,235,180,0.55)' : 'rgba(0,0,0,0.30)';
      S.ctx.stroke();
      S.ctx.beginPath();
      S.ctx.moveTo(tri[1][0], tri[1][1]);
      S.ctx.lineTo(tri[2][0], tri[2][1]);
      S.ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      S.ctx.stroke();
    }
    // Spinner contact shadow (v1.7).
    S.ctx.beginPath();
    S.ctx.ellipse(78, 518, 20, 8, 0, 0, Math.PI * 2);
    S.ctx.fillStyle = 'rgba(3,8,18,0.30)';
    S.ctx.fill();
    S.ctx.save();
    S.ctx.translate(74, 512);
    S.ctx.rotate(G.spinnerAngle);
    S.ctx.strokeStyle = INK.cream;
    S.ctx.lineWidth = 5;
    for (let i = 0; i < 3; i += 1) {
      S.ctx.rotate((Math.PI * 2) / 3);
      S.ctx.beginPath();
      S.ctx.moveTo(0, 0);
      S.ctx.lineTo(0, -20);
      S.ctx.stroke();
    }
    S.ctx.restore();
    S.ctx.beginPath();
    S.ctx.arc(74, 512, 6, 0, Math.PI * 2);
    S.ctx.fillStyle = INK.gold;
    S.ctx.fill();
    S.text('PROPELLER', 74, 552, 10, INK.muted, 'center');
    // Lock saucer: a filled cup that glows once a ball is held.
    if (r.lockCount) {
      const glow = S.ctx.createRadialGradient(178, 876, 6, 178, 876, 36);
      glow.addColorStop(0, 'rgba(255,210,87,0.45)');
      glow.addColorStop(1, 'rgba(255,210,87,0)');
      S.ctx.fillStyle = glow;
      S.ctx.fillRect(142, 840, 72, 72);
    }
    // Saucer contact shadow (v1.7).
    S.ctx.beginPath();
    S.ctx.ellipse(183, 886, 24, 10, 0, 0, Math.PI * 2);
    S.ctx.fillStyle = 'rgba(3,8,18,0.35)';
    S.ctx.fill();
    S.ctx.beginPath();
    S.ctx.arc(178, 876, 22, 0, Math.PI * 2);
    S.ctx.fillStyle = '#101c33';
    S.ctx.fill();
    S.ctx.strokeStyle = r.lockCount ? INK.gold : INK.muted;
    S.ctx.lineWidth = 3;
    S.ctx.stroke();
    // Cup bevel (v1.7): lit inner arc upper-left, shade lower-right —
    // the saucer reads as a recessed cup, not a flat ring.
    S.ctx.beginPath();
    S.ctx.arc(178, 876, 17, Math.PI * 0.95, Math.PI * 1.55);
    S.ctx.strokeStyle = 'rgba(255,255,255,0.20)';
    S.ctx.lineWidth = 2;
    S.ctx.stroke();
    S.ctx.beginPath();
    S.ctx.arc(178, 876, 17, Math.PI * 0.15, Math.PI * 0.6);
    S.ctx.strokeStyle = 'rgba(0,0,0,0.40)';
    S.ctx.stroke();
    S.ctx.beginPath();
    S.ctx.arc(178, 876, 12, 0, Math.PI * 2);
    S.ctx.fillStyle = r.lockCount ? INK.gold : '#1b2947';
    S.ctx.fill();
    S.text(r.lockCount ? 'LOCKED!' : 'LOCK', 178, 922, 11, r.lockCount ? INK.gold : INK.muted, 'center', 700);
    // Harbour-wall kickback lamp.
    if (devices.kickbackArmed) {
      const glow = S.ctx.createRadialGradient(76, 1000, 3, 76, 1000, 24);
      glow.addColorStop(0, 'rgba(255,210,87,0.45)');
      glow.addColorStop(1, 'rgba(255,210,87,0)');
      S.ctx.fillStyle = glow;
      S.ctx.fillRect(52, 976, 48, 48);
    }
    S.ctx.beginPath();
    S.ctx.arc(79, 1005, 13, 0, Math.PI * 2);
    S.ctx.fillStyle = 'rgba(3,8,18,0.30)';
    S.ctx.fill();
    S.ctx.beginPath();
    S.ctx.arc(76, 1000, 13, 0, Math.PI * 2);
    S.ctx.fillStyle = devices.kickbackArmed ? INK.gold : '#1b2947';
    S.ctx.fill();
    S.ctx.strokeStyle = INK.brass;
    S.ctx.lineWidth = 2;
    S.ctx.stroke();
    S.text('WALL', 76, 1030, 9, INK.muted, 'center', 700);
    const ch = devices.plunger.charge;
    S.ctx.fillStyle = INK.cream;
    S.ctx.fillRect(662, 1124 - ch * 26, 18, 12 + ch * 26);
    S.ctx.fillStyle = INK.gold;
    S.ctx.fillRect(650, 1010, 6, 92);
    S.ctx.fillStyle = INK.amber;
    S.ctx.fillRect(650, 1102 - ch * 92, 6, ch * 92);
  }

  /** Tide gauge: a panel that fully contains its TIDE label and % readout. */
  function drawGauge(r) {
    const cx = 49;
    const top = 620;
    const h = 340;
    // Panel contact shadow (v1.7).
    S.ctx.fillStyle = 'rgba(3,8,18,0.35)';
    S.ctx.fillRect(cx - 18, top - 29, 46, h + 62);
    S.ctx.fillStyle = 'rgba(10,16,32,0.82)';
    S.ctx.fillRect(cx - 23, top - 36, 46, h + 62);
    S.ctx.strokeStyle = INK.gold;
    S.ctx.lineWidth = 1.5;
    S.ctx.strokeRect(cx - 23, top - 36, 46, h + 62);
    S.text('TIDE', cx, top - 20, 10, INK.gold, 'center', 800);
    S.ctx.fillStyle = 'rgba(245,234,210,0.08)';
    S.ctx.fillRect(cx - 11, top, 22, h);
    const fillH = (r.tide / 100) * h;
    const grad = S.ctx.createLinearGradient(0, top, 0, top + h);
    grad.addColorStop(0, '#3a6ea5');
    grad.addColorStop(1, '#1d3f63');
    S.ctx.fillStyle = grad;
    S.ctx.fillRect(cx - 11, top + h - fillH, 22, fillH);
    S.ctx.fillStyle = INK.gold;
    for (let i = 0; i < 10; i += 1) {
      const y = top + h - (i + 0.5) * (h / 10);
      S.ctx.globalAlpha = r.tide >= (i + 1) * 10 ? 1 : 0.22;
      S.ctx.fillRect(cx - 11, y - 2, 22, 4);
    }
    S.ctx.globalAlpha = 1;
    S.text(`${Math.round(r.tide)}%`, cx, top + h + 14, 11.5, INK.gold, 'center', 800);
  }

  function drawBall(ball) {
    if (ball.mode === 'gone') return;
    for (let i = 0; i < ball.trail.length; i += 1) {
      const p = ball.trail[i];
      const k = (i + 1) / ball.trail.length;
      S.ctx.globalAlpha = k * 0.38;
      S.ctx.beginPath();
      S.ctx.arc(p.x, p.y, 3 + k * (TABLE.ballRadius - 5), 0, Math.PI * 2);
      S.ctx.fillStyle = INK.amber;
      S.ctx.fill();
    }
    S.ctx.globalAlpha = 1;
    const g = S.ctx.createRadialGradient(ball.x - 4, ball.y - 4, 2, ball.x, ball.y, TABLE.ballRadius);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.55, INK.cream);
    g.addColorStop(1, '#c9a86a');
    S.ctx.beginPath();
    S.ctx.arc(ball.x, ball.y, TABLE.ballRadius, 0, Math.PI * 2);
    S.ctx.fillStyle = g;
    S.ctx.fill();
    S.ctx.beginPath();
    S.ctx.arc(ball.x - 4, ball.y - 5, 2.4, 0, Math.PI * 2);
    S.ctx.fillStyle = 'rgba(255,255,255,0.9)';
    S.ctx.fill();
  }

  return { drawDevices, drawGauge, drawBall };
}
