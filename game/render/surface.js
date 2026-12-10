// The water the table is printed on: deep base under two repeating
// pattern layers, the translucent tide fill climbing with the gauge,
// and a soft warm pool of light over the mid-field.

import {
  TABLE,
} from '../table.js';
import {
  INK,
} from './palette.js';

export const createSurface = (S) => {
  const c = S.ctx;

  function fullField(paint) {
    c.fillStyle = paint;
    c.fillRect(0, 0, TABLE.width, TABLE.height);
  }

  /** Base coat, fine scallop grain, then the bold chart motif whose
   * two-tone bands still read as surface at contact-sheet size. */
  function drawSurface() {
    fullField(INK.deep);
    fullField(S.waterPattern);
    fullField(S.chartPattern);
  }

  /** Tide water over the lower field: its wavy surface climbs with
   * the gauge, and near FULL the whole fill glows gold. */
  function drawTideWater(r) {
    const waterTop = 1140 - (r.tide / 100) * 620;
    const depth = 1140 - waterTop;
    const fill = c.createLinearGradient(0, waterTop, 0, 1140);
    fill.addColorStop(0, 'rgba(52,104,146,0.38)');
    fill.addColorStop(1, 'rgba(22,52,86,0.60)');
    c.fillStyle = fill;
    c.fillRect(30, waterTop, 640, depth);
    const goldGlow = Math.max(0, Math.min(1, (r.tide - 85) / 15)) * 0.34;
    if (goldGlow > 0) {
      const glow = c.createLinearGradient(0, waterTop, 0, 1140);
      glow.addColorStop(0, `rgba(255,186,73,${goldGlow})`);
      glow.addColorStop(1, `rgba(255,150,40,${goldGlow * 0.35})`);
      c.fillStyle = glow;
      c.fillRect(30, waterTop, 640, depth);
    }
    const swell = (drop, freq, phase, paint, width) => {
      c.beginPath();
      for (let x = 30; x <= 670; x += 10) {
        const y = waterTop + drop + Math.sin(x * freq + phase) * 3;
        if (x === 30) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.strokeStyle = paint;
      c.lineWidth = width;
      c.stroke();
    };
    swell(0, 0.055, 0, r.tide >= 99 ? 'rgba(255,210,87,0.95)' : 'rgba(140,190,225,0.55)', 2.5);
    swell(9, 0.045, 1.3, 'rgba(140,190,225,0.20)', 2);
    // Foam flecks scattered by a deterministic hash of x.
    c.fillStyle = 'rgba(232,244,252,0.55)';
    for (let x = 44; x <= 660; x += 13) {
      const f = Math.abs(Math.sin(x * 12.9898) * 43758.5453) % 1;
      if (f < 0.45) continue;
      c.fillRect(x, waterTop + Math.sin(x * 0.055) * 3 + 3 + f * 5, 3.2, 2.2);
    }
  }

  /** Warm light pooled over the mid-field, falling off toward the
   * walls like a lit trough; smooth enough to leave the chart
   * motif's luminance steps untouched. */
  function drawCenterPool() {
    const pool = c.createRadialGradient(350, 810, 40, 350, 810, 370);
    pool.addColorStop(0, 'rgba(255,196,92,0.13)');
    pool.addColorStop(0.6, 'rgba(255,196,92,0.05)');
    pool.addColorStop(1, 'rgba(255,196,92,0)');
    c.fillStyle = pool;
    c.fillRect(0, 440, TABLE.width, 734);
  }

  const api = { drawSurface, drawTideWater, drawCenterPool };
  return api;
};
