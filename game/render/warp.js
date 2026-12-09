// Pseudo-perspective warp: offscreen table paint and trapezoid blit.
// Split from render.js in v1.16 (mechanical move, no logic change):
// functions receive the shared renderer scope S and call siblings
// in other modules through it.

import { TABLE } from '../table.js';
import { INK, VIEW } from './palette.js';
import { celebrationStrength } from './celebrate.js';

export function createWarp(S) {
  /** Blit the offscreen table scene onto the main canvas as a
   * trapezoid: horizontal strips, integer-tiled vertically (source
   * and destination heights identical — no vertical resampling, no
   * seams), each strip's width interpolated from S.WARP_TOP at the far
   * (top) edge to 1.0 at the near (bottom) edge, centred. The wedges
   * the trapezoid leaves at the top corners are filled first with an
   * opaque dark cabinet surround, and the slanted edges are trimmed
   * with the rails' stacked bands redrawn on the trapezoid geometry:
   * a dark outer band outside the edge, a gold hairline on it. */
  function blitWarpedTable() {
    const W = TABLE.width;
    const H = TABLE.height;
    const yBase = VIEW.hud;
    S.ctx.fillStyle = '#05080f';
    S.ctx.fillRect(0, yBase, W, H);
    const STRIP = 2;
    for (let y = 0; y < H; y += STRIP) {
      const f = S.WARP_TOP + (1 - S.WARP_TOP) * (y / H);
      const dw = Math.round(W * f);
      const dx = Math.round((W - dw) / 2);
      S.ctx.drawImage(S.off, 0, y, W, STRIP, dx, yBase + y, dw, STRIP);
    }
    // Slanted-edge trim: the trapezoid's left edge runs from
    // (topInset, 0) to (0, H) in table-band coordinates.
    const topInset = Math.round((W - Math.round(W * S.WARP_TOP)) / 2);
    // Backdrop spill (v1.12): the city stands OUTSIDE the table's top
    // corners — tall towers flush to the frame edges, rising through
    // the whole backdrop band, and the waterfront row runs along the
    // horizon past both edges — so the backdrop reads wider than the
    // table and wraps it from above. Drawn before the wedge towers
    // and edge trim, which overlap their inner edges.
    for (const flip of [1, -1]) {
      const tx = flip === 1 ? 0 : W - 27;
      const tTop = flip === 1 ? 16 : 30;
      S.ctx.fillStyle = '#131f36';
      S.ctx.fillRect(tx, yBase + tTop, 27, 336 - tTop);
      S.ctx.fillStyle = 'rgba(150,180,225,0.28)';
      S.ctx.fillRect(tx, yBase + tTop, 27, 1.5);
      for (let wx = tx + 5; wx < tx + 23; wx += 9) {
        for (let wy = yBase + tTop + 12; wy < yBase + 326; wy += 15) {
          S.ctx.fillStyle = ((wx * 7 + wy * 13) % 5) < 3
            ? 'rgba(245,234,210,0.55)' : 'rgba(245,234,210,0.10)';
          S.ctx.fillRect(wx, wy, 3.5, 4.5);
        }
      }
      // Waterfront spill: a low warehouse block at the horizon,
      // running from the frame edge to the trapezoid's slanted edge.
      const hx = flip === 1 ? 0 : W - 38;
      S.ctx.fillStyle = '#060b14';
      S.ctx.fillRect(hx, yBase + 308, 38, 28);
      S.ctx.fillStyle = 'rgba(245,234,210,0.5)';
      for (let wx = hx + 6; wx < hx + 32; wx += 11) S.ctx.fillRect(wx, yBase + 318, 4, 5);
    }
    // Wedge towers (v1.11, extended v1.13): distant silhouettes rising
    // in the dark cabinet wedges at the table's top shoulders, so the
    // city wraps the sides instead of ending at the backdrop band.
    // v1.13 runs the work DOWN the wedges to band y 690 (~58% of the
    // frame height): below the v1.11 towers, lower waterfront blocks
    // and a pier storey follow the wedge as it narrows, all clipped to
    // the slant. A hazier tone than the main skyline, dim lit windows
    // at full contrast — texture, not void. Drawn before the edge trim
    // so the trim bands overlap their inner edge.
    const yLow = 690;
    const insetAt = (yy) => Math.round((W - Math.round(W * (S.WARP_TOP + (1 - S.WARP_TOP) * (yy / H)))) / 2);
    const insetLow = insetAt(yLow);
    for (const flip of [1, -1]) {
      const x0 = flip === 1 ? 0 : W;
      const xTopIn = flip === 1 ? topInset : W - topInset;
      const xLowIn = flip === 1 ? insetLow : W - insetLow;
      S.ctx.save();
      S.ctx.beginPath();
      S.ctx.moveTo(x0, yBase);
      S.ctx.lineTo(xTopIn, yBase);
      S.ctx.lineTo(xLowIn, yBase + yLow);
      S.ctx.lineTo(x0, yBase + yLow);
      S.ctx.closePath();
      S.ctx.clip();
      S.ctx.fillStyle = '#131f36';
      const towers = flip === 1 ? [[3, 128, 21], [25, 216, 15]] : [[696, 128, 21], [680, 216, 15]];
      for (const [tx, ty, tw] of towers) S.ctx.fillRect(tx, yBase + ty, tw, 430 - ty + 2);
      // Lower wrap blocks (v1.13): a waterfront storey and a pier
      // block hugging the frame edge as the wedge narrows.
      const lowBlocks = flip === 1 ? [[0, 415, 26], [2, 545, 16]] : [[694, 415, 26], [702, 545, 16]];
      for (const [tx, ty, tw] of lowBlocks) S.ctx.fillRect(tx, yBase + ty, tw, yLow - ty + 2);
      S.ctx.fillStyle = 'rgba(150,180,225,0.28)';
      for (const [tx, ty, tw] of towers) S.ctx.fillRect(tx, yBase + ty, tw, 1.5);
      for (const [tx, ty, tw] of lowBlocks) S.ctx.fillRect(tx, yBase + ty, tw, 1.5);
      for (const [tx, ty, tw] of towers) {
        for (let wx = tx + 4; wx < tx + tw - 3; wx += 8) {
          for (let wy = yBase + ty + 10; wy < yBase + 424; wy += 13) {
            S.ctx.fillStyle = ((wx * 7 + wy * 13) % 5) < 3
              ? 'rgba(245,234,210,0.55)' : 'rgba(245,234,210,0.10)';
            S.ctx.fillRect(wx, wy, 3, 4);
          }
        }
      }
      for (const [tx, ty, tw] of lowBlocks) {
        for (let wx = tx + 4; wx < tx + tw - 3; wx += 8) {
          for (let wy = yBase + ty + 10; wy < yBase + yLow - 6; wy += 13) {
            S.ctx.fillStyle = ((wx * 7 + wy * 13) % 5) < 3
              ? 'rgba(245,234,210,0.55)' : 'rgba(245,234,210,0.10)';
            S.ctx.fillRect(wx, wy, 3, 4);
          }
        }
      }
      S.ctx.restore();
    }
    for (const flip of [1, -1]) {
      const xTop = flip === 1 ? topInset : W - topInset;
      const xBot = flip === 1 ? 0 : W;
      // Dark outer band: a quad just outside the edge.
      S.ctx.beginPath();
      S.ctx.moveTo(xTop - 15 * flip, yBase);
      S.ctx.lineTo(xTop, yBase);
      S.ctx.lineTo(xBot, yBase + H);
      S.ctx.lineTo(xBot - 15 * flip, yBase + H);
      S.ctx.closePath();
      S.ctx.fillStyle = '#170d04';
      S.ctx.fill();
      // Gold hairline on the edge itself.
      S.ctx.beginPath();
      S.ctx.moveTo(xTop, yBase);
      S.ctx.lineTo(xBot, yBase + H);
      S.ctx.strokeStyle = 'rgba(230,190,110,0.8)';
      S.ctx.lineWidth = 2;
      S.ctx.stroke();
    }
  }

  function drawTable(G) {
    const r = G.rules;
    // Paint the scene into the offscreen, in pure table coordinates.
    // State is reset first and the surface pass repaints the whole
    // rect opaquely, so the offscreen is a pure function of G.
    const mainCtx = S.ctx;
    S.offCtx.setTransform(1, 0, 0, 1, 0, 0);
    S.offCtx.clearRect(0, 0, TABLE.width, TABLE.height);
    S.offCtx.globalAlpha = 1;
    S.offCtx.globalCompositeOperation = 'source-over';
    S.ctx = S.offCtx;
    S.ctx.save();
    const shake = G.devices.shake > 0 ? ((r.now * 53) % 3) - 1.5 : 0;
    S.ctx.translate(shake, 0);
    S.drawSurface();
    S.drawBackdrop();
    S.drawBackdropWrap();
    S.drawTideWater(r);
    S.drawCabinet();
    S.drawCenterPool();
    S.drawGoldLaneFill(G);
    S.drawGoldLaneFloor(G);
    S.drawIslandFace();
    S.drawPlayfieldArt();
    S.drawLaneDecks();
    S.drawOrbitChannel();
    S.drawOrbitArchFloor();
    S.drawRails(G);
    S.drawArchRailBand();
    S.drawRamp(G);
    S.drawLanes(r);
    S.drawLaneMarkers();
    S.drawGoldLane(G);
    S.drawChannelLights(G);
    S.drawBridgePosts();
    S.drawDevices(G);
    for (const f of [G.flippers.left, G.flippers.right]) {
      // Contact shadow (v1.7) under each flipper bat.
      S.ctx.save();
      S.ctx.translate(4, 6);
      S.strokeSeg(f.segment, 'rgba(3,8,18,0.35)', 17);
      S.ctx.restore();
      S.strokeSeg(f.segment, INK.brass, 17);
      S.strokeSeg(f.segment, INK.cream, 11);
    }
    S.drawGauge(r);
    for (const ball of G.balls) S.drawBall(ball);
    S.drawBridgeBeams(G);
    S.ctx.restore();
    S.ctx = mainCtx;
    // v1.17 celebration camera: while the HARBOUR JACKPOT banner is
    // up, the table is blitted through the low camera instead of the
    // normal warp, with the foreground drawn over it. Any other
    // state takes the normal path, pixel for pixel.
    const s = celebrationStrength(r);
    if (s > 0) {
      S.blitCelebrationTable(G, s);
      S.drawCelebrationForeground(s);
    } else {
      blitWarpedTable();
    }
  }

  return { blitWarpedTable, drawTable };
}
