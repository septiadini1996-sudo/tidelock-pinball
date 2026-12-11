import { INK } from '../ink/harbour-ink-palette.js';
import { tableCorners } from '../table/project-table-to-screen.js';
function poly(g, pts, fill, stroke, width = 2) {
  g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
}
const shift = (p, dx, dy) => ({ x: p.x + dx, y: p.y + dy });
function grad(g, y0, y1, stops) {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  for (const [at, c] of stops) gr.addColorStop(at, c);
  return gr;
}
export function drawCabinet(g) {
  const c = tableCorners();
  const outer = [shift(c[0], -46, -34), shift(c[1], 46, -34), shift(c[2], 68, 38), shift(c[3], -68, 38)];
  poly(g, outer.map((p) => shift(p, 0, 26)), 'rgba(0,0,8,.62)');
  poly(g, outer, grad(g, outer[0].y, outer[2].y, [[0, '#6b3412'], [.5, '#2e1608'], [1, '#0d0502']]), INK.gold, 4);
  poly(g, [outer[0], c[0], c[3], outer[3]], '#4a260c');
  poly(g, [c[1], outer[1], outer[2], c[2]], '#241105');
  poly(g, [outer[0], outer[1], c[1], c[0]], '#6b3a16');
  poly(g, outer.map((p, i) => shift(p, i % 3 ? -7 : 7, i < 2 ? 7 : -7)), null, '#ffc93d55', 2);
}
export function drawCabinetFront(g) {
  const c = tableCorners();
  const front = [shift(c[3], -68, 2), shift(c[2], 68, 2), shift(c[2], 68, 42), shift(c[3], -68, 42)];
  poly(g, front, grad(g, front[0].y, front[2].y, [[0, '#a06a28'], [.3, '#4a2c10'], [1, '#100702']]), INK.gold, 3);
  g.strokeStyle = '#ffe9a8'; g.lineWidth = 2; g.beginPath();
  g.moveTo(front[0].x + 6, front[0].y + 4); g.lineTo(front[1].x - 6, front[1].y + 4); g.stroke();
  for (let i = 0; i < 9; i++) {
    const x = front[0].x + 42 + i * (front[1].x - front[0].x - 84) / 8;
    g.fillStyle = INK.gold; g.beginPath(); g.arc(x, front[0].y + 24, 3.4, 0, 7); g.fill();
  }
}
export const spotCones = (w) => [[w / 2, 175], [w / 2 - 330, 120], [w / 2 + 330, 120]];
export function drawSpotlights(g, w) {
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const [x, spread] of spotCones(w)) {
    poly(g, [{ x: x - 12, y: 54 }, { x: x + 12, y: 54 },
      { x: x + spread, y: 660 }, { x: x - spread, y: 660 }],
    grad(g, 54, 660, [[0, '#ffdc9626'], [1, '#ffb45000']]));
  }
  g.restore();
}
