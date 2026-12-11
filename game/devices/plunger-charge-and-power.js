// Plunger: charge builds while held, launch power maps the
// charge to speed. The skill-shot window lives in the rules.
export function plungerPower(charge) {
  return 1180 + 780 * charge;
}

export function chargePlunger(plunger, dt) {
  if (plunger.charging) {
    plunger.charge = Math.min(1, plunger.charge + 0.85 * dt);
  }
}
