// Input assembly: held flipper/plunger state from keys and
// pointers, plus the one-shot action queue.
import { ACTION_CONFIRM } from './action-bit-flags.js';
import { KEY_ZONES, touchZone } from './touch-zone-for-a-pointer.js';
import { actionForCode } from './keyboard-action-for-a-code.js';

export function createInput(canvas, onFirstTouch) {
  const held = { left: false, right: false, plunger: false };
  const pointers = new Map();
  let actions = 0;
  let lastTap = null;
  const wake = () => { if (onFirstTouch) onFirstTouch(); };
  const refreshHeld = () => {
    const zones = [...pointers.values()];
    held.left = zones.includes('left');
    held.right = zones.includes('right');
    held.plunger = zones.includes('plunger');
  };
  canvas.addEventListener('pointerdown', (event) => {
    wake();
    const rect = canvas.getBoundingClientRect();
    lastTap = {
      x: (event.clientX - rect.left) / rect.width * 720,
      y: (event.clientY - rect.top) / rect.height * 1280,
    };
    pointers.set(event.pointerId, touchZone(event.clientX, event.clientY, rect));
    actions |= ACTION_CONFIRM;
    refreshHeld();
    event.preventDefault();
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(
      event.pointerId,
      touchZone(event.clientX, event.clientY, canvas.getBoundingClientRect()),
    );
    refreshHeld();
  });
  const release = (event) => {
    pointers.delete(event.pointerId);
    refreshHeld();
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  window.addEventListener('keydown', (event) => {
    wake();
    const zone = KEY_ZONES[event.code];
    if (zone) {
      if (zone !== 'plunger' || !held.plunger) actions |= ACTION_CONFIRM;
      held[zone] = true;
      event.preventDefault();
    } else {
      actions |= actionForCode(event.code);
    }
  });
  window.addEventListener('keyup', (event) => {
    const zone = KEY_ZONES[event.code];
    if (zone) {
      held[zone] = false;
      event.preventDefault();
    }
  });
  return {
    held,
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    get lastTap() { return lastTap; },
  };
}
