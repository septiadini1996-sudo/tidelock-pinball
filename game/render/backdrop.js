// Harbour backdrop: skyline rows, lanterns, clouds, crane, lighthouse, ferry, side wrap.
// Split from render.js in v1.16 (mechanical move, no logic change):
// functions receive the shared renderer scope S and call siblings
// in other modules through it.

import { TABLE } from '../table.js';
import { BUILDINGS, FAR_BUILDINGS, WATERFRONT } from './cityscape.js';
import { INK } from './palette.js';

export function createBackdrop(S) {
  /** Harbour backdrop across the top arch: a filled night sky (dense stars,
   * moonlit cloud wisps, horizon haze), the tall city silhouette with lit
   * windows, a harbour crane, a lighthouse with a lit beam, and a ferry
   * riding clear of the city on open water. */
  function drawBackdrop() {
    const sky = S.ctx.createLinearGradient(0, 0, 0, 336);
    sky.addColorStop(0, '#241a10');
    sky.addColorStop(0.6, '#2e2013');
    sky.addColorStop(1, INK.sky);
    S.ctx.fillStyle = sky;
    S.ctx.fillRect(0, 0, TABLE.width, 336);
    drawClouds();
    // Stars (fixed arithmetic scatter, deterministic) — dense enough that
    // the upper sky still reads as a night sky once shrunk to 512 px.
    S.ctx.fillStyle = INK.cream;
    for (let i = 0; i < 130; i += 1) {
      const sx = ((i * 167) % 690) + 12;
      const sy = ((i * 89) % 205) + 8;
      if (sx > 58 && sx < 168 && sy > 96) continue; // keep the lighthouse clear
      if (Math.hypot(sx - 632, sy - 50) < 40) continue; // keep the moon clear
      S.ctx.globalAlpha = 0.14 + (i % 4) * 0.11;
      const s = i % 9 === 0 ? 2.6 : 1.8;
      S.ctx.fillRect(sx, sy, s, s);
    }
    S.ctx.globalAlpha = 1;
    // Moon with a soft halo.
    const halo = S.ctx.createRadialGradient(632, 50, 6, 632, 50, 52);
    halo.addColorStop(0, 'rgba(245,234,210,0.32)');
    halo.addColorStop(1, 'rgba(245,234,210,0)');
    S.ctx.fillStyle = halo;
    S.ctx.fillRect(580, 0, 104, 102);
    S.ctx.beginPath();
    S.ctx.arc(632, 50, 15, 0, Math.PI * 2);
    S.ctx.fillStyle = INK.cream;
    S.ctx.fill();
    // Horizon haze: a pale band where sky meets water.
    const haze = S.ctx.createLinearGradient(0, 236, 0, 336);
    haze.addColorStop(0, 'rgba(190,160,120,0)');
    haze.addColorStop(1, 'rgba(190,160,120,0.10)');
    S.ctx.fillStyle = haze;
    S.ctx.fillRect(0, 236, TABLE.width, 100);
    drawFarCity();
    drawCity();
    drawCrane();
    drawLighthouse();
    drawFerry();
    drawLanterns();
  }

  /** Far skyline (v1.10): a taller, hazier row behind the main city,
   * dim blue-grey with only a few faint windows — distance, not detail. */
  function drawFarCity() {
    S.ctx.fillStyle = 'rgba(22,38,64,0.9)';
    for (const [bx, bw, bh] of FAR_BUILDINGS) S.ctx.fillRect(bx, 336 - bh, bw, bh);
    for (const [bx, bw, bh] of FAR_BUILDINGS) {
      for (let wx = bx + 8; wx < bx + bw - 6; wx += 15) {
        for (let wy = 336 - bh + 12; wy < 322; wy += 19) {
          if ((wx * 11 + wy * 7) % 6 !== 0) continue;
          S.ctx.fillStyle = 'rgba(245,234,210,0.28)';
          S.ctx.fillRect(wx, wy, 4, 5);
        }
      }
    }
  }

  /** Hanging lanterns (v1.10): warm foreground accents in the backdrop
   * band's upper corners, hung just below the HUD strip — a near layer
   * in front of the skyline. Cord, brass cap, glowing amber body. */
  function drawLanterns() {
    for (const x of [46, 674]) {
      const top = 88;
      const bodyY = 104;
      const glow = S.ctx.createRadialGradient(x, bodyY + 9, 2, x, bodyY + 9, 30);
      glow.addColorStop(0, 'rgba(255,190,90,0.38)');
      glow.addColorStop(1, 'rgba(255,190,90,0)');
      S.ctx.fillStyle = glow;
      S.ctx.fillRect(x - 30, bodyY - 21, 60, 60);
      S.ctx.strokeStyle = 'rgba(200,152,84,0.8)';
      S.ctx.lineWidth = 2;
      S.ctx.beginPath();
      S.ctx.moveTo(x, top);
      S.ctx.lineTo(x, bodyY);
      S.ctx.stroke();
      S.ctx.beginPath();
      S.ctx.moveTo(x - 6, bodyY + 18);
      S.ctx.lineTo(x, bodyY - 3);
      S.ctx.lineTo(x + 6, bodyY + 18);
      S.ctx.closePath();
      S.ctx.fillStyle = '#2a1c08';
      S.ctx.fill();
      S.ctx.fillStyle = '#ffca7a';
      S.ctx.fillRect(x - 4.5, bodyY + 3, 9, 12);
      S.ctx.strokeStyle = INK.brass;
      S.ctx.lineWidth = 1.5;
      S.ctx.strokeRect(x - 4.5, bodyY + 3, 9, 12);
    }
  }

  /** Thin moonlit cloud wisps across the upper sky (deterministic). */
  function drawClouds() {
    const wisps = [
      [180, 58, 150, 0.07], [438, 108, 195, 0.06], [92, 152, 112, 0.05],
      [566, 168, 132, 0.055], [306, 34, 122, 0.06], [668, 84, 92, 0.05],
    ];
    for (const [cx, cy, rx, a] of wisps) {
      S.ctx.save();
      S.ctx.translate(cx, cy);
      S.ctx.scale(1, 0.085);
      const g = S.ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
      g.addColorStop(0, `rgba(238,220,180,${a})`);
      g.addColorStop(1, 'rgba(238,220,180,0)');
      S.ctx.fillStyle = g;
      S.ctx.beginPath();
      S.ctx.arc(0, 0, rx, 0, Math.PI * 2);
      S.ctx.fill();
      S.ctx.restore();
    }
  }

  function drawCity() {
    S.ctx.fillStyle = INK.silhouette;
    for (const [bx, bw, bh] of BUILDINGS) S.ctx.fillRect(bx, 336 - bh, bw, bh);
    // Lit windows, deterministic per block.
    for (const [bx, bw, bh] of BUILDINGS) {
      for (let wx = bx + 6; wx < bx + bw - 5; wx += 11) {
        for (let wy = 336 - bh + 8; wy < 326; wy += 14) {
          S.ctx.fillStyle = ((wx * 7 + wy * 13) % 5) < 3
            ? 'rgba(245,234,210,0.8)' : 'rgba(245,234,210,0.12)';
          S.ctx.fillRect(wx, wy, 4, 5);
        }
      }
    }
    // Nearer waterfront warehouses: a darker, lower second row.
    S.ctx.fillStyle = '#0a0806';
    for (const [bx, bw, bh] of WATERFRONT) S.ctx.fillRect(bx, 336 - bh, bw, bh);
  }

  /** A harbour crane silhouette rising between the rooftops. */
  function drawCrane() {
    S.ctx.strokeStyle = INK.silhouette;
    S.ctx.lineCap = 'round';
    S.ctx.lineWidth = 7;
    S.ctx.beginPath();
    S.ctx.moveTo(302, 336);
    S.ctx.lineTo(302, 192); // mast
    S.ctx.moveTo(302, 192);
    S.ctx.lineTo(398, 218); // jib
    S.ctx.moveTo(302, 192);
    S.ctx.lineTo(258, 202); // counter-jib
    S.ctx.stroke();
    S.ctx.lineWidth = 5;
    S.ctx.beginPath();
    S.ctx.moveTo(302, 268);
    S.ctx.lineTo(356, 208); // brace
    S.ctx.stroke();
    S.ctx.lineWidth = 2.5;
    S.ctx.beginPath();
    S.ctx.moveTo(382, 214);
    S.ctx.lineTo(382, 260); // cable
    S.ctx.stroke();
    S.ctx.fillStyle = INK.silhouette;
    S.ctx.fillRect(374, 260, 16, 10); // hook block
  }

  function drawLighthouse() {
    // Beam first (behind the tower): a lit wedge with a brighter core,
    // gradient-faded so it still reads as light at 512 px.
    const beamGrad = S.ctx.createLinearGradient(118, 0, 612, 0);
    beamGrad.addColorStop(0, 'rgba(255,240,190,0.20)');
    beamGrad.addColorStop(1, 'rgba(255,240,190,0)');
    S.ctx.beginPath();
    S.ctx.moveTo(118, 138);
    S.ctx.lineTo(612, 66);
    S.ctx.lineTo(612, 200);
    S.ctx.lineTo(118, 154);
    S.ctx.closePath();
    S.ctx.fillStyle = beamGrad;
    S.ctx.fill();
    const coreGrad = S.ctx.createLinearGradient(118, 0, 612, 0);
    coreGrad.addColorStop(0, 'rgba(255,246,205,0.13)');
    coreGrad.addColorStop(1, 'rgba(255,246,205,0)');
    S.ctx.beginPath();
    S.ctx.moveTo(118, 142);
    S.ctx.lineTo(612, 100);
    S.ctx.lineTo(612, 172);
    S.ctx.lineTo(118, 150);
    S.ctx.closePath();
    S.ctx.fillStyle = coreGrad;
    S.ctx.fill();
    // Tower: a tapered silhouette with two pale bands.
    S.ctx.beginPath();
    S.ctx.moveTo(74, 336);
    S.ctx.lineTo(150, 336);
    S.ctx.lineTo(132, 158);
    S.ctx.lineTo(92, 158);
    S.ctx.closePath();
    S.ctx.fillStyle = '#171208';
    S.ctx.fill();
    S.ctx.fillStyle = 'rgba(245,234,210,0.22)';
    S.ctx.fillRect(88, 214, 48, 9);
    S.ctx.fillRect(83, 272, 58, 9);
    // Lamp room and its glow.
    const glow = S.ctx.createRadialGradient(112, 146, 2, 112, 146, 32);
    glow.addColorStop(0, 'rgba(255,243,196,0.55)');
    glow.addColorStop(1, 'rgba(255,243,196,0)');
    S.ctx.fillStyle = glow;
    S.ctx.fillRect(80, 114, 64, 64);
    S.ctx.fillStyle = '#171208';
    S.ctx.fillRect(98, 132, 28, 28);
    S.ctx.beginPath();
    S.ctx.moveTo(94, 132);
    S.ctx.lineTo(130, 132);
    S.ctx.lineTo(112, 114);
    S.ctx.closePath();
    S.ctx.fill();
    S.ctx.beginPath();
    S.ctx.arc(112, 146, 6, 0, Math.PI * 2);
    S.ctx.fillStyle = '#fff3c4';
    S.ctx.fill();
  }

  function drawFerry() {
    // Reflections first: broken light on the water under the hull, so the
    // ship sits ON the harbour, clear of the city mass behind it.
    S.ctx.fillStyle = 'rgba(245,234,210,0.20)';
    for (const [rx, rw] of [[470, 46], [540, 64], [618, 38], [498, 30], [580, 26]]) {
      S.ctx.fillRect(rx, 342, rw, 3);
    }
    S.ctx.fillStyle = 'rgba(245,234,210,0.10)';
    for (const [rx, rw] of [[486, 58], [566, 44], [636, 24]]) {
      S.ctx.fillRect(rx, 350, rw, 3);
    }
    // Stern wake foam.
    S.ctx.fillStyle = 'rgba(220,235,248,0.25)';
    S.ctx.fillRect(424, 338, 30, 3);
    S.ctx.fillRect(434, 345, 24, 3);
    // Smoke wisps above the funnel.
    S.ctx.fillStyle = 'rgba(198,208,222,0.10)';
    for (const [sx, sy, sr] of [[578, 208, 11], [596, 194, 15], [620, 182, 19]]) {
      S.ctx.beginPath();
      S.ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      S.ctx.fill();
    }
    S.ctx.fillStyle = INK.silhouette;
    // Hull with a raked bow (right).
    S.ctx.beginPath();
    S.ctx.moveTo(452, 334);
    S.ctx.lineTo(664, 334);
    S.ctx.lineTo(646, 306);
    S.ctx.lineTo(474, 306);
    S.ctx.closePath();
    S.ctx.fill();
    S.ctx.fillRect(486, 282, 144, 24); // main deck
    S.ctx.fillRect(512, 258, 94, 24); // upper cabin
    S.ctx.fillRect(548, 224, 18, 34); // funnel
    S.ctx.fillRect(644, 262, 4, 44); // bow mast
    S.ctx.fillRect(468, 272, 4, 34); // stern mast
    // Funnel cap.
    S.ctx.fillStyle = '#241611';
    S.ctx.fillRect(546, 224, 22, 9);
    // Hull stripe and a row of portholes.
    S.ctx.fillStyle = 'rgba(245,234,210,0.5)';
    S.ctx.fillRect(472, 316, 168, 2.5);
    S.ctx.fillStyle = INK.gold;
    for (let px = 492; px <= 628; px += 17) {
      S.ctx.beginPath();
      S.ctx.arc(px, 326, 2.4, 0, Math.PI * 2);
      S.ctx.fill();
    }
    // Lit windows on both decks.
    S.ctx.fillStyle = 'rgba(245,234,210,0.85)';
    for (let wx = 496; wx <= 618; wx += 13) S.ctx.fillRect(wx, 290, 7, 8);
    for (let wx = 522; wx <= 594; wx += 12) S.ctx.fillRect(wx, 265, 6, 7);
    // Masthead lamps.
    S.ctx.fillStyle = INK.gold;
    for (const [lx, ly] of [[646, 258], [470, 268]]) {
      S.ctx.beginPath();
      S.ctx.arc(lx, ly, 2.6, 0, Math.PI * 2);
      S.ctx.fill();
    }
  }

  /** Backdrop wrap (v1.7, lengthened v1.8): two waterfront towers step
   * down the far edges below the horizon, so the city wraps the table's
   * shoulders instead of ending at a straight skyline cut. v1.8 lets
   * them fall roughly 100 px further, deepening the wrap. Same window
   * treatment as the main skyline (dense lit panes — texture, not
   * void). They hug the outer walls (x < 34, x > 690): outside every
   * ball path. */
  function drawBackdropWrap() {
    S.ctx.fillStyle = INK.silhouette;
    S.ctx.fillRect(0, 336, 30, 190);
    S.ctx.fillRect(0, 336, 18, 300);
    S.ctx.fillRect(690, 336, 30, 180);
    S.ctx.fillRect(702, 336, 18, 290);
    for (const [bx, bw, yEnd] of [[0, 30, 526], [0, 18, 636], [690, 30, 516], [702, 18, 626]]) {
      for (let wx = bx + 5; wx < bx + bw - 4; wx += 10) {
        for (let wy = 348; wy < yEnd - 8; wy += 15) {
          S.ctx.fillStyle = ((wx * 7 + wy * 13) % 5) < 3
            ? 'rgba(245,234,210,0.72)' : 'rgba(245,234,210,0.12)';
          S.ctx.fillRect(wx, wy, 3.5, 4.5);
        }
      }
    }
    S.ctx.fillStyle = INK.silhouette;
  }

  return { drawBackdrop, drawFarCity, drawLanterns, drawClouds, drawCity, drawCrane, drawLighthouse, drawFerry, drawBackdropWrap };
}
