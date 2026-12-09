// Palette and screen geometry for the harbour-night presentation.
// Cyan appears ONLY for live/actionable info; muted red only for losses.

export const VIEW = { width: 720, height: 1280, hud: 56, footer: 50 };
export const SCREEN = { COVER: 'cover', PLAY: 'play', OVER: 'over' };

// Dossier stage geometry (v1.0.2). The playable game is portrait
// 720x1280 and VIEW above stays its contract. The screenshot stage
// (?shot=...) instead composes LANDSCAPE 1280x720 frames in the
// grammar of the winning harbour frames: the 3D table renders into
// the centre viewport (tableX..tableX+tableW) and quantified panels
// fill the side columns, so no pixel of the frame is wasted on the
// black pillarbox the site wraps around a portrait shot. Only the
// staging path flips this on (game.js, before the renderer exists);
// live play never sees it.
export const STAGE = { landscape: false, tableX: 330, tableW: 620 };

export function setLandscapeStage() {
  VIEW.width = 1280;
  VIEW.height = 720;
  STAGE.landscape = true;
}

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
