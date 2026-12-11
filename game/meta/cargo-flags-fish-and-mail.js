// Cargo for the last three souls: signal flags, dried fish
// and mail sacks, loaded by skill shot, inlanes, gold lane.
import { cargoCategory } from './cargo-category-builder.js';

export const CARGO_LAST_GOODS = [
  cargoCategory('SIGNAL FLAGS', ['SKILL SHOT'], [
    ['STORM CONE', 2, 1],
    ['PILOT ENSIGN', 3, 2],
    ['QUARANTINE FLAG', 3, 4],
    ['HARBOUR PENNANT', 4, 6],
  ]),
  cargoCategory('DRIED FISH', ['WHARF INLANES'], [
    ['COD STRINGS', 2, 15],
    ['SALT HERRING NET', 3, 40],
    ['SMOKED EEL BUNDLE', 3, 70],
    ['STOCKFISH RACK', 4, 105],
  ]),
  cargoCategory('MAIL SACKS', ['GOLD LANE'], [
    ['LETTER POUCH', 2, 6],
    ['PARCEL SACK', 3, 15],
    ['DISPATCH BAG', 3, 28],
    ['CONSULAR MAIL', 4, 45],
  ]),
];
