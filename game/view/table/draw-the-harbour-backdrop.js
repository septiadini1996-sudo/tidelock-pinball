import { INK } from '../ink/harbour-ink-palette.js';
import { building } from './draw-a-rooftop-building.js';
import { lamp } from '../ink/draw-a-glowing-lamp.js';
function stringLights(g, w) {
  g.strokeStyle = 'rgba(255,201,61,.45)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(60, 96); g.quadraticCurveTo(w / 2, 150, w - 60, 96); g.stroke();
  for (let i = 1; i < 16; i += 1) {
    const t = i / 16;
    lamp(g, 60 + (w - 120) * t, 102 + Math.sin(t * Math.PI) * 32, 3.4, i % 2 ? INK.ember : INK.tide, .8);
  }
}
export function drawBackdrop(g, w, h, dim = 0) {
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#100830'); sky.addColorStop(.5, '#1d0f4a');
  sky.addColorStop(.82, '#33160c'); sky.addColorStop(1, '#180a04');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  stringLights(g, w);
  building(g, 118, 58, 118, 300, 3); building(g, w - 236, 58, 118, 300, 11);
  if (dim) { g.fillStyle = `rgba(2,6,18,${dim})`; g.fillRect(0, 0, w, h); }
}
