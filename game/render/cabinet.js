// The cabinet the table sits in: layered timber rails down both
// outer walls, backglass posts framing the sky above the horizon,
// and a full-width apron across the foot. Every band lives outside
// the play walls, so no ball path is touched — this is the trough
// that keeps the field from reading as a sheet of paper.

import {
  TABLE,
} from '../table.js';

export const createCabinet = (S) => {
  const c = S.ctx;

  function rect(x, y, w, h, paint) {
    c.fillStyle = paint;
    c.fillRect(x, y, w, h);
  }
  function verticalWash(x, y0, y1, stops) {
    const g = c.createLinearGradient(x, y0, x, y1);
    for (const [at, colour] of stops) g.addColorStop(at, colour);
    return g;
  }
  function plankSeams(x, w, yFrom, yTo) {
    for (let sy = yFrom; sy < yTo; sy += 26) {
      rect(x, sy, w, 2.5, 'rgba(8,5,2,0.60)');
      rect(x, sy + 2.5, w, 1.5, 'rgba(230,190,110,0.30)');
    }
  }
  function outerShell(x, w, lipAtRight, y, h) {
    const bandX = lipAtRight ? x : x + w - 7;
    rect(bandX, y, 7, h, '#170d04');
    rect(lipAtRight ? bandX + 7 : bandX - 1.5, y, 1.5, h, 'rgba(196,152,84,0.45)');
  }
  function innerLip(x, w, lipAtRight, y, h, trimStops) {
    rect(lipAtRight ? x + w - 5.5 : x, y, 1.5, h, 'rgba(5,3,1,0.65)');
    rect(lipAtRight ? x + w - 4 : x + 1, y, 3, h, verticalWash(0, y, y + h, trimStops));
  }

  /** One side wall below the horizon, layered outside-in: dark outer
   * shell, seamed plank body, shadow groove, gold trim on the inner
   * lip where wall meets field. */
  function drawSideWall(x, w, lipAtRight) {
    rect(x, 336, w, 838, verticalWash(x, 336, 1174,
      [[0, '#4a3418'], [0.25, '#3a2812'], [1, '#241708']]));
    plankSeams(x, w, 362, 1170);
    outerShell(x, w, lipAtRight, 336, 838);
    // Shadow groove recessing the trim, darkest at the trim edge.
    const gx0 = lipAtRight ? x + w : x;
    const gx1 = lipAtRight ? x + w - 11 : x + 11;
    const groove = c.createLinearGradient(gx0, 0, gx1, 0);
    groove.addColorStop(0, 'rgba(0,0,0,0.42)');
    groove.addColorStop(1, 'rgba(0,0,0,0)');
    rect(Math.min(gx0, gx1), 336, 11, 838, groove);
    innerLip(x, w, lipAtRight, 336, 838,
      [[0, 'rgba(230,190,110,0.85)'], [1, 'rgba(196,152,84,0.40)']]);
  }

  /** The rails continue above the horizon as backglass posts, same
   * construction and x bands, so the sky reads as a framed panel set
   * into the cabinet. */
  function drawBackglassPost(x, w, lipAtRight) {
    rect(x, 0, w, 336, verticalWash(x, 0, 336, [[0, '#3a2812'], [1, '#4a3418']]));
    plankSeams(x, w, 20, 336);
    outerShell(x, w, lipAtRight, 0, 336);
    innerLip(x, w, lipAtRight, 0, 336,
      [[0, 'rgba(196,152,84,0.40)'], [1, 'rgba(230,190,110,0.85)']]);
  }

  function drawCabinet() {
    drawBackglassPost(0, 34, true);
    drawBackglassPost(694, 26, false);
    drawSideWall(0, 34, true);
    drawSideWall(694, 26, false);
    // Apron across the foot: timber base, plank seams, two trim lines.
    rect(0, 1142, TABLE.width, 32, verticalWash(0, 1142, 1174,
      [[0, '#4a3418'], [1, '#1c1106']]));
    for (let sx = 24; sx < 720; sx += 48) {
      rect(sx, 1145, 2.5, 26, 'rgba(8,5,2,0.55)');
      rect(sx + 2.5, 1145, 1.5, 26, 'rgba(230,190,110,0.22)');
    }
    rect(0, 1142, TABLE.width, 2.5, 'rgba(230,190,110,0.75)');
    rect(0, 1144.5, TABLE.width, 1.5, 'rgba(5,3,1,0.6)');
    rect(0, 1156, TABLE.width, 1.5, 'rgba(196,152,84,0.35)');
    rect(0, 1157.5, TABLE.width, 1.5, 'rgba(5,3,1,0.5)');
  }

  const api = { drawSideWall, drawBackglassPost, drawCabinet };
  return api;
};
