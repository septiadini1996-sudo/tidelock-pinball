// Celebration camera (v1.17): while the HARBOUR JACKPOT banner is
// up — the exact state rules.js raises for 3.2 s when a gold-lane
// shot lands with the ferry gate open — the table is repainted from
// a low camera behind the flippers: a strong projective warp (the
// far end narrowed to ~0.58 and vertically compressed on a power
// curve), an extended harbour sky standing taller than the table's
// own backdrop so the city reads wider than the table, and the
// flippers and a glowing ball redrawn large in the foreground.
//
// Pure render layer: the predicate and the ease read only the
// banner state the rules already maintain, so the celebration is a
// real in-game state, not a screenshot trick — and the staged
// jackpot frame, which sets the same banner, shows the same
// picture the player gets.

import { TABLE } from '../table.js';
import { INK, VIEW } from './palette.js';

// rules.js pays the jackpot with showBanner(state,
// 'HARBOUR JACKPOT!', ..., 3.2): the banner's lifetime is the
// celebration's duration.
const JACKPOT_BANNER_SECONDS = 3.2;
const EASE_SECONDS = 0.3;
const FAR_FACTOR = 0.58; // width factor at the far (top) edge
const FAR_EXP = 0.9; // width interpolation exponent (as in warp.js feel)
const GAMMA = 1.5; // vertical compression exponent at full strength
const SKY_MAX = 150; // extra screen-space sky height at full strength

/** 0 normally; eases 0 -> 1 over the first EASE_SECONDS of the
 * jackpot banner's life and back to 0 over its last EASE_SECONDS.
 * A pure function of the rules state, so a staged paint (fixed
 * `now`) is deterministic. */
export function celebrationStrength(r) {
  if (!r || !r.banner || r.banner.text !== 'HARBOUR JACKPOT!') return 0;
  const remaining = r.banner.until - r.now;
  const easeIn = Math.min(1, Math.max(0, (JACKPOT_BANNER_SECONDS - remaining) / EASE_SECONDS));
  const easeOut = Math.min(1, Math.max(0, remaining / EASE_SECONDS));
  return easeIn * easeOut;
}

