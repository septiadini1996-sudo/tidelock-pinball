// Playfield surface: water base, tide fill and the central light pool.
// Split from render.js in v1.16 (mechanical move, no logic change):
// functions receive the shared renderer scope S and call siblings
// in other modules through it.

import { TABLE } from '../table.js';
import { INK } from './palette.js';

export function createSurface(S) {
  /** Playfield base: navy filled with two repeating water layers — a
   * fine grain scallop under the bold chart motif (v1.6) whose two-tone
   * bands and dots survive the 512 px shrink as readable surface. */
  function drawSurface() {
    S.ctx.fillStyle = INK.deep;
    S.ctx.fillRect(0, 0, TABLE.width, TABLE.height);
    S.ctx.fillStyle = S.waterPattern;
    S.ctx.fillRect(0, 0, TABLE.width, TABLE.height);
    S.ctx.fillStyle = S.chartPattern;
    S.ctx.fillRect(0, 0, TABLE.width, TABLE.height);
  }

  /** The tide on the table: a translucent water fill whose wavy surface
   * climbs with the tide; near FULL the whole lower playfield glows gold. */
  function drawTideWater(r) {
    const waterTop = 1140 - (r.tide / 100) * 620;
    const grad = S.ctx.createLinearGradient(0, waterTop, 0, 1140);
    grad.addColorStop(0, 'rgba(52,104,146,0.38)');
    grad.addColorStop(1, 'rgba(22,52,86,0.60)');
    S.ctx.fillStyle = grad;
    S.ctx.fillRect(30, waterTop, 640, 1140 - waterTop);
    const goldGlow = Math.max(0, Math.min(1, (r.tide - 85) / 15)) * 0.34;
    if (goldGlow > 0) {
      const gg = S.ctx.createLinearGradient(0, waterTop, 0, 1140);
      gg.addColorStop(0, `rgba(255,186,73,${goldGlow})`);
      gg.addColorStop(1, `rgba(255,150,40,${goldGlow * 0.35})`);
      S.ctx.fillStyle = gg;
      S.ctx.fillRect(30, waterTop, 640, 1140 - waterTop);
    }
    // Wavy surface line.
    S.ctx.beginPath();
    for (let x = 30; x <= 670; x += 10) {
      const y = waterTop + Math.sin(x * 0.055) * 3;
      if (x === 30) S.ctx.moveTo(x, y);
      else S.ctx.lineTo(x, y);
    }
    S.ctx.strokeStyle = r.tide >= 99 ? 'rgba(255,210,87,0.95)' : 'rgba(140,190,225,0.55)';
    S.ctx.lineWidth = 2.5;
    S.ctx.stroke();
    // A fainter second swell line below the surface.
    S.ctx.beginPath();
    for (let x = 30; x <= 670; x += 10) {
      const y = waterTop + 9 + Math.sin(x * 0.045 + 1.3) * 3;
      if (x === 30) S.ctx.moveTo(x, y);
      else S.ctx.lineTo(x, y);
    }
    S.ctx.strokeStyle = 'rgba(140,190,225,0.20)';
    S.ctx.lineWidth = 2;
    S.ctx.stroke();
    // Foam flecks riding the surface line (deterministic hash scatter).
    S.ctx.fillStyle = 'rgba(232,244,252,0.55)';
    for (let x = 44; x <= 660; x += 13) {
      const f = Math.abs(Math.sin(x * 12.9898) * 43758.5453) % 1;
      if (f < 0.45) continue;
      const y = waterTop + Math.sin(x * 0.055) * 3 + 3 + f * 5;
      S.ctx.fillRect(x, y, 3.2, 2.2);
    }
  }

  /** The central light pool (v1.7): a very soft warm radial glow over
   * the mid-field, so the surface falls off toward the walls like a
   * lit trough. It is a smooth gradient — within any 15 px window it
   * shifts luminance by ~1, far under the scallop motif's step, so
   * the chart pattern's readability (and the K5 measurement) is
   * untouched. */
  function drawCenterPool() {
    const pool = S.ctx.createRadialGradient(350, 810, 40, 350, 810, 370);
    pool.addColorStop(0, 'rgba(255,196,92,0.13)');
    pool.addColorStop(0.6, 'rgba(255,196,92,0.05)');
    pool.addColorStop(1, 'rgba(255,196,92,0)');
    S.ctx.fillStyle = pool;
    S.ctx.fillRect(0, 440, TABLE.width, 734);
  }

  return { drawSurface, drawTideWater, drawCenterPool };
}
