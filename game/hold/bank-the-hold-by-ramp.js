// Banking: the ferry ramp pours the whole hold into the score.
// LOAD THE BELLS arms cargo, so the next bank pays half again.
export function bankHold(rules) {
  const paid = rules.cargoArmed ? Math.round(1.5 * rules.hold) : rules.hold;
  rules.cargoArmed = false;
  rules.score += paid;
  rules.ballBanked += paid;
  rules.hold = 0;
  return paid;
}
