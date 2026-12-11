import { STAGE } from '../../render/palette.js';
export function project(x, y) {
  const t = Math.max(0, Math.min(1, y / 1174));
  const cx = STAGE.landscape ? 640 : 360;
  const topY = STAGE.landscape ? 86 : 64;
  const botY = STAGE.landscape ? 656 : 1046;
  const halfTop = STAGE.landscape ? 224 : 248;
  const halfBot = STAGE.landscape ? 448 : 344;
  const half = halfTop + (halfBot - halfTop) * Math.pow(t, 1.38);
  const sy = topY + (botY - topY) * Math.pow(t, 1.2);
  return { x: cx + ((x - 360) / 360) * half, y: sy, s: half / 360, t };
}
export function tableCorners() {
  return [project(18, 0), project(702, 0), project(702, 1174), project(18, 1174)];
}
