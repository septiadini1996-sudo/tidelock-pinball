// Aboard on the left, waiting and the wager on the right.
import { INK } from '../ink/harbour-ink-palette.js';
import { panel } from '../ink/draw-a-panel-frame.js';
import { text } from '../ink/write-one-line-of-text.js';
import { fmt } from '../ink/format-a-score-with-commas.js';
import { FERRY_ROSTER, aboardCount, boardingLeft } from '../../ferry.js';
import { drawWagerBox } from './draw-the-wager-box.js';
export function drawFerryPanels(g, rules) {
  const ferry = rules.lastFerry;
  const aboard = aboardCount(ferry);
  const left = Math.max(0, Math.ceil(boardingLeft(ferry)));
  panel(g, 8, 92, 168, 486);
  text(g, 'ABOARD', 92, 116, 15, INK.tide, 'center');
  text(g, `${aboard} OF 12`, 92, 150, 36, '#ffffff', 'center');
  FERRY_ROSTER.slice(0, aboard).forEach((soul, i) => {
    text(g, `✓ ${soul.role}`, 24, 196 + i * 30, 14, INK.cream, 'left');
  });
  const next = FERRY_ROSTER[aboard];
  if (next) {
    text(g, 'NEXT ABOARD', 92, 512, 13, INK.muted, 'center');
    text(g, next.role, 92, 538, 16, INK.gold, 'center');
  }
  panel(g, 1104, 92, 168, 486);
  text(g, `0:${String(left).padStart(2, '0')}`, 1188, 128, 42, '#ffffff', 'center');
  text(g, 'DRAIN SAILS HER EARLY', 1188, 160, 12, INK.bad, 'center');
  text(g, `WAITING ${12 - aboard}`, 1188, 192, 15, INK.gold, 'center');
  FERRY_ROSTER.slice(aboard).forEach((soul, i) => {
    text(g, `○ ${soul.role}`, 1120, 224 + i * 28, 13, INK.cream, 'left');
  });
  drawWagerBox(g, ferry, 1188, 224 + (12 - aboard) * 28 + 18);
}
