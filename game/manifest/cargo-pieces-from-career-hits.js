// Manifest progress is derived, never stored: career shot hits
// load each soul's cargo pieces, and pieces carry their marks.
import {
  CARGO_CATEGORIES, MARKS_TOTAL, PIECES_TOTAL,
} from '../meta/cargo-catalogue-of-48-pieces.js';

function categoryHits(career, category) {
  return category.sources.reduce((sum, shot) => sum + (career[shot] || 0), 0);
}

export function manifestProgress(career) {
  let piecesGot = 0;
  let marksGot = 0;
  const categories = CARGO_CATEGORIES.map((category) => {
    const hits = categoryHits(career, category);
    const pieces = category.pieces.map((piece) => ({
      ...piece,
      got: hits >= piece.need,
    }));
    const got = pieces.filter((piece) => piece.got).length;
    const marks = pieces
      .filter((piece) => piece.got)
      .reduce((sum, piece) => sum + piece.marks, 0);
    piecesGot += got;
    marksGot += marks;
    return { name: category.name, sources: category.sources, hits, pieces, got, marksGot: marks };
  });
  return {
    categories,
    piecesGot,
    piecesTotal: PIECES_TOTAL,
    marksGot,
    marksTotal: MARKS_TOTAL,
  };
}
