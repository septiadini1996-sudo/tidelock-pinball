import { INK } from '../ink/harbour-ink-palette.js';
import { box } from '../ink/draw-a-filled-box.js';
import { fitText } from '../ink/write-one-line-of-text.js';
import { footerStrip } from '../../table.js';
export function drawFooter(g, w, h) {
  box(g, 0, h - 34, w, 34, '#041c2e');
  box(g, 0, h - 36, w, 2, INK.panelEdge);
  fitText(g, footerStrip(), w / 2, h - 17, w - 24, 12, INK.gold);
}
