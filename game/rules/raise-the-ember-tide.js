import { GATE_WINDOW, tideMult } from '../tide.js';
import { showBanner } from './create-the-rules-state.js';
export function raiseTide(r, amount) {
  if (r.gateTimer > 0) return;
  r.tide = Math.min(100, r.tide + amount);
  r.tidePeak = Math.max(r.tidePeak, r.tide);
  r.ballTierPeak = Math.max(r.ballTierPeak, tideMult(r) - 1);
  if (r.tide >= 100) {
    if (r.tideFullAt == null) r.tideFullAt = r.now;
    r.gateTimer = GATE_WINDOW;
    showBanner(r, 'FULL TIDE!', 'THE FURNACE GATE IS OPEN — SHOOT THE GOLD LANE', 2.6);
  }
}
