// Ace: the ember tide is a living floodline climbing the table;
// shots scored below it are flooded and pay half again.
export const FLOOD_BONUS = 0.5;
export const floodY = (tide) => 1174 - Math.max(0, Math.min(100, tide)) * 10.5;
export const isFlooded = (r, ballY) => ballY != null && r.tide >= 10 && ballY > floodY(r.tide);
export const floodPaidText = (r) => `FLOODLINE ${Math.round(r.tide)}% · SHOTS BELOW +50%`;
