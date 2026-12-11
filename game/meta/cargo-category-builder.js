// One cargo category: the shots that load it and its four
// pieces, each piece priced in marks and hits needed.
export function cargoCategory(name, sources, pieces) {
  return {
    name,
    sources,
    pieces: pieces.map(([pieceName, marks, need]) => ({ name: pieceName, marks, need })),
  };
}
