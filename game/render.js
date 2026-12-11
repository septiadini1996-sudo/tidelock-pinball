// EMBERTIDE renderer: WebGL table plus screen-space HUD overlay.
import { SCREEN, STAGE } from './render/palette.js';
import { createHud } from './render/hud.js';
import { createScene3D } from './render3d/render3d.js';
import { drawLastFerry } from './render/ferryview.js';
import { FERRY } from './ferry.js';
import { createOverlay } from './render/renderer/overlay-canvas-and-text.js';
import {
  drawCrewLabels, drawShotBadges,
} from './render/renderer/numbered-shot-badges.js';

export { INK, SCREEN, VIEW, fmt } from './render/palette.js';

export function createRenderer(glCanvas) {
  const scene = createScene3D(glCanvas);
  const overlay = createOverlay();
  const { ctx, text } = overlay;
  const hud = createHud({ ctx, text });
  function draw(world) {
    scene.draw(world);
    overlay.fitTo(glCanvas);
    hud.drawHud(world.rules);
    hud.drawNowLine(world.rules);
    if (world.screen === SCREEN.PLAY && !world.overlay) {
      if (!STAGE.hud) {
        hud.drawChip(world.rules);
        hud.drawBanner(world.rules);
      }
      if (!STAGE.landscape) hud.drawCallouts(world.rules);
      drawShotBadges(ctx, text, world);
      const ferry = world.rules.lastFerry;
      if (ferry && ferry.phase !== FERRY.IDLE && ferry.phase !== FERRY.RESULT) {
        drawLastFerry(ctx, text, world);
      } else if (STAGE.landscape) {
        if (world.sidePanels) world.sidePanels(ctx, text, world);
      } else {
        hud.drawShotIndex();
      }
      if (!STAGE.hud) {
        hud.drawActionCallout(world.rules);
        hud.drawProofPanels(world.rules);
      }
    }
    if (world.screen === SCREEN.OVER && STAGE.hud === 'A' && world.sidePanels) {
      world.sidePanels(ctx, text, world);
    }
    drawCrewLabels(ctx, text, world);
    if (world.overlay) world.overlay(ctx, text, world);
    hud.drawFooter(world.screen);
  }
  return { draw, text };
}
