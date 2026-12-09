// Tileable canvas patterns for the water surface, built once per renderer.

/** A tileable deep-water pattern: soft dots plus scalloped wave rows. */
export function makeWaterPattern(ctx) {
  const tile = document.createElement('canvas');
  tile.width = 72;
  tile.height = 72;
  const t = tile.getContext('2d');
  t.strokeStyle = 'rgba(96,166,198,0.12)';
  t.lineWidth = 2.25;
  for (const [rowY, off] of [[22, 0], [58, 36]]) {
    for (let cx = off - 36; cx < 108; cx += 36) {
      t.beginPath();
      t.arc(cx, rowY, 13, 0.15 * Math.PI, 0.85 * Math.PI);
      t.stroke();
    }
  }
  t.fillStyle = 'rgba(140,195,230,0.09)';
  for (const [dx, dy] of [[10, 8], [46, 30], [24, 52], [62, 66]]) {
    t.beginPath();
    t.arc(dx, dy, 1.6, 0, Math.PI * 2);
    t.fill();
  }
  return ctx.createPattern(tile, 'repeat');
}

/** The BOLD chart layer (v1.6): large two-tone scallop bands plus chart
 * dots, drawn at a scale and luminance step that still read as MOTIF
 * once the frame is shrunk to 512 px. Two blind critics in a row found
 * the old hairline wave shimmer (alpha 0.10–0.15, step ~17) invisible at
 * contact-sheet size — the surface read as emptiness however many
 * objects sat on it. Each scallop here is a wide mid-blue body band
 * (step ~+40 over the deep base) carrying a pale crest line (step ~+74),
 * and the dots step ~+35: filled shapes, not shimmer. Navy family only. */
export function makeChartPattern(ctx) {
  const tile = document.createElement('canvas');
  tile.width = 136;
  tile.height = 128;
  const t = tile.getContext('2d');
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
  t.fillStyle = 'rgba(170,215,245,0.20)';
  for (const [dx, dy] of [[34, 62], [102, 62], [0, 126], [68, 126], [136, 126]]) {
    t.beginPath();
    t.arc(dx, dy, 5, 0, Math.PI * 2);
    t.fill();
  }
  return ctx.createPattern(tile, 'repeat');
}
