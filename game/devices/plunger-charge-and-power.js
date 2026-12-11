// Plunger: charge builds while held, launch power maps the
export function plungerPower(charge) {
  return 1180 + 780 * charge;
}

export function chargePlunger(plunger, dt) {
  if (plunger.charging) {
    plunger.charge = Math.min(1, plunger.charge + 0.85 * dt);
  }
}
