// EMBERTIDE rules: scoring, tide, gate, hold, orders, drains.
import{createMeta as e}from"./meta.js"
;import{FERRY as t,aboardCount as n,boardingLeft as a,createLastFerry as r,ferryObserve as l,ferryShot as o,ferryWager as s,updateLastFerry as i}from"./ferry.js"
;import{GATE_WINDOW as T,gateIsOpen as E,tideMult as L}from"./tide.js";import{bankHold as c}from"./hold.js";export{GATE_WINDOW,gateIsOpen,tideMult,tideTier}from"./tide.js"
;export{DRAIN_KEEP,bankHold,settleDrain}from"./hold.js";export const POINTS={bumper:100,sling:50,laneNew:250,laneLit:100,tideWord:2500,spinnerPass:60,ramp:1e3,lock:500,
goldLane:300,jackpot:5e4,inlane:150,skillShot:5e3,target:200,beacon:40};export const BALL_SAVE=8;export function createRules(t=0,n=null){return{score:0,hold:0,best:t,meta:n??e(),
ballNumber:1,ballsTotal:3,over:!1,tide:0,tidePeak:0,tideFullAt:null,ebbAcc:0,ballTierPeak:0,wordBonus:0,order:null,cargoArmed:!1,ballSaveOverride:null,nudgeLimit:3,stormRide:!1,
letters:{T:!1,I:!1,D:!1,E:!1},gateTimer:0,multiball:!1,lockCount:0,now:0,serveAt:-99,saveUsed:!1,launchCharge:-1,launchAt:-99,tilted:!1,nudgeTimes:[],spinsSinceKick:0,banner:null,
ballBanked:0,shotPoints:{},shotCounts:{},drainLog:[],missions:{tideWords:0,ramps:0,locks:0,multiballs:0,jackpots:0},ordersDone:0,lastFerry:r(7)}}function u(e){
return Math.round(e).toLocaleString("en-US")}function A(e,t,n){const a=n*L(e);e.hold+=a,e.shotPoints[t]=(e.shotPoints[t]||0)+a,e.shotCounts[t]=(e.shotCounts[t]||0)+1,
e.meta.career[t]=(e.meta.career[t]||0)+1;const r=e.gateTimer>0||t.endsWith("-LANE")&&e.letters[t[0]];o(e.lastFerry,t,r)}function O(e,t){e.meta.passengersTonight+=t,
e.meta.passengersTotal+=t}function S(e,t,n,a=2.2){e.banner={text:t,sub:n,until:e.now+a}}function d(e,t){!(e.gateTimer>0)&&(e.tide=Math.min(100,e.tide+t),
e.tidePeak=Math.max(e.tidePeak,e.tide),function(e){e.ballTierPeak=Math.max(e.ballTierPeak,L(e)-1)}(e),e.tide>=100)&&(null==e.tideFullAt&&(e.tideFullAt=e.now),e.gateTimer=T,
S(e,"FULL TIDE!","THE FURNACE GATE IS OPEN — SHOOT THE GOLD LANE",2.6))}export function updateRules(e,t){e.now+=t;const n=e.lastFerry;l(n,{night:e.meta.night,tide:e.tide,
ordersDone:e.ordersDone,hold:e.hold})&&S(e,"THE LAST FERRY!","THE TIDE RUNS MOLTEN — BOARD HER SOULS",3);const a=i(n,t)
;if("boarding"===a?S(e,"BOARD THE LAST FERRY","EVERY NAMED SHOT PUTS A SOUL ABOARD",2.6):"result"!==a||n.settled||(n.settled=!0,e.score+=n.result.bonus,O(e,n.result.aboard),
S(e,"THE LAST FERRY SAILED",`${n.result.aboard} OF 12 ABOARD · FERRY BONUS +${u(n.result.bonus)}`,3.4)),e.gateTimer>0)e.gateTimer-=t,e.gateTimer<=0&&(e.gateTimer=0,
e.tide=55);else if(e.tide>0)for(e.ebbAcc+=t;e.ebbAcc>=3;)e.ebbAcc-=3,e.tide=Math.max(0,e.tide-1);e.banner&&e.now>e.banner.until&&(e.banner=null)}export function ballSaveFor(e){
return null!=e.ballSaveOverride?e.ballSaveOverride:e.meta.upgrades.lamplight?11:8}export function onServe(e){e.serveAt=e.now,e.saveUsed=!1,e.tilted=!1,e.nudgeTimes=[],
e.launchCharge=-1}export function onLaunch(e,t){e.launchCharge=t,e.launchAt=e.now}export function onNudge(e){return e.nudgeTimes=e.nudgeTimes.filter(t=>e.now-t<4),
e.nudgeTimes.push(e.now),e.nudgeTimes.length>=e.nudgeLimit&&(e.tilted=!0,S(e,"TILT!","THE TABLE GOES DARK — BALL LOST",2),!0)}export function statusLine(e){const r=e.lastFerry
;if(r.phase===t.BOARDING)return`BOARD THE LAST FERRY — ${n(r)} OF 12 ABOARD · ${Math.ceil(a(r))}s`;const l={[t.RISING]:"THE MOLTEN TIDE RISES — THE LAST FERRY COMES",
[t.DEPARTING]:"THE LAST FERRY SAILS — COUNT HER SOULS"};if(l[r.phase])return l[r.phase];if(e.over)return["GAME OVER","THE EMBERS SLEEP"].join(" — ")
;if(e.tilted)return"TILT — TABLE DARK, BALL LOST";if(e.gateTimer>0)return`FURNACE GATE OPEN ${Math.ceil(e.gateTimer)}s — GOLD LANE LIT`
;if(e.multiball)return"STORM MULTIBALL — TWO BALLS LIVE";const o=ballSaveFor(e)
;return e.now-e.serveAt<o&&e.ballNumber>0?`BALL SAVE ${Math.ceil(o-(e.now-e.serveAt))}s`:1===e.lockCount?"ONE BALL LOCKED — ONE MORE FOR STORM MULTIBALL":e.hold>0?`HOLD AT RISK — FERRY RAMP BANKS ${u(e.hold)}`:"RAISE THE TIDE — BUMPERS +6 · LANES +8"
}export function formulaLine(e){const n=e.lastFerry;if(n.phase===t.BOARDING||n.phase===t.DEPARTING){const e=s(n)
;return`${e.aboard} PASSENGERS × HOLD ${u(e.hold)} = ${u(e.bonus)} · ${u(e.atRisk)} LEFT BEHIND`}if(e.gateTimer>0){const t=POINTS.jackpot*L(e)
;return`GOLD LANE ${u(POINTS.jackpot)} × TIDE FULL x${L(e)} = ${u(t)} · INTO THE HOLD`}
if(e.hold>0)return`FERRY RAMP BANKS ${u(e.hold)} → SCORE · A DRAIN KEEPS ONLY ${u(e.hold*DRAIN_KEEP)}`;const a=tideTier(e)
;return`SHOTS PAY BASE × TIDE TIER — NOW ${a.label} x${a.mult} · BUOY ${u(POINTS.bumper*a.mult)}`}const R={laneT:"T",laneI:"I",laneD:"D",laneE:"E"},N={laneT:"T-LANE",
laneI:"I-LANE",laneD:"D-LANE",laneE:"E-LANE"};export function applyEvent(e,t,n){if(!e.over)switch(t.type){case"bumper":A(e,"BUOY BUMPERS",POINTS.bumper),d(e,6);break;case"slingL":
case"slingR":A(e,"SLINGSHOTS",POINTS.sling),d(e,1);break;case"target":A(e,"WHARF TARGETS",POINTS.target),d(e,5);break;case"beacon":A(e,"HARBOUR BEACON",POINTS.beacon),d(e,1);break
;case"sensor":!function(e,t,n){const a=R[t.id];if(a)return e.launchCharge>=.42&&e.launchCharge<=.58&&e.now-e.launchAt<3.5&&(A(e,"SKILL SHOT",POINTS.skillShot),
S(e,"SKILL SHOT!",`+${u(POINTS.skillShot)} INTO THE HOLD`,1.8),e.launchCharge=-1),void(e.letters[a]?(A(e,N[t.id],POINTS.laneLit),d(e,3)):(e.letters[a]=!0,
A(e,N[t.id],e.meta.upgrades.gilded?400:POINTS.laneNew),d(e,8),Object.values(e.letters).every(Boolean)&&(e.letters={T:!1,I:!1,D:!1,E:!1},A(e,"TIDE WORD",POINTS.tideWord),
e.wordBonus+=5e3,e.missions.tideWords+=1,d(e,25),S(e,"TIDE COMPLETE!","+5,000 END-OF-BALL BONUS",2))));switch(t.id){case"spinner":A(e,"PROPELLER",POINTS.spinnerPass),
e.spinsSinceKick+=6,d(e,2),e.spinsSinceKick>=10&&n.push({action:"armKickback"});break;case"goldLane":if(E(e)){const t=POINTS.jackpot*L(e);A(e,"FURNACE JACKPOT",t),
e.missions.jackpots+=1,O(e,15),e.gateTimer=0,e.tide=35,S(e,"FURNACE JACKPOT!",`+${u(t)} INTO THE HOLD`,3.2)}else A(e,"GOLD LANE",POINTS.goldLane),d(e,4);break;case"lock":{
const a=Math.hypot(t.ball.vx,t.ball.vy);!e.multiball&&a<320&&(A(e,"BALL LOCK",POINTS.lock),e.missions.locks+=1,0===e.lockCount?(e.lockCount=1,n.push({action:"holdBall",ball:t.ball
},{action:"serve"}),S(e,"BALL LOCKED","ONE MORE LOCK STARTS STORM MULTIBALL",2)):(e.lockCount=0,e.multiball=!0,e.missions.multiballs+=1,n.push({action:"startMultiball",ball:t.ball
}),S(e,"STORM MULTIBALL!","TWO BALLS ON THE TABLE",2.4)));break}case"kickback":e.shotCounts["HARBOUR WALL"]=(e.shotCounts["HARBOUR WALL"]||0)+1,
e.meta.career["HARBOUR WALL"]=(e.meta.career["HARBOUR WALL"]||0)+1,n.push({action:"kickback",ball:t.ball});break;case"inlaneL":case"inlaneR":A(e,"WHARF INLANES",POINTS.inlane)}
}(e,t,n);break;case"rampDone":A(e,"FERRY RAMP",POINTS.ramp),e.missions.ramps+=1,e.order&&(e.ordersDone+=1),O(e,5),d(e,10),S(e,"HOLD BANKED!",`FERRY RAMP BANKED +${u(c(e))}`,1.8)}}
