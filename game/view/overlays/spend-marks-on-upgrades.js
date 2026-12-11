// End-of-game ledger: spend marks on three permanent upgrades.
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
    const w = g.canvas.width;
    const rules = world.rules;
    roundBox(g, w / 2 - 390, 96, 780, 528, 16, 'rgba(4,28,46,0.97)', INK.panelEdge, 3);
    text(g, 'GAME OVER', w / 2, 146, 44, INK.gold, 'center');
    text(g, `SCORE ${fmt(rules.score)} · MARKS ${marksBalance(rules)} TO SPEND`,
      w / 2, 190, 20, INK.cream, 'center');
    (board || []).slice(0, 5).forEach((row, i) => {
      text(g, `${i + 1}. ${row.name}`, w / 2 - 320, 228 + i * 26, 17,
        row.you ? INK.gold : INK.muted, 'left');
      text(g, fmt(row.score), w / 2 + 320, 228 + i * 26, 17, INK.cream, 'right');
    });
    LEDGER_ROWS.forEach((row) => {
      const owned = rules.meta.upgrades[row.id];
      roundBox(g, w / 2 - 340, row.y0, 680, 80, 10, owned ? '#123524' : '#06283d', INK.panelEdge, 2);
      text(g, row.name, w / 2 - 310, row.y0 + 28, 22, owned ? INK.good : '#ffffff', 'left');
      text(g, owned ? 'OWNED' : row.note, w / 2 - 310, row.y0 + 56, 16, INK.muted, 'left');
    });
  };
}
