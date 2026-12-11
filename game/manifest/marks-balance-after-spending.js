// Marks balance after spending on upgrades.
import { manifestProgress } from './cargo-pieces-from-career-hits.js';

export function marksBalance(world) {
  return manifestProgress(world.meta.career).marksGot - world.meta.marksSpent;
}
