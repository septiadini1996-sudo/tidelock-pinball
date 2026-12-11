export const VIEW = { width: 720, height: 1280, hud: 56, footer: 50 };
export const SCREEN = { COVER: 'cover', PLAY: 'play', OVER: 'over' };
export const STAGE = { landscape: false };
export function setLandscapeStage() {
  VIEW.width = 1280; VIEW.height = 720; STAGE.landscape = true;
}
export function setPortraitStage() {
  VIEW.width = 720; VIEW.height = 1280; STAGE.landscape = false;
}
