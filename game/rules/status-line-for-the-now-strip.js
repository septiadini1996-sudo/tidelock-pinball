import { FERRY, aboardCount, boardingLeft } from '../ferry.js';
import { fmtPoints } from './points-table-for-every-shot.js';
import { ballSaveFor } from './serve-launch-and-nudge.js';
export function statusLine(rules) {
  const ferry = rules.lastFerry;
  if (ferry.phase === FERRY.BOARDING) {
    return `BOARD THE LAST FERRY — ${aboardCount(ferry)} OF 12 ABOARD`
      + ` · ${Math.ceil(boardingLeft(ferry))}s`;
  }
  if (ferry.phase === FERRY.RISING) return 'THE MOLTEN TIDE RISES — THE LAST FERRY COMES';
  if (ferry.phase === FERRY.DEPARTING) return 'THE LAST FERRY SAILS — COUNT HER SOULS';
  if (rules.over) return 'GAME OVER — THE EMBERS SLEEP';
  if (rules.tilted) return 'TILT — TABLE DARK, BALL LOST';
  if (rules.quay.mission > 0) {
    return `RIVAL MISSION ${Math.ceil(rules.quay.mission)}s — HIT THE WAREHOUSE`
      + ` ${rules.quay.hits}/3 · JACKPOT x${rules.quay.jackpotX}`;
  }
  if (rules.gateTimer > 0) {
    return `FURNACE GATE OPEN ${Math.ceil(rules.gateTimer)}s — GOLD LANE LIT`;
  }
  if (rules.multiball) return 'STORM MULTIBALL — TWO BALLS LIVE';
  const save = ballSaveFor(rules);
  if (rules.now - rules.serveAt < save && rules.ballNumber > 0) {
    return `BALL SAVE ${Math.ceil(save - (rules.now - rules.serveAt))}s`;
  }
  if (rules.lockCount === 1) return 'ONE BALL LOCKED — ONE MORE FOR STORM MULTIBALL';
  if (rules.hold > 0) return `HOLD AT RISK — FERRY RAMP BANKS ${fmtPoints(rules.hold)}`;
  return 'RAISE THE TIDE — BUMPERS +6 · LANES +8';
}
