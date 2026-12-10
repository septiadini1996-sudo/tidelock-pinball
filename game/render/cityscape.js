// Skyline geometry shared by the backdrop painters. Every block is a
// triple [left edge, width, height] standing on the horizon line,
// which sits at y = 336 in table coordinates.

/** Main city row along the horizon. The blocks are tall enough to fill
 * the arch, and the row ends at x = 438 on the right so the ferry
 * crosses open water instead of sliding behind the city mass. */
export const BUILDINGS = [
  [30, 44, 92],
  [142, 62, 78],
  [210, 44, 150],
  [260, 70, 94],
  [336, 48, 122],
  [384, 54, 70],
  [676, 26, 84],
];

/** Warehouse row: nearer to the viewer, darker, same baseline. */
export const WATERFRONT = [
  [96, 70, 30],
  [238, 88, 26],
  [330, 64, 34],
  [30, 52, 22],
];

/** Distant skyline behind the main row: taller, hazier, dimmer. This
 * second depth layer keeps the backdrop reading as a city with real
 * distance in it rather than one flat cut-out strip. */
export const FAR_BUILDINGS = [
  [2, 36, 150],
  [58, 56, 172],
  [168, 74, 204],
  [282, 60, 164],
  [352, 80, 188],
  [438, 54, 148],
  [508, 68, 178],
  [592, 60, 158],
  [648, 44, 132],
  [682, 36, 120],
];
