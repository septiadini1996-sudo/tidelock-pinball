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
import { createHud } from './render/hud.js';
import { litShotNames } from './render/hudvariant.js';
import { createScene3D } from './render3d/render3d.js';
import { boardingLeft, ferryBonus, ferryLost, lastFerryActive } from './lastFerry.js';
import { drawLastFerrySides } from './render/ferrysides.js';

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
            if (!lit.has(name)) continue;
            const violet = b.n % 2 === 0 && STAGE.hud !== 'F' && STAGE.hud !== 'G';
            ctx.beginPath();
            ctx.arc(b.x, b.y, 26, 0, Math.PI * 2);
            ctx.fillStyle = violet ? 'rgba(183,140,255,0.28)' : (STAGE.hud === 'F' || STAGE.hud === 'G') && b.n % 2 === 0 ? 'rgba(255,122,46,0.30)' : 'rgba(46,230,200,0.28)';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(b.x, b.y, 17, 0, Math.PI * 2);
            ctx.strokeStyle = violet ? '#b78cff' : (STAGE.hud === 'F' || STAGE.hud === 'G') && b.n % 2 === 0 ? '#FF7A2E' : '#2ee6c8';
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
        // Panels paint after the halos/badges so panel text and
        // the jackpot overlay are never struck through by a ring.
        if (STAGE.landscape) {
          if (G.sidePanels && !lastFerryActive(G.rules)) G.sidePanels(ctx, text, G);
        } else {
          hud.drawShotIndex();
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
        ctx.fillStyle = 'rgba(16,11,6,0.82)';
        ctx.fillRect(px - w / 2, l.y - 10, w, 20);
        text(l.name, px, l.y, 11, INK.cream, 'center', 700);
      }
    }
    // Variant I.2 result: the SAILED banner rides OVER the
    // manifest book, never struck through by its pennants.
    if (STAGE.hudI2 && G.screen === SCREEN.OVER) {
      if (G.overlay) G.overlay(ctx, text, G);
      drawLastFerryHud(G);
    } else {
      drawLastFerryHud(G);
      if (G.overlay) G.overlay(ctx, text, G);
    }
    hud.drawFooter(G.screen);
  }

  // THE LAST FERRY mode HUD: side panels stand down; one
  // countdown panel, the big top banner, and the live wager
  // formula along the foot — every number from mode state.
  function drawLastFerryHud(G) {
    const r = G.rules;
    const lf = r.lastFerry;
    if (!lastFerryActive(r)) return;
    const W2 = VIEW.width;
    const left = boardingLeft(lf);
    const clock = `0:${String(Math.ceil(left)).padStart(2, '0')}`;
    // Variant I.1: the side columns become the living dock
    // (roster boards, queue, crew) while she boards — drawn
    // first so the banners ride over their inner edges.
    const sides = STAGE.hudI1 && G.screen !== 'over'
      && (lf.phase === 'BOARDING' || lf.phase === 'RISING');
    if (sides) drawLastFerrySides(ctx, text, G);
    // Top banner. I.1 narrows and lifts it so the ferry's
    // hull, cabin and deck silhouettes read clear beneath it
    // instead of hiding behind the plate (variant I failure).
    // Variant I.2: the result banner drops below the top HUD
    // strip (I.1 struck through SCORE/TIER) and the boarding
    // banner narrows so the ferry reads clear beneath it.
    const bannerY = STAGE.hudI2 && G.screen === 'over' ? 40
      : G.screen === 'over' ? 10 : STAGE.hudI2 ? 44 : sides ? 50 : 56;
    const bannerW = STAGE.hudI2 ? 460 : sides ? 500 : 560;
    const bannerH = G.screen === 'over' ? (STAGE.hudI2 ? 36 : 50) : sides ? 44 : 48;
    ctx.fillStyle = 'rgba(13,34,51,0.97)';
    ctx.fillRect(W2 / 2 - bannerW / 2, bannerY, bannerW, bannerH);
    ctx.strokeStyle = '#FFD36B';
    ctx.lineWidth = 2;
    ctx.strokeRect(W2 / 2 - bannerW / 2, bannerY, bannerW, bannerH);
    const title = lf.phase === 'RESULT'
      ? `THE LAST FERRY SAILED — ${lf.boarded.length} OF 12 ABOARD`
      : lf.phase === 'DEPARTING' ? 'THE LAST FERRY SAILS'
        : `THE LAST FERRY — ${clock}`;
    text(title, W2 / 2, bannerY + bannerH / 2 + 1, G.screen === 'over' ? (STAGE.hudI2 ? 22 : 27) : 30, '#FFD36B', 'center', 800);
    if (lf.phase === 'BOARDING' || lf.phase === 'RISING') {
      // Countdown panel, the one panel the mode keeps. Under
      // I.1 the clock and wager live on the side boards, so
      // this floating panel stands down.
      if (!sides) {
        ctx.fillStyle = 'rgba(13,34,51,0.88)';
        ctx.fillRect(W2 - 208, 166, 184, 118);
        ctx.strokeStyle = '#3FE0C5';
        ctx.strokeRect(W2 - 208, 166, 184, 118);
        text(clock, W2 - 116, 204, 40, '#f5ead2', 'center', 800);
        text(`${lf.boarded.length} OF 12 ABOARD`, W2 - 116, 242, 15, '#3FE0C5', 'center', 700);
        text(lf.t < 10 && lf.phase === 'BOARDING' ? 'BALL SAVE LIVE' : 'DRAIN SAILS HER EARLY',
          W2 - 116, 266, 12, '#ffb340', 'center', 700);
      }
      // Wager formula banner, font 32, updated per passenger.
      // I.1 drops the formula banner to the foot and moves
      // the left-behind cost onto the waiting board, so the
      // foreground ball is no longer cut by the plate.
      const fy = sides ? VIEW.height - 96 : VIEW.height - 104;
      ctx.fillStyle = 'rgba(13,34,51,0.92)';
      ctx.fillRect(W2 / 2 - 430, fy, 860, 52);
      ctx.strokeStyle = '#FF7A2E';
      ctx.strokeRect(W2 / 2 - 430, fy, 860, 52);
      text(`${lf.boarded.length} PASSENGERS × HOLD ${lf.holdAtStart.toLocaleString('en-US')} = ${ferryBonus(r).toLocaleString('en-US')}`,
        W2 / 2, fy + 26, 32, '#f5ead2', 'center', 800);
      if (!sides) {
        text(`LEFT BEHIND COSTS ${ferryLost(r).toLocaleString('en-US')}`,
          W2 / 2, VIEW.height - 118, 15, '#ff9a5c', 'center', 700);
      }
    }
    if ((lf.phase === 'RESULT' || lf.phase === 'DEPARTING') && G.screen !== 'over') {
      text(`FERRY BONUS +${lf.bonus.toLocaleString('en-US')} · LEFT BEHIND −${lf.lost.toLocaleString('en-US')}`,
        W2 / 2, 152, 20, '#f5ead2', 'center', 800);
    }
    // Floating boarding lines projected from the deck.
    for (const ft of G.__ferryTexts || []) {
      ctx.globalAlpha = ft.alpha;
      ctx.font = `800 17px ${'inherit'}`;
      ctx.fillStyle = 'rgba(13,34,51,0.9)';
      ft.y = Math.max(ft.y, 158);
      const tw = ctx.measureText(ft.text).width + 24;
      ctx.fillRect(ft.x - tw / 2, ft.y - 15, tw, 30);
      text(ft.text, ft.x, ft.y, 17, '#FFD36B', 'center', 800);
      ctx.globalAlpha = 1;
    }
  }

  return { draw, text };
}
