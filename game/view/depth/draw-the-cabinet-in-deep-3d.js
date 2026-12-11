import { INK } from '../ink/harbour-ink-palette.js';
import { tableCorners } from '../table/project-table-to-screen.js';
function poly(g, pts, fill, stroke, width = 2) {
  g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
}
const shift = (p, dx, dy) => ({ x: p.x + dx, y: p.y + dy });
function grad(g, y0, y1, stops) {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  for (const [at, colour] of stops) gr.addColorStop(at, colour);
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
  for (const side of [0, 1]) for (let i = 0; i < 11; i += 1) {
    const t = i / 10; const top = side ? c[1] : c[0]; const bot = side ? c[2] : c[3];
    const x = top.x + (bot.x - top.x) * t + (side ? 30 : -30) * (.5 + t);
    const y = top.y + (bot.y - top.y) * t - 8 + t * 18;
    for (const [dx, dy, r, colour] of [[2, 3, 4.4, 'rgba(0,0,10,.5)'],
      [0, 0, 3.6, i % 2 ? INK.ember : INK.tide]]) {
      g.fillStyle = colour; g.beginPath(); g.arc(x + dx, y + dy, r, 0, Math.PI * 2); g.fill();
    }
  }
}
export function drawCabinetFront(g) {
  const c = tableCorners();
  const front = [shift(c[3], -68, 2), shift(c[2], 68, 2), shift(c[2], 68, 42), shift(c[3], -68, 42)];
  poly(g, front, grad(g, front[0].y, front[2].y, [[0, '#a06a28'], [.3, '#4a2c10'], [1, '#100702']]), INK.gold, 3);
  for (let i = 0; i < 13; i += 1) {
    const x = front[0].x + ((front[1].x - front[0].x) * (i + .5)) / 13;
    for (const [dx, dy, r, colour] of [[1, 24, 4, '#160b04'], [0, 22, 3.6, INK.cream]]) {
      g.fillStyle = colour; g.beginPath(); g.arc(x + dx, front[0].y + dy, r, 0, Math.PI * 2); g.fill();
    }
  }
}
export function drawSpotlights(g, w) {
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const x of [w / 2 - 230, w / 2, w / 2 + 230]) {
    poly(g, [{ x: x - 14, y: 54 }, { x: x + 14, y: 54 }, { x: x + 175, y: 660 }, { x: x - 175, y: 660 }],
      grad(g, 54, 660, [[0, 'rgba(255,220,150,.20)'], [.6, 'rgba(255,180,80,.06)'], [1, 'rgba(255,180,80,0)']]));
    g.fillStyle = 'rgba(255,205,120,.10)'; g.beginPath();
    g.ellipse(x, 620, 175, 42, 0, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}
