import { INK } from '../ink/harbour-ink-palette.js';
import { figure, figureLabel } from '../ink/draw-a-quay-figure.js';
import { text } from '../ink/write-one-line-of-text.js';
const CREW = [
  ['THE HARBOURMASTER', 238, 268, 1.15, '#173d5c', '#1b2a3a', false],
  ['THE FERRYMAN', 92, 612, 1.25, '#173d5c', '#1b2a3a', true],
  ['THE LAMPLIGHTER', 1010, 612, 1.25, '#0e5a6d', '#123524', true],
];
export function drawCrew(g, armsUp = false) {
  for (const [name, x, y, s, coat, hat, cheers] of CREW) {
    figure(g, x, y, s, coat, hat, cheers && armsUp);
    figureLabel(g, name, x, y + 24);
    text(g, name, x, y + 24, 12, INK.cream, 'center');
  }
}
