// Ace: the ember tide is a living floodline climbing the table.
// Shots below it pay +50%; at 75% tide the flood surges to +100%.
export const floodBonus = (r) => (r.tide >= 75 ? 1 : 0.5);
export const floodY = (tide) => 1174 - Math.max(0, Math.min(100, tide)) * 10.5;
export const isFlooded = (r, ballY) => ballY != null && r.tide >= 10 && ballY > floodY(r.tide);
export const floodPaidText = (r) => (r.tide >= 75
  ? `FLOOD SURGE ${Math.round(r.tide)}% · SHOTS BELOW +100%`
  : `FLOODLINE ${Math.round(r.tide)}% · SHOTS BELOW +50%`);
