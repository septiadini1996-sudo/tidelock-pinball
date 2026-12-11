// The pixel-clean ramp: discipline colours with washes pulled
// back so inserts and lanes stay crisp at contact-sheet size.
import {
  css, mixRgb, scaleRgb, smoothstep, toUnit,
} from './colour-mixing-helpers.js';
import { RGB } from './indigo-and-ember-ink.js';
import { disciplineRamp } from './discipline-indigo-ramp.js';

export function pixelRamp(tide) {
  const base = disciplineRamp(tide);
  const t = base.t;
  return {
    ...base,
    floorTop: css(scaleRgb(RGB.floorDeep, 1.12)),
    floorMid: css(mixRgb(RGB.floorDeep, RGB.floorNear, 0.55)),
    floorBot: css(scaleRgb(RGB.floorNear, 1.08)),
    emberWash: css(RGB.ember, 0.05 + 0.1 * base.pulse * t),
    emberCore: css(RGB.ember, 0.16 + 0.14 * t),
    tealWash: css(RGB.teal, 0.05 + 0.05 * t),
    tealLane: css(RGB.teal, 0.55 + 0.45 * t),
    tealDeep: css(mixRgb(RGB.floorNear, RGB.teal, 0.1), 0.96),
    brownDeck: css(mixRgb(RGB.floorDeep, RGB.floorNear, 0.4), 0.3),
    brownDeep: css(scaleRgb(RGB.floorDeep, 0.9), 0.94),
    rivetWarm: css(RGB.brass, 0.07),
    rivetCool: css(RGB.teal, 0.04 + 0.03 * t),
    scallop: css(RGB.teal, 0.035),
    poolWarm: css(RGB.gold, 0.015 + 0.025 * t),
    worldTint: mixRgb(
      [0.86, 0.95, 1.08], [0.95, 0.98, 1], smoothstep(t, 0, 1),
    ),
    fog: toUnit(scaleRgb(RGB.floorDeep, 0.85)),
    ferryInk: css(scaleRgb(RGB.floorDeep, 0.55), base.ferryAlpha),
  };
}
