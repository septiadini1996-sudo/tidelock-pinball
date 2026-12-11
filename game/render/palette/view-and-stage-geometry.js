// View and stage geometry: portrait play, landscape dossier
// stage with the table centred between the side panels.
export const VIEW = { width: 720, height: 1280, hud: 56, footer: 50 };
export const SCREEN = { COVER: 'cover', PLAY: 'play', OVER: 'over' };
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

export function setHudVariant(variant) {
  STAGE.hudH = variant === 'H';
  STAGE.hud = STAGE.hudH ? 'G' : variant;
  STAGE.tableX = 190;
  STAGE.tableW = 900;
}
