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
  function draw(w) {
    const width = VIEW.width; const h = VIEW.height;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== h) canvas.height = h;
    const shake = w.devices.shake || 0;
    g.save();
    if (shake > 0) g.translate(Math.sin(w.rules.now * 90) * shake * .4, 0);
    drawTable(g, w, width, h); g.restore();
    drawTopStrip(g, w.rules, width); drawNowLine(g, w.rules, width);
    const ferry = w.rules.lastFerry;
    const boarding = ferry && ferry.phase !== FERRY.IDLE && ferry.phase !== FERRY.RESULT;
    if (w.screen === SCREEN.PLAY && !w.overlay) {
      if (boarding && STAGE.landscape) drawBoarding(g, w.rules, width, h);
      else if (STAGE.landscape) slimPlayPanels()(g, null, w);
      else { drawBanner(g, w.rules.banner, width); drawCompactPlayerPanel(g, w.rules, width, h); }
    }
    if (w.overlay) w.overlay(g, null, w);
    drawFooter(g, width, h);
  }
  return { draw, text: null };
}
