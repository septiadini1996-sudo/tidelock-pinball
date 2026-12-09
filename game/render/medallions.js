// The two playfield medallions and the chart ring printed under the
// glass: compass rose, anchor coin, ring — minted-coin volume from
// the one upper-left light. Split from playfield.js in v1.16.

import { INK } from './palette.js';

export function createMedallions(S) {

  /** A bold navigational-chart ring printed UNDER the glass around the
   * compass medallion (v1.6): twelve alternating two-tone segments in a
   * thick band, four cardinal tick bars and a fine inner ring — graphic
   * mass that fills the mid-field at 512 px while staying in the muted
   * navy print register, clearly below the gold devices in brightness.
   * Print only: it passes under the barrel, lock and walkway, which are
   * painted after it, exactly as playfield art passes under hardware. */
  function drawChartRing(cx, cy, R) {
    S.ctx.lineCap = 'butt';
    for (let i = 0; i < 12; i += 1) {
      const a0 = (i / 12) * Math.PI * 2 + 0.03;
      const a1 = ((i + 1) / 12) * Math.PI * 2 - 0.03;
      S.ctx.beginPath();
      S.ctx.arc(cx, cy, R, a0, a1);
      S.ctx.strokeStyle = i % 2 === 0 ? 'rgba(120,175,220,0.30)' : 'rgba(64,110,160,0.30)';
      S.ctx.lineWidth = 13;
      S.ctx.stroke();
    }
    S.ctx.beginPath();
    S.ctx.arc(cx, cy, R - 15, 0, Math.PI * 2);
    S.ctx.strokeStyle = 'rgba(140,190,228,0.25)';
    S.ctx.lineWidth = 4;
    S.ctx.stroke();
    S.ctx.fillStyle = 'rgba(150,198,232,0.34)';
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2 - Math.PI / 2;
      const x0 = cx + Math.cos(a) * (R + 9);
      const y0 = cy + Math.sin(a) * (R + 9);
      const x1 = cx + Math.cos(a) * (R + 27);
      const y1 = cy + Math.sin(a) * (R + 27);
      S.ctx.beginPath();
      S.ctx.moveTo(x0 - Math.sin(a) * 5, y0 + Math.cos(a) * 5);
      S.ctx.lineTo(x1 - Math.sin(a) * 5, y1 + Math.cos(a) * 5);
      S.ctx.lineTo(x1 + Math.sin(a) * 5, y1 - Math.cos(a) * 5);
      S.ctx.lineTo(x0 + Math.sin(a) * 5, y0 - Math.cos(a) * 5);
      S.ctx.closePath();
      S.ctx.fill();
    }
  }


  function drawCompassRose(cx, cy, R) {
    // A SOLID medallion, not an engraving: a heavy gold annulus around a
    // deep navy face, with FILLED two-tone star points and a solid hub —
    // an object with weight that survives the 512 px shrink.
    // Contact shadow grounds it on the field (v1.7: offset down-right,
    // matching the one light direction used across the whole table).
    S.ctx.save();
    S.ctx.translate(cx + 6, cy + 8);
    S.ctx.scale(1, 0.9);
    S.ctx.beginPath();
    S.ctx.arc(0, 0, R + 8, 0, Math.PI * 2);
    S.ctx.fillStyle = 'rgba(3,8,18,0.42)';
    S.ctx.fill();
    S.ctx.restore();
    // Drum wall (v1.11): the v1.10 rim shading alone still read as a
    // print at 512 px, so the medallion now stands on a short metal
    // drum — the same construction that passed the volume test on the
    // bumpers: a shaded wall below the disc, darkest at its foot. The
    // disc then sits 1.5 px up-left on the drum, so the wall shows
    // thickest at the lower right, away from the light.
    const Ro = R + 5;
    const MW = 11;
    const wallGrad = S.ctx.createLinearGradient(0, cy, 0, cy + MW);
    wallGrad.addColorStop(0, '#8a6d1f');
    wallGrad.addColorStop(0.4, '#5e4712');
    wallGrad.addColorStop(1, '#332405');
    S.ctx.beginPath();
    S.ctx.moveTo(cx - Ro, cy);
    S.ctx.lineTo(cx - Ro, cy + MW);
    S.ctx.arc(cx, cy + MW, Ro, Math.PI, 0, true);
    S.ctx.lineTo(cx + Ro, cy);
    S.ctx.closePath();
    S.ctx.fillStyle = wallGrad;
    S.ctx.fill();
    S.ctx.beginPath();
    S.ctx.arc(cx, cy + MW, Ro - 2, Math.PI * 0.15, Math.PI * 0.85);
    S.ctx.strokeStyle = 'rgba(16,10,1,0.55)';
    S.ctx.lineWidth = 3;
    S.ctx.stroke();
    const fx = cx - 1.5;
    const fy = cy - 1.5;
    // Outer rim: solid gold disc, dark brass edge, navy face on top.
    S.ctx.beginPath();
    S.ctx.arc(fx, fy, Ro, 0, Math.PI * 2);
    S.ctx.fillStyle = INK.gold;
    S.ctx.fill();
    S.ctx.strokeStyle = '#8a6d1f';
    S.ctx.lineWidth = 2.5;
    S.ctx.stroke();
    // Faceted compass rose (v1.13): two rounds of dome shading still
    // left the face reading as a flat navy print at 512 px — a smooth
    // gradient over an inlay star loses to the shrink. The flat star
    // is GONE. The face is now a true mariner's rose: SIXTEEN
    // triangular facets radiating from the hub, alternating light and
    // dark gold like a cut gem, the cardinal facets reaching furthest
    // (0.96), the intercardinal next (0.80), the minor facets shortest
    // (0.64). The whole face is faceted surface — no flat field is
    // left for the eye to read as print.
    const Rf = R - 5;
    // Grout disc under the fan: near-black navy, so the hairline
    // notches between a long facet and its shorter neighbours read as
    // the shadowed seams of the inlay, not as missing paint.
    S.ctx.beginPath();
    S.ctx.arc(fx, fy, Rf, 0, Math.PI * 2);
    S.ctx.fillStyle = '#081120';
    S.ctx.fill();
    for (let i = 0; i < 16; i += 1) {
      const aMid = (i / 16) * Math.PI * 2 - Math.PI / 2;
      const half = Math.PI / 16;
      const reach = i % 4 === 0 ? 0.96 : (i % 2 === 0 ? 0.8 : 0.64);
      const rOut = Rf * reach;
      S.ctx.beginPath();
      S.ctx.moveTo(fx, fy);
      S.ctx.lineTo(fx + Math.cos(aMid - half) * rOut, fy + Math.sin(aMid - half) * rOut);
      S.ctx.lineTo(fx + Math.cos(aMid + half) * rOut, fy + Math.sin(aMid + half) * rOut);
      S.ctx.closePath();
      S.ctx.fillStyle = i % 2 === 0 ? '#e8c268' : '#96702a';
      S.ctx.fill();
      S.ctx.strokeStyle = 'rgba(46,30,3,0.55)';
      S.ctx.lineWidth = 1.5;
      S.ctx.stroke();
    }
    // Dome wash over the fan: a transparent radial light, pooled
    // toward the upper-left, falling to shade at the rim — the facets
    // carry the volume; this unifies them under the table's one light
    // direction and keeps the face convex.
    const dome = S.ctx.createRadialGradient(fx - 26, fy - 26, 6, fx, fy, R * 1.05);
    dome.addColorStop(0, 'rgba(255,255,255,0.13)');
    dome.addColorStop(0.5, 'rgba(255,255,255,0)');
    dome.addColorStop(1, 'rgba(0,0,0,0.36)');
    S.ctx.beginPath();
    S.ctx.arc(fx, fy, Rf, 0, Math.PI * 2);
    S.ctx.fillStyle = dome;
    S.ctx.fill();
    // Hub: a small DOMED cap — radial gold lit upper-left — seated
    // over the facet roots, with a dark pivot dot at its centre.
    const hub = S.ctx.createRadialGradient(fx - 4, fy - 4, 1, fx, fy, R * 0.17);
    hub.addColorStop(0, '#ffedb0');
    hub.addColorStop(0.55, '#d9a92f');
    hub.addColorStop(1, '#8a6d1f');
    S.ctx.beginPath();
    S.ctx.arc(fx, fy, R * 0.17, 0, Math.PI * 2);
    S.ctx.fillStyle = hub;
    S.ctx.fill();
    S.ctx.strokeStyle = 'rgba(46,30,3,0.6)';
    S.ctx.lineWidth = 1.5;
    S.ctx.stroke();
    S.ctx.beginPath();
    S.ctx.arc(fx, fy, R * 0.06, 0, Math.PI * 2);
    S.ctx.fillStyle = '#0a1428';
    S.ctx.fill();
    // Specular sheen (v1.12): a soft gloss pooling on the dome's
    // upper-left, clipped to the face — the highlight a convex disc
    // throws back at the viewer.
    S.ctx.save();
    S.ctx.beginPath();
    S.ctx.arc(fx, fy, R - 5, 0, Math.PI * 2);
    S.ctx.clip();
    S.ctx.translate(fx - R * 0.34, fy - R * 0.4);
    S.ctx.rotate(-0.6);
    S.ctx.scale(1, 0.55);
    const sheen = S.ctx.createRadialGradient(0, 0, 2, 0, 0, R * 0.52);
    sheen.addColorStop(0, 'rgba(255,255,255,0.20)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    S.ctx.beginPath();
    S.ctx.arc(0, 0, R * 0.52, 0, Math.PI * 2);
    S.ctx.fillStyle = sheen;
    S.ctx.fill();
    S.ctx.restore();
    // Minted-coin rim (v1.10): the medallion must read as a raised metal
    // disc, not a print — the rim's upper arc catches the light, its
    // lower arc falls into shade, and the face's inner edge carries the
    // shadow the rim throws onto it (lower-right) with a faint bounce
    // of light on the opposite edge.
    S.ctx.beginPath();
    S.ctx.arc(fx, fy, R + 2, Math.PI * 1.12, Math.PI * 1.88);
    S.ctx.strokeStyle = 'rgba(255,242,196,0.85)';
    S.ctx.lineWidth = 7;
    S.ctx.stroke();
    S.ctx.beginPath();
    S.ctx.arc(fx, fy, R + 2, Math.PI * 0.12, Math.PI * 0.88);
    S.ctx.strokeStyle = 'rgba(52,34,4,0.8)';
    S.ctx.lineWidth = 8;
    S.ctx.stroke();
    S.ctx.beginPath();
    S.ctx.arc(fx, fy, R - 8, Math.PI * 0.1, Math.PI * 0.62);
    S.ctx.strokeStyle = 'rgba(0,0,0,0.38)';
    S.ctx.lineWidth = 4;
    S.ctx.stroke();
    S.ctx.beginPath();
    S.ctx.arc(fx, fy, R - 8, Math.PI * 1.15, Math.PI * 1.6);
    S.ctx.strokeStyle = 'rgba(255,255,255,0.13)';
    S.ctx.lineWidth = 4;
    S.ctx.stroke();
  }


  function drawAnchorMedallion(cx, cy, R) {
    // A SOLID coin: filled gold annulus, filled navy face, and a THICK
    // gold anchor with solid flukes — no line engraving.
    // Contact shadow (v1.7), same treatment as the compass medallion.
    S.ctx.save();
    S.ctx.translate(cx + 4, cy + 6);
    S.ctx.scale(1, 0.9);
    S.ctx.beginPath();
    S.ctx.arc(0, 0, R + 5, 0, Math.PI * 2);
    S.ctx.fillStyle = 'rgba(3,8,18,0.40)';
    S.ctx.fill();
    S.ctx.restore();
    // Drum wall (v1.11), same construction as the compass medallion:
    // a short shaded bronze wall under the disc, darkest at its foot,
    // and the disc seated 1 px up-left on it.
    const Ro = R + 3;
    const MW = 9;
    const wallGrad = S.ctx.createLinearGradient(0, cy, 0, cy + MW);
    wallGrad.addColorStop(0, '#7d5f1e');
    wallGrad.addColorStop(0.4, '#513b0e');
    wallGrad.addColorStop(1, '#2b1e04');
    S.ctx.beginPath();
    S.ctx.moveTo(cx - Ro, cy);
    S.ctx.lineTo(cx - Ro, cy + MW);
    S.ctx.arc(cx, cy + MW, Ro, Math.PI, 0, true);
    S.ctx.lineTo(cx + Ro, cy);
    S.ctx.closePath();
    S.ctx.fillStyle = wallGrad;
    S.ctx.fill();
    S.ctx.beginPath();
    S.ctx.arc(cx, cy + MW, Ro - 1.5, Math.PI * 0.15, Math.PI * 0.85);
    S.ctx.strokeStyle = 'rgba(16,10,1,0.55)';
    S.ctx.lineWidth = 2.5;
    S.ctx.stroke();
    const fx = cx - 1;
    const fy = cy - 1;
    S.ctx.beginPath();
    S.ctx.arc(fx, fy, Ro, 0, Math.PI * 2);
    S.ctx.fillStyle = INK.gold;
    S.ctx.fill();
    S.ctx.strokeStyle = '#8a6d1f';
    S.ctx.lineWidth = 2;
    S.ctx.stroke();
    // Firmer dome (v1.12, strengthened v1.13): the same radial
    // falloff as the compass face — lit upper-left, dark at the rim,
    // with a deeper falloff so the small face holds its convexity.
    const aFace = S.ctx.createRadialGradient(fx - 8, fy - 8, 2, fx, fy, R);
    aFace.addColorStop(0, '#274a75');
    aFace.addColorStop(0.55, '#12233f');
    aFace.addColorStop(1, '#04080f');
    S.ctx.beginPath();
    S.ctx.arc(fx, fy, R - 3, 0, Math.PI * 2);
    S.ctx.fillStyle = aFace;
    S.ctx.fill();
    // Light facets (v1.13): eight shallow wedges alternating light
    // and shade under the glyph, clipped to the face — the same
    // faceted construction as the compass rose, at this coin's scale,
    // so the small face is surface too, not a print under the anchor.
    S.ctx.save();
    S.ctx.beginPath();
    S.ctx.arc(fx, fy, R - 3, 0, Math.PI * 2);
    S.ctx.clip();
    for (let i = 0; i < 8; i += 1) {
      const aMid = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const half = Math.PI / 8;
      S.ctx.beginPath();
      S.ctx.moveTo(fx, fy);
      S.ctx.lineTo(fx + Math.cos(aMid - half) * R, fy + Math.sin(aMid - half) * R);
      S.ctx.lineTo(fx + Math.cos(aMid + half) * R, fy + Math.sin(aMid + half) * R);
      S.ctx.closePath();
      S.ctx.fillStyle = i % 2 === 0 ? 'rgba(255,214,110,0.07)' : 'rgba(0,0,0,0.18)';
      S.ctx.fill();
    }
    S.ctx.restore();
    S.ctx.beginPath();
    S.ctx.arc(fx, fy, R - 7, 0, Math.PI * 2);
    S.ctx.strokeStyle = 'rgba(255,210,87,0.55)';
    S.ctx.lineWidth = 1.5;
    S.ctx.stroke();
    // Anchor glyph, drawn heavy: ring, shank, crossbar, curved arms.
    S.ctx.strokeStyle = INK.gold;
    S.ctx.lineCap = 'round';
    S.ctx.lineWidth = 4.5;
    S.ctx.beginPath();
    S.ctx.arc(fx, fy - R * 0.5, R * 0.13, 0, Math.PI * 2);
    S.ctx.stroke();
    S.ctx.beginPath();
    S.ctx.moveTo(fx, fy - R * 0.37);
    S.ctx.lineTo(fx, fy + R * 0.4);
    S.ctx.moveTo(fx - R * 0.3, fy - R * 0.14);
    S.ctx.lineTo(fx + R * 0.3, fy - R * 0.14);
    S.ctx.moveTo(fx - R * 0.48, fy + R * 0.1);
    S.ctx.quadraticCurveTo(fx - R * 0.34, fy + R * 0.55, fx, fy + R * 0.52);
    S.ctx.quadraticCurveTo(fx + R * 0.34, fy + R * 0.55, fx + R * 0.48, fy + R * 0.1);
    S.ctx.stroke();
    // Flukes: solid arrowheads at the arm tips.
    for (const s of [-1, 1]) {
      S.ctx.beginPath();
      S.ctx.moveTo(fx + s * R * 0.5, fy + R * 0.06);
      S.ctx.lineTo(fx + s * R * 0.28, fy + R * 0.14);
      S.ctx.lineTo(fx + s * R * 0.42, fy + R * 0.32);
      S.ctx.closePath();
      S.ctx.fillStyle = INK.gold;
      S.ctx.fill();
    }
    // Minted-coin rim (v1.10, thickened v1.11), same treatment as the
    // compass medallion: lit upper arc, shaded lower arc, inner rim
    // shadow on the face.
    S.ctx.beginPath();
    S.ctx.arc(fx, fy, R + 1, Math.PI * 1.12, Math.PI * 1.88);
    S.ctx.strokeStyle = 'rgba(255,242,196,0.85)';
    S.ctx.lineWidth = 6;
    S.ctx.stroke();
    S.ctx.beginPath();
    S.ctx.arc(fx, fy, R + 1, Math.PI * 0.12, Math.PI * 0.88);
    S.ctx.strokeStyle = 'rgba(52,34,4,0.8)';
    S.ctx.lineWidth = 6;
    S.ctx.stroke();
    S.ctx.beginPath();
    S.ctx.arc(fx, fy, R - 5, Math.PI * 0.1, Math.PI * 0.62);
    S.ctx.strokeStyle = 'rgba(0,0,0,0.38)';
    S.ctx.lineWidth = 3;
    S.ctx.stroke();
  }

  return { drawChartRing, drawCompassRose, drawAnchorMedallion };
}
