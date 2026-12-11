import { SCREEN, STAGE, VIEW } from './render/palette.js';
import { FERRY } from './ferry.js';
import { drawTable } from './view/draw-the-whole-table.js';
import { drawTopStrip } from './view/hud/draw-the-top-strip.js';
import { drawNowLine } from './view/hud/draw-the-now-line.js';
import { drawFooter } from './view/hud/draw-the-catalogue-footer.js';
import { drawBanner } from './view/hud/draw-a-moment-banner.js';
import { slimPlayPanels } from './view/hud/slim-play-panels.js';
import { drawBoarding } from './view/ferry/draw-the-boarding-scene.js';
import { drawCompactPlayerPanel } from './view/decision/draw-compact-player-panel.js';
export { INK, SCREEN, VIEW, fmt } from './render/palette.js';
export function createRenderer(canvas) {
  const g = canvas.getContext('2d');
  function draw(world) {
    const w = VIEW.width;
    const h = VIEW.height;
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const shake = world.devices.shake || 0;
    g.save();
    if (shake > 0) g.translate(Math.sin(world.rules.now * 90) * shake * 0.4, 0);
    drawTable(g, world, w, h);
    g.restore();
    drawTopStrip(g, world.rules, w);
    drawNowLine(g, world.rules, w);
    const ferry = world.rules.lastFerry;
    const boarding = ferry && ferry.phase !== FERRY.IDLE && ferry.phase !== FERRY.RESULT;
    if (world.screen === SCREEN.PLAY && !world.overlay) {
      if (boarding && STAGE.landscape) drawBoarding(g, world.rules, w, h);
      else if (STAGE.landscape) slimPlayPanels()(g, null, world);
      else {
        drawBanner(g, world.rules.banner, w);
        drawCompactPlayerPanel(g, world.rules, w, h);
      }
    }
    if (world.overlay) world.overlay(g, null, world);
    drawFooter(g, w, h);
  }
  return { draw, text: null };
}
