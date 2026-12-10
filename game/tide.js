// tide.js — the Ember Tide gauge: tiers, shot multiplier, gate state.
// Lit shots fill the tide; at FULL the Furnace Gate opens and every
// shot pays triple. Pure functions of rules state, no DOM.

export const GATE_WINDOW = 20; // seconds the ferry gate stays open at full tide

/** The tide's shot-value multiplier: SLACK 0-39 x1, RISING 40-99 x2, FULL 100 x3. */
export function tideMult(state) {
  if (state.gateTimer > 0 || state.tide >= 100) return 3;
  if (state.tide >= 40) return 2;
  return 1;
}

/** Tiered tide state for the HUD dot and the BONUS field: label + colour + xN. */
export function tideTier(state) {
  if (state.gateTimer > 0 || state.tide >= 100) return { label: 'FULL', color: '#37e0ff', mult: 3 };
  if (state.tide >= 40) return { label: 'RISING', color: '#ffd257', mult: 2 };
  return { label: 'SLACK', color: '#8fa3c8', mult: 1 };
}

/** True while the Furnace Gate stands open at full tide. */
export function gateIsOpen(state) {
  return state.gateTimer > 0;
}
