import { INK } from '../ink/harbour-ink-palette.js';
import { building } from './draw-a-rooftop-building.js';
import { lamp } from '../ink/draw-a-glowing-lamp.js';
export function drawBackdrop(g, w, h, dim = 0) {
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#160b38');
  sky.addColorStop(0.55, '#1d0f4a');
  sky.addColorStop(1, '#2a1408');
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,243,207,0.8)';
  for (let i = 0; i < 70; i += 1) {
    const s = i % 5 === 0 ? 3 : 2;
    g.fillRect((i * 173) % w, 12 + ((i * 97) % 150), s, s);
  }
  lamp(g, w / 2 - 330, 66, 16, '#ffe9b0', 0.85);
  for (const [dx, dy, r, c] of [[0, 0, 15, '#fff3cf'], [8, -6, 13, '#1d0f4a']]) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(w / 2 - 330 + dx, 66 + dy, r, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = 'rgba(255,201,61,0.5)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(60, 96);
  g.quadraticCurveTo(w / 2, 150, w - 60, 96);
  g.stroke();
  for (let i = 1; i < 16; i += 1) {
    const t = i / 16;
    lamp(g, 60 + (w - 120) * t, 102 + Math.sin(t * Math.PI) * 27,
      3.4, i % 2 ? INK.ember : INK.tide, 0.8);
  }
  g.strokeStyle = 'rgba(255,201,61,0.35)';
  g.beginPath();
  g.moveTo(150, 128);
  g.quadraticCurveTo(w / 2, 178, w - 150, 128);
  g.stroke();
  for (let i = 1; i < 13; i += 1) {
    const t = i / 13;
    lamp(g, 150 + (w - 300) * t, 134 + Math.sin(t * Math.PI) * 24,
      2.8, i % 2 ? INK.tide : INK.ember, 0.75);
  }
  building(g, 118, 58, 118, 300, 3);
  building(g, w - 236, 58, 118, 300, 11);
  building(g, 30, 150, 84, 330, 7);
  building(g, w - 114, 150, 84, 330, 5);
  lamp(g, 150, 92, 4, INK.gold, 0.6);
  lamp(g, w - 150, 92, 4, INK.gold, 0.6);
  if (dim > 0) {
    g.fillStyle = `rgba(2,6,18,${dim})`;
    g.fillRect(0, 0, w, h);
  }
}
