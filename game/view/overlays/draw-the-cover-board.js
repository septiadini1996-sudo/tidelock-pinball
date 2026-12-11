// Cover: the name, the stakes in one line, how to play.
import { INK } from '../ink/harbour-ink-palette.js';
import { roundBox } from '../ink/draw-a-filled-box.js';
import { text } from '../ink/write-one-line-of-text.js';
import { drawFerryShip } from '../ferry/draw-the-last-ferry-ship.js';
export const STAKE = 'Lit shots fill the tide. The gate pours gold.';
export function coverOverlay() {
  return (g, _t, world) => {
    const w = g.canvas.width;
    roundBox(g, w / 2 - 360, 120, 720, 440, 16, 'rgba(4,28,46,0.96)', INK.panelEdge, 3);
    text(g, 'EMBERTIDE', w / 2, 190, 72, INK.gold, 'center');
    text(g, STAKE, w / 2, 242, 24, INK.cream, 'center');
    drawFerryShip(g, w / 2, 372, 0.92);
    text(g, 'Bank the hold on the ferry ramp — or ride the tide', w / 2, 452, 20, INK.muted, 'center');
    text(g, 'and shoot the gold lane when the furnace gate opens.', w / 2, 480, 20, INK.muted, 'center');
    text(g, 'SPACE / TAP TO PLAY · Z M FLIP · SPACE PLUNGE', w / 2, 526, 18, INK.tide, 'center');
    if (world.rules.best > 0) {
      text(g, `BEST ${world.rules.best.toLocaleString('en-US')}`, w / 2, 300, 18, INK.muted, 'center');
    }
  };
}
