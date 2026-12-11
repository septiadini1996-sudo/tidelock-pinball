// Raising the ember tide: shots fill it, full tide opens the
// furnace gate for the jackpot window.
import { GATE_WINDOW, tideMult } from '../tide.js';
import { showBanner } from './create-the-rules-state.js';

export function raiseTide(rules, amount) {
  if (rules.gateTimer > 0) return;
  rules.tide = Math.min(100, rules.tide + amount);
  rules.tidePeak = Math.max(rules.tidePeak, rules.tide);
  rules.ballTierPeak = Math.max(rules.ballTierPeak, tideMult(rules) - 1);
  if (rules.tide >= 100) {
    if (rules.tideFullAt == null) rules.tideFullAt = rules.now;
    rules.gateTimer = GATE_WINDOW;
    showBanner(
      rules, 'FULL TIDE!',
      'THE FURNACE GATE IS OPEN — SHOOT THE GOLD LANE', 2.6,
    );
  }
}
