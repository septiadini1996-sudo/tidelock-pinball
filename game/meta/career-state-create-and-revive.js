import { NIGHTS_TOTAL } from './five-nights-of-targets.js';
import { UPGRADES } from './ledger-upgrades-for-marks.js';
export function createMeta() {
  return { career: {}, night: 1, pendingAdvance: false, marksSpent: 0,
    upgrades: { lamplight: false, kickback: false, gilded: false },
    passengersTonight: 0, passengersTotal: 0 };
}
export function reviveMeta(saved) {
  const meta = createMeta();
  if (!saved || typeof saved !== 'object') return meta;
  if (saved.career && typeof saved.career === 'object') meta.career = { ...saved.career };
  const num = (key, cap) => {
    if (Number.isFinite(saved[key])) meta[key] = Math.min(cap, Math.max(0, saved[key]));
  };
  if (Number.isFinite(saved.night)) {
    meta.night = Math.min(Math.max(1, saved.night), NIGHTS_TOTAL);
  }
  num('marksSpent', 1e9); num('passengersTonight', 1e9); num('passengersTotal', 1e9);
  meta.pendingAdvance = Boolean(saved.pendingAdvance);
  if (saved.upgrades) {
    for (const u of UPGRADES) meta.upgrades[u.id] = Boolean(saved.upgrades[u.id]);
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
