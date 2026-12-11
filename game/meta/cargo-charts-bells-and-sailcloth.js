// Cargo for the next three souls: charts, ferry bells and
// sailcloth, loaded by propeller, ramp and tide word.
import { cargoCategory } from './cargo-category-builder.js';

export const CARGO_FERRY_GOODS = [
  cargoCategory('CHART TUBES', ['PROPELLER'], [
    ['HARBOUR CHART', 2, 25],
    ['TIDE TABLE SCROLL', 3, 60],
    ['CHANNEL SURVEY', 3, 105],
    ['ADMIRALTY MAP', 4, 160],
  ]),
  cargoCategory('FERRY BELLS', ['FERRY RAMP'], [
    ['DEPARTURE BELL', 2, 2],
    ['FOG BELL', 3, 5],
    ["GANGWAY BELL", 3, 8],
    ["CAPTAIN'S BELL", 4, 12],
  ]),
  cargoCategory('SAILCLOTH', ['TIDE WORD'], [
    ['CANVAS BOLT', 2, 1],
    ['SPINNAKER PANEL', 3, 2],
    ['STORM SAIL PATCH', 3, 4],
    ['MAINSAIL LENGTH', 4, 6],
  ]),
];
