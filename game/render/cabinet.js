// Cabinet trough: layered side walls, backglass posts, apron.
// Split from render.js in v1.16 (mechanical move, no logic change):
// functions receive the shared renderer scope S and call siblings
// in other modules through it.

import { TABLE } from '../table.js';

export function createCabinet(S) {
  /** Cabinet depth (v1.7, layered v1.8): the table sits in a TROUGH,
   * not on a sheet of paper. Timber wall bands run down both outer
   * walls from the horizon to the apron. v1.8 stacks them into
   * LAYERED RAILS, outside-in: a dark outer band with its own dim
   * hairline, the seamed plank body (a groove with a lit lip every
   * 26 px — a strong luminance step, so the bands stay textured
   * surface at 512 px, never dead), a groove of shadow, and the gold
   * trim line on the inner lip where the wall meets the field. A
   * full-width timber apron closes the bottom. Pure cabinet: every
   * band lives OUTSIDE the play walls (x < 34, x > 694, y > 1142) —
   * no ball path is touched. */
  function drawSideWall(x, w, lipAtRight) {
    const g = S.ctx.createLinearGradient(x, 336, x, 1174);
    g.addColorStop(0, '#4a3418');
    g.addColorStop(0.25, '#3a2812');
    g.addColorStop(1, '#241708');
    S.ctx.fillStyle = g;
    S.ctx.fillRect(x, 336, w, 838);
    // Plank seams: a dark groove with a lit lip under it.
    for (let sy = 362; sy < 1170; sy += 26) {
      S.ctx.fillStyle = 'rgba(8,5,2,0.60)';
      S.ctx.fillRect(x, sy, w, 2.5);
      S.ctx.fillStyle = 'rgba(230,190,110,0.30)';
      S.ctx.fillRect(x, sy + 2.5, w, 1.5);
    }
    // Layer 1 (v1.8): the dark outer band and its dim hairline — the
    // rail's outer shell, a step darker than the plank body.
    const bandX = lipAtRight ? x : x + w - 7;
    S.ctx.fillStyle = '#170d04';
    S.ctx.fillRect(bandX, 336, 7, 838);
    S.ctx.fillStyle = 'rgba(196,152,84,0.45)';
    S.ctx.fillRect(lipAtRight ? bandX + 7 : bandX - 1.5, 336, 1.5, 838);
    // Layer 3 (v1.8): a groove of shadow just outside the trim, so
    // the gold line sits in a recessed channel, not on the surface.
    // Darkest at the trim edge, fading outward into the plank body.
    const gx0 = lipAtRight ? x + w : x;
    const gx1 = lipAtRight ? x + w - 11 : x + 11;
    const groove = S.ctx.createLinearGradient(gx0, 0, gx1, 0);
    groove.addColorStop(0, 'rgba(0,0,0,0.42)');
    groove.addColorStop(1, 'rgba(0,0,0,0)');
    S.ctx.fillStyle = groove;
    S.ctx.fillRect(Math.min(gx0, gx1), 336, 11, 838);
    // Inner lip: a dark parting line, then the gold trim catching light.
    const lipX = lipAtRight ? x + w - 4 : x + 1;
    S.ctx.fillStyle = 'rgba(5,3,1,0.65)';
    S.ctx.fillRect(lipAtRight ? x + w - 5.5 : x, 336, 1.5, 838);
    const trim = S.ctx.createLinearGradient(0, 336, 0, 1174);
    trim.addColorStop(0, 'rgba(230,190,110,0.85)');
    trim.addColorStop(1, 'rgba(196,152,84,0.40)');
    S.ctx.fillStyle = trim;
    S.ctx.fillRect(lipX, 336, 3, 838);
  }

  /** Backglass posts (v1.8): the side rails continue ABOVE the
   * horizon as two timber posts framing the backdrop, so the sky
   * reads as a framed backglass panel set into the cabinet, not a
   * picture pasted on top. Same construction as the rails below the
   * horizon (dark outer band, plank body, gold trim toward the
   * picture) in the same x bands — one continuous frame. */
  function drawBackglassPost(x, w, lipAtRight) {
    const g = S.ctx.createLinearGradient(x, 0, x, 336);
    g.addColorStop(0, '#3a2812');
    g.addColorStop(1, '#4a3418');
    S.ctx.fillStyle = g;
    S.ctx.fillRect(x, 0, w, 336);
    for (let sy = 20; sy < 336; sy += 26) {
      S.ctx.fillStyle = 'rgba(8,5,2,0.60)';
      S.ctx.fillRect(x, sy, w, 2.5);
      S.ctx.fillStyle = 'rgba(230,190,110,0.30)';
      S.ctx.fillRect(x, sy + 2.5, w, 1.5);
    }
    const bandX = lipAtRight ? x : x + w - 7;
    S.ctx.fillStyle = '#170d04';
    S.ctx.fillRect(bandX, 0, 7, 336);
    S.ctx.fillStyle = 'rgba(196,152,84,0.45)';
    S.ctx.fillRect(lipAtRight ? bandX + 7 : bandX - 1.5, 0, 1.5, 336);
    const lipX = lipAtRight ? x + w - 4 : x + 1;
    S.ctx.fillStyle = 'rgba(5,3,1,0.65)';
    S.ctx.fillRect(lipAtRight ? x + w - 5.5 : x, 0, 1.5, 336);
    const trim = S.ctx.createLinearGradient(0, 0, 0, 336);
    trim.addColorStop(0, 'rgba(196,152,84,0.40)');
    trim.addColorStop(1, 'rgba(230,190,110,0.85)');
    S.ctx.fillStyle = trim;
    S.ctx.fillRect(lipX, 0, 3, 336);
  }

  function drawCabinet() {
    drawBackglassPost(0, 34, true);
    drawBackglassPost(694, 26, false);
    drawSideWall(0, 34, true);
    drawSideWall(694, 26, false);
    // The apron: a timber base band across the foot of the table, its
    // top edge trimmed in gold; the quay decks sit on it (drawn later).
    const g = S.ctx.createLinearGradient(0, 1142, 0, 1174);
    g.addColorStop(0, '#4a3418');
    g.addColorStop(1, '#1c1106');
    S.ctx.fillStyle = g;
    S.ctx.fillRect(0, 1142, TABLE.width, 32);
    for (let sx = 24; sx < 720; sx += 48) {
      S.ctx.fillStyle = 'rgba(8,5,2,0.55)';
      S.ctx.fillRect(sx, 1145, 2.5, 26);
      S.ctx.fillStyle = 'rgba(230,190,110,0.22)';
      S.ctx.fillRect(sx + 2.5, 1145, 1.5, 26);
    }
    S.ctx.fillStyle = 'rgba(230,190,110,0.75)';
    S.ctx.fillRect(0, 1142, TABLE.width, 2.5);
    S.ctx.fillStyle = 'rgba(5,3,1,0.6)';
    S.ctx.fillRect(0, 1144.5, TABLE.width, 1.5);
    // A second, dimmer trim line lower down (v1.8): the apron's
    // layered edge, echoing the rails' stacked bands.
    S.ctx.fillStyle = 'rgba(196,152,84,0.35)';
    S.ctx.fillRect(0, 1156, TABLE.width, 1.5);
    S.ctx.fillStyle = 'rgba(5,3,1,0.5)';
    S.ctx.fillRect(0, 1157.5, TABLE.width, 1.5);
  }

  return { drawSideWall, drawBackglassPost, drawCabinet };
}
