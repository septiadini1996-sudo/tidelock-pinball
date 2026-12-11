// EMBERTIDE devices: gate, beacon, lock, spinner, plunger.
import{BEACON as e,GATE as t}from"./table.js";export function createDevices(){const e={gate:{angle:t.closedAngle,target:t.closedAngle,omega:0,segment:null,open:!1},beacon:{
angle:.8,segment:null},plunger:{charge:0,charging:!1},bumperFlash:{bumperA:0,bumperB:0,bumperC:0},targetFlash:{targetA:0,targetB:0},kickbackArmed:!0,kickbackUses:1,shake:0}
;return n(e.gate,0),a(e.beacon,0),e}function a(t,a){t.angle+=e.omega*a;const n=e.length*Math.cos(t.angle),g=e.length*Math.sin(t.angle);t.segment={x1:e.x-n,y1:e.y-g,x2:e.x+n,
y2:e.y+g,rest:.35,thick:5,kind:"beacon"},t.vxAt=(t,a)=>-e.omega*(a-e.y),t.vyAt=(t,a)=>e.omega*(t-e.x)}function n(e,a){const n=Math.sign(e.target-e.angle)*t.swingSpeed*a,g=e.angle
;Math.abs(e.target-e.angle)<=Math.abs(n)?e.angle=e.target:e.angle+=n,e.omega=a>0?(e.angle-g)/a:0,e.open=Math.abs(e.angle-t.openAngle)<.05
;const o=t.pivot.x+t.length*Math.cos(e.angle),r=t.pivot.y+t.length*Math.sin(e.angle);e.segment={x1:t.pivot.x,y1:t.pivot.y,x2:o,y2:r,rest:.3,thick:t.radius,kind:"gate"},
e.vxAt=(a,n)=>-e.omega*(n-t.pivot.y),e.vyAt=(a,n)=>e.omega*(a-t.pivot.x)}export function updateDevices(e,t){n(e.gate,t),a(e.beacon,t)
;for(const a of Object.keys(e.bumperFlash))e.bumperFlash[a]=Math.max(0,e.bumperFlash[a]-3.2*t)
;for(const a of Object.keys(e.targetFlash))e.targetFlash[a]=Math.max(0,e.targetFlash[a]-3.2*t);e.plunger.charging&&(e.plunger.charge=Math.min(1,e.plunger.charge+.85*t)),
e.shake=Math.max(0,e.shake-26*t)}export function plungerPower(e){return 1180+780*e}
