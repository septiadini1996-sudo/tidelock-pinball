// Text with size, weight, colour and anchor in a single call.
import { FONT, INK } from './harbour-ink-palette.js';
export function text(g, s, x, y, size, colour = INK.cream, align = 'left', bold = true) {
  g.fillStyle = colour;
  g.font = `${bold ? '700 ' : ''}${size}px ${FONT}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(s, x, y);
}
export function fitText(g, s, x, y, maxW, size, colour, align = 'center') {
  let px = size;
  g.font = `700 ${px}px ${FONT}`;
  while (g.measureText(s).width > maxW && px > 9) {
    px -= 1;
    g.font = `700 ${px}px ${FONT}`;
  }
  text(g, s, x, y, px, colour, align);
  return px;
}
