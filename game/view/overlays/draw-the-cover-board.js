import { INK } from '../ink/harbour-ink-palette.js';
import { roundBox } from '../ink/draw-a-filled-box.js';
import { text } from '../ink/write-one-line-of-text.js';
import { drawFerryShip } from '../ferry/draw-the-last-ferry-ship.js';
export const STAKE = 'Lit shots fill the tide. The gate pours gold.';
export function coverOverlay() {
  return (g, _t, world) => {
    const w = g.canvas.width, cx = w / 2;
    roundBox(g, cx - 360, 120, 720, 440, 16, 'rgba(4,28,46,0.96)', INK.panelEdge, 3);
    text(g, 'EMBERTIDE', cx, 190, 72, INK.gold, 'center');
    text(g, STAKE, cx, 242, 24, INK.cream, 'center');
    drawFerryShip(g, cx, 372, 0.92);
    text(g, 'Flood the table, breach the warehouse, drop the bridge', cx, 452, 20, INK.muted, 'center');
    text(g, 'beat the rival in 60s — flooded shots pay half again.', cx, 480, 20, INK.muted, 'center');
    text(g, 'SPACE / TAP TO PLAY · Z M FLIP · SPACE PLUNGE', cx, 526, 18, INK.tide, 'center');
    if (world.rules.best > 0) text(g, `BEST ${world.rules.best.toLocaleString('en-US')}`, cx, 300, 18, INK.muted, 'center');
  };
}
