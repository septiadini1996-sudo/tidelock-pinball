// One result stat: a big number over its plain label.
import { INK } from '../ink/harbour-ink-palette.js';
import { roundBox } from '../ink/draw-a-filled-box.js';
import { text } from '../ink/write-one-line-of-text.js';
export function statBox(g, x, y, w, big, small) {
  roundBox(g, x, y, w, 76, 8, '#2a1a08', INK.panelEdge, 2);
  text(g, big, x + w / 2, y + 30, 34, INK.gold, 'center');
  text(g, small, x + w / 2, y + 60, 13, INK.cream, 'center');
}
