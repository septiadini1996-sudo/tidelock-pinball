// Minted coins on the field: the chart ring printed under the glass,
// the faceted compass rose at its centre, and the smaller anchor coin
// beside it. All three take their volume from the table's single
// upper-left light — drum walls below, lit rims above, shade pooling
// at the lower right.

import {
  INK,
} from './palette.js';

export const createMedallions = (S) => {
  const c = S.ctx;
  const TAU = Math.PI * 2;

  function disc(x, y, r, paint) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fillStyle = paint;
    c.fill();
  }
  function arc(x, y, r, from, to, paint, width) {
    c.beginPath();
    c.arc(x, y, r, from, to);
    c.strokeStyle = paint;
    c.lineWidth = width;
    c.stroke();
  }
  function groundShadow(cx, cy, r, dx, dy, alpha) {
    c.save();
    c.translate(cx + dx, cy + dy);
    c.scale(1, 0.9);
    disc(0, 0, r, `rgba(3,8,18,${alpha})`);
    c.restore();
  }
  function drum(cx, cy, r, depth, stops, footWidth) {
    const g = c.createLinearGradient(0, cy, 0, cy + depth);
    for (const [at, colour] of stops) g.addColorStop(at, colour);
    c.beginPath();
    c.moveTo(cx - r, cy);
    c.lineTo(cx - r, cy + depth);
    c.arc(cx, cy + depth, r, Math.PI, 0, true);
    c.lineTo(cx + r, cy);
    c.closePath();
    c.fillStyle = g;
    c.fill();
    arc(cx, cy + depth, r - (footWidth === 3 ? 2 : 1.5),
      Math.PI * 0.15, Math.PI * 0.85, 'rgba(16,10,1,0.55)', footWidth);
  }
  function wedge(fx, fy, mid, half, reach, paint, edge) {
    c.beginPath();
    c.moveTo(fx, fy);
    c.lineTo(fx + Math.cos(mid - half) * reach, fy + Math.sin(mid - half) * reach);
    c.lineTo(fx + Math.cos(mid + half) * reach, fy + Math.sin(mid + half) * reach);
    c.closePath();
    c.fillStyle = paint;
    c.fill();
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = 1.5;
      c.stroke();
    }
  }

  /** Chart ring printed under the glass around the compass coin:
   * twelve alternating two-tone segments, a fine inner ring and four
   * cardinal tick bars, all in muted navy print well below the gold
   * devices in brightness. Hardware paints over it afterwards. */
  function drawChartRing(cx, cy, R) {
    c.lineCap = 'butt';
    for (let i = 0; i < 12; i += 1) {
      const tone = i % 2 === 0 ? 'rgba(120,175,220,0.30)' : 'rgba(64,110,160,0.30)';
      arc(cx, cy, R, (i / 12) * TAU + 0.03, ((i + 1) / 12) * TAU - 0.03, tone, 13);
    }
    arc(cx, cy, R - 15, 0, TAU, 'rgba(140,190,228,0.25)', 4);
    c.fillStyle = 'rgba(150,198,232,0.34)';
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * TAU - Math.PI / 2;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const inner = R + 9;
      const outer = R + 27;
      c.beginPath();
      c.moveTo(cx + cos * inner - sin * 5, cy + sin * inner + cos * 5);
      c.lineTo(cx + cos * outer - sin * 5, cy + sin * outer + cos * 5);
      c.lineTo(cx + cos * outer + sin * 5, cy + sin * outer - cos * 5);
      c.lineTo(cx + cos * inner + sin * 5, cy + sin * inner - cos * 5);
      c.closePath();
      c.fill();
    }
  }

  /** Compass rose as a solid coin: gold annulus on a short drum, and a
   * face of sixteen triangular facets alternating light and dark gold
   * like a cut gem — cardinal facets reach furthest, minor ones least,
   * so no flat field survives for the eye to read as print. */
  function drawCompassRose(cx, cy, R) {
    groundShadow(cx, cy, R + 8, 6, 8, 0.42);
    const Ro = R + 5;
    drum(cx, cy, Ro, 11, [[0, '#8a6d1f'], [0.4, '#5e4712'], [1, '#332405']], 3);
    // Face sits a touch up-left on the drum, away from the light.
    const fx = cx - 1.5;
    const fy = cy - 1.5;
    disc(fx, fy, Ro, INK.gold);
    arc(fx, fy, Ro, 0, TAU, '#8a6d1f', 2.5);
    const Rf = R - 5;
    // Near-black grout under the facet fan: the notches between long
    // and short neighbours read as shadowed inlay seams.
    disc(fx, fy, Rf, '#0d0a08');
    for (let i = 0; i < 16; i += 1) {
      const reach = i % 4 === 0 ? 0.96 : (i % 2 === 0 ? 0.8 : 0.64);
      wedge(fx, fy, (i / 16) * TAU - Math.PI / 2, Math.PI / 16, Rf * reach,
        i % 2 === 0 ? '#e8c268' : '#96702a', 'rgba(46,30,3,0.55)');
    }
    // Dome wash unifies the facets under the one light.
    const dome = c.createRadialGradient(fx - 26, fy - 26, 6, fx, fy, R * 1.05);
    dome.addColorStop(0, 'rgba(255,255,255,0.13)');
    dome.addColorStop(0.5, 'rgba(255,255,255,0)');
    dome.addColorStop(1, 'rgba(0,0,0,0.36)');
    disc(fx, fy, Rf, dome);
    // Domed hub cap over the facet roots, dark pivot at its centre.
    const hub = c.createRadialGradient(fx - 4, fy - 4, 1, fx, fy, R * 0.17);
    hub.addColorStop(0, '#ffedb0');
    hub.addColorStop(0.55, '#d9a92f');
    hub.addColorStop(1, '#8a6d1f');
    disc(fx, fy, R * 0.17, hub);
    arc(fx, fy, R * 0.17, 0, TAU, 'rgba(46,30,3,0.6)', 1.5);
    disc(fx, fy, R * 0.06, '#120d08');
    // Gloss pooling on the dome's upper left, clipped to the face.
    c.save();
    c.beginPath();
    c.arc(fx, fy, R - 5, 0, TAU);
    c.clip();
    c.translate(fx - R * 0.34, fy - R * 0.4);
    c.rotate(-0.6);
    c.scale(1, 0.55);
    const sheen = c.createRadialGradient(0, 0, 2, 0, 0, R * 0.52);
    sheen.addColorStop(0, 'rgba(255,255,255,0.20)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    disc(0, 0, R * 0.52, sheen);
    c.restore();
    // Minted rim: light above, shade below, rim shadow on the face.
    arc(fx, fy, R + 2, Math.PI * 1.12, Math.PI * 1.88, 'rgba(255,242,196,0.85)', 7);
    arc(fx, fy, R + 2, Math.PI * 0.12, Math.PI * 0.88, 'rgba(52,34,4,0.8)', 8);
    arc(fx, fy, R - 8, Math.PI * 0.1, Math.PI * 0.62, 'rgba(0,0,0,0.38)', 4);
    arc(fx, fy, R - 8, Math.PI * 1.15, Math.PI * 1.6, 'rgba(255,255,255,0.13)', 4);
  }

  /** Anchor coin: gold annulus, domed navy face with eight shallow
   * light facets under a heavy gold anchor glyph. */
  function drawAnchorMedallion(cx, cy, R) {
    groundShadow(cx, cy, R + 5, 4, 6, 0.40);
    const Ro = R + 3;
    drum(cx, cy, Ro, 9, [[0, '#7d5f1e'], [0.4, '#513b0e'], [1, '#2b1e04']], 2.5);
    const fx = cx - 1;
    const fy = cy - 1;
    disc(fx, fy, Ro, INK.gold);
    arc(fx, fy, Ro, 0, TAU, '#8a6d1f', 2);
    const face = c.createRadialGradient(fx - 8, fy - 8, 2, fx, fy, R);
    face.addColorStop(0, '#274a75');
    face.addColorStop(0.55, '#12233f');
    face.addColorStop(1, '#050403');
    disc(fx, fy, R - 3, face);
    // Facet wedges under the glyph, clipped to the face.
    c.save();
    c.beginPath();
    c.arc(fx, fy, R - 3, 0, TAU);
    c.clip();
    for (let i = 0; i < 8; i += 1) {
      wedge(fx, fy, (i / 8) * TAU - Math.PI / 2, Math.PI / 8, R,
        i % 2 === 0 ? 'rgba(255,214,110,0.07)' : 'rgba(0,0,0,0.18)', null);
    }
    c.restore();
    arc(fx, fy, R - 7, 0, TAU, 'rgba(255,210,87,0.55)', 1.5);
    // Anchor drawn heavy: ring, shank, crossbar, curved arms.
    c.strokeStyle = INK.gold;
    c.lineCap = 'round';
    c.lineWidth = 4.5;
    c.beginPath();
    c.arc(fx, fy - R * 0.5, R * 0.13, 0, TAU);
    c.stroke();
    c.beginPath();
    c.moveTo(fx, fy - R * 0.37);
    c.lineTo(fx, fy + R * 0.4);
    c.moveTo(fx - R * 0.3, fy - R * 0.14);
    c.lineTo(fx + R * 0.3, fy - R * 0.14);
    c.moveTo(fx - R * 0.48, fy + R * 0.1);
    c.quadraticCurveTo(fx - R * 0.34, fy + R * 0.55, fx, fy + R * 0.52);
    c.quadraticCurveTo(fx + R * 0.34, fy + R * 0.55, fx + R * 0.48, fy + R * 0.1);
    c.stroke();
    // Solid flukes at the arm tips.
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(fx + s * R * 0.5, fy + R * 0.06);
      c.lineTo(fx + s * R * 0.28, fy + R * 0.14);
      c.lineTo(fx + s * R * 0.42, fy + R * 0.32);
      c.closePath();
      c.fillStyle = INK.gold;
      c.fill();
    }
    arc(fx, fy, R + 1, Math.PI * 1.12, Math.PI * 1.88, 'rgba(255,242,196,0.85)', 6);
    arc(fx, fy, R + 1, Math.PI * 0.12, Math.PI * 0.88, 'rgba(52,34,4,0.8)', 6);
    arc(fx, fy, R - 5, Math.PI * 0.1, Math.PI * 0.62, 'rgba(0,0,0,0.38)', 3);
  }

  const api = { drawChartRing, drawCompassRose, drawAnchorMedallion };
  return api;
};
