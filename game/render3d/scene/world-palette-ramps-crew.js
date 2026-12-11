import{NAMED_SHOTS as o,RAMP_PATH as e,TABLE as n}from"../../table.js";
import{STAGE as t}from"../../render/palette.js";
import{MeshBuilder as r}from"../gl.js";
export{o,e,n,t,r};
export const W=(o,e)=>[o-n.width/2,e-n.height/2];
export const s={wood:[.43,.3,.13],woodDark:[.22,.15,.07],woodLight:[.68,.51,.26],brass:[.66,.51,.2],gold:[1,.84,.36],cream:[.96,.92,.82],
steel:[.58,.47,.35],steelDark:[.2,.16,.12],bumper:[.8,.42,.14],bumperCap:[1,1,1],rock:[.24,.22,.24],water:[.04,.08,.15],stone:[.56,.52,.47],dark:[.05,.045,.04],target:[.84,.3,.2],
amber:[1,.7,.25],ember:[1.32,.4,.04],emberDeep:[.85,.26,.05],teal:[.02,.72,.82],tealDeep:[.02,.44,.56],violet:[.34,.16,.66],red:[1.05,.14,.1]};
export const RAMP_HEIGHTS=[6,26,44,56,60,60,48,30];
export function rampHeightAt(o,n){let t=null;for(let r=0;r<e.length-1;r+=1){
const s=e[r],c=e[r+1],a=c.x-s.x,d=c.y-s.y,l=a*a+d*d||1;let i=((o-s.x)*a+(n-s.y)*d)/l;i=Math.max(0,Math.min(1,i));const b=s.x+a*i,u=s.y+d*i,x=Math.hypot(o-b,n-u);(!t||x<t.d)&&(t={
d:x,h:RAMP_HEIGHTS[r]+(RAMP_HEIGHTS[r+1]-RAMP_HEIGHTS[r])*i})}return t?t.h:0}
export const LAMPS=[];
export const CREW=[];
export const i=[.4,.3,.14],b=[.13,.12,.11];
export const SHOT_BADGES=[[672,392],[84,424],[186,424],[278,424],[370,424],[116,552],[423,300],[504,505],[138,826],[104,1104],[596,915],[362,536],[574,602],[112,576]].map(([e,n],t)=>({
n:t+1,name:o[t],x:e,y:n}));
