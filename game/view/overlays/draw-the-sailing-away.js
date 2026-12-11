// The last ferry sails away under a violet sky, lamps on the water.
import { INK } from '../ink/harbour-ink-palette.js';
import { box, roundBox } from '../ink/draw-a-filled-box.js';
import { fitText, text } from '../ink/write-one-line-of-text.js';
import { drawFerryShip } from '../ferry/draw-the-last-ferry-ship.js';
import { aboardCount } from '../../ferry.js';
export function drawSailingAway(g, rules, x, y, w, h) {
  const sky = g.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#160b38');
  sky.addColorStop(0.62, '#24105e');
  sky.addColorStop(1, '#0a1e3a');
  box(g, x, y, w, h, sky, INK.panelEdge, 2);
  for (let i = 0; i < 7; i += 1) {
    box(g, x + 18 + i * 44, y + 120 - (i % 3) * 26, 34, 150, '#0a1626');
  }
  drawFerryShip(g, x + w / 2, y + 300, 0.62);
  g.strokeStyle = 'rgba(120,200,255,0.55)';
  g.lineWidth = 2;
  for (let r = 0; r < 6; r += 1) {
    g.beginPath();
    for (let px = x + 14; px < x + w - 14; px += 18) {
      const py = y + 368 + r * 26 + Math.sin(px / 34 + r * 1.7) * 4;
      if (px === x + 14) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.stroke();
  }
  roundBox(g, x + 14, y + h - 92, w - 28, 78, 9, 'rgba(4,28,46,0.94)', INK.panelEdge, 2);
  fitText(g, `THE LAST FERRY SAILS — ${aboardCount(rules.lastFerry)} OF 12 ABOARD`,
    x + w / 2, y + h - 64, w - 44, 16, INK.cream);
  text(g, 'PLAY AGAIN · SPACE', x + w / 2, y + h - 36, 15, INK.tide, 'center');
}
