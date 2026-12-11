import { INK } from '../ink/harbour-ink-palette.js';
import { text } from '../ink/write-one-line-of-text.js';
import { project } from './project-table-to-screen.js';
import { floodY, floodPaidText, isFlooded } from '../../tide/floodline-height-from-the-tide.js';
export function drawFloodline(g, r, balls) {
  if (r.tide < 10) return;
  const surge = r.tide >= 75, y = floodY(r.tide);
  const l = project(24, y), rr = project(696, y), bl = project(24, 1174), br = project(696, 1174);
  const grad = g.createLinearGradient(0, l.y, 0, bl.y);
  grad.addColorStop(0, surge ? 'rgba(255,140,30,.46)' : 'rgba(255,122,26,.34)');
  grad.addColorStop(1, 'rgba(255,77,0,.55)');
  g.beginPath(); g.moveTo(l.x, l.y); g.lineTo(rr.x, rr.y);
  g.lineTo(br.x, br.y); g.lineTo(bl.x, bl.y); g.closePath();
  g.fillStyle = grad; g.fill();
  const beads = surge ? 26 : 16;
  for (let i = 0; i < beads; i += 1) {
    const bx = l.x + (rr.x - l.x) * (i / (beads - 1)), by = l.y + Math.sin(r.now * 4 + i * 1.7) * 2.4;
    g.fillStyle = i % 3 ? 'rgba(255,214,120,.85)' : 'rgba(120,240,255,.8)';
    g.beginPath(); g.arc(bx, by, surge ? 3.2 : 2.4, 0, 7); g.fill();
  }
  for (let i = 0; i < 26; i += 1) {
    const rise = (r.now * (26 + (i % 5) * 9) + i * 47) % 130;
    const sx = l.x + ((i * 173) % 100) / 100 * (rr.x - l.x) + Math.sin(r.now * 3 + i) * 5;
    g.fillStyle = `rgba(255,${170 + (i % 4) * 18},70,${0.75 * (1 - rise / 130)})`;
    g.beginPath(); g.arc(sx, l.y - rise, surge ? 2.6 : 2, 0, 7); g.fill();
  }
  g.strokeStyle = `rgba(255,197,61,${0.72 + 0.28 * Math.sin(r.now * 5)})`;
  g.lineWidth = surge ? 5.5 : 4;
  g.beginPath(); g.moveTo(l.x, l.y); g.lineTo(rr.x, rr.y); g.stroke();
  g.strokeStyle = 'rgba(55,224,255,.75)'; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(l.x, l.y - 5); g.lineTo(rr.x, rr.y - 5); g.stroke();
  for (const b of balls || []) {
    if (!isFlooded(r, b.y)) continue;
    const p = project(b.x, b.y), rings = surge ? 4 : 3;
    for (let i = 0; i < rings; i += 1) {
      const rad = (16 + i * 11 + (r.now * 46) % 11) * p.s;
      g.strokeStyle = `rgba(255,180,80,${0.6 - i * 0.14})`; g.lineWidth = 2.6;
      g.beginPath(); g.ellipse(p.x, p.y + 8 * p.s, rad, rad * 0.34, 0, 0, 7); g.stroke();
    }
    g.fillStyle = 'rgba(255,236,180,.9)';
    g.beginPath(); g.arc(p.x, p.y - 14 * p.s, 3 * p.s, 0, 7); g.fill();
  }
  const label = floodPaidText(r);
  g.font = 'bold 15px Arial';
  const w = g.measureText(label).width + 22, lx = rr.x - w - 8, ly = rr.y - 30;
  g.fillStyle = 'rgba(22,11,4,.88)';
  g.beginPath(); g.roundRect(lx, ly, w, 24, 6); g.fill();
  g.strokeStyle = surge ? '#ff8a2a' : INK.gold; g.lineWidth = surge ? 2.4 : 1.6; g.stroke();
  text(g, label, lx + 11, ly + 17, 15, surge ? '#ffb35c' : INK.gold, 'left');
}
