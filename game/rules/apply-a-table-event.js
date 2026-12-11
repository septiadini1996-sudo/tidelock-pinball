// Applying one table event to the rules: bumpers, slingshots,
// targets, beacon, sensors and the banking ramp.
import { bankHold } from '../hold.js';
import { POINTS, fmtPoints } from './points-table-for-every-shot.js';
import { award, addPassengers } from './award-points-into-the-hold.js';
import { raiseTide } from './raise-the-ember-tide.js';
import { showBanner } from './create-the-rules-state.js';
import { applyLane, isLaneSensor } from './tide-lane-and-skill-shot.js';
import { applyGoldLane } from './gold-lane-and-furnace-jackpot.js';
import { applyLock } from './ball-lock-and-storm-multiball.js';

function applySensor(rules, event, actions) {
  if (isLaneSensor(event.id)) {
    applyLane(rules, event.id);
    return;
  }
  switch (event.id) {
    case 'spinner':
      award(rules, 'PROPELLER', POINTS.spinnerPass);
      rules.spinsSinceKick += 6;
      raiseTide(rules, 2);
      if (rules.spinsSinceKick >= 10) actions.push({ action: 'armKickback' });
      break;
    case 'goldLane':
      applyGoldLane(rules);
      break;
    case 'lock':
      applyLock(rules, event, actions);
      break;
    case 'kickback':
      rules.shotCounts['HARBOUR WALL'] = (rules.shotCounts['HARBOUR WALL'] || 0) + 1;
      rules.meta.career['HARBOUR WALL'] = (rules.meta.career['HARBOUR WALL'] || 0) + 1;
      actions.push({ action: 'kickback', ball: event.ball });
      break;
    case 'inlaneL':
    case 'inlaneR':
      award(rules, 'WHARF INLANES', POINTS.inlane);
      break;
    default:
      break;
  }
}

export function applyEvent(rules, event, actions) {
  if (rules.over) return;
  switch (event.type) {
    case 'bumper':
      award(rules, 'BUOY BUMPERS', POINTS.bumper);
      raiseTide(rules, 6);
      break;
    case 'slingL':
    case 'slingR':
      award(rules, 'SLINGSHOTS', POINTS.sling);
      raiseTide(rules, 1);
      break;
    case 'target':
      award(rules, 'WHARF TARGETS', POINTS.target);
      raiseTide(rules, 5);
      break;
    case 'beacon':
      award(rules, 'HARBOUR BEACON', POINTS.beacon);
      raiseTide(rules, 1);
      break;
    case 'sensor':
      applySensor(rules, event, actions);
      break;
    case 'rampDone':
      award(rules, 'FERRY RAMP', POINTS.ramp);
      rules.missions.ramps += 1;
      if (rules.order) rules.ordersDone += 1;
      addPassengers(rules, 5);
      raiseTide(rules, 10);
      showBanner(
        rules, 'HOLD BANKED!',
        `FERRY RAMP BANKED +${fmtPoints(bankHold(rules))}`, 1.8,
      );
      break;
    default:
      break;
  }
}
