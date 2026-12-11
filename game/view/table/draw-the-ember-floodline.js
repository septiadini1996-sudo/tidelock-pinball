import { INK } from '../ink/harbour-ink-palette.js';
import { text } from '../ink/write-one-line-of-text.js';
import { project } from './project-table-to-screen.js';
import { floodY, floodPaidText, isFlooded } from '../../tide/floodline-height-from-the-tide.js';
// Molten flood below the tide line, glowing line, splash rings.
export function drawFloodline(g, r, balls) {
  if (r.tide < 10) return;
  const y = floodY(r.tide), l = project(24, y), rr = project(696, y);
  const bl = project(24, 1174), br = project(696, 1174);
  const grad = g.createLinearGradient(0, l.y, 0, bl.y);
  grad.addColorStop(0, 'rgba(255,122,26,.34)'); grad.addColorStop(1, 'rgba(255,77,0,.52)');
  g.beginPath(); g.moveTo(l.x, l.y); g.lineTo(rr.x, rr.y);
  g.lineTo(br.x, br.y); g.lineTo(bl.x, bl.y); g.closePath();
  g.fillStyle = grad; g.fill();
  g.strokeStyle = `rgba(255,197,61,${0.72 + 0.28 * Math.sin(r.now * 5)})`; g.lineWidth = 4;
  g.beginPath(); g.moveTo(l.x, l.y); g.lineTo(rr.x, rr.y); g.stroke();
  g.strokeStyle = 'rgba(55,224,255,.75)'; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(l.x, l.y - 5); g.lineTo(rr.x, rr.y - 5); g.stroke();
  for (const b of balls || []) {
    if (!isFlooded(r, b.y)) continue;
    const p = project(b.x, b.y);
    for (let i = 0; i < 3; i += 1) {
      const rad = (16 + i * 11 + ((r.now * 46) % 11)) * p.s;
      g.strokeStyle = `rgba(255,180,80,${0.55 - i * 0.16})`; g.lineWidth = 2.4;
      g.beginPath(); g.ellipse(p.x, p.y + 8 * p.s, rad, rad * 0.34, 0, 0, 7); g.stroke();
    }
  }
  const label = floodPaidText(r);
  g.font = 'bold 15px Arial, Helvetica, sans-serif';
  const w = g.measureText(label).width + 22, lx = rr.x - w - 8, ly = rr.y - 30;
  g.fillStyle = 'rgba(22,11,4,.88)';
  g.beginPath(); g.roundRect(lx, ly, w, 24, 6); g.fill();
  g.strokeStyle = INK.gold; g.lineWidth = 1.6; g.stroke();
  text(g, label, lx + 11, ly + 17, 15, INK.gold, 'left');
}
