// Keyboard one-shots: nudge, orders, ledger buys, manifest,
// confirm and pause, mapped to action bits.
import {
  ACTION_CONFIRM, ACTION_LEDGER_1, ACTION_LEDGER_2, ACTION_LEDGER_3,
  ACTION_MANIFEST, ACTION_NUDGE_L, ACTION_NUDGE_R, ACTION_ORDER_1,
  ACTION_ORDER_2, ACTION_ORDER_3, ACTION_PAUSE,
} from './action-bit-flags.js';

const CODE_ACTIONS = {
  KeyZ: ACTION_NUDGE_L,
  KeyM: ACTION_NUDGE_R,
  Digit1: ACTION_ORDER_1,
  Digit2: ACTION_ORDER_2,
  Digit3: ACTION_ORDER_3,
  Digit4: ACTION_LEDGER_1,
  Digit5: ACTION_LEDGER_2,
  Digit6: ACTION_LEDGER_3,
  KeyC: ACTION_MANIFEST,
  Enter: ACTION_CONFIRM,
  KeyP: ACTION_PAUSE,
  Escape: ACTION_PAUSE,
};

export function actionForCode(code) {
  return CODE_ACTIONS[code] || 0;
}
