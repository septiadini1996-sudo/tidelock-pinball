// Palette and screen geometry for the harbour-night presentation.
// Cyan appears ONLY for live/actionable info; muted red only for losses.

export const VIEW = { width: 720, height: 1280, hud: 56, footer: 50 };
export const SCREEN = { COVER: 'cover', PLAY: 'play', OVER: 'over' };

export const INK = {
  base: '#0d1526', panel: '#0a1020', gold: '#ffd257', amber: '#ffb340',
  cream: '#f5ead2', muted: '#8fa3c8', cyan: '#37e0ff', red: '#c0453e',
  wood: '#5d4423', water: '#274b73',
  // Render-layer tones for the filled table (surface, rails, devices).
  deep: '#131e36', sky: '#1d3350', silhouette: '#0a101d',
  woodDark: '#3a2812', woodMid: '#6b4c24', woodLight: '#c49854',
  teal: '#175263', brass: '#7d5f1e',
};

export const FONT = '"Avenir Next", "Segoe UI", system-ui, sans-serif';

export function fmt(n) {
  return Math.round(n).toLocaleString('en-US');
}
