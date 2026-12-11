// Pay multiplier by tide height: x1, x2 rising, x3 full.
export function tideMult(rules) {
  if (rules.gateTimer > 0 || rules.tide >= 100) return 3;
  if (rules.tide >= 40) return 2;
  return 1;
}
