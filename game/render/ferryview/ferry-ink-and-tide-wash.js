import{FERRY as e,FERRY_ROSTER as t,aboardCount as l,boardingLeft as o,ferryCrossing as a,ferryWager as i,harbourDim as r,nextSoul as n,tideLevel as c,waitingSouls as s}from"../../ferry.js";
import{FONT as f,INK as h,STAGE as d,fmt as b}from"../palette.js";
export{e,t,l,o,a,i,r,n,c,s,f,h,d,b};
export const T="#3A2618",S="#B8893A",P="#FF7A2E",g="#3FE0C5",k="#FFD36B",y="#f5ead2";
export function sparkle(e){
const t=43758.5453*Math.sin(127.1*e+311.7);return t-Math.floor(t)}
export function chip(e,t,l,o,a,i,r){e.fillStyle=i,e.beginPath(),e.roundRect(t,l,o,a,8),e.fill(),r&&(e.strokeStyle=r,
e.lineWidth=1.6,e.stroke())}
export function tideWash(e,t){const l=c(t);if(l<=.01)return;const o=612,a=o-494*l;e.save(),e.beginPath(),e.moveTo(452,104),e.lineTo(828,104),e.lineTo(1026,616),
e.lineTo(254,616),e.closePath(),e.clip(),e.lineCap="round";for(let t=0;t<2;t+=1){const l=13.7*t,i=330+620*sparkle(l),r=.35+.65*sparkle(l+1),n=Math.max(a+6,o-(o-a)*r)
;e.strokeStyle="rgba(255,122,46,0.3)";const c=3.2;e.lineWidth=c,e.beginPath(),e.moveTo(i,o);let s=i;const f=5;for(let t=1;t<=f;t+=1)s+=64*(sparkle(l+t)-.5),e.lineTo(s,o-t/f*(o-n))
;e.stroke()}for(let t=0;t<9;t+=1){const l=360+560*sparkle(31*t),i=a+40+sparkle(17*t)*Math.max(60,o-a-70),r=26+44*sparkle(7*t),n=e.createRadialGradient(l,i,2,l,i,r)
;n.addColorStop(0,"rgba(255,140,50,0.18)"),n.addColorStop(1,"rgba(255,140,50,0)"),e.fillStyle=n,e.beginPath(),e.ellipse(l,i,r,.42*r,0,0,2*Math.PI),e.fill()}e.beginPath()
;for(let l=260;l<=1020;l+=20){const o=a+4*Math.sin(.021*l+2.2*t.clock);260===l?e.moveTo(l,o):e.lineTo(l,o)}e.strokeStyle="rgba(255,150,60,0.28)",e.lineWidth=9,e.stroke(),
e.strokeStyle=k,e.lineWidth=2.6,e.stroke(),e.restore();const i=r(t);i>0&&(e.fillStyle=`rgba(4,10,18,${.3*i})`,e.fillRect(0,82,190,588),e.fillRect(1090,82,190,588))}