export function createCelebrate(S) {
  const W = TABLE.width;
  const H = TABLE.height;

  /** Camera parameters interpolated between the normal warp (s=0)
   * and the full celebration camera (s=1). */
  function camParams(s) {
    return {
      topF: S.WARP_TOP + (FAR_FACTOR - S.WARP_TOP) * s,
      gamma: 1 + (GAMMA - 1) * s,
      skyH: Math.round(SKY_MAX * s),
    };
  }
  const widthAt = (p, t) => p.topF + (1 - p.topF) * Math.pow(t, FAR_EXP);
  const destYAt = (p, yTop, DH, t) => yTop + DH * Math.pow(t, p.gamma);

  /** Extended harbour sky, painted in screen space behind the
   * celebration blit: a gradient taller than the table's own
   * backdrop band, two skyline rows standing across the full frame
   * width, tall towers flush to both frame edges running down the
   * cabinet wedges, and the lighthouse with its beam on the left. */
  function drawCelebrationSky(p, yTop) {
    const yBase = VIEW.hud;
    const horizon = yTop + 46; // skyline bases, behind the far table rows
    const sky = S.ctx.createLinearGradient(0, yBase, 0, horizon + 30);
    sky.addColorStop(0, '#140f0a');
    sky.addColorStop(1, INK.sky);
    S.ctx.fillStyle = sky;
    S.ctx.fillRect(0, yBase, W, horizon + 30 - yBase);
    // Windows helper: the same lit/dim hash the backdrop rows use.
    const windows = (x0, x1, y0, y1, stepX, stepY) => {
      for (let wx = x0; wx < x1; wx += stepX) {
        for (let wy = y0; wy < y1; wy += stepY) {
          S.ctx.fillStyle = ((wx * 7 + wy * 13) % 5) < 3
            ? 'rgba(245,234,210,0.55)' : 'rgba(245,234,210,0.10)';
          S.ctx.fillRect(wx, wy, 3.5, 4.5);
        }
      }
    };
    // Far skyline row (hazier, shorter).
    for (let x = -8; x < W; x += 46) {
      const h = 26 + ((x * 31 + 17) % 39);
      S.ctx.fillStyle = '#1d150c';
      S.ctx.fillRect(x, horizon - h, 36, h + 8);
    }
    // Near skyline row (taller, lit windows).
    for (let x = -14; x < W; x += 58) {
      const h = 44 + ((x * 47 + 29) % 67);
      S.ctx.fillStyle = '#201912';
      S.ctx.fillRect(x, horizon - h, 46, h + 8);
      S.ctx.fillStyle = 'rgba(150,180,225,0.28)';
      S.ctx.fillRect(x, horizon - h, 46, 1.5);
      windows(x + 6, x + 40, horizon - h + 10, horizon - 6, 9, 15);
    }
    // Side towers flush to the frame edges, running down the
    // wedges past the table's far edge — the wrap from above.
    for (const flip of [1, -1]) {
      const tx = flip === 1 ? 0 : W - 26;
      S.ctx.fillStyle = '#201912';
      S.ctx.fillRect(tx, yBase + 6, 26, yTop + 118 - yBase);
      S.ctx.fillStyle = 'rgba(150,180,225,0.28)';
      S.ctx.fillRect(tx, yBase + 6, 26, 1.5);
      windows(tx + 5, tx + 22, yBase + 18, yTop + 104, 9, 15);
    }
    // Lighthouse on the left, lamp lit, beam sweeping right.
    const lx = 92;
    const lampY = horizon - 104;
    S.ctx.fillStyle = '#0a0806';
    S.ctx.beginPath();
    S.ctx.moveTo(lx - 13, horizon + 4);
    S.ctx.lineTo(lx - 8, lampY);
    S.ctx.lineTo(lx + 8, lampY);
    S.ctx.lineTo(lx + 13, horizon + 4);
    S.ctx.closePath();
    S.ctx.fill();
    const beam = S.ctx.createLinearGradient(lx, 0, lx + 230, 0);
    beam.addColorStop(0, 'rgba(255,240,190,0.20)');
    beam.addColorStop(1, 'rgba(255,240,190,0)');
    S.ctx.fillStyle = beam;
    S.ctx.beginPath();
    S.ctx.moveTo(lx + 4, lampY + 2);
    S.ctx.lineTo(lx + 230, lampY + 42);
    S.ctx.lineTo(lx + 230, lampY + 74);
    S.ctx.closePath();
    S.ctx.fill();
    S.ctx.beginPath();
    S.ctx.arc(lx, lampY, 6, 0, Math.PI * 2);
    S.ctx.fillStyle = '#ffeeb0';
    S.ctx.fill();
  }

  /** Slanted-edge trim following the celebration trapezoid's curved
   * edge exactly (same width/height functions as the blit): a dark
   * outer band just outside the edge, a gold hairline on it. */
  function drawCelebrationTrim(p, yTop) {
    const DH = H - p.skyH;
    const pts = [];
    for (let i = 0; i <= 24; i += 1) {
      const t = i / 24;
      pts.push({ edge: (W - W * widthAt(p, t)) / 2, y: destYAt(p, yTop, DH, t) });
    }
    for (const flip of [1, -1]) {
      const X = (pt) => (flip === 1 ? pt.edge : W - pt.edge);
      S.ctx.beginPath();
      pts.forEach((pt, i) => {
        const x = X(pt) - 8 * flip;
        if (i === 0) S.ctx.moveTo(x, pt.y); else S.ctx.lineTo(x, pt.y);
      });
      S.ctx.strokeStyle = '#170d04';
      S.ctx.lineWidth = 15;
      S.ctx.stroke();
      S.ctx.beginPath();
      pts.forEach((pt, i) => {
        const x = X(pt);
        if (i === 0) S.ctx.moveTo(x, pt.y); else S.ctx.lineTo(x, pt.y);
      });
      S.ctx.strokeStyle = 'rgba(230,190,110,0.8)';
      S.ctx.lineWidth = 2;
      S.ctx.stroke();
    }
  }

  /** Blit the offscreen table scene through the celebration camera:
   * horizontal source strips tiled onto destination rows by the
   * power curve (cumulative rounding, so strips tile with no gaps
   * and no overlaps — far rows compress, some to nothing, which the
   * extended sky behind covers), widths interpolated from the far
   * factor to full width at the near edge. */
  function blitCelebrationTable(G, s) {
    const p = camParams(s);
    const yBase = VIEW.hud;
    const yTop = yBase + p.skyH;
    const DH = H - p.skyH;
    S.ctx.fillStyle = '#070503';
    S.ctx.fillRect(0, yBase, W, H);
    drawCelebrationSky(p, yTop);
    const STRIP = 2;
    for (let y = 0; y < H; y += STRIP) {
      const t0 = y / H;
      const t1 = Math.min(1, (y + STRIP) / H);
      const dy0 = Math.round(destYAt(p, yTop, DH, t0));
      const dy1 = Math.round(destYAt(p, yTop, DH, t1));
      const dh = dy1 - dy0;
      if (dh <= 0) continue;
      const dw = Math.round(W * widthAt(p, t0));
      const dx = Math.round((W - dw) / 2);
      S.ctx.drawImage(S.off, 0, y, W, STRIP, dx, dy0, dw, dh);
    }
    drawCelebrationTrim(p, yTop);
  }

  /** Foreground, drawn after the blit (the HUD chip and banner
   * still paint over it): the two flippers redrawn at foreground
   * scale in their ready angle, and one large glowing gold ball
   * looming toward the viewer between them. Fades/rises with the
   * camera strength during the ease. */
  function drawCelebrationForeground(s) {
    const dy = (1 - s) * 70;
    S.ctx.save();
    S.ctx.globalAlpha = s;
    // One big glowing gold ball, centre frame.
    const bx = 360;
    const by = 988 + dy;
    const br = 46;
    const halo = S.ctx.createRadialGradient(bx, by, br * 0.4, bx, by, br * 2.3);
    halo.addColorStop(0, 'rgba(255,196,74,0.50)');
    halo.addColorStop(1, 'rgba(255,196,74,0)');
    S.ctx.fillStyle = halo;
    S.ctx.beginPath();
    S.ctx.arc(bx, by, br * 2.3, 0, Math.PI * 2);
    S.ctx.fill();
    S.ctx.beginPath();
    S.ctx.ellipse(bx, by + br + 26, br * 1.15, 13, 0, 0, Math.PI * 2);
    S.ctx.fillStyle = 'rgba(3,8,18,0.35)';
    S.ctx.fill();
    const g = S.ctx.createRadialGradient(bx - 14, by - 16, 4, bx, by, br);
    g.addColorStop(0, '#fff6cf');
    g.addColorStop(0.55, INK.gold);
    g.addColorStop(1, '#b97f16');
    S.ctx.beginPath();
    S.ctx.arc(bx, by, br, 0, Math.PI * 2);
    S.ctx.fillStyle = g;
    S.ctx.fill();
    S.ctx.beginPath();
    S.ctx.arc(bx - 15, by - 17, 7, 0, Math.PI * 2);
    S.ctx.fillStyle = 'rgba(255,255,255,0.9)';
    S.ctx.fill();
    // The flippers, same construction as on the table (contact
    // shadow, brass under-stroke, cream over-stroke) at ~3.4x scale.
    const bats = [
      { x1: 108, y1: 1196, x2: 332, y2: 1104 },
      { x1: 612, y1: 1196, x2: 388, y2: 1104 },
    ];
    for (const f of bats) {
      const seg = { x1: f.x1, y1: f.y1 + dy, x2: f.x2, y2: f.y2 + dy };
      S.ctx.save();
      S.ctx.translate(5, 8);
      S.strokeSeg(seg, 'rgba(3,8,18,0.40)', 54);
      S.ctx.restore();
      S.strokeSeg(seg, INK.brass, 48);
      S.strokeSeg(seg, INK.cream, 30);
      S.ctx.beginPath();
      S.ctx.arc(f.x1, f.y1 + dy, 16, 0, Math.PI * 2);
      S.ctx.fillStyle = INK.brass;
      S.ctx.fill();
      S.ctx.beginPath();
      S.ctx.arc(f.x1, f.y1 + dy, 7, 0, Math.PI * 2);
      S.ctx.fillStyle = INK.gold;
      S.ctx.fill();
    }
    S.ctx.restore();
  }

  return { blitCelebrationTable, drawCelebrationForeground };
}
