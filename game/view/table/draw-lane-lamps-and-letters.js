import { INK } from '../ink/harbour-ink-palette.js';
import { lamp } from '../ink/draw-a-glowing-lamp.js';
import { text } from '../ink/write-one-line-of-text.js';
import { project } from './project-table-to-screen.js';
const LANES = [
  ['T', 84, 478], ['I', 186, 472], ['D', 278, 472], ['E', 370, 478],
];
export function drawLaneLamps(g, letters) {
  for (const [ch, x, y] of LANES) {
    const p = project(x, y);
    const lit = letters && letters[ch];
    g.strokeStyle = lit ? INK.gold : 'rgba(160,140,220,0.5)';
    g.lineWidth = 2.4;
    g.beginPath();
    g.ellipse(p.x, p.y, 17 * p.s + 4, 11 * p.s + 3, 0, 0, Math.PI * 2);
    g.stroke();
    lamp(g, p.x, p.y, 10 * p.s + 3, lit ? INK.gold : '#5a4a8a', lit ? 0.95 : 0.3);
    text(g, ch, p.x, p.y - 24 * p.s - 6, 17, lit ? INK.gold : INK.muted, 'center');
  }
  const gold = project(502, 600);
  lamp(g, gold.x, gold.y, 10, INK.gold, 0.95);
  text(g, 'GOLD', gold.x, gold.y - 26, 14, INK.gold, 'center');
  const lock = project(178, 876);
  lamp(g, lock.x, lock.y, 8, INK.tide, 0.8);
  text(g, 'LOCK', lock.x, lock.y - 24, 13, INK.tide, 'center');
}
