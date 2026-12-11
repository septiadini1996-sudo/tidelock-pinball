// Named tide tiers for the HUD: label, colour and multiplier
// always travel together so panels cannot disagree.
export function tideTier(rules) {
  if (rules.gateTimer > 0 || rules.tide >= 100) {
    return { label: 'FULL', color: '#37e0ff', mult: 3 };
  }
  if (rules.tide >= 40) {
    return { label: 'RISING', color: '#ffd257', mult: 2 };
  }
  return { label: 'SLACK', color: '#8fa3c8', mult: 1 };
}
