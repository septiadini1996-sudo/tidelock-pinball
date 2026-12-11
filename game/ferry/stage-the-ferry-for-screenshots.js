// Dossier staging for the ferry frames: a fixed hold, a fixed
// count aboard, a fixed boarding second. Deterministic always.
import { FERRY, setPhase } from './ferry-phases-and-clocks.js';
import { FERRY_ROSTER } from './twelve-souls-on-the-roster.js';
import { settleFerry } from './observe-and-update-the-ferry.js';

export function stageLastFerry(ferry, options = {}) {
  const { hold = 48300, aboard = 6, boardingSecond = 12 } = options;
  ferry.holdAtStart = hold;
  ferry.aboard = [];
  ferry.arcs = [];
  ferry.floaters = [];
  ferry.earlySailing = false;
  ferry.settled = false;
  ferry.result = null;
  for (let i = 0; i < Math.min(aboard, 12); i += 1) ferry.aboard.push(i);
  ferry.clock = 3 + boardingSecond;
  setPhase(ferry, FERRY.BOARDING);
  ferry.phaseTime = boardingSecond;
  if (aboard > 0) {
    ferry.arcs.push({ index: aboard - 1, t: 0.45, jitter: 0.5 });
    ferry.floaters.push({
      text: `${FERRY_ROSTER[aboard - 1].role} ABOARD`,
      t: 0.25,
    });
  }
  return ferry;
}

export function stageLastFerryResult(ferry, options = {}) {
  const { hold = 48300, aboard = 9 } = options;
  stageLastFerry(ferry, { hold, aboard, boardingSecond: 30 });
  ferry.arcs = [];
  ferry.floaters = [];
  settleFerry(ferry);
  ferry.phaseTime = 1;
  return ferry;
}
