// The molten tide ramp: as the tide rises the indigo floor
// floods gold, ember wash deepens and the ferry fades in.
import {
  clamp01, css, mixRgb, scaleRgb, smoothstep, toUnit,
} from './colour-mixing-helpers.js';
import { RGB, TIDE_INK, accentRgb } from './indigo-and-ember-ink.js';

export function tideRamp(tide) {
  const t = clamp01(tide / 100);
  const goldFlood = smoothstep(t, 0.55, 1);
  const warmth = smoothstep(t, 0.1, 0.6);
  const base = mixRgb(RGB.night, scaleRgb(RGB.brown, 0.92), 0.16 * warmth);
  const floor = mixRgb(base, [255, 196, 64], goldFlood);
  const pulse = 0.42 + 0.58 * Math.sin(Math.PI * clamp01(1.12 * t));
  const emberDepth = (0.14 + 0.26 * pulse) * (1 - 0.55 * goldFlood);
  const tealStrength = 0.78 + 0.22 * t;
  const ferryAlpha = smoothstep(t, 0.68, 0.98);
  const worldTint = t < 0.5
    ? mixRgb([0.78, 0.9, 1.1], [1.02, 0.99, 0.94], smoothstep(t, 0, 0.5))
    : mixRgb([1.02, 0.99, 0.94], [1.1, 0.94, 0.66], smoothstep(t, 0.5, 1));
  const fogBase = mixRgb(
    scaleRgb(RGB.night, 0.72), scaleRgb(RGB.brown, 0.66), warmth,
  );
  const fog = mixRgb(fogBase, scaleRgb(RGB.gold, 0.34), goldFlood);
  return {
    t,
    goldFlood,
    pulse,
    floorTop: css(scaleRgb(floor, 1.08), 1),
    floorMid: css(floor),
    floorBot: css(scaleRgb(floor, 0.82)),
    emberWash: css(RGB.ember, 0.7 * emberDepth),
    emberCore: css(scaleRgb(RGB.ember, 1.12), Math.min(0.62, emberDepth + 0.2)),
    tealWash: css(RGB.teal, 0.62 * tealStrength),
    tealLane: css(RGB.teal, tealStrength),
    tealDeep: css(scaleRgb(RGB.teal, 0.4), 0.92),
    goldLine: css(RGB.gold, 0.55 + 0.45 * t),
    brownDeck: css(RGB.brown, 0.34),
    brownDeep: css(scaleRgb(RGB.brown, 0.62), 0.88),
    insertLit: css(RGB.gold, 0.95),
    insertDim: css(scaleRgb(RGB.gold, 0.42), 0.5),
    insertsLit: t,
    ferryAlpha,
    ferryInk: css(scaleRgb(RGB.brown, 0.55), ferryAlpha),
    rivetWarm: css(RGB.ember, 0.2 + 0.16 * pulse),
    rivetCool: css(RGB.teal, 0.16 + 0.1 * t),
    scallop: css(mixRgb(RGB.teal, RGB.gold, goldFlood), 0.14),
    poolWarm: css(RGB.gold, 0.05 + 0.1 * t),
    worldTint,
    fog: toUnit(fog),
    accentCss: css(accentRgb(t)),
    barStops: [TIDE_INK.teal, TIDE_INK.ember, TIDE_INK.gold],
  };
}
