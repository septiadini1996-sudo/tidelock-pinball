// The discipline ramp: a deeper, cleaner indigo floor with
// brass trim, used where the table must read at a glance.
import {
  clamp01, css, mixRgb, scaleRgb, smoothstep, toUnit,
} from './colour-mixing-helpers.js';
import { DISCIPLINE_INK, RGB, accentRgb } from './indigo-and-ember-ink.js';

export function disciplineRamp(tide) {
  const t = clamp01(tide / 100);
  const pulse = 0.35 + 0.65 * Math.sin(Math.PI * clamp01(1.08 * t));
  const emberDepth = 0.1 + 0.3 * pulse * (0.4 + 0.6 * t);
  const tealStrength = 0.45 + 0.55 * t;
  const worldTint = mixRgb(
    [0.82, 0.92, 1.06], [0.98, 0.96, 0.9], smoothstep(t, 0, 1),
  );
  const fog = mixRgb(scaleRgb(RGB.floorDeep, 0.66), scaleRgb(RGB.hull, 0.5), 0.35);
  const ferryAlpha = smoothstep(t, 0.68, 0.98);
  return {
    t,
    goldFlood: 0,
    pulse,
    floorTop: css(scaleRgb(RGB.floorDeep, 0.58), 1),
    floorMid: css(scaleRgb(mixRgb(RGB.floorDeep, RGB.floorNear, 0.55), 0.58)),
    floorBot: css(scaleRgb(RGB.floorNear, 0.58), 1),
    emberWash: css(RGB.ember, emberDepth),
    emberCore: css(RGB.ember, Math.min(0.55, emberDepth + 0.16)),
    tealWash: css(RGB.teal, 0.16 * tealStrength),
    tealLane: css(RGB.teal, tealStrength),
    tealDeep: css(scaleRgb(mixRgb(RGB.floorNear, RGB.teal, 0.2), 0.7), 0.95),
    goldLine: css(RGB.brass, 0.85),
    brownDeck: css(RGB.hull, 0.2),
    brownDeep: css(scaleRgb(RGB.hull, 0.66), 0.92),
    insertLit: css(RGB.gold, 0.97),
    insertDim: css(RGB.lampOff, 0.9),
    insertsLit: t,
    ferryAlpha,
    ferryInk: css(scaleRgb(RGB.hull, 0.6), ferryAlpha),
    rivetWarm: css(RGB.brass, 0.2),
    rivetCool: css(RGB.teal, 0.1 + 0.08 * t),
    scallop: css(RGB.teal, 0.1),
    poolWarm: css(RGB.gold, 0.03 + 0.05 * t),
    worldTint,
    fog: toUnit(fog),
    accentCss: css(accentRgb(t)),
    barStops: [DISCIPLINE_INK.teal, DISCIPLINE_INK.ember, DISCIPLINE_INK.gold],
  };
}
