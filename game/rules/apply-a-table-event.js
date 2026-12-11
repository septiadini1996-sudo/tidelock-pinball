import { bankHold } from '../hold.js';
import { POINTS, fmtPoints } from './points-table-for-every-shot.js';
import { award, addPassengers } from './award-points-into-the-hold.js';
import { raiseTide } from './raise-the-ember-tide.js';
import { showBanner } from './create-the-rules-state.js';
import { applyLane, isLaneSensor } from './tide-lane-and-skill-shot.js';
import { applyGoldLane } from './gold-lane-and-furnace-jackpot.js';
import { applyLock } from './ball-lock-and-storm-multiball.js';
import { collapseBridge, grabMagnet, hitWarehouse, startMission }
  from './reacting-quay-toys.js';
function applySensor(rules, event, actions) {
  if (isLaneSensor(event.id)) { applyLane(rules, event.id); return; }
  if (event.id === 'spinner') {
    award(rules, 'PROPELLER', POINTS.spinnerPass);
    rules.spinsSinceKick += 6;
    raiseTide(rules, 2);
    if (rules.spinsSinceKick >= 10) actions.push({ action: 'armKickback' });
  } else if (event.id === 'goldLane') {
    applyGoldLane(rules); grabMagnet(rules, event.ball);
  } else if (event.id === 'lock') {
    startMission(rules); applyLock(rules, event, actions);
  } else if (event.id === 'kickback') {
    rules.shotCounts['HARBOUR WALL'] = (rules.shotCounts['HARBOUR WALL'] || 0) + 1;
    rules.meta.career['HARBOUR WALL'] = (rules.meta.career['HARBOUR WALL'] || 0) + 1;
    actions.push({ action: 'kickback', ball: event.ball });
  } else if (event.id === 'inlaneL' || event.id === 'inlaneR') {
    award(rules, 'WHARF INLANES', POINTS.inlane);
  }
}
export function applyEvent(rules, event, actions) {
  if (rules.over) return;
  const hit = (name, points, tide) => { award(rules, name, points); raiseTide(rules, tide); };
  if (event.type === 'bumper') hit('BUOY BUMPERS', POINTS.bumper, 6);
  else if (event.type === 'slingL' || event.type === 'slingR') hit('SLINGSHOTS', POINTS.sling, 1);
  else if (event.type === 'target') { hit('WHARF TARGETS', POINTS.target, 5); hitWarehouse(rules); }
  else if (event.type === 'beacon') hit('HARBOUR BEACON', POINTS.beacon, 1);
  else if (event.type === 'sensor') applySensor(rules, event, actions);
  else if (event.type === 'rampDone') {
    award(rules, 'FERRY RAMP', POINTS.ramp);
    rules.missions.ramps += 1;
    if (rules.order) rules.ordersDone += 1;
    addPassengers(rules, 5);
    raiseTide(rules, 10);
    collapseBridge(rules);
    showBanner(rules, 'HOLD BANKED!',
      `FERRY RAMP BANKED +${fmtPoints(bankHold(rules))}`, 1.8);
  }
}
