// Top strip and NOW line. In landscape the giant score panel
// and hold panel carry score and hold, so the strip stays slim:
// title, ball, tide tier. Portrait keeps every number.
import { statusLine, tideMult, tideTier } from '../../rules.js';
import { INK, STAGE, VIEW, fmt } from '../palette.js';

export function stripColour() {
  return STAGE.hud === 'G' ? '#0d2233' : INK.panel;
}

export function fillBand(ctx, y, height, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(0, y, VIEW.width, height);
}

export function goldRule(ctx, y) {
  fillBand(ctx, y, 2, INK.gold);
}

export function drawTopStrip(ctx, text, rules) {
  fillBand(ctx, 0, VIEW.hud, stripColour());
  goldRule(ctx, VIEW.hud - 2);
  const midY = VIEW.hud / 2;
  const tier = tideTier(rules);
  const items = STAGE.landscape
    ? [
      ['EMBERTIDE', 12, 19, INK.gold, 'left', 800],
      [`BALL ${Math.min(rules.ballNumber, 3)} OF 3`, 176, 13, INK.cream],
      [tier.label, 578, 12.5, tier.color, 'left', 700],
      [`TIER x${tideMult(rules)}`, 916, 13, INK.cream, 'left', 700],
    ]
    : [
      ['EMBERTIDE', 12, 19, INK.gold, 'left', 800],
      [`BALL ${Math.min(rules.ballNumber, 3)} OF 3`, 116, 12.5, INK.cream],
      [`SCORE ${fmt(rules.score)}`, 200, 14, INK.cream, 'left', 700],
      [tier.label, 364, 11, tier.color, 'left', 700],
      [`HOLD ${fmt(rules.hold)}`, 470, 13.5, rules.hold > 0 ? INK.amber : INK.muted, 'left', 700],
      [`TIER x${tideMult(rules)}`, 576, 12.5, INK.cream, 'left', 700],
      [`HI ${fmt(Math.max(rules.best, rules.score))}`, 708, 11, INK.muted, 'right'],
    ];
  const dotX = STAGE.landscape ? 566 : 352;
  for (const [label, x, size, colour, align, weight] of items) {
    if (label === tier.label) {
      ctx.beginPath();
      ctx.arc(dotX, midY, 6, 0, 2 * Math.PI);
      ctx.fillStyle = tier.color;
      ctx.fill();
    }
    text(label, x, midY, size, colour, align, weight);
  }
}

export function drawNowLine(ctx, text, rules) {
  fillBand(
    ctx, VIEW.hud, 26,
    STAGE.hud === 'G' ? 'rgba(13,34,51,0.92)' : 'rgba(36,21,5,0.88)',
  );
  text(`NOW: ${statusLine(rules)}`, 12, VIEW.hud + 13, 13, INK.cyan, 'left', 700);
}
