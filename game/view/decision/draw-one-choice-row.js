// One priced choice row; the hot choice burns red.
import { INK } from '../ink/harbour-ink-palette.js';
import { roundBox } from '../ink/draw-a-filled-box.js';
import { text } from '../ink/write-one-line-of-text.js';
import { fmt } from '../ink/format-a-score-with-commas.js';
export function drawChoiceRow(g, choice, x, y, w) {
  if (choice.hot) roundBox(g, x, y, w, 52, 8, '#a01808', INK.gold, 2);
  text(g, `${choice.n} ${choice.title}`, x + 10, y + 16, 17, '#ffffff', 'left');
  text(g, fmt(choice.value), x + w - 10, y + 16, 18, '#ffffff', 'right');
  text(g, choice.note, x + 10, y + 38, 13, choice.hot ? INK.cream : INK.muted, 'left');
}
