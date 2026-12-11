import { INK } from '../ink/harbour-ink-palette.js';
import { tableCorners } from '../table/project-table-to-screen.js';
function poly(g, pts, fill, stroke, width = 2) {
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
}
const shift = (p, dx, dy) => ({ x: p.x + dx, y: p.y + dy });
export function drawCabinet(g) {
  const c = tableCorners();
  const drop = 30;
  const outer = [shift(c[0], -34, -20), shift(c[1], 34, -20),
    shift(c[2], 54, drop), shift(c[3], -54, drop)];
  poly(g, outer.map((p) => shift(p, 0, 16)), 'rgba(0,0,8,0.55)');
  const wood = g.createLinearGradient(0, outer[0].y, 0, outer[2].y);
  wood.addColorStop(0, '#5a2c10'); wood.addColorStop(0.55, '#2a1408');
  wood.addColorStop(1, '#120802');
  poly(g, outer, wood, INK.gold, 4);
  poly(g, [outer[0], c[0], c[3], outer[3]], '#3d1e0a');
  poly(g, [c[1], outer[1], outer[2], c[2]], '#241105');
  poly(g, [outer[0], outer[1], c[1], c[0]], '#6b3a16');
  for (const side of [0, 1]) {
    for (let i = 0; i < 9; i += 1) {
      const t = i / 8;
      const top = side ? c[1] : c[0];
      const bot = side ? c[2] : c[3];
      const x = top.x + (bot.x - top.x) * t + (side ? 22 : -22);
      const y = top.y + (bot.y - top.y) * t;
      g.fillStyle = i % 2 ? INK.ember : INK.tide;
      g.beginPath(); g.arc(x, y, 3.2, 0, Math.PI * 2); g.fill();
    }
  }
}
export function drawCabinetFront(g) {
  const c = tableCorners();
  const front = [shift(c[3], -54, 4), shift(c[2], 54, 4),
    shift(c[2], 54, 34), shift(c[3], -54, 34)];
  const steel = g.createLinearGradient(0, front[0].y, 0, front[2].y);
  steel.addColorStop(0, '#8a5a24'); steel.addColorStop(0.35, '#3a2410');
  steel.addColorStop(1, '#160b04');
  poly(g, front, steel, INK.gold, 3);
  g.fillStyle = INK.cream;
  for (let i = 0; i < 11; i += 1) {
    const x = front[0].x + ((front[1].x - front[0].x) * (i + 0.5)) / 11;
    g.beginPath(); g.arc(x, front[0].y + 15, 3.4, 0, Math.PI * 2); g.fill();
  }
}
export function drawSpotlights(g, w) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const x of [w / 2 - 210, w / 2, w / 2 + 210]) {
    const cone = g.createLinearGradient(0, 58, 0, 640);
    cone.addColorStop(0, 'rgba(255,214,140,0.16)');
    cone.addColorStop(1, 'rgba(255,180,80,0)');
    poly(g, [{ x: x - 18, y: 58 }, { x: x + 18, y: 58 },
      { x: x + 150, y: 640 }, { x: x - 150, y: 640 }], cone);
  }
  g.restore();
}
