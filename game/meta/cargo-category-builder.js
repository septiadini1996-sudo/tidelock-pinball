export function cargoCategory(name, sources, pieces) {
  return {
    name,
    sources,
    pieces: pieces.map(([pieceName, marks, need]) => ({ name: pieceName, marks, need })),
  };
}
