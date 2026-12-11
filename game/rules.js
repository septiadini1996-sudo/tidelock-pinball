// EMBERTIDE rules: points, state, tide, events, status, formula.
export { GATE_WINDOW, gateIsOpen, tideMult, tideTier } from './tide.js';
export { DRAIN_KEEP, bankHold, settleDrain } from './hold.js';
export { BALL_SAVE, POINTS } from './rules/points-table-for-every-shot.js';
export { createRules } from './rules/create-the-rules-state.js';
export { updateRules } from './rules/update-rules-every-step.js';
export {
  ballSaveFor, onLaunch, onNudge, onServe,
} from './rules/serve-launch-and-nudge.js';
export { statusLine } from './rules/status-line-for-the-now-strip.js';
export { formulaLine } from './rules/formula-line-worked-arithmetic.js';
export { applyEvent } from './rules/apply-a-table-event.js';
