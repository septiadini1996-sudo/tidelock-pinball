// Slim play panels: tide and hold left, giant decision right.
import { drawTidePanel } from './draw-the-ember-tide-panel.js';
import { drawHoldPanel } from './draw-the-hold-panel.js';
import { drawGiantScorePanel } from '../decision/draw-the-giant-score-panel.js';
export function slimPlayPanels() {
  return (g, _t, world) => {
    drawTidePanel(g, world.rules, 8, 92);
    drawHoldPanel(g, world.rules, 8, 302);
    drawGiantScorePanel(g, world.rules);
  };
}
