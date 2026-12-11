// Marks balance: stamped by loaded cargo, spent on ledger
// upgrades between nights.
import { manifestProgress } from './cargo-pieces-from-career-hits.js';

export function marksBalance(world) {
  return manifestProgress(world.meta.career).marksGot - world.meta.marksSpent;
}
