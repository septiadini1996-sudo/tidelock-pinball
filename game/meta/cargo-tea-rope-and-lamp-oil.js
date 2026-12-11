// Cargo for the first three souls: tea, rope and lamp oil,
// loaded by bumpers, slingshots and the harbour beacon.
import { cargoCategory } from './cargo-category-builder.js';

export const CARGO_HARBOUR_GOODS = [
  cargoCategory('TEA CRATES', ['BUOY BUMPERS'], [
    ['DARJEELING CHEST', 2, 60],
    ['ASSAM STRONGBOX', 3, 150],
    ['KEEMUN CASKET', 3, 260],
    ['OOLONG BUNDLE', 4, 380],
  ]),
  cargoCategory('ROPE COILS', ['SLINGSHOTS'], [
    ['TARRED HEMP COIL', 2, 30],
    ['MANILA SPOOL', 3, 80],
    ['DOCKLINE RING', 3, 140],
    ['MOORING BRAID', 4, 210],
  ]),
  cargoCategory('LAMP OIL', ['HARBOUR BEACON'], [
    ['WHALE OIL TIN', 2, 8],
    ['KEROSENE CAN', 3, 20],
    ['WICK TRIMMER KIT', 3, 36],
    ['STORM LAMP FLASK', 4, 55],
  ]),
];
