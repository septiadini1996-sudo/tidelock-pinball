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
  const heart = project(360, 640);
  const glow = g.createRadialGradient(heart.x, heart.y, 10, heart.x, heart.y, 340);
  glow.addColorStop(0, 'rgba(255,150,50,0.20)');
  glow.addColorStop(0.6, 'rgba(120,60,220,0.10)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, 1280, 720);
  g.strokeStyle = 'rgba(255,201,61,0.13)';
  g.lineWidth = 1.6;
  for (let row = 0; row < 7; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const p = project(110 + col * 125 + (row % 2) * 60, 170 + row * 145);
      const r = 34 * p.s;
      g.beginPath();
      g.moveTo(p.x, p.y - r * 0.62);
      g.lineTo(p.x + r, p.y);
      g.lineTo(p.x, p.y + r * 0.62);
      g.lineTo(p.x - r, p.y);
      g.closePath();
      g.stroke();
    }
  }
  g.strokeStyle = 'rgba(255,140,40,0.45)';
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
