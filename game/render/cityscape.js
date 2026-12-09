// City geometry for the backdrop: [x, width, height] blocks on the
// horizon baseline (y = 336 in table coordinates).

/** City blocks along the horizon: [x, width, height], baseline y = 336.
 * Tall enough that the skyline fills the arch; the right side stops at
 * x = 438 so the ferry rides on open water, clear of the city mass. */
export const BUILDINGS = [
  [30, 44, 92], [142, 62, 78], [210, 44, 150], [260, 70, 94],
  [336, 48, 122], [384, 54, 70], [676, 26, 84],
];

/** A nearer, darker waterfront row (warehouses) on the same baseline. */
export const WATERFRONT = [
  [96, 70, 30], [238, 88, 26], [330, 64, 34], [30, 52, 22],
];

/** Far skyline row (v1.10): taller blocks BEHIND the main city row,
 * hazier and dimmer — a second depth layer so the backdrop reads as a
 * city with distance in it, not a single cut-out strip. Same baseline. */
export const FAR_BUILDINGS = [
  [2, 36, 150], [58, 56, 172], [168, 74, 204], [282, 60, 164],
  [352, 80, 188], [438, 54, 148], [508, 68, 178], [592, 60, 158],
  [648, 44, 132], [682, 36, 120],
];
