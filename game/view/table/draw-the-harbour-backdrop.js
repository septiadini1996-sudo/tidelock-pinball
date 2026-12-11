import { INK } from '../ink/harbour-ink-palette.js';
import { building } from './draw-a-rooftop-building.js';
import { lamp } from '../ink/draw-a-glowing-lamp.js';
function stringLights(g, w, x0, y0, sag, count, size, flip) {
  g.strokeStyle = 'rgba(255,201,61,0.45)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(x0, y0);
  g.quadraticCurveTo(w / 2, y0 + sag, w - x0, y0); g.stroke();
  for (let i = 1; i < count; i += 1) {
    const t = i / count;
    lamp(g, x0 + (w - 2 * x0) * t, y0 + 6 + Math.sin(t * Math.PI) * (sag - 22),
      size, (i % 2) === flip ? INK.ember : INK.tide, 0.8);
  }
}
export function drawBackdrop(g, w, h, dim = 0) {
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#160b38'); sky.addColorStop(0.55, '#1d0f4a');
  sky.addColorStop(1, '#2a1408');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,243,207,0.8)';
  for (let i = 0; i < 70; i += 1) {
    const s = i % 5 === 0 ? 3 : 2;
    g.fillRect((i * 173) % w, 12 + ((i * 97) % 150), s, s);
  }
  lamp(g, w / 2 - 330, 66, 16, '#ffe9b0', 0.85);
  for (const [dx, dy, r, c] of [[0, 0, 15, '#fff3cf'], [8, -6, 13, '#1d0f4a']]) {
    g.fillStyle = c;
    g.beginPath(); g.arc(w / 2 - 330 + dx, 66 + dy, r, 0, Math.PI * 2); g.fill();
  }
  stringLights(g, w, 60, 96, 54, 16, 3.4, 1);
  stringLights(g, w, 150, 128, 50, 13, 2.8, 0);
  building(g, 118, 58, 118, 300, 3);
  building(g, w - 236, 58, 118, 300, 11);
  building(g, 30, 150, 84, 330, 7);
  building(g, w - 114, 150, 84, 330, 5);
  lamp(g, 150, 92, 4, INK.gold, 0.6);
  lamp(g, w - 150, 92, 4, INK.gold, 0.6);
  if (dim > 0) { g.fillStyle = `rgba(2,6,18,${dim})`; g.fillRect(0, 0, w, h); }
}
