import { INK } from '../ink/harbour-ink-palette.js';
import { building } from './draw-a-rooftop-building.js';
import { lamp } from '../ink/draw-a-glowing-lamp.js';
function stringLights(g, w, x0, y0, sag, count, size, flip) {
  g.strokeStyle = 'rgba(255,201,61,.45)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(w / 2, y0 + sag, w - x0, y0); g.stroke();
  for (let i = 1; i < count; i += 1) {
    const t = i / count;
    lamp(g, x0 + (w - 2 * x0) * t, y0 + 6 + Math.sin(t * Math.PI) * (sag - 22),
      size, (i % 2) === flip ? INK.ember : INK.tide, .8);
  }
}
function farSkyline(g, w, base, colour, seed) {
  g.fillStyle = colour;
  for (let i = 0; i < 18; i += 1) {
    const bw = 46 + ((i * 37 + seed) % 54); const bh = 70 + ((i * 61 + seed * 3) % 150);
    const x = i * (w / 17) - 20;
    g.fillRect(x, base - bh, bw, bh); g.beginPath();
    g.moveTo(x - 4, base - bh); g.lineTo(x + bw / 2, base - bh - 22);
    g.lineTo(x + bw + 4, base - bh); g.closePath(); g.fill();
  }
}
export function drawBackdrop(g, w, h, dim = 0) {
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#100830'); sky.addColorStop(.5, '#1d0f4a');
  sky.addColorStop(.82, '#33160c'); sky.addColorStop(1, '#180a04');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,243,207,.85)';
  for (let i = 0; i < 90; i += 1) {
    g.globalAlpha = .35 + (i % 5) * .14;
    g.fillRect((i * 173) % w, 10 + ((i * 97) % 170), i % 7 ? 2 : 3, i % 7 ? 2 : 3);
  }
  g.globalAlpha = 1; lamp(g, w / 2 - 330, 66, 30, '#ffe9b0', .5);
  for (const [dx, dy, r, c] of [[0, 0, 16, '#fff3cf'], [9, -6, 14, '#1d0f4a']]) {
    g.fillStyle = c; g.beginPath(); g.arc(w / 2 - 330 + dx, 66 + dy, r, 0, Math.PI * 2); g.fill();
  }
  farSkyline(g, w, 470, 'rgba(12,6,40,.82)', 17);
  stringLights(g, w, 60, 96, 54, 16, 3.4, 1);
  stringLights(g, w, 150, 128, 50, 13, 2.8, 0);
  building(g, 118, 58, 118, 300, 3); building(g, w - 236, 58, 118, 300, 11);
  building(g, 30, 150, 84, 330, 7); building(g, w - 114, 150, 84, 330, 5);
  if (dim > 0) { g.fillStyle = `rgba(2,6,18,${dim})`; g.fillRect(0, 0, w, h); }
}
