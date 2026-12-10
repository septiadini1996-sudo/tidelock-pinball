// Jackpot celebration camera: while the FURNACE JACKPOT banner is
// up, the table is repainted from a low camera behind the flippers —
// the far end narrowed and vertically compressed on a power curve,
// an extended harbour sky standing taller than the table's own
// backdrop, and the flippers with a glowing ball redrawn large in
// the foreground. The predicate and ease read only banner state the
// rules already maintain, so the staged jackpot frame shows exactly
// what a player gets when the shot lands.

import {
  TABLE,
} from '../table.js';
import {
  INK, VIEW,
} from './palette.js';

const JACKPOT_BANNER_SECONDS = 3.2;
const EASE_SECONDS = 0.3;
const FAR_FACTOR = 0.58;
const FAR_EXP = 0.9;
const GAMMA = 1.5;
const SKY_MAX = 150;

/** Camera strength: eases in over the banner's first moments and
 * back out over its last, a pure function of rules state so staged
 * paints stay deterministic. */
export function celebrationStrength(r) {
  const jackpotUp = r && r.banner && r.banner.text === 'FURNACE JACKPOT!';
  if (!jackpotUp) return 0;
  const remaining = r.banner.until - r.now;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeIn = clamp01((JACKPOT_BANNER_SECONDS - remaining) / EASE_SECONDS);
  const easeOut = clamp01(remaining / EASE_SECONDS);
  return easeIn * easeOut;
}

