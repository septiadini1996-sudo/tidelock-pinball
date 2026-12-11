// Scores read at a glance: thousands separated, never abbreviated.
export function fmt(n) {
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
export function signed(n) {
  return (n < 0 ? '-' : '+') + fmt(Math.abs(n));
}
