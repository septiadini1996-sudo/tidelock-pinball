// One rooftop building with lit windows, seeded so it never flickers.
import { box } from '../ink/draw-a-filled-box.js';
export function building(g, x, y, w, h, seed) {
  box(g, x, y, w, h, '#0a1626');
  for (let r = 0; r < Math.floor(h / 26); r += 1) {
    for (let c = 0; c < Math.floor(w / 24); c += 1) {
      if ((seed + r * 7 + c * 13) % 3 !== 0) {
        box(g, x + 8 + c * 24, y + 10 + r * 26, 9, 12, 'rgba(255,190,90,0.75)');
      }
    }
  }
}
