// Cargo manifest: 48 pieces in 12 kinds, marks stamped as they load.
import { INK } from '../ink/harbour-ink-palette.js';
import { roundBox } from '../ink/draw-a-filled-box.js';
import { text } from '../ink/write-one-line-of-text.js';
import { manifestProgress } from '../../meta.js';
export function manifestOverlay() {
  return (g, _t, world) => {
    const w = g.canvas.width;
    const progress = manifestProgress(world.rules.meta.career);
    roundBox(g, w / 2 - 430, 104, 860, 512, 16, 'rgba(4,28,46,0.97)', INK.panelEdge, 3);
    text(g, 'CARGO MANIFEST', w / 2, 152, 40, INK.gold, 'center');
    text(g, `${progress.piecesGot}/48 pieces · ${progress.marksGot}/144 marks`,
      w / 2, 192, 20, INK.cream, 'center');
    progress.categories.forEach((cat, i) => {
      const x = w / 2 - 400 + (i % 3) * 272;
      const y = 232 + Math.floor(i / 3) * 92;
      roundBox(g, x, y, 256, 80, 8, '#06283d', INK.panelEdge, 1);
      text(g, cat.name, x + 128, y + 24, 17, INK.cream, 'center');
      text(g, `${cat.got}/4 pieces · ${cat.marksGot}/12 marks`, x + 128, y + 52, 15, INK.muted, 'center');
    });
  };
}
