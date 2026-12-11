// EMBERTIDE giant score panel, top right: the rival to beat, the
// dot-matrix score, the payment formula, and the three quay
// choices priced side by side. This replaces the old bottom strip;
// the decision lives where the eye lands first.
import { fmt } from '../render/palette.js';
import { quayChoices, bankValue, goldLaneValue } from './bank-ride-or-drain-choices.js';
import { drawDotScore } from './dot-matrix-score-digits.js';
import { RIVAL_NAME, RIVAL_SCORE, rivalGapLine } from './rival-target-and-gap.js';
import { drawLitShots } from './lit-shots-compact-list.js';
import { modeLine } from './mode-and-order-line.js';

export const PANEL_X = 958;
export const PANEL_Y = 94;
export const PANEL_W = 314;
export const PANEL_H = 478;

function panelShell(ctx) {
  const grad = ctx.createLinearGradient(0, PANEL_Y, 0, PANEL_Y + PANEL_H);
  grad.addColorStop(0, '#16344a');
  grad.addColorStop(0.14, '#122a3e');
  grad.addColorStop(1, '#0d2233');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(PANEL_X, PANEL_Y, PANEL_W, PANEL_H, 10);
  ctx.fill();
  ctx.strokeStyle = '#B8893A';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function formulaLine(rules) {
  if (rules.gateTimer > 0) {
    return `GOLD LANE 50,000 x3 = ${fmt(goldLaneValue(rules))} INTO HOLD`;
  }
  if (rules.hold > 0) {
    const mult = rules.cargoArmed ? ' x1.5' : '';
    return `BANK ${fmt(bankValue(rules))} = HOLD ${fmt(rules.hold)}${mult}`;
  }
  return 'FULL TIDE: GOLD LANE 50,000 x3 = 150,000';
}

function drawChoices(ctx, text, rules, x, y, width) {
  text('QUAY DECISION — WEIGH ALL THREE', x, y, 12, '#ffd257', 'left', 800);
  quayChoices(rules).forEach((choice, i) => {
    const rowY = y + 16 + i * 52;
    ctx.fillStyle = choice.hot ? 'rgba(201,36,8,0.85)' : 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.roundRect(x - 6, rowY, width + 12, 46, 7);
    ctx.fill();
    if (choice.hot) {
      ctx.strokeStyle = '#FFD36B';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    text(choice.label, x, rowY + 15, 14, choice.hot ? '#FFF6E0' : '#f5ead2', 'left', 800);
    text(fmt(choice.value), x + width, rowY + 15, 17, '#FFD36B', 'right', 800);
    text(choice.fact, x, rowY + 34, 11.5, choice.hot ? '#ffe9b0' : '#a79a85', 'left', 700);
  });
  return y + 16 + 3 * 52;
}

export function drawGiantScorePanel(ctx, text, rules, litNames) {
  panelShell(ctx);
  const x = PANEL_X + 16;
  const width = PANEL_W - 32;
  const cx = PANEL_X + PANEL_W / 2;
  text(`TO BEAT ${RIVAL_NAME}  ${fmt(RIVAL_SCORE)}`, cx, PANEL_Y + 24, 14.5, '#ffb340', 'center', 800);
  const scoreText = fmt(rules.score);
  const pitch = Math.min(8.4, 282 / (scoreText.length * 6 - 1));
  drawDotScore(ctx, scoreText, cx, PANEL_Y + 44, pitch, '#ffb340', 'rgba(255,179,64,0.14)');
  text(rivalGapLine(rules, fmt), cx, PANEL_Y + 122, 13, '#f5ead2', 'center', 800);
  text(formulaLine(rules), cx, PANEL_Y + 144, 13.5, '#2ee6c8', 'center', 800);
  const afterChoices = drawChoices(ctx, text, rules, x, PANEL_Y + 168, width);
  const afterLit = drawLitShots(ctx, text, rules, litNames, x, afterChoices + 8, width, fmt);
  const mode = modeLine(rules);
  text(mode.name, x, afterLit + 6, 15, '#2ee6c8', 'left', 800);
  text(mode.fact, x + width, afterLit + 6, 11.5, '#f5ead2', 'right', 700);
}
