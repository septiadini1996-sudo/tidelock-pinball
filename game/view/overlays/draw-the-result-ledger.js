import { INK } from '../ink/harbour-ink-palette.js';
import { box, roundBox } from '../ink/draw-a-filled-box.js';
import { panel } from '../ink/draw-a-panel-frame.js';
import { text } from '../ink/write-one-line-of-text.js';
import { fmt } from '../ink/format-a-score-with-commas.js';
import { drawDotScore } from '../ink/draw-a-dot-matrix-score.js';
import { manifestProgress } from '../../meta.js';
import { aboardCount } from '../../ferry.js';
import { statBox } from './draw-a-result-stat-box.js';
export function drawResultLedger(g, r, x, y, w, h) {
  const progress = manifestProgress(r.meta.career);
  panel(g, x, y, w, h);
  text(g, 'EMBERTIDE', x + w / 2, y + 36, 38, INK.gold, 'center');
  text(g, 'Lit shots fill the tide. The gate pours gold.', x + w / 2, y + 66, 14, INK.cream, 'center');
  box(g, x + 16, y + 84, w - 32, 104, '#160b04', '#7a4a1e', 2);
  text(g, `AHEAD OF CAPT. AURELIA VOSS ${fmt(371803)}`, x + w / 2, y + 104, 12, INK.muted, 'center');
  drawDotScore(g, r.score, x + w / 2, y + 142, 7.2);
  text(g, `QUAY ${r.quay.quayNo} · WAREHOUSE ${r.quay.damage}/5 · JACKPOT x${r.quay.jackpotX}`,
    x + w / 2, y + 178, 15, INK.gold, 'center');
  text(g, `BALL ${r.ballNumber} OF 3`, x + 58, y + 216, 15, INK.cream, 'center');
  text(g, `NIGHT ${r.meta.night} OF 5`, x + w / 2, y + 216, 15, INK.cream, 'center');
  text(g, 'EMBERMASTER', x + w - 66, y + 216, 15, INK.gold, 'center');
  statBox(g, x + 16, y + 240, w / 2 - 24, `${progress.piecesGot}/48`, 'PIECES LOADED');
  statBox(g, x + w / 2 + 8, y + 240, w / 2 - 24, `${progress.marksGot} OF 144`, 'MARKS STAMPED');
  statBox(g, x + 16, y + 328, w / 2 - 24, `${r.meta.passengersTonight}`, 'PASSENGERS TONIGHT');
  statBox(g, x + w / 2 + 8, y + 328, w / 2 - 24, `${r.meta.passengersTotal}`, 'SOULS ALL NIGHTS');
  roundBox(g, x + 16, y + 416, w - 32, 76, 8, '#2a1a08', INK.panelEdge, 2);
  text(g, "CAPTAIN'S LOG", x + 30, y + 436, 14, INK.gold, 'left');
  text(g, `Night ${r.meta.night}. The tide ran molten at 0:41.`, x + 30, y + 458, 13, INK.cream, 'left');
  text(g, `${aboardCount(r.lastFerry)} of 12 sailed; the rest kept the quay.`, x + 30, y + 478, 13, INK.cream, 'left');
}
