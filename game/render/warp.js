// Pseudo-perspective: the table scene is painted into an offscreen
// canvas in pure table coordinates, then blitted onto the main canvas
// as a trapezoid — horizontal strips tiled vertically with no
// resampling, each strip narrower toward the far edge. The dark
// wedges the trapezoid leaves at the top corners are filled with
// city towers so the harbour wraps the table instead of ending at
// its shoulders, and the slanted edges carry a dark band and a gold
// hairline. During a jackpot celebration the low camera takes over.

import {
  TABLE,
} from '../table.js';
import {
  INK, VIEW,
} from './palette.js';
import { celebrationStrength } from './celebrate.js';

export const createWarp = (S) => {
  function blitWarpedTable() {
    const c = S.ctx;
    const W = TABLE.width;
    const H = TABLE.height;
    const yBase = VIEW.hud;
    const insetAt = (yy) => Math.round(
      (W - Math.round(W * (S.WARP_TOP + (1 - S.WARP_TOP) * (yy / H)))) / 2);
    const topInset = insetAt(0);
    const rect = (x, y, w, h, paint) => {
      c.fillStyle = paint;
      c.fillRect(x, y, w, h);
    };
    const windows = (tx, tw, yFrom, yTo, stepX, stepY, w, h) => {
      for (let wx = tx + (stepX === 9 ? 5 : 4); wx < tx + tw - (stepX === 9 ? 4 : 3); wx += stepX) {
        for (let wy = yFrom; wy < yTo; wy += stepY) {
          const lit = ((wx * 7 + wy * 13) % 5) < 3;
          rect(wx, wy, w, h, lit ? 'rgba(245,234,210,0.55)' : 'rgba(245,234,210,0.10)');
        }
      }
    };

    rect(0, yBase, W, H, '#070503');
    const STRIP = 2;
    for (let y = 0; y < H; y += STRIP) {
      const scale = S.WARP_TOP + (1 - S.WARP_TOP) * (y / H);
      const dw = Math.round(W * scale);
      const dx = Math.round((W - dw) / 2);
      c.drawImage(S.off, 0, y, W, STRIP, dx, yBase + y, dw, STRIP);
    }

    // Backdrop spill: towers flush to the frame edges rising through
    // the backdrop band, waterfront blocks along the horizon past
    // both edges — the city reads wider than the table.
    for (const flip of [1, -1]) {
      const tx = flip === 1 ? 0 : W - 27;
      const tTop = flip === 1 ? 16 : 30;
      rect(tx, yBase + tTop, 27, 336 - tTop, '#201912');
      rect(tx, yBase + tTop, 27, 1.5, 'rgba(150,180,225,0.28)');
      windows(tx, 27, yBase + tTop + 12, yBase + 326, 9, 15, 3.5, 4.5);
      const hx = flip === 1 ? 0 : W - 38;
      rect(hx, yBase + 308, 38, 28, '#0a0806');
      for (let wx = hx + 6; wx < hx + 32; wx += 11) {
        rect(wx, yBase + 318, 4, 5, 'rgba(245,234,210,0.5)');
      }
    }

    // Wedge towers: silhouettes stepping down the cabinet wedges,
    // clipped to the slant, dim windows at full contrast.
    const yLow = 690;
    const insetLow = insetAt(yLow);
    for (const flip of [1, -1]) {
      const x0 = flip === 1 ? 0 : W;
      const xTopIn = flip === 1 ? topInset : W - topInset;
      const xLowIn = flip === 1 ? insetLow : W - insetLow;
      c.save();
      c.beginPath();
      c.moveTo(x0, yBase);
      c.lineTo(xTopIn, yBase);
      c.lineTo(xLowIn, yBase + yLow);
      c.lineTo(x0, yBase + yLow);
      c.closePath();
      c.clip();
      const towers = flip === 1 ? [[3, 128, 21], [25, 216, 15]] : [[696, 128, 21], [680, 216, 15]];
      const lowBlocks = flip === 1 ? [[0, 415, 26], [2, 545, 16]] : [[694, 415, 26], [702, 545, 16]];
      for (const [tx, ty, tw] of towers) rect(tx, yBase + ty, tw, 430 - ty + 2, '#201912');
      for (const [tx, ty, tw] of lowBlocks) rect(tx, yBase + ty, tw, yLow - ty + 2, '#201912');
      for (const [tx, ty, tw] of [...towers, ...lowBlocks]) {
        rect(tx, yBase + ty, tw, 1.5, 'rgba(150,180,225,0.28)');
      }
      for (const [tx, ty, tw] of towers) {
        windows(tx, tw, yBase + ty + 10, yBase + 424, 8, 13, 3, 4);
      }
      for (const [tx, ty, tw] of lowBlocks) {
        windows(tx, tw, yBase + ty + 10, yBase + yLow - 6, 8, 13, 3, 4);
      }
      c.restore();
    }

    // Slanted-edge trim: dark outer band, gold hairline on the edge.
    for (const flip of [1, -1]) {
      const xTop = flip === 1 ? topInset : W - topInset;
      const xBot = flip === 1 ? 0 : W;
      c.beginPath();
      c.moveTo(xTop - 15 * flip, yBase);
      c.lineTo(xTop, yBase);
      c.lineTo(xBot, yBase + H);
      c.lineTo(xBot - 15 * flip, yBase + H);
      c.closePath();
      c.fillStyle = '#170d04';
      c.fill();
      c.beginPath();
      c.moveTo(xTop, yBase);
      c.lineTo(xBot, yBase + H);
      c.strokeStyle = 'rgba(230,190,110,0.8)';
      c.lineWidth = 2;
      c.stroke();
    }
  }

  function drawTable(G) {
    const r = G.rules;
    // Paint the scene offscreen in table coordinates. State is reset
    // first and the surface pass repaints opaquely, so the offscreen
    // is a pure function of the game state.
    const screenCtx = S.ctx;
    const off = S.offCtx;
    off.setTransform(1, 0, 0, 1, 0, 0);
    off.clearRect(0, 0, TABLE.width, TABLE.height);
    off.globalAlpha = 1;
    off.globalCompositeOperation = 'source-over';
    S.ctx = off;
    off.save();
    const shake = G.devices.shake > 0 ? ((r.now * 53) % 3) - 1.5 : 0;
    off.translate(shake, 0);
    const paintOrder = [
      () => S.drawSurface(),
      () => S.drawBackdrop(),
      () => S.drawBackdropWrap(),
      () => S.drawTideWater(r),
      () => S.drawCabinet(),
      () => S.drawCenterPool(),
      () => S.drawGoldLaneFill(G),
      () => S.drawGoldLaneFloor(G),
      () => S.drawIslandFace(),
      () => S.drawPlayfieldArt(),
      () => S.drawLaneDecks(),
      () => S.drawOrbitChannel(),
      () => S.drawOrbitArchFloor(),
      () => S.drawRails(G),
      () => S.drawArchRailBand(),
      () => S.drawRamp(G),
      () => S.drawLanes(r),
      () => S.drawLaneMarkers(),
      () => S.drawGoldLane(G),
      () => S.drawChannelLights(G),
      () => S.drawBridgePosts(),
      () => S.drawDevices(G),
    ];
    for (const paint of paintOrder) paint();
    const flipperShadow = 'rgba(3,8,18,0.35)';
    for (const f of [G.flippers.left, G.flippers.right]) {
      off.save();
      off.translate(4, 6);
      S.strokeSeg(f.segment, flipperShadow, 17);
      off.restore();
      const batPasses = [[INK.brass, 17], [INK.cream, 11]];
      for (const [paint, width] of batPasses) S.strokeSeg(f.segment, paint, width);
    }
    const gauge = S.drawGauge;
    gauge(r);
    G.balls.forEach((ball) => S.drawBall(ball));
    const beams = S.drawBridgeBeams;
    beams(G);
    off.restore();
    S.ctx = screenCtx;
    // Jackpot celebration swaps in the low camera; every other state
    // takes the normal warp, pixel for pixel.
    const strength = celebrationStrength(r);
    if (strength > 0) {
      S.blitCelebrationTable(G, strength);
      S.drawCelebrationForeground(strength);
    } else {
      blitWarpedTable();
    }
  }

  const api = { blitWarpedTable, drawTable };
  return api;
};
