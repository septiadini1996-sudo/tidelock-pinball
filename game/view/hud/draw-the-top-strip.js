// Slim top strip: name, ball, tide state and tier, nothing else.
import { INK } from '../ink/harbour-ink-palette.js';
import { box } from '../ink/draw-a-filled-box.js';
import { text } from '../ink/write-one-line-of-text.js';
import { tideTier } from '../../tide.js';
export function drawTopStrip(g, rules, w) {
  box(g, 0, 0, w, 46, '#041c2e');
  box(g, 0, 46, w, 2, INK.panelEdge);
  text(g, 'EMBERTIDE', 18, 24, 22, INK.gold, 'left');
  text(g, `BALL ${rules.ballNumber} OF ${rules.ballsTotal}`, 190, 24, 16, INK.muted, 'left');
  const tier = tideTier(rules);
  g.fillStyle = tier.color;
  g.beginPath();
  g.arc(w / 2 - 52, 24, 7, 0, Math.PI * 2);
  g.fill();
  text(g, tier.label, w / 2 - 38, 24, 17, tier.color, 'left');
  text(g, `TIER x${tier.mult}`, w - 24, 24, 17, INK.cream, 'right');
}
