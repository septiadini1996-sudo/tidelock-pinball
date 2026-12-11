// Passenger manifest: twelve souls, who sailed and who was left.
import { INK } from '../ink/harbour-ink-palette.js';
import { panel } from '../ink/draw-a-panel-frame.js';
import { roundBox } from '../ink/draw-a-filled-box.js';
import { text } from '../ink/write-one-line-of-text.js';
import { fmt } from '../ink/format-a-score-with-commas.js';
import { figure } from '../ink/draw-a-quay-figure.js';
import { FERRY_ROSTER, aboardCount } from '../../ferry.js';
const COATS = ['#7a4a1e', '#2e6b4f', '#8a6d1e', '#31597e', '#6e2a4a', '#2a6e6e',
  '#5c3a6e', '#31597e', '#6e3a2a', '#2e5c3a', '#7a2a2a', '#3a5c2e'];
const ICONS = ['✉', '◎', '△', '▭', '♪', '△', '▤', '◎', '⚓', '⚑', '🐟', '✉'];
export function drawPassengerManifest(g, rules, x, y, w, h) {
  const aboard = aboardCount(rules.lastFerry);
  panel(g, x, y, w, h);
  text(g, 'THE PASSENGER MANIFEST', x + w / 2, y + 34, 34, INK.gold, 'center');
  text(g, '12 souls booked on the last ferry · 4 pieces each', x + w / 2, y + 66, 16, INK.cream, 'center');
  FERRY_ROSTER.forEach((soul, i) => {
    const cx = x + 78 + (i % 4) * ((w - 120) / 3.4);
    const cy = y + 128 + Math.floor(i / 4) * 126;
    const sailed = i < aboard;
    g.globalAlpha = sailed ? 1 : 0.45;
    figure(g, cx, cy + 34, 0.95, COATS[i]);
    text(g, ICONS[i], cx + 34, cy + 8, 24, INK.gold, 'center');
    if (sailed) {
      roundBox(g, cx + 18, cy - 34, 52, 18, 4, '#0e7a5c', null);
      text(g, 'SAILED', cx + 44, cy - 25, 11, '#ffffff', 'center');
    }
    text(g, soul.name, cx, cy + 58, 15, '#ffffff', 'center');
    text(g, soul.role, cx, cy + 78, 12, INK.muted, 'center');
    g.globalAlpha = 1;
  });
  const bonus = rules.lastFerry.result ? rules.lastFerry.result.bonus : 0;
  roundBox(g, x + 18, y + h - 64, w - 36, 48, 9, '#a01808', INK.gold, 2);
  text(g, `${aboard}/12 SAILED — BONUS +${fmt(bonus)}`, x + w / 2, y + h - 40, 28, '#ffffff', 'center');
}
