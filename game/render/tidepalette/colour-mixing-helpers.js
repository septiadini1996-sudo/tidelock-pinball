// Colour mixing helpers for the tide ramps: parse, clamp,
// lerp, scale, smoothstep and CSS rgba output.
export function parseHex(hex) {
  const value = parseInt(hex.slice(1), 16);
  return [value >> 16 & 255, value >> 8 & 255, 255 & value];
}

export const clamp01 = (value) => Math.min(1, Math.max(0, value));
export const lerp = (from, to, t) => from + (to - from) * t;

export function mixRgb(from, to, t) {
  return [
    lerp(from[0], to[0], t),
    lerp(from[1], to[1], t),
    lerp(from[2], to[2], t),
  ];
}

export function scaleRgb(rgb, factor) {
  return [rgb[0] * factor, rgb[1] * factor, rgb[2] * factor];
}

export function smoothstep(value, from, to) {
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

export function css(rgb, alpha = 1) {
  const channels = rgb.map(
    (channel) => Math.round(Math.min(255, Math.max(0, channel))),
  );
  return `rgba(${channels.join(',')},${alpha})`;
}

export const toUnit = (rgb) => rgb.map((channel) => channel / 255);
