// Harbour ink: the warm browns, golds and creams of the quay
// panels, named once for every renderer.
export const INK = {
  base: '#181209',
  panel: '#241505',
  gold: '#ffd257',
  amber: '#ffb340',
  cream: '#f5ead2',
  muted: '#a79a85',
  cyan: '#37e0ff',
  red: '#c0453e',
  wood: '#5d4423',
  water: '#27506e',
  deep: '#201912',
  sky: '#332619',
  silhouette: '#0a0806',
  woodDark: '#33240f',
  woodMid: '#77572a',
  woodLight: '#d9ab5e',
  teal: '#175263',
  brass: '#8a6a24',
};

export const FONT = '"Avenir Next", "Segoe UI", system-ui, sans-serif';

export function fmt(value) {
  return Math.round(value).toLocaleString('en-US');
}
