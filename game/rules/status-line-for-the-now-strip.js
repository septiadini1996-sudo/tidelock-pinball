import { FERRY, aboardCount, boardingLeft } from '../ferry.js';
import { fmtPoints } from './points-table-for-every-shot.js';
import { ballSaveFor } from './serve-launch-and-nudge.js';
export function statusLine(r) {
  const f = r.lastFerry;
  if (f.phase === FERRY.BOARDING) return `BOARD THE LAST FERRY — ${aboardCount(f)} OF 12 ABOARD · ${Math.ceil(boardingLeft(f))}s`;
  if (f.phase === FERRY.RISING) return 'THE MOLTEN TIDE RISES — THE LAST FERRY COMES';
  if (f.phase === FERRY.DEPARTING) return 'THE LAST FERRY SAILS — COUNT HER SOULS';
  if (r.over) return 'GAME OVER — THE EMBERS SLEEP';
  if (r.tilted) return 'TILT — TABLE DARK, BALL LOST';
  if (r.quay.mission > 0) return `TIER-${r.quay.tier} RIVAL ${Math.ceil(r.quay.mission)}s — BREACH ${r.quay.hits}/${r.quay.need} · JACKPOT x${r.quay.jackpotX}`;
  if (r.gateTimer > 0) return `FURNACE GATE OPEN ${Math.ceil(r.gateTimer)}s — GOLD LANE LIT`;
  if (r.multiball) return 'STORM MULTIBALL — TWO BALLS LIVE';
  const save = ballSaveFor(r);
  if (r.now - r.serveAt < save && r.ballNumber > 0) return `BALL SAVE ${Math.ceil(save - (r.now - r.serveAt))}s`;
  if (r.lockCount === 1) return 'ONE BALL LOCKED — ONE MORE FOR STORM MULTIBALL';
  if (r.hold > 0) return `HOLD AT RISK — FERRY RAMP BANKS ${fmtPoints(r.hold)}`;
  return 'RAISE THE TIDE — BUMPERS +6 · LANES +8';
}
