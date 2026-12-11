// EMBERTIDE dossier staging: play, furnace, last ferry, result.
import { attract } from './staging/attract-mode-behind-cover.js';
import { stagePlay } from './staging/stage-the-play-frame.js';
import { stageFurnace } from './staging/stage-the-furnace-frame.js';
import { stageFerryFrame } from './staging/stage-the-last-ferry-frame.js';
import { stageResult } from './staging/stage-the-result-frame.js';
export { attract };
const STEP = 1 / 60;
export function stageShot(shot, hooks) {
  const world = hooks.makeWorld(212400);
  hooks.setWorld(world);
  const stepFrames = (frames) => {
    for (let i = 0; i < frames; i += 1) {
      hooks.step(STEP, { held: {}, takeActions: () => 0 });
    }
  };
  if (shot === 'play') stagePlay(world, stepFrames);
  else if (shot === 'lastferry') stageFerryFrame(world, stepFrames);
  else if (shot === 'furnace') stageFurnace(world, stepFrames);
  else if (['end', 'result', 'lastferry-result'].includes(shot)) stageResult(world, shot);
  let draws = 0;
  const drawTwice = () => {
    hooks.renderer.draw(world);
    draws += 1;
    if (draws < 2) requestAnimationFrame(drawTwice);
    else window.__shotReady = true;
  };
  requestAnimationFrame(drawTwice);
}
