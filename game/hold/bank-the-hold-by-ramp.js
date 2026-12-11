// Banking: the ramp pours the hold into the score.
export function bankHold(rules) {
  const paid = rules.cargoArmed ? Math.round(1.5 * rules.hold) : rules.hold;
  rules.cargoArmed = false;
  rules.score += paid;
  rules.ballBanked += paid;
  rules.hold = 0;
  return paid;
}
