import { tableCorners } from '../table/project-table-to-screen.js';
export function drawGoldTrim(g) {
  const c = tableCorners();
  g.strokeStyle = '#ffc93d8c'; g.lineWidth = 3; g.beginPath();
  g.moveTo(c[0].x + 14, c[0].y + 10); g.lineTo(c[1].x - 14, c[1].y + 10);
  g.lineTo(c[2].x - 22, c[2].y - 12); g.lineTo(c[3].x + 22, c[3].y - 12); g.closePath(); g.stroke();
}
