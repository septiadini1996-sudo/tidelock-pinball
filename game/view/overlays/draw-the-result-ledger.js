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
  const progress = manifestProgress(r.meta.career), cx = x + w / 2;
  panel(g, x, y, w, h);
  text(g, 'EMBERTIDE', cx, y + 36, 38, INK.gold, 'center');
  text(g, 'Beat Capt. Voss before the last ferry.', cx, y + 66, 14, INK.cream, 'center');
  box(g, x + 16, y + 84, w - 32, 104, '#160b04', '#7a4a1e', 2);
  text(g, `AHEAD OF CAPT. AURELIA VOSS ${fmt(r.score - 212400)}`, cx, y + 104, 12, INK.muted, 'center');
  drawDotScore(g, r.score, cx, y + 142, 7.2);
  text(g, `QUAY ${r.quay.quayNo} · CONTRACTS ${r.quay.contracts}/6 · HONOURS ${r.quay.honours.toString(2).split(1).length - 1}/12 · JACKPOT x${r.quay.jackpotX}`, cx, y + 178, 13, INK.gold, 'center');
  text(g, `BALL ${r.ballNumber} OF 3`, x + 58, y + 216, 15, INK.cream, 'center');
  text(g, `NIGHT ${r.meta.night} OF 5`, cx, y + 216, 15, INK.cream, 'center');
  text(g, 'EMBERMASTER', x + w - 66, y + 216, 15, INK.gold, 'center');
  const stats = [[`${progress.piecesGot}/48`, 'PIECES LOADED'], [`${progress.marksGot} OF 144`, 'MARKS STAMPED'],
    [`${r.meta.passengersTonight}`, 'PASSENGERS TONIGHT'], [`${r.meta.passengersTotal}`, 'SOULS ALL NIGHTS']];
  stats.forEach(([value, label], i) => statBox(g, x + 16 + (i % 2) * (w / 2 - 8),
    y + 240 + Math.floor(i / 2) * 88, w / 2 - 24, value, label));
  roundBox(g, x + 16, y + 416, w - 32, 76, 8, '#2a1a08', INK.panelEdge, 2);
  text(g, "CAPTAIN'S LOG", x + 30, y + 436, 14, INK.gold, 'left');
  text(g, `Floodline paid ${fmt(r.floodPaid)} on ${r.floodShots} flooded shots.`, x + 30, y + 458, 13, INK.cream, 'left');
  text(g, `${aboardCount(r.lastFerry)} of 12 sailed; the rest kept the quay.`, x + 30, y + 478, 13, INK.cream, 'left');
}
