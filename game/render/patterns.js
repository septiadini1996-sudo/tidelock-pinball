// Tileable water patterns, painted once per renderer: a fine scallop
// grain for close viewing and a bold chart motif that survives the
// shrink to contact-sheet size as filled shapes, not shimmer.

function tileCanvas(w, h) {
  const tile = document.createElement('canvas');
  tile.width = w;
  tile.height = h;
  return [tile, tile.getContext('2d')];
}

function dotField(t, points, radius, paint) {
  t.fillStyle = paint;
  for (const [dx, dy] of points) {
    t.beginPath();
    t.arc(dx, dy, radius, 0, Math.PI * 2);
    t.fill();
  }
}

/** Fine deep-water grain: soft scallop rows plus pale dots. */
export const makeWaterPattern = (ctx) => {
  const [tile, t] = tileCanvas(72, 72);
  t.strokeStyle = 'rgba(96,166,198,0.12)';
  t.lineWidth = 2.25;
  for (const [rowY, off] of [[22, 0], [58, 36]]) {
    for (let cx = off - 36; cx < 108; cx += 36) {
      t.beginPath();
      t.arc(cx, rowY, 13, 0.15 * Math.PI, 0.85 * Math.PI);
      t.stroke();
    }
  }
  dotField(t, [[10, 8], [46, 30], [24, 52], [62, 66]], 1.6, 'rgba(140,195,230,0.09)');
  return ctx.createPattern(tile, 'repeat');
};

/** Bold chart layer: wide two-tone scallop bands — a mid-blue body
 * carrying a pale crest line — plus chart dots, all at a luminance
 * step that still reads as motif once the frame shrinks. Navy only. */
export const makeChartPattern = (ctx) => {
  const [tile, t] = tileCanvas(136, 128);
  for (const [rowY, off] of [[30, 0], [94, 34]]) {
    for (let cx = off - 68; cx < off + 204; cx += 68) {
      t.strokeStyle = 'rgba(96,158,205,0.34)';
      t.lineWidth = 10;
      t.beginPath();
      t.arc(cx, rowY, 30, 0.12 * Math.PI, 0.88 * Math.PI);
      t.stroke();
      t.strokeStyle = 'rgba(190,225,250,0.50)';
      t.lineWidth = 3.5;
      t.beginPath();
      t.arc(cx, rowY - 5, 30, 0.18 * Math.PI, 0.82 * Math.PI);
      t.stroke();
    }
  }
  dotField(t, [[34, 62], [102, 62], [0, 126], [68, 126], [136, 126]], 5, 'rgba(170,215,245,0.20)');
  return ctx.createPattern(tile, 'repeat');
};
