// Renderer — gen3d generation. The table is now a true WebGL scene
// (game/render3d/: gl core, procedural textures, scene built from the
// frozen table data, two cameras) while the HUD strip, NOW line,
// formula chip, banner and the panels.js overlays stay screen-space
// 2D on a transparent canvas stacked over the WebGL canvas — same
// text, same positions, same readability contract as the 2D build.
// This file keeps the old module API (createRenderer / VIEW / SCREEN /
// INK / fmt) so game.js, panels.js and shots.js are unchanged.

import { VIEW, SCREEN, INK, FONT, STAGE } from './render/palette.js';
import { NAMED_SHOTS } from './table.js';
import {
  createHud,
} from './render/hud.js';
import { insertLampColors, litShotNames } from './render/hudvariant.js';
import { createScene3D } from './render3d/render3d.js';
import { drawLastFerry } from './render/ferryview.js';
import {
  FERRY,
} from './ferry.js';

export { VIEW, SCREEN, INK, fmt }
  from './render/palette.js';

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

  // Floor insert lamps (Task 6): chevron arrows embedded in the
  // playfield at each shot's projected anchor, tip pointing at
  // the shot. Unlit inserts are dark amber; lit inserts burn
  // their LIT SHOTS panel ink with a glow and a cream core, and
  // a dark outline keeps them readable over ember veins and
  // liquid gold alike. Pure overlay paint — no colliders.
  const INSERT_SHOTS = new Set([
    'T-LANE', 'I-LANE', 'D-LANE', 'E-LANE',
    'FERRY RAMP', 'GOLD LANE', 'BALL LOCK',
  ]);
  function drawInsertArrow(x, y, angle, ink, lit) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    if (lit) {
      const glow = ctx.createRadialGradient(0, 4, 2, 0, 4, 40);
      glow.addColorStop(0, ink === '#FF7A2E' ? 'rgba(255,122,46,0.55)' : 'rgba(63,224,197,0.55)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 4, 40, 0, Math.PI * 2);
      ctx.fill();
    }
    // Flattened chevron, as if set into the floorboards.
    ctx.beginPath();
    ctx.moveTo(0, -19);
    ctx.lineTo(16, 8);
    ctx.lineTo(6, 8);
    ctx.lineTo(6, 19);
    ctx.lineTo(-6, 19);
    ctx.lineTo(-6, 8);
    ctx.lineTo(-16, 8);
    ctx.closePath();
    ctx.fillStyle = lit ? ink : '#6B4A1E';
    ctx.fill();
    ctx.strokeStyle = '#1A120C';
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.stroke();
    if (lit) {
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(8, 4);
      ctx.lineTo(0, 1);
      ctx.lineTo(-8, 4);
      ctx.closePath();
      ctx.fillStyle = '#fff3c4';
      ctx.fill();
    }
    ctx.restore();
  }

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
      // Under the HUD variants the slim panels carry their own
      // formula banner and translucent jackpot overlay; the old
      // chip/banner/callout/proof layer stands down.
      if (!STAGE.hud) {
        hud.drawChip(G.rules);
        hud.drawBanner(G.rules);
      }
      // On the landscape dossier stage the side columns carry the
      // callout facts and the shot index (G.sidePanels, staged by
      // shots.js); the portrait strips stay portrait-only.
      if (!STAGE.landscape) hud.drawCallouts(G.rules);
      // The attack layer (shot index, big action callout, jackpot
      // proof panels, numbered badges) belongs to the clean play
      // frames only — never under a staged overlay panel.
      if (!G.overlay) {
        if (STAGE.hud && G.__badges) {
          // Spec points 2+6: no numbered shot index on the
          // gameplay screen — lit shots burn teal/violet halos
          // at their anchors instead.
          const lit = litShotNames(G.rules);
          for (const b of G.__badges) {
            const name = NAMED_SHOTS[b.n - 1];
            if (!lit.has(name) || INSERT_SHOTS.has(name)) continue;
            const disciplined = ['F', 'G'].includes(STAGE.hud);
            const violet = b.n % 2 === 0 && !disciplined;
            const emberHalo = disciplined && b.n % 2 === 0;
            ctx.beginPath();
            ctx.arc(b.x, b.y, 26, 0, Math.PI * 2);
            ctx.fillStyle = violet ? 'rgba(183,140,255,0.28)'
              : emberHalo ? 'rgba(255,122,46,0.30)' : 'rgba(46,230,200,0.28)';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(b.x, b.y, 17, 0, Math.PI * 2);
            ctx.strokeStyle = violet ? '#b78cff'
              : emberHalo ? '#FF7A2E' : '#2ee6c8';
            ctx.lineWidth = 3.5;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(b.x, b.y, 6, 0, Math.PI * 2);
            ctx.fillStyle = '#fff3c4';
            ctx.fill();
          }
        } else if (G.__badges) {
          for (const b of G.__badges) {
            ctx.beginPath();
            const badgeOuter = 17.5;
            ctx.arc(b.x, b.y, badgeOuter, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,210,87,0.22)';
            ctx.fill();
            ctx.beginPath();
            const badgeInner = 14;
            ctx.arc(b.x, b.y, badgeInner, 0, Math.PI * 2);
            ctx.fillStyle = '#241505';
            ctx.fill();
            ctx.strokeStyle = INK.gold;
            const badgeRing = 3.2;
            ctx.lineWidth = badgeRing;
            ctx.stroke();
            const badgeLabel = `${b.n}`;
            text(badgeLabel, b.x, b.y + 0.5, 13, INK.gold, 'center', 800);
          }
        }
        // Panels paint after the halos/badges so panel text and
        // the jackpot overlay are never struck through by a ring.
        // THE LAST FERRY owns the frame while she boards: her
        // boards replace the slim panels, tide and ship included.
        const ferryLive = G.rules.lastFerry
          && G.rules.lastFerry.phase !== FERRY.IDLE
          && G.rules.lastFerry.phase !== FERRY.RESULT;
        if (ferryLive) {
          drawLastFerry(ctx, text, G);
        } else if (STAGE.landscape) {
          if (G.sidePanels) G.sidePanels(ctx, text, G);
        } else {
          hud.drawShotIndex();
        }
        // Insert arrows paint last among table marks so they stay
        // readable on every floor — blue, veined, or liquid gold.
        if (STAGE.hud && G.__insertAnchors) {
          const lampColors = insertLampColors(G.rules);
          for (const b of G.__insertAnchors) {
            const name = NAMED_SHOTS[b.n - 1];
            if (!INSERT_SHOTS.has(name)) continue;
            const ink = lampColors.get(name);
            const angle = name === 'GOLD LANE' ? 0.5
              : name === 'BALL LOCK' ? -0.4
                : name === 'FERRY RAMP' ? -0.25 : 0;
            const arrowInk = ink ? ink : '#6B4A1E';
            drawInsertArrow(b.x, b.y + 26, angle, arrowInk, !!ink);
          }
        }
        // Ghost Run (Task 7): Voss's ball, transparent teal with
        // a thin trail — readable against the player's solid
        // gold ball at a glance, never confused with it.
        if (G.__ghostScreen) {
          const gs = G.__ghostScreen;
          if (gs.trail.length > 1) {
            ctx.beginPath();
            gs.trail.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.strokeStyle = 'rgba(63,224,197,0.45)';
            ctx.lineWidth = 2;
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.arc(gs.x, gs.y, 17, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(63,224,197,0.35)';
          ctx.fill();
          ctx.strokeStyle = '#3FE0C5';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(gs.x - 5, gs.y - 6, 4, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,243,196,0.8)';
          ctx.fill();
          text('VOSS', gs.x, gs.y - 28, 11, '#3FE0C5', 'center', 800);
        }
        if (!STAGE.hud) {
          hud.drawActionCallout(G.rules);
          hud.drawProofPanels(G.rules);
        }
      }
    }
    // Variant A's result frame carries slim panels on the OVER
    // screen; variant B's manifest is the dossier overlay below.
    if (G.screen === SCREEN.OVER && STAGE.hud === 'A' && G.sidePanels) {
      G.sidePanels(ctx, text, G);
    }
    // Crew name labels: the 3D renderer projects the harbour crew
    // figures' head positions into screen space each frame.
    if (G.__crewLabels && !STAGE.hud) {
      for (const l of G.__crewLabels) {
        ctx.font = `700 11px ${FONT}`;
        const w = ctx.measureText(l.name).width + 12;
        // Keep the whole plate on the canvas: a head projected near
        // an edge (the Ferryman in the end frame's left viewport)
        // would otherwise push its plate off-frame.
        const px = Math.min(Math.max(l.x, w / 2 + 4), VIEW.width - w / 2 - 4);
        const platePaint = 'rgba(16,11,6,0.82)';
        ctx.fillStyle = platePaint;
        ctx.fillRect(px - w / 2, l.y - 10, w, 20);
        text(l.name, px, l.y, 11, INK.cream, 'center', 700);
      }
    }
    if (G.overlay) G.overlay(ctx, text, G);
    hud.drawFooter(G.screen);
  }

  return { draw, text };
}
