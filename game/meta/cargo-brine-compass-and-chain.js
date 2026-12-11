// Cargo for three more souls: brine barrels, compass parts
// and anchor chain, loaded by targets, lanes and the lock.
import { cargoCategory } from './cargo-category-builder.js';

export const CARGO_WHARF_GOODS = [
  cargoCategory('BRINE BARRELS', ['WHARF TARGETS'], [
    ['SALT PORK CASK', 2, 4],
    ['PICKLE BARREL', 3, 10],
    ['BRINE TUB', 3, 17],
    ['HERRING KEG', 4, 26],
  ]),
  cargoCategory('COMPASS PARTS', ['T-LANE', 'I-LANE', 'D-LANE', 'E-LANE'], [
    ['NEEDLE AND PIVOT', 2, 15],
    ['CARD RING', 3, 35],
    ['GIMBAL MOUNT', 3, 60],
    ['LODESTONE BOX', 4, 90],
  ]),
  cargoCategory('ANCHOR CHAIN', ['BALL LOCK'], [
    ['STUD LINK', 2, 1],
    ['SHACKLE PAIR', 3, 2],
    ['SWIVEL HOOK', 3, 4],
    ['CHAIN LENGTH', 4, 6],
  ]),
];
