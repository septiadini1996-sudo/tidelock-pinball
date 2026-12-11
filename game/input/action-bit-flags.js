// One-shot action bits, drained once per simulation step so a
// key press can never fire twice.
export const ACTION_CONFIRM = 1;
export const ACTION_NUDGE_L = 2;
export const ACTION_NUDGE_R = 4;
export const ACTION_PAUSE = 8;
export const ACTION_ORDER_1 = 16;
export const ACTION_ORDER_2 = 32;
export const ACTION_ORDER_3 = 64;
export const ACTION_LEDGER_1 = 128;
export const ACTION_LEDGER_2 = 256;
export const ACTION_LEDGER_3 = 512;
export const ACTION_MANIFEST = 1024;
