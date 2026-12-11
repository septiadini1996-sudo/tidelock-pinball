import { bankHold } from '../hold.js';
import { POINTS, fmtPoints } from './points-table-for-every-shot.js';
import { award, addPassengers } from './award-points-into-the-hold.js';
import { raiseTide } from './raise-the-ember-tide.js';
import { showBanner } from './create-the-rules-state.js';
import { applyLane, isLaneSensor } from './tide-lane-and-skill-shot.js';
import { applyGoldLane } from './gold-lane-and-furnace-jackpot.js';
import { applyLock } from './ball-lock-and-storm-multiball.js';
import { collapseBridge, grabMagnet, hitWarehouse, lockSealed, sealedLock, startMission } from './reacting-quay-toys.js';
function applySensor(r, e, actions) {
  if (isLaneSensor(e.id)) { applyLane(r, e.id); return; }
  if (e.id === 'spinner') {
    award(r, 'PROPELLER', POINTS.spinnerPass, e.ball?.y); r.spinsSinceKick += 6; raiseTide(r, 2);
    if (r.spinsSinceKick >= 10) actions.push({ action: 'armKickback' });
  } else if (e.id === 'goldLane') { applyGoldLane(r); grabMagnet(r, e.ball); }
  else if (e.id === 'lock') {
    if (lockSealed(r)) sealedLock(r, e.ball);
    else { startMission(r); applyLock(r, e, actions); }
  }
  else if (e.id === 'kickback') {
    r.shotCounts['HARBOUR WALL'] = (r.shotCounts['HARBOUR WALL'] || 0) + 1;
    r.meta.career['HARBOUR WALL'] = (r.meta.career['HARBOUR WALL'] || 0) + 1;
    actions.push({ action: 'kickback', ball: e.ball });
  } else if (e.id === 'inlaneL' || e.id === 'inlaneR') award(r, 'WHARF INLANES', POINTS.inlane, e.ball?.y);
}
export function applyEvent(r, e, actions) {
  if (r.over) return;
  const hit = (name, points, tide) => { award(r, name, points, e.ball?.y); raiseTide(r, tide); };
  if (e.type === 'bumper') hit('BUOY BUMPERS', POINTS.bumper, 6);
  else if (e.type === 'slingL' || e.type === 'slingR') hit('SLINGSHOTS', POINTS.sling, 1);
  else if (e.type === 'target') { hit('WHARF TARGETS', POINTS.target, 5); hitWarehouse(r); }
  else if (e.type === 'beacon') hit('HARBOUR BEACON', POINTS.beacon, 1);
  else if (e.type === 'sensor') applySensor(r, e, actions);
  else if (e.type === 'rampDone') {
    award(r, 'FERRY RAMP', POINTS.ramp, e.ball?.y); r.missions.ramps += 1;
    if (r.order) r.ordersDone += 1;
    addPassengers(r, 5); raiseTide(r, 10); collapseBridge(r, e.ball);
    showBanner(r, 'HOLD BANKED!', `FERRY RAMP BANKED +${fmtPoints(bankHold(r))}`, 1.8);
  }
}
