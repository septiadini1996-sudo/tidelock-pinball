// EMBERTIDE main: world, input, screens, orders, shot staging hook.
import{GATE as e,buildTable as r}from"./table.js";import{BALL_MODE as s,createBall as n,stepBalls as t}from"./ball.js"
;import{createFlippers as l,flipperStrokeMs as i,updateFlipper as o}from"./flippers.js";import{createDevices as a,plungerPower as c,updateDevices as d}from"./devices.js"
;import{PHYSICS_HZ as p}from"./physics.js"
;import{applyEvent as u,ballSaveFor as m,createRules as f,gateIsOpen as b,onLaunch as v,onNudge as g,onServe as y,settleDrain as E,updateRules as k}from"./rules.js"
;import{createInput as A,ACTION_CONFIRM as O,ACTION_NUDGE_L as h,ACTION_NUDGE_R as R,ACTION_PAUSE as L,ACTION_ORDER_1 as T,ACTION_ORDER_2 as x,ACTION_ORDER_3 as S,ACTION_LEDGER_1 as C,ACTION_LEDGER_2 as U,ACTION_LEDGER_3 as P,ACTION_MANIFEST as w}from"./input.js"
;import{createRenderer as N,SCREEN as D}from"./render.js";import{STAGE as I,setHudVariant as j,setLandscapeStage as F}from"./render/palette.js"
;import{coverOverlay as Y,drainOverlay as B,endOverlay as H,manifestOverlay as V,ordersOverlay as K,LEDGER_ROWS as M,ORDERS_ROWS as G}from"./panels.js"
;import{applyNightAdvance as J,buyUpgrade as W,nightTargetMet as q,reviveMeta as z}from"./meta.js";import{attract as $,stageShot as Q}from"./shots.js"
;import{ferryDrain as X}from"./ferry.js";import{createSfx as Z}from"./sfx.js";const _=1/60,ee="tidelock-best",re="tidelock-board",se="tidelock-meta",ne={hz:p,strokeMs:i()},te=[{
name:"CAPT. AURELIA VOSS",score:212400},{name:"OLD TAM",score:98760},{name:"BRINEY JO",score:64210},{name:"THE FERRYMAN",score:41905
}],le=new URLSearchParams(window.location.search),ie=le.get("shot")||le.get("scene"),oe=document.getElementById("game"),ae=document.getElementById("status");if(ie){F()
;const e=le.get("hud");["A","B","C","D","E","F","G","H"].includes(e)&&j(e),["play","furnace","lastferry","result"].includes(ie)&&(e||j("G"),I.cam=ie,
"result"!==ie&&(I.crewClear=!0)),"D"!==e&&"E"!==e&&"F"!==e&&"G"!==e&&"H"!==e||"result"===ie||"end"===ie||(I.crewClear=!0),oe.width=1280,oe.height=720,oe.style.width="1280px",
oe.style.height="720px"}const ce=N(oe),de=Z();function pe(e,r){try{return JSON.parse(window.localStorage.getItem(e)??"null")??r}catch{return r}}function ue(e,r){try{
window.localStorage.setItem(e,JSON.stringify(r))}catch{}}function me(){return z(pe(se,null))}function fe(){ue(se,ve.rules.meta)}function be(e,s=null){return{rules:f(e,s??me()),
table:r(),devices:a(),flippers:l(),balls:[],screen:D.COVER,manifestOpen:!1,spinnerAngle:0,rampActive:!1,overlay:null,overlayUntil:-1,pendingServe:!1,pendingOrders:!1,
ordersPending:!1,paused:!1}}let ve=be(pe(ee,0));function ge(){ve.balls=ve.balls.filter(e=>e.mode===s.LOCKED),ve.balls.push(n()),y(ve.rules),ve.pendingServe=!1}function ye(){
const e=Math.max(ve.rules.best,pe(ee,0)),r=me();ve=be(e,r),J(ve.rules)&&fe(),r.upgrades.kickback&&(ve.devices.kickbackUses=2),ve.screen=D.PLAY,ge(),
ae.textContent="EMBERTIDE. Ball 1 of 3."}function Ee(e){const r=[...pe(re,te),{name:"YOU",score:e,you:!0}].sort((e,r)=>r.score-e.score).slice(0,5)
;return ue(re,r.filter(e=>!e.you)),r}function ke(e){const r=ve.rules;if(ve.balls=ve.balls.filter(r=>r!==e),de.drain(),ve.balls.some(e=>e.mode!==s.LOCKED))return
;const n=ve.balls.find(e=>e.mode===s.LOCKED);if(n&&r.stormRide)return void ge();if(n)return n.mode=s.PLUNGE,n.x=672,n.y=1108,n.vx=0,n.vy=0,n.trail=[],r.lockCount=0,void y(r)
;const t=r.tilted?null:X(r.lastFerry);if("saved"===t)return r.banner={text:"THE FERRY SAVES YOU",sub:"BACK TO THE PLUNGER — KEEP BOARDING",until:r.now+1.6},void ge()
;if("early"===t&&(r.banner={text:"SHE SAILS EARLY",sub:"THE DRAIN CASTS HER OFF",until:r.now+2}),!r.saveUsed&&r.now-r.serveAt<m(r)&&!r.tilted)return r.saveUsed=!0,r.banner={
text:"BALL SAVED",sub:"BACK TO THE PLUNGER",until:r.now+1.6},void ge();const l=E(r,function(e){
return ve.rules.tilted?"TILT":e.x<126?"LEFT OUTLANE":e.x<260?"LEFT DRAIN":e.x>560?"RIGHT DRAIN":"CENTRE DRAIN"}(e));r.ballNumber>=r.ballsTotal?function(){const e=ve.rules
;e.over=!0,ve.screen=D.OVER,e.score>e.best&&(e.best=e.score,ue(ee,e.best)),q(e)&&(e.meta.pendingAdvance=!0),fe(),ve.overlay=H(Ee(e.score)),
ae.textContent=`Game over. Final score ${e.score}.`}():(r.ballNumber+=1,ve.overlay=B(l,!1),ve.overlayUntil=r.now+1.2,ve.pendingServe=!0,ve.pendingOrders=!0)}function Ae(e,r){
for(const r of e)if("serve"===r.action)ge();else if("holdBall"===r.action)r.ball.mode=s.LOCKED,r.ball.x=178,r.ball.y=876,r.ball.vx=0,r.ball.vy=0,r.ball.trail=[],
de.lock();else if("startMultiball"===r.action){const e=ve.balls.find(e=>e.mode===s.LOCKED);e&&(e.mode=s.PLAY,e.x=178,e.y=838,e.vx=150,e.vy=-90),r.ball.vx=-130,r.ball.vy=-70,
de.jackpot()}else"kickback"===r.action?ve.devices.kickbackArmed&&(r.ball.x=76,r.ball.vx=150,r.ball.vy=-1240,ve.devices.kickbackUses-=1,
ve.devices.kickbackUses<=0&&(ve.devices.kickbackArmed=!1),ve.rules.spinsSinceKick=0,de.plunger()):"armKickback"===r.action&&(ve.devices.kickbackArmed=!0,
ve.devices.kickbackUses=Math.max(ve.devices.kickbackUses,ve.rules.meta.upgrades.kickback?2:1))}function Oe(r,n){const l=ve.rules;k(l,r),
ve.overlay&&ve.overlayUntil>0&&l.now>ve.overlayUntil&&(ve.overlay=null,ve.overlayUntil=-1,ve.pendingOrders?(ve.pendingOrders=!1,ve.ordersPending=!0,
ve.overlay=K(l.ballNumber)):ve.pendingServe&&ge()),ve.devices.gate.target=b(l)?e.openAngle:e.closedAngle;const i=ve.screen===D.PLAY&&!ve.paused
;ve.flippers.left.pressed=i&&!l.tilted&&n.held.left,ve.flippers.right.pressed=i&&!l.tilted&&n.held.right,o(ve.flippers.left,r),o(ve.flippers.right,r)
;const a=ve.balls.find(e=>e.mode===s.PLUNGE);i&&a&&(n.held.plunger?ve.devices.plunger.charging=!0:ve.devices.plunger.charging&&(ve.devices.plunger.charging=!1,
a.vy=-c(ve.devices.plunger.charge),v(l,ve.devices.plunger.charge),ve.devices.plunger.charge=0,de.plunger())),d(ve.devices,r),ve.spinnerAngle+=1.5*r;const p=[];t(ve.balls,{
segments:ve.table.segments,circles:ve.table.circles,flippers:[ve.flippers.left,ve.flippers.right],gate:ve.devices.gate,beacon:ve.devices.beacon},ve.table.sensors,r,p),
ve.rampActive=ve.balls.some(e=>e.mode===s.RAMP);for(const e of p){if("drain"===e.type){ke(e.ball);continue}if("sensor"===e.type&&"rampEntry"===e.id&&e.ball.mode===s.PLAY){
e.ball.mode=s.RAMP,e.ball.rampT=0,de.ramp();continue}"bumper"===e.type&&(ve.devices.bumperFlash[e.id]=1,de.bumper()),"target"===e.type&&(ve.devices.targetFlash[e.id]=1,
de.bumper()),"slingL"!==e.type&&"slingR"!==e.type&&"beacon"!==e.type||de.sling(),"sensor"===e.type&&e.id.startsWith("lane")&&de.lane(),
"sensor"===e.type&&"spinner"===e.id&&(ve.spinnerAngle+=2.5,de.spinner()),"sensor"===e.type&&"goldLane"===e.id&&b(l)&&de.jackpot(),"rampDone"===e.type&&de.ramp();const r=[]
;u(l,e,r),Ae(r)}}function he(e){const r=ve.rules;if(g(r))return de.tilt(),void(ve.devices.shake=8);for(const r of ve.balls)r.mode===s.PLAY&&(r.vx+=e);ve.devices.shake=5,de.nudge()}
ie?Q(ie,{makeWorld:be,setWorld:e=>{ve=e},step:Oe,renderer:ce,eng:ne}):function(){const e=A(oe,()=>de.unlock());ve.screen=D.COVER,ve.balls=[n()],ve.overlay=Y(ne)
;let r=0,s=performance.now(),t=60;requestAnimationFrame(function n(l){requestAnimationFrame(n);const i=(l-s)/1e3;for(i>0&&(t=.95*t+1/i*.05),r+=Math.min(i,.25),s=l,function(e){
const r=e.takeActions();if(r&w&&(ve.screen===D.COVER||ve.screen===D.OVER))return ve.manifestOpen=!ve.manifestOpen,
void(ve.overlay=ve.manifestOpen?V():ve.screen===D.COVER?Y(ne):H(Ee(ve.rules.score)));if(ve.screen===D.OVER&&!ve.manifestOpen){let s=0
;if(r&C)s=1;else if(r&U)s=2;else if(r&P)s=3;else if(r&O&&e.lastTap){const r=M.findIndex(r=>e.lastTap.y>=r.y0&&e.lastTap.y<=r.y1);r>=0&&(s=r+1)}
if(s)return void(W(ve.rules,M[s-1].id)&&(fe(),de.plunger()))}if(ve.ordersPending){let s=0;if(r&T)s=1;else if(r&x)s=2;else if(r&S)s=3;else if(r&O&&e.lastTap){
const r=G.find(r=>e.lastTap.y>=r.y0&&e.lastTap.y<=r.y1);r&&(s=r.n)}return void(s&&function(e){const r=ve.rules,s=["LOAD THE BELLS","STOKE THE FURNACE","RIDE THE EMBERS"]
;1===e?(r.order=s[0],r.cargoArmed=!0,r.tide=25):2===e?(r.order=s[1],r.ballSaveOverride=14,ve.devices.kickbackUses=2,ve.devices.kickbackArmed=!0):(r.order=s[2],r.nudgeLimit=2,
r.stormRide=!0),ve.ordersPending=!1,ve.overlay=null,ge()}(s))}r&L&&ve.screen===D.PLAY&&(ve.paused=!ve.paused),
r&O&&(ve.screen!==D.COVER||ve.manifestOpen?ve.screen===D.OVER&&!ve.manifestOpen&&ve.rules.now>1&&ye():ye()),ve.screen!==D.PLAY||ve.paused||(r&h&&he(-170),r&R&&he(170))
}(e);r>=_;)ve.screen===D.COVER?$(ve,_):ve.screen!==D.PLAY||ve.ordersPending||Oe(_,e),r-=_;ce.draw(ve)})}();
