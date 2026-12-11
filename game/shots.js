// EMBERTIDE dossier staging: play, furnace, last ferry, result.
import{GATE as e}from"./table.js";import{BALL_MODE as s,createBall as r,stepBalls as t}from"./ball.js";import{updateFlipper as l}from"./flippers.js"
;import{updateDevices as a}from"./devices.js";import{SCREEN as o}from"./render.js";import{STAGE as n}from"./render/palette.js";import{slimManifestOverlay as A}from"./panels.js"
;import{slimPlayPanels as i}from"./render/hudvariant.js";import{stageLastFerry as E,stageLastFerryResult as L}from"./ferry.js";const d=1/60;export function attract(s,o){
const n=s.rules;n.now+=o,n.tide=52+18*Math.sin(.5*n.now);const A=Math.floor(1.6*n.now)%4;n.letters={T:0===A,I:1===A,D:2===A,E:3===A},s.devices.gate.target=e.closedAngle,
a(s.devices,o),l(s.flippers.left,o),l(s.flippers.right,o),s.spinnerAngle+=1.5*o;const i=[];t(s.balls,function(e){return{segments:e.table.segments,circles:e.table.circles,
flippers:[e.flippers.left,e.flippers.right],gate:e.devices.gate,beacon:e.devices.beacon}}(s),[],o,i);for(const e of i)"drain"===e.type&&(s.balls=s.balls.filter(s=>s!==e.ball),
s.balls.push(r()))}export function stageShot(t,a){const{makeWorld:R,setWorld:c,step:T,renderer:g,eng:O}=a;let p=R(212400);c(p);const N=p.rules,m=e=>{for(let s=0;s<e;s+=1)T(d,{
held:{},takeActions:()=>0})};if("play"===t){p.screen=o.PLAY,Object.assign(N,{score:86400,hold:12750,tide:50,ballNumber:2,serveAt:-99,order:"LOAD THE BELLS",cargoArmed:!0,letters:{
T:!0,I:!0,D:!0,E:!1}}),Object.assign(N.meta,{night:2,passengersTonight:23,passengersTotal:96,career:{"BUOY BUMPERS":172,SLINGSHOTS:96,"HARBOUR BEACON":23,PROPELLER:71,
"FERRY RAMP":6,"TIDE WORD":2,"WHARF TARGETS":12,"T-LANE":41,"I-LANE":33,"D-LANE":47,"E-LANE":29,"BALL LOCK":2,"SKILL SHOT":2,"WHARF INLANES":48,"GOLD LANE":17}});const e=r()
;e.mode=s.PLAY,e.x=332,e.y=1038,e.vx=-95,e.vy=-175,e.trail=[{x:330,y:1080},{x:332,y:1058}],p.balls=[e],p.sidePanels=i(),m(3),p.flippers.left.angle=-.18,l(p.flippers.left,0)
}else if(["lastferry"].includes(t)){p.screen=o.PLAY,Object.assign(N,{score:312400,hold:48300,tide:100,gateTimer:14,ballNumber:3,serveAt:-99,ordersDone:3,letters:{T:!0,I:!0,D:!1,
E:!1},banner:null}),Object.assign(N.meta,{night:5,passengersTonight:56,passengersTotal:213,career:{"BUOY BUMPERS":268,SLINGSHOTS:150,"HARBOUR BEACON":38,PROPELLER:120,
"FERRY RAMP":9,"TIDE WORD":4,"WHARF TARGETS":18,"T-LANE":38,"I-LANE":30,"D-LANE":44,"E-LANE":27,"BALL LOCK":3,"SKILL SHOT":3,"WHARF INLANES":76,"GOLD LANE":33}}),E(N.lastFerry,{
hold:48300,aboard:6,boardingSecond:12}),p.devices.gate.angle=e.openAngle,p.devices.gate.target=e.openAngle;const t=r();t.mode=s.PLAY,t.x=430,t.y=1032,t.vx=-75,t.vy=-150,t.trail=[{
x:492,y:880},{x:466,y:956},{x:446,y:996}];const a=r();a.mode=s.PLAY,a.x=255,a.y=660,a.vx=130,a.vy=-40,p.balls=[t,a],m(2),p.flippers.left.angle=-.18,l(p.flippers.left,0)
}else if(["furnace"].includes(t)){p.screen=o.PLAY,Object.assign(N,{score:162300,hold:48300,tide:100,gateTimer:14,ballNumber:2,serveAt:-99,letters:{T:!0,I:!0,D:!0,E:!1},banner:null
}),Object.assign(N.meta,{night:3,passengersTonight:41,passengersTotal:176,career:{"BUOY BUMPERS":240,SLINGSHOTS:132,"HARBOUR BEACON":31,PROPELLER:104,"FERRY RAMP":8,"TIDE WORD":3,
"WHARF TARGETS":16,"T-LANE":35,"I-LANE":28,"D-LANE":40,"E-LANE":24,"BALL LOCK":2,"SKILL SHOT":3,"WHARF INLANES":64,"GOLD LANE":29}}),p.devices.gate.angle=e.openAngle,
p.devices.gate.target=e.openAngle;const t=r();t.mode=s.PLAY,t.x=498,t.y=812,t.vx=-30,t.vy=150,t.trail=[{x:502,y:560},{x:502,y:680},{x:500,y:770}],t.big=!0,t.gold=!0,p.balls=[t],
p.sidePanels=i(),m(2)}else if(["end","result","lastferry-result"].includes(t)){p.screen=o.OVER,"A"!==n.hud&&(n.tableX=0,n.tableW=380),Object.assign(N,{score:149503,best:212400,
ballNumber:3,over:!0,tidePeak:100,tide:75,tideFullAt:41,letters:{T:!0,I:!0,D:!0,E:!1},missions:{tideWords:5,ramps:11,locks:2,multiballs:1,jackpots:1},shotPoints:{
"FURNACE JACKPOT":15e4,"BUOY BUMPERS":31400,"WHARF INLANES":13500,"TIDE WORD":12500,"GOLD LANE":12300,"FERRY RAMP":11e3,"SKILL SHOT":1e4,PROPELLER:8640,"T-LANE":5250,"E-LANE":5930,
"D-LANE":5500,"I-LANE":4750,SLINGSHOTS:9500,"BALL LOCK":1e3,"WHARF TARGETS":4200,"HARBOUR BEACON":1680},shotCounts:{"FURNACE JACKPOT":1,"BUOY BUMPERS":314,"WHARF INLANES":90,
"TIDE WORD":5,"GOLD LANE":41,"FERRY RAMP":11,"SKILL SHOT":2,PROPELLER:144,"T-LANE":21,"I-LANE":19,"D-LANE":22,"E-LANE":23,SLINGSHOTS:190,"BALL LOCK":2,"HARBOUR WALL":1,
"WHARF TARGETS":21,"HARBOUR BEACON":42},drainLog:[{ball:3,where:"CENTRE DRAIN",banked:52340,hold:158900,kept:15890,drifted:143010,wordBonus:5e3,tier:"FULL",order:"RIDE THE EMBERS"
},{ball:2,where:"LEFT OUTLANE",banked:38900,hold:6480,kept:648,drifted:5832,wordBonus:1e4,tier:"RISING",order:"LOAD THE BELLS"},{ball:1,where:"CENTRE DRAIN",banked:21400,hold:3250,
kept:325,drifted:2925,wordBonus:5e3,tier:"RISING",order:"—"}]}),Object.assign(N.meta,{night:3,passengersTonight:41,passengersTotal:213,marksSpent:30,upgrades:{lamplight:!0,
kickback:!1,gilded:!1},career:{...N.shotCounts}});const e=r();e.mode=s.PLAY,e.x=360,e.y=1060,e.vx=0,e.vy=0,e.gold=!0,e.trail=[{x:340,y:964},{x:352,y:1014}],p.balls=[e],
p.devices.bumperFlash.bumperB=.85;const l=[{name:"CAPT. AURELIA VOSS",score:212400},{name:"YOU",score:149503,you:!0},{name:"OLD TAM",score:98760},{name:"BRINEY JO",score:64210},{
name:"THE FERRYMAN",score:41905},{name:"THE LAMPLIGHTER",score:33480},{name:"THE EMBERMASTER",score:27150},{name:"THE CAPTAIN",score:21860},{name:"THE FIRST MATE",score:17030},{
name:"THE DECKHAND",score:12675}];if(["lastferry-result","result"].includes(t)){L(N.lastFerry,{hold:48300,aboard:9}),N.score+=N.lastFerry.result.bonus,N.meta.night=5,
N.meta.passengersTonight+=9,N.meta.passengersTotal+=9;const e=l.find(e=>e.you);e&&(e.score=N.score)}p.overlay=A(l)}let S=0;const b=()=>{g.draw(p),S+=1,
S<2?requestAnimationFrame(b):window.__shotReady=!0};requestAnimationFrame(b)}
