import { ACTION_CONFIRM } from './action-bit-flags.js';
import { KEY_ZONES, touchZone } from './touch-zone-for-a-pointer.js';
import { actionForCode } from './keyboard-action-for-a-code.js';
export function createInput(canvas, onFirstTouch) {
  const held = { left: false, right: false, plunger: false };
  const pointers = new Map();
  let actions = 0; let lastTap = null;
  const wake = () => { if (onFirstTouch) onFirstTouch(); };
  const refreshHeld = () => {
    const zones = [...pointers.values()];
    held.left = zones.includes('left'); held.right = zones.includes('right');
    held.plunger = zones.includes('plunger');
  };
  canvas.addEventListener('pointerdown', (e) => {
    wake(); const rect = canvas.getBoundingClientRect();
    lastTap = { x: (e.clientX - rect.left) / rect.width * 720,
      y: (e.clientY - rect.top) / rect.height * 1280 };
    pointers.set(e.pointerId, touchZone(e.clientX, e.clientY, rect));
    actions |= ACTION_CONFIRM; refreshHeld(); e.preventDefault();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, touchZone(e.clientX, e.clientY, canvas.getBoundingClientRect()));
    refreshHeld();
  });
  const release = (e) => { pointers.delete(e.pointerId); refreshHeld(); };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  window.addEventListener('keydown', (e) => {
    wake(); const zone = KEY_ZONES[e.code];
    if (zone) {
      if (zone !== 'plunger' || !held.plunger) actions |= ACTION_CONFIRM;
      held[zone] = true; e.preventDefault();
    } else actions |= actionForCode(e.code);
  });
  window.addEventListener('keyup', (e) => {
    const zone = KEY_ZONES[e.code];
    if (zone) { held[zone] = false; e.preventDefault(); }
  });
  return { held,
    takeActions() { const taken = actions; actions = 0; return taken; },
    get lastTap() { return lastTap; } };
}
