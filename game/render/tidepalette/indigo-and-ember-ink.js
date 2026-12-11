// Indigo field, ember-orange against tide-blue, gold trim:
// the table colour class, named once.
import { parseHex, mixRgb, smoothstep } from './colour-mixing-helpers.js';

export const TIDE_INK = {
  night: '#170B40',
  brown: '#3A2618',
  ember: '#FF6A14',
  teal: '#2E8CFF',
  gold: '#FFD36B',
};

export const DISCIPLINE_INK = {
  floorDeep: '#170B40',
  floorNear: '#2A1470',
  hull: '#3A2618',
  brass: '#D9A441',
  ember: '#FF6A14',
  teal: '#2E8CFF',
  gold: '#FFD36B',
  lampOff: '#4A2E12',
};

export const RGB = {
  night: parseHex(TIDE_INK.night),
  brown: parseHex(TIDE_INK.brown),
  ember: parseHex(TIDE_INK.ember),
  teal: parseHex(TIDE_INK.teal),
  gold: parseHex(TIDE_INK.gold),
  floorDeep: parseHex(DISCIPLINE_INK.floorDeep),
  floorNear: parseHex(DISCIPLINE_INK.floorNear),
  hull: parseHex(DISCIPLINE_INK.hull),
  brass: parseHex(DISCIPLINE_INK.brass),
  lampOff: parseHex(DISCIPLINE_INK.lampOff),
};

export function accentRgb(t) {
  if (t < 0.5) return mixRgb(RGB.teal, RGB.ember, smoothstep(t, 0.05, 0.5));
  return mixRgb(RGB.ember, RGB.gold, smoothstep(t, 0.5, 1));
}
