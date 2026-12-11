import { INK } from '../ink/harbour-ink-palette.js';
import { box } from '../ink/draw-a-filled-box.js';
import { panel } from '../ink/draw-a-panel-frame.js';
import { text } from '../ink/write-one-line-of-text.js';
import { tideTier } from '../../tide.js';
export function drawTidePanel(g, rules, x, y) {
  const tier = tideTier(rules);
  panel(g, x, y, 168, 196, 'EMBER TIDE');
  text(g, `${Math.round(rules.tide)}%`, x + 84, y + 76, 52, INK.tide, 'center');
  text(g, `${tier.label} · TIER x${tier.mult}`, x + 84, y + 112, 16, INK.cream, 'center');
  box(g, x + 18, y + 128, 132, 12, '#12304a');
  const grad = g.createLinearGradient(x + 18, 0, x + 150, 0);
  grad.addColorStop(0, INK.tide);
  grad.addColorStop(1, INK.emberHot);
  box(g, x + 18, y + 128, 132 * Math.min(1, rules.tide / 100), 12, grad);
  const note = rules.tide >= 100
    ? `GATE CLOSES ${Math.max(0, rules.gateTimer).toFixed(1)}s`
    : 'FULL TIDE OPENS GATE';
  text(g, note, x + 84, y + 164, 14, INK.muted, 'center');
  text(g, `JACKPOT x${rules.quay.jackpotX} · QUAY ${rules.quay.quayNo}`,
    x + 84, y + 184, 13, INK.gold, 'center');
}
