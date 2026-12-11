// EMBERTIDE ball: modes, ramp travel, stepping every live ball.
import{RAMP_PATH as t,TABLE as e}from"./table.js";import{collideBalls as o,stepBall as n}from"./physics.js";export const BALL_MODE={PLUNGE:"plunge",PLAY:"play",RAMP:"ramp",
LOCKED:"locked",GONE:"gone"};export function createBall(){return{x:672,y:1108,vx:0,vy:0,mode:BALL_MODE.PLUNGE,rampT:0,trail:[]}}function r(e){let o=0
;for(let n=0;n<t.length-1;n+=1){const r=t[n],l=t[n+1],y=Math.hypot(l.x-r.x,l.y-r.y);if(e<=o+y||n===t.length-2){const t=0===y?0:Math.max(0,Math.min(1,(e-o)/y));return{
x:r.x+(l.x-r.x)*t,y:r.y+(l.y-r.y)*t,done:e>=o+y,dx:(l.x-r.x)/y,dy:(l.y-r.y)/y}}o+=y}const n=t[t.length-1];return{x:n.x,y:n.y,done:!0,dx:0,dy:1}}export function rampLength(){let e=0
;for(let o=0;o<t.length-1;o+=1)e+=Math.hypot(t[o+1].x-t[o].x,t[o+1].y-t[o].y);return e}export function stepBalls(t,l,y,L,x){
for(const o of t)if(o.mode!==BALL_MODE.GONE&&o.mode!==BALL_MODE.LOCKED){if(o.mode===BALL_MODE.RAMP){o.rampT+=460*L;const t=r(o.rampT);o.x=t.x,o.y=t.y,
t.done&&(o.mode=BALL_MODE.PLAY,o.vx=120*t.dx,o.vy=240,x.push({type:"rampDone",ball:o}))}else{n(o,l,L,x),o.mode===BALL_MODE.PLUNGE&&o.y<1040&&(o.mode=BALL_MODE.PLAY)
;for(const t of y){const e=Math.hypot(o.x-t.x,o.y-t.y)<t.r,n=`in_${t.id}`;e&&!o[n]&&x.push({type:"sensor",id:t.id,ball:o}),o[n]=e}o.y>e.drainY&&(o.mode=BALL_MODE.GONE,x.push({
type:"drain",ball:o}))}o.trail.push({x:o.x,y:o.y}),o.trail.length>9&&o.trail.shift()}const a=t.filter(t=>t.mode===BALL_MODE.PLAY||t.mode===BALL_MODE.PLUNGE)
;for(let t=0;t<a.length;t+=1)for(let e=t+1;e<a.length;e+=1)o(a[t],a[e])}
