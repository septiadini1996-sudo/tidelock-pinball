// EMBERTIDE Last Ferry: roster, boarding clock, wager, result.
import{seededRng as e}from"./replay.js";export const FERRY={IDLE:"idle",PRIMED:"primed",RISING:"rising",BOARDING:"boarding",DEPARTING:"departing",RESULT:"result"}
;export const RISING_SECONDS=3;export const BOARDING_SECONDS=30;export const DEPARTING_SECONDS=4;export const BALL_SAVE_SECONDS=10;export const PASSENGER_TOTAL=12
;export const FERRY_ROSTER=[{name:"MARA VANE",role:"TEA MERCHANT",shot:"BUOY BUMPERS"},{name:"TOMAS REED",role:"ROPE MAKER",shot:"SLINGSHOTS"},{name:"INES HALD",role:"LAMP KEEPER",
shot:"HARBOUR BEACON"},{name:"PIETER LUND",role:"CHART SELLER",shot:"PROPELLER"},{name:"ANNA KOVAC",role:"BELL FOUNDER",shot:"FERRY RAMP"},{name:"JONAS PIKE",role:"SAIL MAKER",
shot:"TIDE WORD"},{name:"GRETA MOSS",role:"BRINE COOPER",shot:"WHARF TARGETS"},{name:"ELIAS VORN",role:"COMPASS SMITH",shot:"T-LANE"},{name:"RUTH HARROW",role:"CHAIN SMITH",
shot:"BALL LOCK"},{name:"NILS BERG",role:"FLAG SEWER",shot:"SKILL SHOT"},{name:"SARA LIND",role:"FISH MONGER",shot:"WHARF INLANES"},{name:"OTTO FENN",role:"MAIL CLERK",
shot:"GOLD LANE"}];export function createLastFerry(r=7){return{phase:FERRY.IDLE,phaseTime:0,clock:0,holdAtStart:0,aboard:[],arcs:[],floaters:[],earlySailing:!1,settled:!1,
result:null,rng:e(r)}}export function ferryActive(e){return e.phase!==FERRY.IDLE}export function aboardCount(e){return e.aboard.length}export function waitingSouls(e){
return FERRY_ROSTER.filter((r,t)=>!e.aboard.includes(t))}export function nextSoul(e){const r=FERRY_ROSTER.findIndex((r,t)=>!e.aboard.includes(t));return r<0?null:{index:r,
...FERRY_ROSTER[r]}}export function ferryWager(e){const r=aboardCount(e);return{hold:e.holdAtStart,aboard:r,waiting:12-r,bonus:e.holdAtStart*r,atRisk:e.holdAtStart*(12-r)}}
export function boardingLeft(e){return e.phase!==FERRY.BOARDING?0:Math.max(0,30-e.phaseTime)}export function tideLevel(e){switch(e.phase){case FERRY.RISING:
return Math.min(1,e.phaseTime/3);case FERRY.BOARDING:return 1;case FERRY.DEPARTING:return 1-.65*Math.min(1,e.phaseTime/4);case FERRY.RESULT:return.35;default:return 0}}
export function harbourDim(e){return e.phase===FERRY.RISING?Math.min(1,e.phaseTime/3):e.phase===FERRY.BOARDING?1:e.phase===FERRY.DEPARTING?1-Math.min(1,e.phaseTime/4):0}
export function ferryCrossing(e){switch(e.phase){case FERRY.RISING:return.5*Math.min(1,e.phaseTime/3);case FERRY.BOARDING:return.5;case FERRY.DEPARTING:
return.5+.5*Math.min(1,e.phaseTime/4);case FERRY.RESULT:return 1;default:return 0}}function r(e,r){e.phase=r,e.phaseTime=0}export function ferryObserve(e,t){
return e.phase===FERRY.IDLE&&(t.night>=5&&t.tide>=100&&t.ordersDone>=3&&(e.holdAtStart=Math.max(0,Math.round(t.hold)),r(e,FERRY.PRIMED),!0))}function t(e){const t=ferryWager(e)
;e.result={aboard:t.aboard,bonus:t.bonus,leftBehind:t.atRisk,early:e.earlySailing},r(e,FERRY.RESULT)}export function updateLastFerry(e,R){if(e.phase===FERRY.IDLE)return null
;e.clock+=R,e.phaseTime+=R;for(const r of e.arcs)r.t+=R/.6;e.arcs=e.arcs.filter(e=>e.t<1);for(const r of e.floaters)r.t+=R/1.6;switch(e.floaters=e.floaters.filter(e=>e.t<1),
e.phase){case FERRY.PRIMED:return r(e,FERRY.RISING),"rising";case FERRY.RISING:return e.phaseTime>=3?(r(e,FERRY.BOARDING),"boarding"):null;case FERRY.BOARDING:
return e.phaseTime>=30||aboardCount(e)>=12?(r(e,FERRY.DEPARTING),"departing"):null;case FERRY.DEPARTING:return e.phaseTime>=4?(t(e),"result"):null;default:return null}}
function R(e,r){return e.aboard.push(r),e.arcs.push({index:r,t:0,jitter:e.rng()}),e.floaters.push({text:`${FERRY_ROSTER[r].role} ABOARD`,t:0}),{index:r,...FERRY_ROSTER[r]}}
export function ferryShot(e,r,t=!1){if(e.phase!==FERRY.BOARDING)return[];const a=[],n=FERRY_ROSTER.findIndex((t,R)=>t.shot===r&&!e.aboard.includes(R)),o=n>=0?n:nextSoul(e)?.index
;if(null==o)return a;if(a.push(R(e,o)),t){const r=nextSoul(e);r&&a.push(R(e,r.index))}return a}export function ferryDrain(e){
return e.phase!==FERRY.BOARDING?null:e.phaseTime<=10?"saved":(e.earlySailing=!0,r(e,FERRY.DEPARTING),"early")}
export function stageLastFerry(e,{hold:t=48300,aboard:R=6,boardingSecond:a=12}={}){e.holdAtStart=t,e.aboard=[],e.arcs=[],e.floaters=[],e.earlySailing=!1,e.settled=!1,e.result=null
;for(let r=0;r<Math.min(R,12);r+=1)e.aboard.push(r);return e.clock=3+a,r(e,FERRY.BOARDING),e.phaseTime=a,R>0&&(e.arcs.push({index:R-1,t:.45,jitter:.5}),e.floaters.push({
text:`${FERRY_ROSTER[R-1].role} ABOARD`,t:.25})),e}export function stageLastFerryResult(e,{hold:r=48300,aboard:R=9}={}){return stageLastFerry(e,{hold:r,aboard:R,boardingSecond:30
}),e.arcs=[],e.floaters=[],t(e),e.phaseTime=1,e}
