// The NOW line: one sentence saying what the next shot is worth.
import { INK } from '../ink/harbour-ink-palette.js';
import { box } from '../ink/draw-a-filled-box.js';
import { text } from '../ink/write-one-line-of-text.js';
import { statusLine } from '../../rules.js';
export function drawNowLine(g, rules, w) {
  box(g, 0, 48, w, 30, 'rgba(4,24,40,0.92)');
  text(g, `NOW: ${statusLine(rules)}`, 18, 64, 16, INK.tide, 'left');
}
