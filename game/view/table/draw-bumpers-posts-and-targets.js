import { INK } from '../ink/harbour-ink-palette.js';
import { lamp } from '../ink/draw-a-glowing-lamp.js';
import { project } from './project-table-to-screen.js';
function ellipse(g, x, y, rx, ry, fill, stroke) {
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 3; g.stroke(); }
}
export const impactRing = (hot) => (hot > 0 ? 1.35 + (1 - Math.min(1, hot)) * 1.7 : 0);
export function drawCircles(g, circles, flash) {
  for (const c of circles) {
    const p = project(c.x, c.y), r = c.r * p.s * 1.3;
    if (c.kind === 'bumper') {
      const hot = (flash && flash[c.id]) || 0, cap = c.id === 'bumperB' ? INK.tide : INK.ember;
      lamp(g, p.x, p.y - r * .4, r * .85, cap, .5);
      ellipse(g, p.x + 10, p.y + r * .95, r * 1.45, r * .46, 'rgba(0,0,10,.58)');
      ellipse(g, p.x + 4, p.y + r * .72, r * 1.3, r * .52, '#160b04', INK.gold);
      const body = g.createLinearGradient(p.x - r, 0, p.x + r, 0);
      body.addColorStop(0, '#0d0630'); body.addColorStop(.3, cap); body.addColorStop(.52, '#fff3cf');
      body.addColorStop(.72, cap); body.addColorStop(1, '#1c0648');
      g.beginPath(); g.moveTo(p.x - r * 1.08, p.y - r * .62); g.lineTo(p.x - r * 1.2, p.y + r * .5);
      g.ellipse(p.x, p.y + r * .5, r * 1.2, r * .54, 0, Math.PI, 0, true);
      g.lineTo(p.x + r * 1.08, p.y - r * .62); g.closePath(); g.fillStyle = body; g.fill();
      ellipse(g, p.x, p.y + r * .5, r * 1.2, r * .54, null, INK.gold);
      ellipse(g, p.x, p.y - r * .62, r * 1.1, r * .6, hot > .2 ? '#fff' : cap, INK.cream);
      ellipse(g, p.x - r * .14, p.y - r * .86, r * .68, r * .4, '#ffe9b0');
      lamp(g, p.x, p.y - r * .9, r * .2, cap, .95);
      if (hot > 0) for (const k of [1, .72]) {
        g.globalAlpha = hot * (k === 1 ? .8 : .45); g.strokeStyle = k === 1 ? '#fff3cf' : cap; g.lineWidth = 3.5 * k;
        g.beginPath(); g.ellipse(p.x, p.y - r * .3, r * impactRing(hot) * k, r * impactRing(hot) * .52 * k, 0, 0, 7);
        g.stroke(); g.globalAlpha = 1;
      }
    } else if (c.kind === 'target') {
      for (const [dx, dy, fill] of [[.12, -.2, 'rgba(0,0,10,.5)'], [.14, -.5, '#241105'], [0, -.72, c.id === 'targetA' ? INK.bad : INK.tide]]) {
        g.fillStyle = fill; g.beginPath(); g.roundRect(p.x - r * .82 + r * dx, p.y + r * dy - r, r * 1.64, r * 2.2, 4); g.fill();
      }
      g.strokeStyle = INK.cream; g.lineWidth = 2; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(p.x - r * .62, p.y - r * 1.58, r * .24, r * 1.8);
    } else {
      ellipse(g, p.x + 6, p.y + r * .72, r * 1.4, r * .54, 'rgba(0,0,10,.55)');
      ellipse(g, p.x, p.y + r * .22, r * 1.34, r * .88, '#7a4a10', INK.gold);
      ellipse(g, p.x, p.y - r * .12, r * 1.3, r * .85, '#c9962e', INK.cream);
      ellipse(g, p.x - r * .12, p.y - r * .46, r * .82, r * .48, '#ffe9b0');
      ellipse(g, p.x - r * .3, p.y - r * .58, r * .34, r * .18, 'rgba(255,255,255,.9)');
      lamp(g, p.x, p.y - r * .52, r * .44, INK.gold, .65);
    }
  }
}
