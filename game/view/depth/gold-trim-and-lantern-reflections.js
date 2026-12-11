import { tableCorners } from '../table/project-table-to-screen.js';
export function drawGoldTrim(g, w) {
  const c = tableCorners();
  g.strokeStyle = 'rgba(255,201,61,0.55)'; g.lineWidth = 3; g.beginPath();
  g.moveTo(c[0].x + 14, c[0].y + 10); g.lineTo(c[1].x - 14, c[1].y + 10);
  g.lineTo(c[2].x - 22, c[2].y - 12); g.lineTo(c[3].x + 22, c[3].y - 12);
  g.closePath(); g.stroke();
  for (const side of [70, w - 70]) for (let i = 0; i < 16; i += 1) {
    const len = 16 + ((i * 37) % 40);
    g.strokeStyle = i % 3 ? 'rgba(255,170,60,.3)' : 'rgba(80,220,255,.28)';
    g.lineWidth = 2.4; g.beginPath();
    g.moveTo(side - len / 2, 440 + i * 14);
    g.lineTo(side + len / 2, 440 + i * 14); g.stroke();
  }
}
