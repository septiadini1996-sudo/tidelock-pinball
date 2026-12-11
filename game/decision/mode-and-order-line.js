// EMBERTIDE mode line: what the table wants next, in one breath.
// The order the player picked at serve time stays priced here so
// its bargain is weighed against bank, ride and drain all ball.
export function modeLine(rules) {
  if (rules.banner && rules.banner.text === 'FURNACE JACKPOT!') {
    return { name: 'FURNACE JACKPOT', fact: `GATE OPEN ${Math.ceil(rules.gateTimer)}s` };
  }
  if (rules.multiball) return { name: 'STORM MULTIBALL', fact: '2 BALLS LIVE · x2' };
  if (rules.gateTimer > 0) {
    return { name: 'FURNACE GATE OPEN', fact: `CLOSES IN ${rules.gateTimer.toFixed(1)}s` };
  }
  if (rules.order) {
    const facts = {
      'LOAD THE BELLS': 'NEXT BANK PAYS x1.5',
      'STOKE THE FURNACE': 'BALL SAVE 14s · WALL x2',
      'RIDE THE EMBERS': 'LOCK CARRIES · TILT AT 2',
    };
    return { name: rules.order, fact: facts[rules.order] || '' };
  }
  return { name: 'RAISE THE TIDE', fact: 'BUMPERS +6 · LANES +8' };
}
