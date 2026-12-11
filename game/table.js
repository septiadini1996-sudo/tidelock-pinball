// EMBERTIDE table data: geometry, sensors, 14 named shots.
import{MARKS_TOTAL as r,NIGHTS_TOTAL as t,PIECES_TOTAL as e}from"./meta.js";export const TABLE={width:720,height:1174,ballRadius:11,gravity:1500,drainY:1166}
;function i(r,t,e,i,n=.32,s="wall"){return{x1:r,y1:t,x2:e,y2:i,rest:n,kind:s}}function n(){const r=[],t=330;for(let e=0;e<16;e+=1){
const n=Math.PI-e/16*Math.PI,s=Math.PI-(e+1)/16*Math.PI;r.push(i(364+t*Math.cos(n),330-t*Math.sin(n),364+t*Math.cos(s),330-t*Math.sin(s),.3))}return r}export function buildTable(){
return{
segments:[i(34,330,34,1014),i(694,330,694,1158),i(650,452,650,1128),i(650,1128,694,1158,.1),i(34,1014,242,1092),i(650,1014,478,1092),i(140,424,140,520),i(232,416,232,520),i(324,416,324,520),i(416,424,416,520),i(452,424,452,762),i(556,458,556,830),i(556,830,470,1046,.25),i(603,596,647,686,.35),i(647,686,603,776,.35),i(603,776,559,686,.35),i(559,686,603,596,.35),i(75,778,97,800,.35),i(97,800,75,822,.35),i(75,822,53,800,.35),i(53,800,75,778,.35),i(106,492,106,682),i(190,962,190,1032),i(190,1032,264,1058,.2,"slingL"),i(264,1058,190,962,.2),i(530,962,530,1032),i(530,1032,456,1058,.2,"slingR"),i(456,1058,530,962,.2),i(126,940,126,1054),i(588,940,588,1054),i(136,850,168,898,.1),i(220,850,188,898,.1),...n()],
circles:[{id:"bumperA",x:216,y:630,r:27,rest:.9,kind:"bumper"},{id:"bumperB",x:362,y:586,r:27,rest:.9,kind:"bumper"},{id:"bumperC",x:298,y:756,r:27,rest:.9,kind:"bumper"},{
id:"postLane",x:650,y:444,r:7,rest:.4,kind:"post"},{id:"postScoop",x:148,y:764,r:8,rest:.4,kind:"post"},{id:"postLock",x:178,y:830,r:7,rest:.4,kind:"post"},{id:"bridgeA1",x:461,
y:540,r:7,rest:.4,kind:"post"},{id:"bridgeA2",x:547,y:540,r:7,rest:.4,kind:"post"},{id:"bridgeB1",x:461,y:742,r:7,rest:.4,kind:"post"},{id:"bridgeB2",x:547,y:742,r:7,rest:.4,
kind:"post"},{id:"beaconHub",x:152,y:618,r:9,rest:.4,kind:"post"},{id:"targetA",x:572,y:648,r:10,rest:.55,kind:"target"},{id:"targetB",x:572,y:724,r:10,rest:.55,kind:"target"}],
sensors:[{id:"laneT",x:84,y:478,r:24},{id:"laneI",x:186,y:472,r:24},{id:"laneD",x:278,y:472,r:24},{id:"laneE",x:370,y:478,r:24},{id:"spinner",x:74,y:512,r:26},{id:"rampEntry",
x:120,y:722,r:30},{id:"goldLane",x:502,y:600,r:26},{id:"lock",x:178,y:876,r:20},{id:"kickback",x:76,y:1e3,r:24},{id:"inlaneL",x:166,y:1e3,r:22},{id:"inlaneR",x:614,y:1e3,r:22}]}}
export const RAMP_PATH=[{x:120,y:722},{x:72,y:548},{x:86,y:436},{x:174,y:364},{x:334,y:330},{x:512,y:336},{x:592,y:388},{x:604,y:492}];export const GATE={pivot:{x:458,y:428},
length:56,radius:7,closedAngle:.96,openAngle:-1.15,swingSpeed:6.5};export const BEACON={x:152,y:618,length:34,omega:1.05}
;export const NAMED_SHOTS=["SKILL SHOT","T-LANE","I-LANE","D-LANE","E-LANE","PROPELLER","FERRY RAMP","GOLD LANE","BALL LOCK","HARBOUR WALL","WHARF INLANES","BUOY BUMPERS","WHARF TARGETS","HARBOUR BEACON"]
;export const LAMP_COUNT=37;export function footerStrip(){
return`${NAMED_SHOTS.length} NAMED SHOTS · 37 LAMPS · 1 RAMP · 1 LOCK · MULTIBALL · ${e} PIECES · ${r} MARKS · ${t} NIGHTS`}
