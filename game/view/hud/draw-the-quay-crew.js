// The three crew who run the quay, labelled where they stand.
import { INK } from '../ink/harbour-ink-palette.js';
import { figure, figureLabel } from '../ink/draw-a-quay-figure.js';
import { text } from '../ink/write-one-line-of-text.js';
export function drawCrew(g, armsUp = false) {
  figure(g, 238, 268, 1.15, '#173d5c');
  figureLabel(g, 'THE HARBOURMASTER', 238, 292);
  text(g, 'THE HARBOURMASTER', 238, 292, 12, INK.cream, 'center');
  figure(g, 92, 612, 1.25, '#173d5c', '#1b2a3a', armsUp);
  figureLabel(g, 'THE FERRYMAN', 92, 640);
  text(g, 'THE FERRYMAN', 92, 640, 12, INK.cream, 'center');
  figure(g, 1010, 612, 1.25, '#0e5a6d', '#123524', armsUp);
  figureLabel(g, 'THE LAMPLIGHTER', 1010, 640);
  text(g, 'THE LAMPLIGHTER', 1010, 640, 12, INK.cream, 'center');
}
