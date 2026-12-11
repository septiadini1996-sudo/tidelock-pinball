// Five ember nights: each night's score target, rising from
// 50,000 to 350,000 as the ferry fills.
export const NIGHT_TARGETS = [50000, 100000, 175000, 250000, 350000];
export const NIGHTS_TOTAL = NIGHT_TARGETS.length;

export function nightTarget(night) {
  return NIGHT_TARGETS[Math.min(Math.max(night, 1), NIGHTS_TOTAL) - 1];
}

export function nightTargetMet(rules) {
  return rules.meta.night < NIGHTS_TOTAL
    && rules.score >= nightTarget(rules.meta.night);
}
