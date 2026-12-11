import { INK } from '../ink/harbour-ink-palette.js';
import { project } from './project-table-to-screen.js';
import { RAMP_PATH } from '../../table.js';
export function drawRamp(g, active) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  const pts = RAMP_PATH.map((pt, i) => {
    const p = project(pt.x, pt.y);
    const lift = Math.sin((i / (RAMP_PATH.length - 1)) * Math.PI) * 72;
    return { x: p.x, y: p.y - lift, base: p.y, lift };
  });
  const trace = (dy, dx = 0, base = false) => {
    g.beginPath();
    pts.forEach((p, i) => {
      const y = (base ? p.base : p.y) + dy;
      if (i === 0) g.moveTo(p.x + dx, y); else g.lineTo(p.x + dx, y);
    });
    g.stroke();
  };
  g.strokeStyle = 'rgba(0,0,10,.55)'; g.lineWidth = 36; trace(26, 24, true);
  for (let i = 1; i < pts.length - 1; i += 2) {
    const p = pts[i];
    g.fillStyle = 'rgba(0,0,10,.55)'; g.beginPath();
    g.ellipse(p.x + 8, p.base + 10, 15, 5, 0, 0, Math.PI * 2); g.fill();
    for (const [dx, colour, width] of [[3, '#1c0d04', 10], [0, '#6b3a16', 6], [-3, INK.gold, 2.2]]) {
      g.strokeStyle = colour; g.lineWidth = width; g.beginPath();
      g.moveTo(p.x + dx, p.y + 10); g.lineTo(p.x + dx, p.base + 8); g.stroke();
    }
  }
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y + 18) : g.moveTo(p.x, p.y + 18)));
  [...pts].reverse().forEach((p) => g.lineTo(p.x, p.y - 2));
  g.closePath();
  const skirt = g.createLinearGradient(0, 120, 0, 560);
  skirt.addColorStop(0, '#8a3c00'); skirt.addColorStop(1, '#3a1400');
  g.fillStyle = skirt; g.fill();
  for (const [width, colour] of [[27, '#7a3200'], [18, active ? '#ffb347' : INK.ember], [8, '#ffe9b0']]) {
    g.strokeStyle = colour; g.lineWidth = width; trace(0);
  }
  g.strokeStyle = 'rgba(255,243,207,.95)'; g.lineWidth = 2.8; trace(-13); trace(13);
  g.strokeStyle = 'rgba(90,224,255,.65)'; g.lineWidth = 1.8; trace(-16);
  pts.forEach((p, i) => {
    if (i % 2) return;
    for (const [dx, dy, r, colour] of [[1, 2, 4.4, 'rgba(0,0,10,.45)'],
      [0, 0, 4, i % 4 ? INK.gold : INK.tide], [-1, -1, 1.3, 'rgba(255,243,207,.95)']]) {
      g.fillStyle = colour; g.beginPath(); g.arc(p.x + dx, p.y + dy, r, 0, Math.PI * 2); g.fill();
    }
  });
}
export function rampPoint(t) {
  const n = RAMP_PATH.length - 1;
  const i = Math.min(n - 1, Math.floor(t * n)); const f = t * n - i;
  const a = RAMP_PATH[i]; const b = RAMP_PATH[i + 1];
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}
