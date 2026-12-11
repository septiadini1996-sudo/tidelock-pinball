// Perspective: the 720x1174 table seen from the player's end.
// Far end narrower and higher; near end wide at the flippers.
import { STAGE } from '../../render/palette.js';
export function project(x, y) {
  const t = Math.max(0, Math.min(1, y / 1174));
  const cx = STAGE.landscape ? 640 : 360;
  const topY = STAGE.landscape ? 92 : 70;
  const botY = STAGE.landscape ? 662 : 1210;
  const halfTop = STAGE.landscape ? 252 : 300;
  const halfBot = STAGE.landscape ? 452 : 356;
  const half = halfTop + (halfBot - halfTop) * Math.pow(t, 1.25);
  const sy = topY + (botY - topY) * Math.pow(t, 1.12);
  return { x: cx + ((x - 360) / 360) * half, y: sy, s: half / 360, t };
}
export function tableCorners() {
  return [project(18, 0), project(702, 0), project(702, 1174), project(18, 1174)];
}
