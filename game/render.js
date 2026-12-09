// Renderer — gen3d generation. The table is now a true WebGL scene
// (game/render3d/: gl core, procedural textures, scene built from the
// frozen table data, two cameras) while the HUD strip, NOW line,
// formula chip, banner and the panels.js overlays stay screen-space
// 2D on a transparent canvas stacked over the WebGL canvas — same
// text, same positions, same readability contract as the 2D build.
// This file keeps the old module API (createRenderer / VIEW / SCREEN /
// INK / fmt) so game.js, panels.js and shots.js are unchanged.

import { VIEW, SCREEN, INK, FONT } from './render/palette.js';
import { createHud } from './render/hud.js';
import { createScene3D } from './render3d/render3d.js';

export { VIEW, SCREEN, INK, fmt } from './render/palette.js';

export function createRenderer(canvas) {
  const scene = createScene3D(canvas);

  const overlay = document.createElement('canvas');
  overlay.width = VIEW.width;
  overlay.height = VIEW.height;
  overlay.style.position = 'fixed';
  overlay.style.pointerEvents = 'none';
  overlay.style.zIndex = '5';
  document.body.appendChild(overlay);
  const ctx = overlay.getContext('2d');

  function text(str, x, y, size, color, align = 'left', weight = 600) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  const hud = createHud({ ctx, text });

  function draw(G) {
    const rect = canvas.getBoundingClientRect();
    overlay.style.left = `${rect.left}px`;
    overlay.style.top = `${rect.top}px`;
    overlay.style.width = `${rect.width}px`;
    overlay.style.height = `${rect.height}px`;
    scene.draw(G);
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    hud.drawHud(G.rules);
    hud.drawNowLine(G.rules);
    if (G.screen === SCREEN.PLAY) {
      hud.drawChip(G.rules);
      hud.drawBanner(G.rules);
    }
    if (G.overlay) G.overlay(ctx, text, G);
    hud.drawFooter(G.screen);
  }

  return { draw, text };
}
