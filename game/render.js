// Renderer — gen3d generation. The table is now a true WebGL scene
// (game/render3d/: gl core, procedural textures, scene built from the
// frozen table data, two cameras) while the HUD strip, NOW line,
// formula chip, banner and the panels.js overlays stay screen-space
// 2D on a transparent canvas stacked over the WebGL canvas — same
// text, same positions, same readability contract as the 2D build.
// This file keeps the old module API (createRenderer / VIEW / SCREEN /
// INK / fmt) so game.js, panels.js and shots.js are unchanged.

import { VIEW, SCREEN, INK, FONT, STAGE } from './render/palette.js';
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
      // On the landscape dossier stage the side columns carry the
      // callout facts and the shot index (G.sidePanels, staged by
      // shots.js); the portrait strips stay portrait-only.
      if (!STAGE.landscape) hud.drawCallouts(G.rules);
      // The attack layer (shot index, big action callout, jackpot
      // proof panels, numbered badges) belongs to the clean play
      // frames only — never under a staged overlay panel.
      if (!G.overlay) {
        if (STAGE.landscape) {
          if (G.sidePanels) G.sidePanels(ctx, text, G);
        } else {
          hud.drawShotIndex();
        }
        hud.drawActionCallout(G.rules);
        hud.drawProofPanels(G.rules);
        if (G.__badges) {
          for (const b of G.__badges) {
            ctx.beginPath();
            ctx.arc(b.x, b.y, 17.5, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,210,87,0.22)';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(b.x, b.y, 14, 0, Math.PI * 2);
            ctx.fillStyle = '#241505';
            ctx.fill();
            ctx.strokeStyle = INK.gold;
            ctx.lineWidth = 3.2;
            ctx.stroke();
            text(`${b.n}`, b.x, b.y + 0.5, 13, INK.gold, 'center', 800);
          }
        }
      }
    }
    // Crew name labels: the 3D renderer projects the harbour crew
    // figures' head positions into screen space each frame.
    if (G.__crewLabels) {
      for (const l of G.__crewLabels) {
        ctx.font = `700 11px ${FONT}`;
        const w = ctx.measureText(l.name).width + 12;
        // Keep the whole plate on the canvas: a head projected near
        // an edge (the Ferryman in the end frame's left viewport)
        // would otherwise push its plate off-frame.
        const px = Math.min(Math.max(l.x, w / 2 + 4), VIEW.width - w / 2 - 4);
        ctx.fillStyle = 'rgba(16,11,6,0.82)';
        ctx.fillRect(px - w / 2, l.y - 10, w, 20);
        text(l.name, px, l.y, 11, INK.cream, 'center', 700);
      }
    }
    if (G.overlay) G.overlay(ctx, text, G);
    hud.drawFooter(G.screen);
  }

  return { draw, text };
}
