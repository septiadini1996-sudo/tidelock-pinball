// Career state: created fresh, or revived from storage with
// every field clamped so a corrupt save cannot break the table.
import { NIGHTS_TOTAL } from './five-nights-of-targets.js';
import { UPGRADES } from './ledger-upgrades-for-marks.js';

export function createMeta() {
  return {
    career: {},
    night: 1,
    pendingAdvance: false,
    marksSpent: 0,
    upgrades: { lamplight: false, kickback: false, gilded: false },
    passengersTonight: 0,
    passengersTotal: 0,
  };
}

export function reviveMeta(saved) {
  const meta = createMeta();
  if (!saved || typeof saved !== 'object') return meta;
  if (saved.career && typeof saved.career === 'object') {
    meta.career = { ...saved.career };
  }
  if (Number.isFinite(saved.night)) {
    meta.night = Math.min(Math.max(1, saved.night), NIGHTS_TOTAL);
  }
  if (Number.isFinite(saved.marksSpent)) {
    meta.marksSpent = Math.max(0, saved.marksSpent);
  }
  if (Number.isFinite(saved.passengersTonight)) {
    meta.passengersTonight = Math.max(0, saved.passengersTonight);
  }
  if (Number.isFinite(saved.passengersTotal)) {
    meta.passengersTotal = Math.max(0, saved.passengersTotal);
  }
  meta.pendingAdvance = Boolean(saved.pendingAdvance);
  if (saved.upgrades) {
    for (const upgrade of UPGRADES) {
      meta.upgrades[upgrade.id] = Boolean(saved.upgrades[upgrade.id]);
    }
  }
  return meta;
}

export function applyNightAdvance(rules) {
  if (!rules.meta.pendingAdvance) return false;
  rules.meta.pendingAdvance = false;
  rules.meta.night = Math.min(NIGHTS_TOTAL, rules.meta.night + 1);
  rules.meta.passengersTonight = 0;
  return true;
}
