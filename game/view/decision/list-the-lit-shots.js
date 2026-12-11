// Lit now: the shots currently paying, with their prices.
import { INK } from '../ink/harbour-ink-palette.js';
import { text } from '../ink/write-one-line-of-text.js';
import { fmt } from '../ink/format-a-score-with-commas.js';
import { bankValue } from '../hud/draw-the-hold-panel.js';
export function litShots(rules) {
  const rows = [];
  if (rules.tide >= 100 && rules.gateTimer > 0) rows.push(['GOLD LANE', 150000, INK.gold]);
  rows.push(['FERRY RAMP', bankValue(rules), INK.tide]);
  const lit = Object.values(rules.letters).filter(Boolean).length;
  rows.push([`TIDE WORD ${lit}/4`, 2500 * (rules.tide >= 100 ? 3 : rules.tide >= 50 ? 2 : 1), INK.ember]);
  if (rules.ballNumber <= 3 && rules.hold > 0 && rules.tide < 100) {
    rows.push(['SKILL SHOT', 10000, INK.tide]);
  }
  return rows.slice(0, 3);
}
export function drawLitShots(g, rules, x, y, w) {
  text(g, 'LIT NOW', x, y, 14, INK.gold, 'left');
  litShots(rules).forEach(([name, value, colour], i) => {
    const ry = y + 24 + i * 24;
    g.fillStyle = colour;
    g.beginPath();
    g.arc(x + 7, ry, 6, 0, Math.PI * 2);
    g.fill();
    text(g, name, x + 22, ry, 16, INK.cream, 'left');
    text(g, fmt(value), x + w, ry, 16, INK.cream, 'right');
  });
}
