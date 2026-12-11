import { INK } from '../ink/harbour-ink-palette.js';
import { mix } from '../ink/mix-two-colours.js';
import { project, tableCorners } from './project-table-to-screen.js';
function path(g, c) {
  g.beginPath(); g.moveTo(c[0].x, c[0].y);
  for (const p of c.slice(1)) g.lineTo(p.x, p.y);
  g.closePath();
}
export function drawFloor(g, tide) {
  const c = tableCorners();
  const grad = g.createLinearGradient(0, c[0].y, 0, c[2].y);
  grad.addColorStop(0, mix(INK.violet, INK.emberHot, tide / 320));
  grad.addColorStop(.55, INK.indigo); grad.addColorStop(1, '#160448');
  path(g, c); g.fillStyle = grad; g.fill();
  g.save(); g.clip();
  const heart = project(360, 660);
  const glow = g.createRadialGradient(heart.x, heart.y, 10, heart.x, heart.y, 380);
  glow.addColorStop(0, 'rgba(255,160,60,.26)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = glow; g.fillRect(0, 0, 1280, 760);
  for (let y = 180; y <= 1140; y += 120) {
    const a = project(24, y), b = project(696, y);
    g.strokeStyle = 'rgba(0,0,20,.38)'; g.lineWidth = 3 * a.s;
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
  }
  g.strokeStyle = 'rgba(255,140,40,.5)'; g.lineWidth = 2.2;
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    for (let y = 60; y <= 1140; y += 180) {
      const p = project(120 + i * 120 + Math.sin(y / 160 + i * 2.1) * 34, y);
      if (y === 60) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y);
    }
    g.stroke();
  }
  g.strokeStyle = 'rgba(0,0,16,.62)'; g.lineWidth = 34; path(g, c); g.stroke();
  g.restore();
  g.strokeStyle = INK.gold; g.lineWidth = 10; path(g, c); g.stroke();
}
