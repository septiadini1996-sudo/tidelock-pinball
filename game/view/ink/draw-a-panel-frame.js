// The framed panel: deep teal paper, gold edge, optional title.
import { INK } from './harbour-ink-palette.js';
import { roundBox } from './draw-a-filled-box.js';
import { text } from './write-one-line-of-text.js';
export function panel(g, x, y, w, h, title, titleColour = INK.gold) {
  roundBox(g, x, y, w, h, 10, 'rgba(4,32,52,0.94)', INK.panelEdge, 2);
  if (title) text(g, title, x + w / 2, y + 22, 15, titleColour, 'center');
}
export function panelTitle(g, s, x, y, colour = INK.gold) {
  text(g, s, x, y, 15, colour, 'center');
}
