// Input: keyboard (arrows/Z/M/space) and iPad touch (left/right half of the
// screen for flippers, hold the bottom strip for the plunger). The game polls
// held state each frame and drains one-shot actions (nudge, confirm, pause).

export const ACTION_CONFIRM = 1;
export const ACTION_NUDGE_L = 2;
export const ACTION_NUDGE_R = 4;
export const ACTION_PAUSE = 8;

export function createInput(canvas, onFirstGesture) {
  const held = { left: false, right: false, plunger: false };
  let actions = 0;
  const pointers = new Map(); // pointerId -> 'left' | 'right' | 'plunger'

  function gesture() {
    if (onFirstGesture) onFirstGesture();
  }

  function zone(x, y, rect) {
    const rx = (x - rect.left) / rect.width;
    const ry = (y - rect.top) / rect.height;
    if (ry > 0.82 && rx > 0.3 && rx < 0.7) return 'plunger';
    return rx < 0.5 ? 'left' : 'right';
  }

  function applyPointers() {
    held.left = [...pointers.values()].includes('left');
    held.right = [...pointers.values()].includes('right');
    held.plunger = [...pointers.values()].includes('plunger');
  }

  canvas.addEventListener('pointerdown', (e) => {
    gesture();
    const z = zone(e.clientX, e.clientY, canvas.getBoundingClientRect());
    pointers.set(e.pointerId, z);
    actions |= ACTION_CONFIRM; // a tap also confirms menus
    applyPointers();
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, zone(e.clientX, e.clientY, canvas.getBoundingClientRect()));
    applyPointers();
  });
  const release = (e) => {
    pointers.delete(e.pointerId);
    applyPointers();
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  const keyMap = {
    ArrowLeft: 'left', ArrowRight: 'right', ArrowDown: 'plunger', Space: 'plunger',
  };
  window.addEventListener('keydown', (e) => {
    gesture();
    const k = keyMap[e.code];
    if (k) {
      if (k === 'plunger' && !held.plunger) actions |= ACTION_CONFIRM;
      held[k] = true;
      e.preventDefault();
    } else if (e.code === 'KeyZ') actions |= ACTION_NUDGE_L;
    else if (e.code === 'KeyM') actions |= ACTION_NUDGE_R;
    else if (e.code === 'Enter') actions |= ACTION_CONFIRM;
    else if (e.code === 'KeyP' || e.code === 'Escape') actions |= ACTION_PAUSE;
  });
  window.addEventListener('keyup', (e) => {
    const k = keyMap[e.code];
    if (k) {
      held[k] = false;
      e.preventDefault();
    }
  });

  return {
    held,
    takeActions() {
      const a = actions;
      actions = 0;
      return a;
    },
  };
}
