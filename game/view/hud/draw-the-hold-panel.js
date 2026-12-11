// In the hold: money at risk, what banking pays, what drain keeps.
import { INK } from '../ink/harbour-ink-palette.js';
import { panel } from '../ink/draw-a-panel-frame.js';
import { text } from '../ink/write-one-line-of-text.js';
import { fmt } from '../ink/format-a-score-with-commas.js';
export function bankValue(rules) {
  return Math.round(rules.hold * (rules.cargoArmed ? 1.5 : 1));
}
export function drawHoldPanel(g, rules, x, y) {
  panel(g, x, y, 168, 176, 'IN THE HOLD');
  text(g, fmt(rules.hold), x + 84, y + 72, 42, INK.gold, 'center');
  text(g, 'AT RISK', x + 84, y + 102, 15, INK.bad, 'center');
  text(g, `RAMP BANKS ${fmt(bankValue(rules))}`, x + 84, y + 130, 15, INK.cream, 'center');
  text(g, `DRAIN KEEPS ${fmt(rules.hold * 0.1)}`, x + 84, y + 152, 15, INK.muted, 'center');
}
