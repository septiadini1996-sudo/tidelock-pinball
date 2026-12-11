import { INK } from '../ink/harbour-ink-palette.js';
import { text } from '../ink/write-one-line-of-text.js';
import { fmt } from '../ink/format-a-score-with-commas.js';
import { bankValue } from '../hud/draw-the-hold-panel.js';
export function litShots(r) {
  const rows = [];
  if (r.tide >= 100 && r.gateTimer > 0) rows.push(['GOLD LANE', 150000 * r.quay.jackpotX, INK.gold]);
  rows.push(['FERRY RAMP', bankValue(r), INK.tide]);
  const lit = Object.values(r.letters).filter(Boolean).length;
  rows.push([`TIDE WORD ${lit}/4`, 2500 * (r.tide >= 100 ? 3 : r.tide >= 50 ? 2 : 1), INK.ember]);
  if (r.ballNumber <= 3 && r.hold > 0 && r.tide < 100) rows.push(['SKILL SHOT', 10000, INK.tide]);
  return rows.slice(0, 3);
}
export function drawLitShots(g, r, x, y, w) {
  text(g, 'LIT NOW', x, y, 14, INK.gold, 'left');
  litShots(r).forEach(([name, value, colour], i) => {
    const ry = y + 22 + i * 21;
    g.fillStyle = colour; g.beginPath(); g.arc(x + 7, ry, 6, 0, Math.PI * 2); g.fill();
    text(g, name, x + 22, ry, 16, INK.cream, 'left');
    text(g, fmt(value), x + w, ry, 16, INK.cream, 'right');
  });
}
