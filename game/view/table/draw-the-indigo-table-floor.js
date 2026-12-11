// Saturated indigo floor with molten tide veins that rise with it.
import { INK } from '../ink/harbour-ink-palette.js';
import { mix } from '../ink/mix-two-colours.js';
import { project, tableCorners } from './project-table-to-screen.js';
export function drawFloor(g, tide) {
  const c = tableCorners();
  const grad = g.createLinearGradient(0, c[0].y, 0, c[2].y);
  grad.addColorStop(0, mix(INK.violet, INK.emberHot, tide / 320));
  grad.addColorStop(0.6, INK.indigo);
  grad.addColorStop(1, '#1c0648');
  g.beginPath();
  g.moveTo(c[0].x, c[0].y);
  for (const p of c.slice(1)) g.lineTo(p.x, p.y);
  g.closePath();
  g.fillStyle = grad;
  g.fill();
  g.save();
  g.clip();
  g.strokeStyle = 'rgba(255,140,40,0.35)';
  g.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    g.beginPath();
    for (let y = 60; y <= 1140; y += 90) {
      const p = project(90 + i * 68 + Math.sin(y / 160 + i * 2.1) * 34, y);
      if (y === 60) g.moveTo(p.x, p.y);
      else g.lineTo(p.x, p.y);
    }
    g.stroke();
  }
  g.strokeStyle = 'rgba(10,2,40,0.45)';
  g.lineWidth = 2;
  for (let y = 120; y < 1174; y += 118) {
    const a = project(18, y);
    const b = project(702, y);
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
  }
  g.strokeStyle = 'rgba(0,0,16,0.55)';
  g.lineWidth = 26;
  g.beginPath();
  g.moveTo(c[0].x, c[0].y);
  for (const p of c.slice(1)) g.lineTo(p.x, p.y);
  g.closePath();
  g.stroke();
  const tideY = 1174 - (tide / 100) * 1174;
  const a = project(18, tideY);
  const b = project(702, tideY);
  g.strokeStyle = INK.tide;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(a.x, a.y);
  g.lineTo(b.x, b.y);
  g.stroke();
  g.restore();
  g.strokeStyle = INK.gold;
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(c[0].x, c[0].y);
  for (const p of c.slice(1)) g.lineTo(p.x, p.y);
  g.closePath();
  g.stroke();
}
