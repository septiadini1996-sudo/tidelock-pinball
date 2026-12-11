import { INK } from '../ink/harbour-ink-palette.js';
import { roundBox } from '../ink/draw-a-filled-box.js';
import { text } from '../ink/write-one-line-of-text.js';
import { fmt } from '../ink/format-a-score-with-commas.js';
import { marksBalance } from '../../meta.js';
export const LEDGER_ROWS = [
  { id: 'lamplight', name: 'LAMPLIGHT', note: 'Lane lamps stay lit between balls', y0: 300, y1: 380 },
  { id: 'kickback', name: 'SECOND KICKBACK', note: 'Outlane kickback carries two uses', y0: 392, y1: 472 },
  { id: 'gilded', name: 'GILDED HOLD', note: 'Banked hold pays a gilded bonus', y0: 484, y1: 564 },
];
export function endOverlay(board) {
  return (g, _t, world) => {
    const w = g.canvas.width, rules = world.rules, cx = w / 2;
    roundBox(g, cx - 390, 96, 780, 528, 16, 'rgba(4,28,46,0.97)', INK.panelEdge, 3);
    text(g, 'GAME OVER', cx, 146, 44, INK.gold, 'center');
    text(g, `SCORE ${fmt(rules.score)} · MARKS ${marksBalance(rules)} TO SPEND`, cx, 190, 20, INK.cream, 'center');
    (board || []).slice(0, 5).forEach((row, i) => {
      text(g, `${i + 1}. ${row.name}`, cx - 320, 228 + i * 26, 17, row.you ? INK.gold : INK.muted, 'left');
      text(g, fmt(row.score), cx + 320, 228 + i * 26, 17, INK.cream, 'right');
    });
    LEDGER_ROWS.forEach((row) => {
      const owned = rules.meta.upgrades[row.id];
      roundBox(g, cx - 340, row.y0, 680, 80, 10, owned ? '#123524' : '#06283d', INK.panelEdge, 2);
      text(g, row.name, cx - 310, row.y0 + 28, 22, owned ? INK.good : '#ffffff', 'left');
      text(g, owned ? 'OWNED' : row.note, cx - 310, row.y0 + 56, 16, INK.muted, 'left');
    });
  };
}
