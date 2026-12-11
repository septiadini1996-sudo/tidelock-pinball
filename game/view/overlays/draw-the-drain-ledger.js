// Drain ledger: what the ball banked, kept and drifted away.
import { INK } from '../ink/harbour-ink-palette.js';
import { roundBox } from '../ink/draw-a-filled-box.js';
import { text } from '../ink/write-one-line-of-text.js';
import { fmt } from '../ink/format-a-score-with-commas.js';
export function drainOverlay(entry) {
  return (g) => {
    const w = g.canvas.width;
    roundBox(g, w / 2 - 300, 210, 600, 280, 14, 'rgba(4,28,46,0.96)', INK.panelEdge, 3);
    text(g, entry.where || 'DRAIN', w / 2, 262, 34, INK.bad, 'center');
    const rows = [
      ['BANKED THIS BALL', entry.banked],
      ['HOLD AT DRAIN', entry.hold],
      ['KEPT (10%)', entry.kept],
      ['DRIFTED AWAY', entry.drifted],
      ['TIDE WORD BONUS', entry.wordBonus],
    ];
    rows.forEach(([label, value], i) => {
      const y = 312 + i * 34;
      text(g, label, w / 2 - 250, y, 18, INK.muted, 'left');
      text(g, fmt(value || 0), w / 2 + 250, y, 20, INK.cream, 'right');
    });
  };
}
