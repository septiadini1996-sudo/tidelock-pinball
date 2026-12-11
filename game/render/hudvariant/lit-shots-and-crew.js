// EMBERTIDE lit shots, panel frame and quay crew drawing.
import { POINTS, formulaLine, tideMult, tideTier } from '../../rules.js';
import { manifestProgress, nightTarget } from '../../meta.js';
import { INK, STAGE, fmt } from '../palette.js';
import { disciplineRamp, tideRamp } from '../tidepalette.js';

export {
  POINTS as e, formulaLine as t, tideMult as l, tideTier as a,
  manifestProgress as r, nightTarget as o, INK as n, STAGE as i,
  fmt as c, disciplineRamp as s, tideRamp as d,
};
export { litShotNames, wrapWords as wrap } from './crew/lit-shot-names-from-state.js';
export {
  RIGHT_PANEL_X as u, TEAL_LAMP as f, frame, title,
} from './crew/side-panel-frame-and-title.js';
export { crew } from './crew/draw-a-quay-crew-member.js';
export const h = () => ['F', 'G'].includes(STAGE.hud);
export const E = () => (h() ? '#B8893A' : INK.gold);
export const S = () => STAGE.hud === 'G';
