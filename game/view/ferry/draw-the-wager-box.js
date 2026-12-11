// The wager: hold staked, bonus now, everything at risk.
import { INK } from '../ink/harbour-ink-palette.js';
import { text } from '../ink/write-one-line-of-text.js';
import { fmt } from '../ink/format-a-score-with-commas.js';
import { ferryWager } from '../../ferry.js';
export function drawWagerBox(g, ferry, cx, y) {
  const wager = ferryWager(ferry);
  text(g, 'HOLD WAGERED', cx, y, 13, INK.muted, 'center');
  text(g, fmt(wager.hold), cx, y + 30, 30, '#ffffff', 'center');
  text(g, 'BONUS NOW', cx, y + 62, 13, INK.muted, 'center');
  text(g, fmt(wager.bonus), cx, y + 92, 30, INK.gold, 'center');
  text(g, `AT RISK ${fmt(wager.atRisk)}`, cx, y + 120, 13, INK.bad, 'center');
}