export function createCelebrate(S) {
  const c = S.ctx;
  const W = TABLE.width;
  const H = TABLE.height;

  const camParams = (s) => ({
    topF: S.WARP_TOP + (FAR_FACTOR - S.WARP_TOP) * s,
    gamma: 1 + (GAMMA - 1) * s,
    skyH: Math.round(SKY_MAX * s),
  });
  const widthAt = (p, t) => p.topF + (1 - p.topF) * Math.pow(t, FAR_EXP);
  const destYAt = (p, yTop, DH, t) => yTop + DH * Math.pow(t, p.gamma);

  function rect(x, y, w, h, paint) {
    c.fillStyle = paint;
    c.fillRect(x, y, w, h);
  }
  function disc(x, y, r, paint) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = paint;
    c.fill();
  }
  function litWindows(x0, x1, y0, y1) {
    for (let wx = x0; wx < x1; wx += 9) {
      for (let wy = y0; wy < y1; wy += 15) {
        const lit = ((wx * 7 + wy * 13) % 5) < 3;
        rect(wx, wy, 3.5, 4.5, lit ? 'rgba(245,234,210,0.55)' : 'rgba(245,234,210,0.10)');
      }
    }
  }

  /** Extended sky behind the celebration blit: gradient, two skyline
   * rows across the full width, edge towers running down the wedges,
   * and the lighthouse sweeping its beam from the left. */
  function drawCelebrationSky(p, yTop) {
    const yBase = VIEW.hud;
    const horizon = yTop + 46;
    const sky = c.createLinearGradient(0, yBase, 0, horizon + 30);
    const skyTop = '#140f0a';
    sky.addColorStop(0, skyTop);
    sky.addColorStop(1, INK.sky);
    rect(0, yBase, W, horizon + 30 - yBase, sky);
    // Far row: hazier and shorter.
    for (let x = -8; x < W; x += 46) {
      const h = 26 + ((x * 31 + 17) % 39);
      rect(x, horizon - h, 36, h + 8, '#1d150c');
    }
    // Near row: taller, roofline lit, windows hashed lit or dim.
    for (let x = -14; x < W; x += 58) {
      const h = 44 + ((x * 47 + 29) % 67);
      rect(x, horizon - h, 46, h + 8, '#201912');
      rect(x, horizon - h, 46, 1.5, 'rgba(150,180,225,0.28)');
      litWindows(x + 6, x + 40, horizon - h + 10, horizon - 6);
    }
    // Towers flush to both frame edges, down past the far edge.
    for (const tx of [0, W - 26]) {
      rect(tx, yBase + 6, 26, yTop + 118 - yBase, '#201912');
      rect(tx, yBase + 6, 26, 1.5, 'rgba(150,180,225,0.28)');
      litWindows(tx + 5, tx + 22, yBase + 18, yTop + 104);
    }
    // Lighthouse: tapered tower, beam wedge, lit lamp.
    const lx = 92;
    const lampY = horizon - 104;
    c.beginPath();
    c.moveTo(lx - 13, horizon + 4);
    c.lineTo(lx - 8, lampY);
    c.lineTo(lx + 8, lampY);
    c.lineTo(lx + 13, horizon + 4);
    c.closePath();
    c.fillStyle = '#0a0806';
    c.fill();
    const beam = c.createLinearGradient(lx, 0, lx + 230, 0);
    beam.addColorStop(0, 'rgba(255,240,190,0.20)');
    beam.addColorStop(1, 'rgba(255,240,190,0)');
    c.beginPath();
    c.moveTo(lx + 4, lampY + 2);
    c.lineTo(lx + 230, lampY + 42);
    c.lineTo(lx + 230, lampY + 74);
    c.closePath();
    c.fillStyle = beam;
    c.fill();
    disc(lx, lampY, 6, '#ffeeb0');
  }

  /** Edge trim following the trapezoid's curved edge: dark outer
   * band, gold hairline on the edge itself. */
  function drawCelebrationTrim(p, yTop) {
    const DH = H - p.skyH;
    const points = [];
    for (let i = 0; i <= 24; i += 1) {
      const t = i / 24;
      points.push({ edge: (W - W * widthAt(p, t)) / 2, y: destYAt(p, yTop, DH, t) });
    }
    for (const flip of [1, -1]) {
      const edgeX = (pt) => (flip === 1 ? pt.edge : W - pt.edge);
      const traceEdge = (shift, paint, width) => {
        c.beginPath();
        points.forEach((pt, i) => {
          const x = edgeX(pt) + shift;
          if (i === 0) c.moveTo(x, pt.y);
          else c.lineTo(x, pt.y);
        });
        c.strokeStyle = paint;
        c.lineWidth = width;
        c.stroke();
      };
      traceEdge(-8 * flip, '#170d04', 15);
      traceEdge(0, 'rgba(230,190,110,0.8)', 2);
    }
  }

  /** Blit through the celebration camera: source strips tiled onto
   * destination rows by the power curve with cumulative rounding, so
   * strips neither gap nor overlap; far rows compress away under the
   * extended sky. */
  function blitCelebrationTable(G, s) {
    const p = camParams(s);
    const yBase = VIEW.hud;
    const yTop = yBase + p.skyH;
    const DH = H - p.skyH;
    rect(0, yBase, W, H, '#070503');
    drawCelebrationSky(p, yTop);
    const STRIP = 2;
    for (let y = 0; y < H; y += STRIP) {
      const t0 = y / H;
      const t1 = Math.min(1, (y + STRIP) / H);
      const dy0 = Math.round(destYAt(p, yTop, DH, t0));
      const dh = Math.round(destYAt(p, yTop, DH, t1)) - dy0;
      if (dh <= 0) continue;
      const dw = Math.round(W * widthAt(p, t0));
      const dx = Math.round((W - dw) / 2);
      c.drawImage(S.off, 0, y, W, STRIP, dx, dy0, dw, dh);
    }
    drawCelebrationTrim(p, yTop);
  }

  /** Foreground over the blit: one large glowing gold ball looming
   * between the flippers, both redrawn at foreground scale in their
   * ready angle, rising and fading with camera strength. */
  function drawCelebrationForeground(s) {
    const dy = (1 - s) * 70;
    c.save();
    c.globalAlpha = s;
    const bx = 360;
    const by = 988 + dy;
    const br = 46;
    const halo = c.createRadialGradient(bx, by, br * 0.4, bx, by, br * 2.3);
    halo.addColorStop(0, 'rgba(255,196,74,0.50)');
    halo.addColorStop(1, 'rgba(255,196,74,0)');
    disc(bx, by, br * 2.3, halo);
    c.beginPath();
    c.ellipse(bx, by + br + 26, br * 1.15, 13, 0, 0, Math.PI * 2);
    c.fillStyle = 'rgba(3,8,18,0.35)';
    c.fill();
    const skin = c.createRadialGradient(bx - 14, by - 16, 4, bx, by, br);
    skin.addColorStop(0, '#fff6cf');
    skin.addColorStop(0.55, INK.gold);
    skin.addColorStop(1, '#b97f16');
    disc(bx, by, br, skin);
    disc(bx - 15, by - 17, 7, 'rgba(255,255,255,0.9)');
    const bats = [
      { x1: 108, y1: 1196, x2: 332, y2: 1104 },
      { x1: 612, y1: 1196, x2: 388, y2: 1104 },
    ];
    for (const f of bats) {
      const seg = { x1: f.x1, y1: f.y1 + dy, x2: f.x2, y2: f.y2 + dy };
      c.save();
      c.translate(5, 8);
      S.strokeSeg(seg, 'rgba(3,8,18,0.40)', 54);
      c.restore();
      S.strokeSeg(seg, INK.brass, 48);
      S.strokeSeg(seg, INK.cream, 30);
      disc(f.x1, f.y1 + dy, 16, INK.brass);
      disc(f.x1, f.y1 + dy, 7, INK.gold);
    }
    c.restore();
  }

  return { blitCelebrationTable, drawCelebrationForeground };
}
