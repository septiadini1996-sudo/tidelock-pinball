// EMBERTIDE jackpot camera strength from banner state.
export function celebrationStrength(n){if(!n||!n.banner||"FURNACE JACKPOT!"!==n.banner.text)return 0;const t=n.banner.until-n.now,e=n=>Math.min(1,Math.max(0,n))
;return e((3.2-t)/.3)*e(t/.3)}
