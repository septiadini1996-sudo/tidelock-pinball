import { INK } from '../ink/harbour-ink-palette.js';
import { building } from './draw-a-rooftop-building.js';
import { lamp } from '../ink/draw-a-glowing-lamp.js';
function stringLights(g, w, x0, y0, sag, count, size, flip) {
  g.strokeStyle = 'rgba(255,201,61,.45)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(x0, y0);
  g.quadraticCurveTo(w / 2, y0 + sag, w - x0, y0); g.stroke();
  for (let i = 1; i < count; i += 1) {
    const t = i / count;
    lamp(g, x0 + (w - 2 * x0) * t, y0 + 6 + Math.sin(t * Math.PI) * (sag - 22),
      size, (i % 2) === flip ? INK.ember : INK.tide, .8);
  }
}
export function drawBackdrop(g, w, h, dim = 0) {
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#100830'); sky.addColorStop(.5, '#1d0f4a');
  sky.addColorStop(.82, '#33160c'); sky.addColorStop(1, '#180a04');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff3cf'; g.beginPath();
  g.arc(w / 2 - 330, 66, 16, 0, 7); g.fill();
  g.fillStyle = '#1d0f4a'; g.beginPath();
  g.arc(w / 2 - 321, 60, 14, 0, 7); g.fill();
  stringLights(g, w, 60, 96, 54, 16, 3.4, 1);
  building(g, 118, 58, 118, 300, 3); building(g, w - 236, 58, 118, 300, 11);
  building(g, 30, 150, 84, 330, 7); building(g, w - 114, 150, 84, 330, 5);
  if (dim > 0) { g.fillStyle = `rgba(2,6,18,${dim})`; g.fillRect(0, 0, w, h); }
}
