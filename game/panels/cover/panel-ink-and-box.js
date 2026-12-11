// Panel ink shared by cover, orders and ledger boards: the
// dark harbour box with a gold rule, and word wrapping.
import { INK, fmt } from '../../render/palette/harbour-ink-colours.js';
import { FONT, STAGE } from '../../render/palette.js';
import { NAMED_SHOTS } from '../../table.js';
import {
  UPGRADES, manifestProgress, nightTarget,
} from '../../meta.js';

export {
  INK as e, fmt as t, FONT as o, STAGE as l, NAMED_SHOTS as a,
  UPGRADES as s, manifestProgress as E, nightTarget as f,
};

export const SHADE = 'rgba(20,14,8,0.55)';
export const SHADE_SOFT = 'rgba(20,14,8,0.22)';
export const BOARD = '#33200e';
export const BRASS = '#b98a2e';
export const MUTED = '#a79a85';

export function wrap(text, maxChars) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    if ((line + ' ' + word).trim().length > maxChars && line) {
      lines.push(line.trim());
      line = word;
    } else {
      line += ' ' + word;
    }
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

export function box(ctx, x, y, width, height) {
  ctx.fillStyle = STAGE.hud === 'G' ? 'rgba(13,34,51,0.96)' : 'rgba(36,21,5,0.94)';
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = INK.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, width, height);
}
