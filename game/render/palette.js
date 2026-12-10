// Palette and screen geometry for the harbour-night presentation.
// v1.0.5 relight: the base drops to warm charcoal (lantern shadow,
// not flat navy) so gold light reads hot against it; cyan appears
// ONLY for live/actionable info; muted red only for losses.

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
export const STAGE = { landscape: false, tableX: 330, tableW: 620, hud: null, hudH: false, hudI: false, hudI1: false, hudI2: false, hudI3: false, crewClear: false };

export function setLandscapeStage() {
  VIEW.width = 1280;
  VIEW.height = 720;
  STAGE.landscape = true;
}

// HUD rework variants (Cio's 8-point spec): the table viewport
// widens to 900 px centred, the slim panels (150 px = 11.7% of
// the stage) own the edges, and the closer camera (render3d)
// makes the cabinet itself fill 60-65% of the frame width.
export function setHudVariant(variant) {
  // Variant H (Cio, 10 Dec night) rides variant G everywhere —
  // same pixel-law palette, same slim panels, same manifest —
  // and differs ONLY on the second dossier frame (jackpot):
  // the camera drops to the low raking 3D angle and the text
  // grows, because cover and frame 2 read as the same shot.
  // Keeping hud='G' under the hudH flag is what holds frames
  // 1, 3 and 4 byte-identical to G.
  STAGE.hudH = variant === 'H';
  // Variant I (the ace card) rides G/H everywhere and differs
  // only where THE LAST FERRY sails: frame 2 is the wizard
  // mode at H's low tilted camera, the manifest carries the
  // SAILED stamps. Cover and order stay H's frames.
  STAGE.hudI = variant === 'I' || variant === 'I1' || variant === 'I2' || variant === 'I3';
  // Variant I.1 (Cio: the Last Ferry frame was too empty at
  // the sides) rides I everywhere and differs only while the
  // ferry boards: the side columns become the living dock.
  STAGE.hudI1 = variant === 'I1' || variant === 'I2' || variant === 'I3';
  // Variant I.2 (Cio: "jelek, gaenak dilihat") is a pure
  // visual polish pass over I.1: same systems, cleaner
  // hierarchy — deep floor, one hero per frame, no noise.
  STAGE.hudI2 = variant === 'I2' || variant === 'I3';
  // Variant I.3 (Cio spotted the anomaly in screenshot 2):
  // rides I.2 everywhere; only the Last Ferry composition
  // changes — the ferry sails behind the arch at ship scale
  // instead of slabbing over the playfield.
  STAGE.hudI3 = variant === 'I3';
  STAGE.hud = (STAGE.hudH || STAGE.hudI) ? 'G' : variant;
  STAGE.tableX = 190;
  STAGE.tableW = 900;
}

export const INK = {
  base: '#181209', panel: '#241505', gold: '#ffd257', amber: '#ffb340',
  cream: '#f5ead2', muted: '#a79a85', cyan: '#37e0ff', red: '#c0453e',
  wood: '#5d4423', water: '#27506e',
  // Render-layer tones for the filled table (surface, rails, devices).
  deep: '#201912', sky: '#332619', silhouette: '#0a0806',
  woodDark: '#33240f', woodMid: '#77572a', woodLight: '#d9ab5e',
  teal: '#175263', brass: '#8a6a24',
};

export const FONT = '"Avenir Next", "Segoe UI", system-ui, sans-serif';

export function fmt(n) {
  return Math.round(n).toLocaleString('en-US');
}
