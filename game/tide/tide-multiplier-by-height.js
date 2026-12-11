// Shot pay multiplier from ember tide height: slack x1, rising
// x2 from 40 percent, full x3 while the gate stands open.
export function tideMult(rules) {
  if (rules.gateTimer > 0 || rules.tide >= 100) return 3;
  if (rules.tide >= 40) return 2;
  return 1;
}
