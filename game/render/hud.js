// EMBERTIDE HUD assembly: top strip, NOW line, footer, chip,
// banner, callouts, shot index and proof panels.
import {
  drawNowLine, drawTopStrip,
} from './hud/top-strip-and-now-line.js';
import { drawFooter } from './hud/footer-catalogue-strip.js';
import {
  drawCentreBanner, drawFormulaChip,
} from './hud/formula-chip-and-banner.js';
import {
  drawCallouts, drawShotIndex,
} from './hud/portrait-callouts-and-shot-index.js';
import {
  drawActionCallout, drawProofPanels,
} from './hud/action-callout-and-proof-panels.js';

export function createHud(surface) {
  const { ctx, text } = surface;
  return {
    drawHud: (rules) => drawTopStrip(ctx, text, rules),
    drawNowLine: (rules) => drawNowLine(ctx, text, rules),
    drawFooter: (screen) => drawFooter(ctx, text, screen),
    drawChip: (rules) => drawFormulaChip(ctx, text, rules),
    drawBanner: (rules) => drawCentreBanner(ctx, text, rules),
    drawCallouts: (rules) => drawCallouts(ctx, text, rules),
    drawShotIndex: () => drawShotIndex(ctx, text),
    drawActionCallout: (rules) => drawActionCallout(ctx, text, rules),
    drawProofPanels: (rules) => drawProofPanels(ctx, text, rules),
  };
}
