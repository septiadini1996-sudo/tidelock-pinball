// Cargo catalogue: 48 pieces, 144 marks, from the data.
import { CARGO_HARBOUR_GOODS } from './cargo-tea-rope-and-lamp-oil.js';
import { CARGO_FERRY_GOODS } from './cargo-charts-bells-and-sailcloth.js';
import { CARGO_WHARF_GOODS } from './cargo-brine-compass-and-chain.js';
import { CARGO_LAST_GOODS } from './cargo-flags-fish-and-mail.js';

export const CARGO_CATEGORIES = [
  ...CARGO_HARBOUR_GOODS,
  ...CARGO_FERRY_GOODS,
  ...CARGO_WHARF_GOODS,
  ...CARGO_LAST_GOODS,
];

export const PIECES_TOTAL = CARGO_CATEGORIES.reduce(
  (sum, category) => sum + category.pieces.length, 0,
);

export const MARKS_TOTAL = CARGO_CATEGORIES.reduce(
  (sum, category) => sum + category.pieces.reduce((s, piece) => s + piece.marks, 0),
  0,
);
