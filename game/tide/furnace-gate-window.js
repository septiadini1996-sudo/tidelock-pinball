// The furnace gate stands open this many seconds at full tide.
export const GATE_WINDOW = 20;

export function gateIsOpen(rules) {
  return rules.gateTimer > 0;
}
