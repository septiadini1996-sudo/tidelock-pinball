// The harbour behind the arch: night sky with stars, moon and cloud
// wisps; two skyline rows with lit windows; a crane, a lighthouse
// throwing its beam, a ferry riding clear of the city on open water,
// hanging lanterns in the upper corners, and waterfront towers that
// wrap down the table's shoulders below the horizon.

import {
  TABLE,
} from '../table.js';
import {
  BUILDINGS, FAR_BUILDINGS, WATERFRONT,
} from './cityscape.js';
import {
  INK,
} from './palette.js';

export const createBackdrop = (S) => {
  const c = S.ctx;
  const HORIZON = 336;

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
  function poly(points, paint) {
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) c.lineTo(points[i][0], points[i][1]);
    c.closePath();
    c.fillStyle = paint;
    c.fill();
  }
  function verticalWash(y0, y1, stops) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    for (const [at, colour] of stops) g.addColorStop(at, colour);
    return g;
  }
  function softGlow(x, y, inner, outer, peak, rgb) {
    const g = c.createRadialGradient(x, y, inner, x, y, outer);
    g.addColorStop(0, `rgba(${rgb},${peak})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    return g;
  }

  function drawBackdrop() {
    rect(0, 0, TABLE.width, HORIZON,
      verticalWash(0, HORIZON, [[0, '#241a10'], [0.6, '#2e2013'], [1, INK.sky]]));
    drawClouds();
    // Star scatter by fixed arithmetic: dense enough to still read as
    // a night sky at contact-sheet size, kept clear of lighthouse and moon.
    c.fillStyle = INK.cream;
    for (let i = 0; i < 130; i += 1) {
      const sx = ((i * 167) % 690) + 12;
      const sy = ((i * 89) % 205) + 8;
      const nearTower = sx > 58 && sx < 168 && sy > 96;
      const nearMoon = Math.hypot(sx - 632, sy - 50) < 40;
      if (nearTower || nearMoon) continue;
      c.globalAlpha = 0.14 + (i % 4) * 0.11;
      const size = i % 9 === 0 ? 2.6 : 1.8;
      c.fillRect(sx, sy, size, size);
    }
    c.globalAlpha = 1;
    // Moon inside its halo, then the pale haze where sky meets water.
    rect(580, 0, 104, 102, softGlow(632, 50, 6, 52, 0.32, '245,234,210'));
    disc(632, 50, 15, INK.cream);
    rect(0, 236, TABLE.width, 100,
      verticalWash(236, HORIZON, [[0, 'rgba(190,160,120,0)'], [1, 'rgba(190,160,120,0.10)']]));
    drawFarCity();
    drawCity();
    drawCrane();
    drawLighthouse();
    drawFerry();
    drawLanterns();
  }

  /** Distant skyline: taller and hazier than the main row, only a few
   * faint windows — distance, not detail. */
  function drawFarCity() {
    for (const [bx, bw, bh] of FAR_BUILDINGS) {
      rect(bx, HORIZON - bh, bw, bh, 'rgba(22,38,64,0.9)');
    }
    for (const [bx, bw, bh] of FAR_BUILDINGS) {
      for (let wx = bx + 8; wx < bx + bw - 6; wx += 15) {
        for (let wy = HORIZON - bh + 12; wy < 322; wy += 19) {
          if ((wx * 11 + wy * 7) % 6 === 0) rect(wx, wy, 4, 5, 'rgba(245,234,210,0.28)');
        }
      }
    }
  }

  /** Lanterns hung below the HUD strip in both upper corners: a near
   * foreground layer in front of the skyline. */
  function drawLanterns() {
    for (const x of [46, 674]) {
      const bodyY = 104;
      rect(x - 30, bodyY - 21, 60, 60, softGlow(x, bodyY + 9, 2, 30, 0.38, '255,190,90'));
      c.strokeStyle = 'rgba(200,152,84,0.8)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, 88);
      c.lineTo(x, bodyY);
      c.stroke();
      poly([[x - 6, bodyY + 18], [x, bodyY - 3], [x + 6, bodyY + 18]], '#2a1c08');
      rect(x - 4.5, bodyY + 3, 9, 12, '#ffca7a');
      c.strokeStyle = INK.brass;
      c.lineWidth = 1.5;
      c.strokeRect(x - 4.5, bodyY + 3, 9, 12);
    }
  }

  /** Moonlit cloud wisps: flattened radial gradients, fixed positions. */
  function drawClouds() {
    const wisps = [
      [180, 58, 150, 0.07], [438, 108, 195, 0.06], [92, 152, 112, 0.05],
      [566, 168, 132, 0.055], [306, 34, 122, 0.06], [668, 84, 92, 0.05],
    ];
    for (const [cx, cy, rx, a] of wisps) {
      c.save();
      c.translate(cx, cy);
      c.scale(1, 0.085);
      disc(0, 0, rx, softGlow(0, 0, 2, rx, a, '238,220,180'));
      c.restore();
    }
  }

  function drawCity() {
    for (const [bx, bw, bh] of BUILDINGS) rect(bx, HORIZON - bh, bw, bh, INK.silhouette);
    // Window panes lit by a deterministic hash of their position.
    for (const [bx, bw, bh] of BUILDINGS) {
      for (let wx = bx + 6; wx < bx + bw - 5; wx += 11) {
        for (let wy = HORIZON - bh + 8; wy < 326; wy += 14) {
          const lit = ((wx * 7 + wy * 13) % 5) < 3;
          rect(wx, wy, 4, 5, lit ? 'rgba(245,234,210,0.8)' : 'rgba(245,234,210,0.12)');
        }
      }
    }
    // Warehouse row in front: darker and lower.
    for (const [bx, bw, bh] of WATERFRONT) rect(bx, HORIZON - bh, bw, bh, '#0a0806');
  }

  /** Crane silhouette between the rooftops: mast, jib, counter-jib,
   * brace, and a hook block hanging from its cable. */
  function drawCrane() {
    c.strokeStyle = INK.silhouette;
    c.lineCap = 'round';
    const beam = (x0, y0, x1, y1, width) => {
      c.lineWidth = width;
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
      c.stroke();
    };
    // Mast and jibs share one path, as drawn originally.
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(302, HORIZON);
    c.lineTo(302, 192);
    c.moveTo(302, 192);
    c.lineTo(398, 218);
    c.moveTo(302, 192);
    c.lineTo(258, 202);
    c.stroke();
    beam(302, 268, 356, 208, 5);
    beam(382, 214, 382, 260, 2.5);
    rect(374, 260, 16, 10, INK.silhouette);
  }

  function drawLighthouse() {
    // Beam first, behind the tower: wide wedge plus brighter core,
    // both fading with distance so they read as light, not paint.
    const beamWash = (peak, rgb) => {
      const g = c.createLinearGradient(118, 0, 612, 0);
      g.addColorStop(0, `rgba(${rgb},${peak})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      return g;
    };
    poly([[118, 138], [612, 66], [612, 200], [118, 154]], beamWash(0.20, '255,240,190'));
    poly([[118, 142], [612, 100], [612, 172], [118, 150]], beamWash(0.13, '255,246,205'));
    // Tapered tower with two pale bands.
    poly([[74, HORIZON], [150, HORIZON], [132, 158], [92, 158]], '#171208');
    rect(88, 214, 48, 9, 'rgba(245,234,210,0.22)');
    rect(83, 272, 58, 9, 'rgba(245,234,210,0.22)');
    // Lamp room inside its glow.
    rect(80, 114, 64, 64, softGlow(112, 146, 2, 32, 0.55, '255,243,196'));
    rect(98, 132, 28, 28, '#171208');
    poly([[94, 132], [130, 132], [112, 114]], '#171208');
    disc(112, 146, 6, '#fff3c4');
  }

  function drawFerry() {
    // Broken reflections seat the hull on the water.
    for (const [rx, rw] of [[470, 46], [540, 64], [618, 38], [498, 30], [580, 26]]) {
      rect(rx, 342, rw, 3, 'rgba(245,234,210,0.20)');
    }
    for (const [rx, rw] of [[486, 58], [566, 44], [636, 24]]) {
      rect(rx, 350, rw, 3, 'rgba(245,234,210,0.10)');
    }
    rect(424, 338, 30, 3, 'rgba(220,235,248,0.25)');
    rect(434, 345, 24, 3, 'rgba(220,235,248,0.25)');
    // Smoke drifting from the funnel.
    for (const [sx, sy, sr] of [[578, 208, 11], [596, 194, 15], [620, 182, 19]]) {
      disc(sx, sy, sr, 'rgba(198,208,222,0.10)');
    }
    // Hull with raked bow, decks, funnel and masts in silhouette.
    poly([[452, 334], [664, 334], [646, 306], [474, 306]], INK.silhouette);
    const silhouetteBoxes = [
      [486, 282, 144, 24], [512, 258, 94, 24], [548, 224, 18, 34],
      [644, 262, 4, 44], [468, 272, 4, 34],
    ];
    for (const [x, y, w, h] of silhouetteBoxes) rect(x, y, w, h, INK.silhouette);
    rect(546, 224, 22, 9, '#241611');
    rect(472, 316, 168, 2.5, 'rgba(245,234,210,0.5)');
    for (let px = 492; px <= 628; px += 17) disc(px, 326, 2.4, INK.gold);
    for (let wx = 496; wx <= 618; wx += 13) rect(wx, 290, 7, 8, 'rgba(245,234,210,0.85)');
    for (let wx = 522; wx <= 594; wx += 12) rect(wx, 265, 6, 7, 'rgba(245,234,210,0.85)');
    for (const [lx, ly] of [[646, 258], [470, 268]]) disc(lx, ly, 2.6, INK.gold);
  }

  /** Waterfront towers step down both far edges below the horizon so
   * the city wraps the table's shoulders. They hug the outer walls,
   * outside every ball path, with the skyline's window treatment. */
  function drawBackdropWrap() {
    const towers = [[0, 30, 526], [0, 18, 636], [690, 30, 516], [702, 18, 626]];
    for (const [bx, bw, yEnd] of towers) rect(bx, HORIZON, bw, yEnd - HORIZON, INK.silhouette);
    for (const [bx, bw, yEnd] of towers) {
      for (let wx = bx + 5; wx < bx + bw - 4; wx += 10) {
        for (let wy = 348; wy < yEnd - 8; wy += 15) {
          const lit = ((wx * 7 + wy * 13) % 5) < 3;
          rect(wx, wy, 3.5, 4.5, lit ? 'rgba(245,234,210,0.72)' : 'rgba(245,234,210,0.12)');
        }
      }
    }
    c.fillStyle = INK.silhouette;
  }

  const api = {
    drawBackdrop, drawFarCity, drawLanterns, drawClouds, drawCity,
    drawCrane, drawLighthouse, drawFerry, drawBackdropWrap,
  };
  return api;
};
