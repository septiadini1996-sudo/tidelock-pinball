// The cover board over the lit table: title, the one-sentence
// stake, and the tap-to-start line.
import { INK } from '../../render/palette/harbour-ink-colours.js';
import { box, wrap } from './panel-ink-and-box.js';
import { STAKE } from './three-furnace-orders.js';

export function coverOverlay() {
  return (ctx, text) => {
    ctx.fillStyle = 'rgba(20,14,8,0.30)';
    ctx.fillRect(0, 56, 720, 1174);
    box(ctx, 46, 104, 628, 222);
    text('EMBERTIDE', 360, 158, 56, INK.gold, 'center', 800);
    text('T H E · T I D E · R U N S · M O L T E N', 360, 200, 13, INK.muted, 'center', 700);
    wrap(STAKE, 48).forEach((line, i) => {
      text(line, 360, 232 + 23 * i, 15.5, INK.cream, 'center', 700);
    });
    text('TAP OR PRESS SPACE TO START', 360, 306, 16, INK.cyan, 'center', 800);
  };
}
