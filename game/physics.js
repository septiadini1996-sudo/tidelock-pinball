// EMBERTIDE physics: fixed-step collision for balls and devices.
import{TABLE as t}from"./table.js";export const SUBSTEPS=4;export const PHYSICS_HZ=240;function y(y,n,x,a){const o=function(t,y,n){const x=n.x2-n.x1,a=n.y2-n.y1,o=x*x+a*a
;let s=0===o?0:((t-n.x1)*x+(y-n.y1)*a)/o;return s=Math.max(0,Math.min(1,s)),{x:n.x1+x*s,y:n.y1+a*s,t:s}}(y.x,y.y,n);let s=y.x-o.x,e=y.y-o.y
;const i=Math.hypot(s,e),v=t.ballRadius+(n.thick??0);if(i>=v||0===i)return;s/=i,e/=i,y.x=o.x+s*v,y.y=o.y+e*v
;const l=a?a.vxAt(o.x,o.y):0,c=a?a.vyAt(o.x,o.y):0,r=(y.vx-l)*s+(y.vy-c)*e;if(r<0){const t=-(1+(n.rest??.32))*r;if(y.vx+=t*s,y.vy+=t*e,a){const t=y.vx*s+y.vy*e,n=l*s+c*e
;n>t&&(y.vx+=(n-t)*s,y.vy+=(n-t)*e)}x&&n.kind&&"wall"!==n.kind&&x.push({type:n.kind,nx:s,ny:e})}}function n(y,n,x){let a=y.x-n.x,o=y.y-n.y
;const s=Math.hypot(a,o),e=t.ballRadius+n.r;if(s>=e||0===s)return;a/=s,o/=s,y.x=n.x+a*e,y.y=n.y+o*e;const i=y.vx*a+y.vy*o;if(i<0){const t=n.rest??.4;if(y.vx-=(1+t)*i*a,
y.vy-=(1+t)*i*o,"bumper"===n.kind&&x){const t=Math.max(Math.hypot(y.vx,y.vy),540);y.vx=a*t,y.vy=o*t,x.push({type:"bumper",id:n.id})}if("target"===n.kind&&x){
const t=Math.max(Math.hypot(y.vx,y.vy),400);y.vx=a*t,y.vy=o*t,x.push({type:"target",id:n.id})}}}export function stepBall(x,a,o,s){const e=o/4;for(let o=0;o<4;o+=1){
x.vy+=t.gravity*e,x.x+=x.vx*e,x.y+=x.vy*e;for(const t of a.segments)"oneway"===t.kind&&x.vy<=0||y(x,t,s,null);for(const t of a.circles)n(x,t,s)
;for(const t of a.flippers)y(x,t.segment,s,t);a.gate&&y(x,a.gate.segment,s,a.gate),a.beacon&&y(x,a.beacon.segment,s,a.beacon),x.x<t.ballRadius&&(x.x=t.ballRadius,
x.vx=.4*Math.abs(x.vx)),x.x>t.width-t.ballRadius&&(x.x=t.width-t.ballRadius,x.vx=.4*-Math.abs(x.vx)),x.y<t.ballRadius&&(x.y=t.ballRadius,x.vy=.4*Math.abs(x.vy))}}
export function collideBalls(y,n){let x=n.x-y.x,a=n.y-y.y;const o=Math.hypot(x,a),s=2*t.ballRadius;if(o>=s||0===o)return;x/=o,a/=o;const e=(s-o)/2;y.x-=x*e,y.y-=a*e,n.x+=x*e,
n.y+=a*e;const i=y.vx*x+y.vy*a,v=n.vx*x+n.vy*a;if(i-v>0){const t=v-i;y.vx+=t*x,y.vy+=t*a,n.vx-=t*x,n.vy-=t*a}}
