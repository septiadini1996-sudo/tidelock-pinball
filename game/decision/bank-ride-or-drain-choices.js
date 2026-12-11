// EMBERTIDE quay decision: three live choices weighed at once.
// Every number is real engine state: the hold, the tide tier, the
// furnace gate clock, the ball save and the nudge budget. The player
// is never choosing one dilemma; banking, riding and draining are
// priced side by side on every frame.
import { POINTS, ballSaveFor, tideMult } from '../rules.js';

export function bankValue(rules) {
  return rules.cargoArmed ? Math.round(1.5 * rules.hold) : rules.hold;
}

export function drainKeepValue(rules) {
  return Math.round(0.1 * rules.hold);
}

export function goldLaneValue(rules) {
  return POINTS.jackpot * tideMult(rules);
}

export function fullTideJackpot() {
  return POINTS.jackpot * 3;
}

export function ballSaveLeft(rules) {
  const left = ballSaveFor(rules) - (rules.now - rules.serveAt);
  return Math.max(0, Math.ceil(left));
}

export function nudgesLeft(rules) {
  return Math.max(0, rules.nudgeLimit - rules.nudgeTimes.length);
}

// The three choices, priced from the same state the engine will use
// when the shot lands. `hot` marks the choice the table is offering
// loudest right now; the other two stay visible with their price.
export function quayChoices(rules) {
  const bank = bankValue(rules);
  const keep = drainKeepValue(rules);
  const gateOpen = rules.gateTimer > 0;
  const tideToFull = Math.max(0, Math.round(100 - rules.tide));
  return [
    {
      key: 'bank',
      label: '1 BANK THE HOLD',
      value: bank,
      fact: rules.cargoArmed
        ? `RAMP PAYS HOLD x1.5`
        : 'FERRY RAMP BANKS IT ALL',
      hot: rules.hold > 0 && !gateOpen,
    },
    {
      key: 'ride',
      label: gateOpen ? '2 SHOOT GOLD LANE' : '2 RIDE THE TIDE',
      value: gateOpen ? goldLaneValue(rules) : fullTideJackpot(),
      fact: gateOpen
        ? `GATE SHUTS IN ${Math.ceil(rules.gateTimer)}s`
        : `${tideToFull} TIDE TO FULL · GATE OPENS`,
      hot: gateOpen,
    },
    {
      key: 'drain',
      label: '3 RISK THE DRAIN',
      value: keep,
      fact: ballSaveLeft(rules) > 0
        ? `KEEPS 10% · SAVE ${ballSaveLeft(rules)}s · NUDGE x${nudgesLeft(rules)}`
        : `KEEPS 10% · NO SAVE LEFT · NUDGE x${nudgesLeft(rules)}`,
      hot: false,
    },
  ];
}
