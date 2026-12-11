// EMBERTIDE flippers: stroke timing and bat geometry.
export const FLIPPER={length:66,thick:9,restAngle:.55,activeAngle:-.52,upSpeed:26,downSpeed:11};function e(e,t){const n=t<0?FLIPPER.restAngle:Math.PI-FLIPPER.restAngle;return{
side:t,pivot:{x:e,y:1096},angle:n,rest:n,active:t<0?FLIPPER.activeAngle:Math.PI-FLIPPER.activeAngle,omega:0,pressed:!1}}export function flipperStrokeMs(){
const e=1/60,t=Math.abs(FLIPPER.restAngle-FLIPPER.activeAngle);return Math.ceil(t/(FLIPPER.upSpeed*e))*e*1e3}export function createFlippers(){const t={left:e(272,-1),right:e(448,1)
};return updateFlipper(t.left,0),updateFlipper(t.right,0),t}export function updateFlipper(e,t){
const n=e.pressed?e.active:e.rest,p=Math.sign(n-e.angle)*(e.pressed?FLIPPER.upSpeed:FLIPPER.downSpeed)*t,a=e.angle;Math.abs(n-e.angle)<=Math.abs(p)?e.angle=n:e.angle+=p,
e.omega=t>0?(e.angle-a)/t:0;const i=e.pivot.x+FLIPPER.length*Math.cos(e.angle),r=e.pivot.y+FLIPPER.length*Math.sin(e.angle);return e.segment={x1:e.pivot.x,y1:e.pivot.y,x2:i,y2:r,
rest:.25,thick:FLIPPER.thick,kind:"flipper"},e.vxAt=(t,n)=>-e.omega*(n-e.pivot.y),e.vyAt=(t,n)=>e.omega*(t-e.pivot.x),e}
