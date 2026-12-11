// Catalogue footer: the whole game counted in one strip.
import { INK } from '../ink/harbour-ink-palette.js';
import { box } from '../ink/draw-a-filled-box.js';
import { text } from '../ink/write-one-line-of-text.js';
import { footerStrip } from '../../table.js';
export function drawFooter(g, w, h) {
  box(g, 0, h - 34, w, 34, '#041c2e');
  box(g, 0, h - 36, w, 2, INK.panelEdge);
  text(g, footerStrip(), 18, h - 17, 13, INK.gold, 'left');
  text(g, 'FLIP · PLUNGE · NUDGE', w - 18, h - 17, 14, INK.muted, 'right');
}
