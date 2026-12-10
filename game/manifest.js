// manifest.js — the Cargo Manifest meta layer: career hit counters
// load 48 cargo pieces and stamp 144 harbour marks across categories.
// Progress is derived from counters, never stored twice. No DOM.

import { CARGO_CATEGORIES, MARKS_TOTAL, PIECES_TOTAL } from './meta.js';

function categoryHits(career, category) {
  return category.sources.reduce((n, s) => n + (career[s] || 0), 0);
}

/** The full manifest state derived from career hit counters. */
export function manifestProgress(career) {
  let piecesGot = 0;
  let marksGot = 0;
  const categories = CARGO_CATEGORIES.map((c) => {
    const hits = categoryHits(career, c);
    const pieces = c.pieces.map((p) => ({ ...p, got: hits >= p.need }));
    const got = pieces.filter((p) => p.got).length;
    const marks = pieces.filter((p) => p.got).reduce((m, p) => m + p.marks, 0);
    piecesGot += got;
    marksGot += marks;
    return { name: c.name, sources: c.sources, hits, pieces, got, marksGot: marks };
  });
  return { categories, piecesGot, piecesTotal: PIECES_TOTAL, marksGot, marksTotal: MARKS_TOTAL };
}

/** Spendable harbour marks: earned by loaded pieces, minus ledger spend. */
export function marksBalance(state) {
  return manifestProgress(state.meta.career).marksGot - state.meta.marksSpent;
}
