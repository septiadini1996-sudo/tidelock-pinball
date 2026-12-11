// Boarding scene over the table: ship, clock, floater, banner.
import { INK } from '../ink/harbour-ink-palette.js';
import { roundBox } from '../ink/draw-a-filled-box.js';
import { text } from '../ink/write-one-line-of-text.js';
import { fmt } from '../ink/format-a-score-with-commas.js';
import { aboardCount, boardingLeft, ferryWager } from '../../ferry.js';
import { drawFerryShip } from './draw-the-last-ferry-ship.js';
import { drawFerryPanels } from './draw-aboard-and-waiting-panels.js';
import { drawBottomBanner } from '../hud/draw-a-moment-banner.js';
export function drawBoarding(g, rules, w, h) {
  const ferry = rules.lastFerry;
  const left = Math.max(0, Math.ceil(boardingLeft(ferry)));
  drawFerryPanels(g, rules);
  roundBox(g, w / 2 - 250, 88, 500, 46, 10, 'rgba(4,32,52,0.94)', INK.panelEdge, 2);
  text(g, `THE LAST FERRY — 0:${String(left).padStart(2, '0')}`, w / 2, 112, 28, INK.cream, 'center');
  drawFerryShip(g, w / 2, 238, 1.05);
  const floater = ferry.floaters && ferry.floaters[ferry.floaters.length - 1];
  if (floater) {
    roundBox(g, w / 2 - 150, 292, 300, 40, 8, 'rgba(4,32,52,0.92)', INK.gold, 2);
    text(g, floater.text, w / 2, 313, 20, INK.gold, 'center');
  }
  const wager = ferryWager(ferry);
  const more = 12 - aboardCount(ferry);
  drawBottomBanner(g, `${more} MORE IN ${left}s — ${fmt(wager.atRisk)} STILL ON THE QUAY`, w, h);
}
