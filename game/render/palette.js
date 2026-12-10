// Colour and screen geometry for the harbour-night presentation.
// The base sits at warm charcoal — lantern shadow, not flat navy —
// so gold light reads hot against it. Cyan is reserved for live,
// actionable information; muted red only ever marks a loss.

export const VIEW = { width: 720, height: 1280, hud: 56, footer: 50 };
export const SCREEN = { COVER: 'cover', PLAY: 'play', OVER: 'over' };

// Dossier staging geometry. Live play is portrait 720x1280 and VIEW
// above is its contract. Screenshot staging instead composes
// landscape 1280x720 frames: the 3D table renders into the centre
// viewport and quantified panels fill the side columns, so no frame
// pixel is wasted on pillarbox. Only the staging path flips this on,
// before the renderer exists; live play never sees it.
export const STAGE = {
  landscape: false,
  tableX: 330,
  tableW: 620,
  hud: null,
  hudH: false,
  crewClear: false,
  cam: null,
};

export function setLandscapeStage() {
  VIEW.width = 1280;
  VIEW.height = 720;
  STAGE.landscape = true;
}

// HUD variant geometry: the table viewport widens to 900 px centred
// and the slim panels own the edges, so the cabinet fills most of
// the frame width. Variant H rides variant G everywhere except the
// second dossier frame, where the camera drops low; keeping hud='G'
// under the hudH flag holds the other frames byte-identical to G.
export function setHudVariant(variant) {
  STAGE.hudH = variant === 'H';
  STAGE.hud = STAGE.hudH ? 'G' : variant;
  STAGE.tableX = 190;
  STAGE.tableW = 900;
}

export const INK = {
  base: '#181209',
  panel: '#241505',
  gold: '#ffd257',
  amber: '#ffb340',
  cream: '#f5ead2',
  muted: '#a79a85',
  cyan: '#37e0ff',
  red: '#c0453e',
  wood: '#5d4423',
  water: '#27506e',
  deep: '#201912',
  sky: '#332619',
  silhouette: '#0a0806',
  woodDark: '#33240f',
  woodMid: '#77572a',
  woodLight: '#d9ab5e',
  teal: '#175263',
  brass: '#8a6a24',
};

export const FONT = ['"Avenir Next"', '"Segoe UI"', 'system-ui', 'sans-serif'].join(', ');

export function fmt(n) {
  return Math.round(n).toLocaleString('en-US');
}
