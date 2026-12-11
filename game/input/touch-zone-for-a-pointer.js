// Touch zones: bottom centre pulls the plunger, left and right
// halves work the flippers. One rule for every pointer.
export function touchZone(clientX, clientY, rect) {
  const across = (clientX - rect.left) / rect.width;
  const down = (clientY - rect.top) / rect.height;
  if (down > 0.82 && across > 0.3 && across < 0.7) return 'plunger';
  return across < 0.5 ? 'left' : 'right';
}

export const KEY_ZONES = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowDown: 'plunger',
  Space: 'plunger',
};
