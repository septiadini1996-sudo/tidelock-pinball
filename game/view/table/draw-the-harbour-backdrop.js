// Night harbour behind the table: sky, rooftops, lit windows.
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
