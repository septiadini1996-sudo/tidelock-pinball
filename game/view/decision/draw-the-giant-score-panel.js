// Giant score-and-decision panel: rival target, dot-matrix score,
// the formula, and bank / ride / drain priced side by side.
import { INK } from '../ink/harbour-ink-palette.js';
import { box, roundBox } from '../ink/draw-a-filled-box.js';
import { panel } from '../ink/draw-a-panel-frame.js';
import { fitText, text } from '../ink/write-one-line-of-text.js';
import { fmt } from '../ink/format-a-score-with-commas.js';
import { drawDotScore } from '../ink/draw-a-dot-matrix-score.js';
import { bankValue } from '../hud/draw-the-hold-panel.js';
import { threeChoices } from './weigh-the-three-choices.js';
import { drawLitShots } from './list-the-lit-shots.js';
import { drawChoiceRow } from './draw-one-choice-row.js';
export const PANEL_X = 958;
export const PANEL_Y = 92;
export const PANEL_W = 314;
export function drawGiantScorePanel(g, rules) {
  const x = PANEL_X;
  const y = PANEL_Y;
  const w = PANEL_W;
  panel(g, x, y, w, 506);
  text(g, `TO BEAT CAPT. AURELIA VOSS ${fmt(212400)}`, x + w / 2, y + 24, 15, INK.gold, 'center');
  box(g, x + 14, y + 40, w - 28, 84, '#160b04', '#7a4a1e', 2);
  drawDotScore(g, rules.score, x + w / 2, y + 82, 7.4);
  const gap = 212400 - rules.score;
  text(g, gap > 0 ? `${fmt(gap)} BEHIND VOSS` : `${fmt(-gap)} AHEAD OF VOSS`,
    x + w / 2, y + 142, 16, INK.cream, 'center');
  const gateOpen = rules.tide >= 100 && rules.gateTimer > 0;
  const formula = gateOpen
    ? 'GOLD LANE 50,000 x3 = 150,000 INTO HOLD'
    : `BANK ${fmt(bankValue(rules))} = HOLD ${fmt(rules.hold)} x${rules.cargoArmed ? '1.5' : '1'}`;
  fitText(g, formula, x + w / 2, y + 166, w - 24, 16, INK.tide);
  text(g, 'QUAY DECISION — WEIGH ALL THREE', x + w / 2, y + 192, 14, INK.gold, 'center');
  threeChoices(rules).forEach((choice, i) => {
    drawChoiceRow(g, choice, x + 12, y + 206 + i * 58, w - 24);
  });
  drawLitShots(g, rules, x + 22, y + 388, w - 44);
  const mode = gateOpen ? 'FURNACE GATE OPEN' : (rules.order || 'RAISE THE TIDE');
  text(g, mode, x + 22, y + 490, 15, INK.tide, 'left');
  text(g, gateOpen ? `CLOSES IN ${rules.gateTimer.toFixed(1)}s` : 'NEXT BANK PAYS x1.5',
    x + w - 22, y + 490, 12, INK.muted, 'right');
}
