// EMBERTIDE hold economy: bank the hold or keep 10% on a drain.
import{tideMult as r}from"./tide.js";export const DRAIN_KEEP=.1;export function bankHold(r){const o=r.cargoArmed?Math.round(1.5*r.hold):r.hold;return r.cargoArmed=!1,r.score+=o,
r.ballBanked+=o,r.hold=0,o}export function settleDrain(o,e){const d=Math.round(.1*o.hold),l=o.hold-d,t=o.wordBonus;o.score+=d+t;const a={ball:o.ballNumber,where:e,
banked:o.ballBanked,hold:o.hold,kept:d,drifted:l,wordBonus:t,tier:["SLACK","RISING","FULL"][o.ballTierPeak],order:o.order??"—"};return o.drainLog.unshift(a),o.hold=0,
o.ballBanked=0,o.wordBonus=0,o.multiball=!1,o.tide=Math.max(0,o.tide-25),o.ballTierPeak=r(o)-1,o.cargoArmed=!1,o.ballSaveOverride=null,o.nudgeLimit=3,o.stormRide=!1,o.order=null,a}
