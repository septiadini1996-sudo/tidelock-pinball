// One cargo category: the shots that load it and its four
export function cargoCategory(name, sources, pieces) {
  return {
    name,
    sources,
    pieces: pieces.map(([pieceName, marks, need]) => ({ name: pieceName, marks, need })),
  };
}
