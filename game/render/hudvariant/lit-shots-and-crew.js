import{POINTS as e,formulaLine as t,tideMult as l,tideTier as a}from"../../rules.js";
import{manifestProgress as r,nightTarget as o}from"../../meta.js";
import{INK as n,STAGE as i,fmt as c}from"../palette.js";
import{disciplineRamp as s,tideRamp as d}from"../tidepalette.js";
export{e,t,l,a,r,o,n,i,c,s,d};
export const f="#2ee6c8",h=()=>["F","G"].includes(i.hud),E=()=>h()?"#B8893A":n.gold,S=()=>"G"===i.hud,u=1122;
export function litShotNames(e){const t=new Set
;return e.letters.T&&t.add("T-LANE"),e.letters.I&&t.add("I-LANE"),e.letters.D&&t.add("D-LANE"),e.letters.E&&t.add("E-LANE"),e.gateTimer>0&&t.add("GOLD LANE"),
e.hold>0&&t.add("FERRY RAMP"),1===e.lockCount&&t.add("BALL LOCK"),t}
export function wrap(e,t){const l=[];let a="";for(const r of e.split(" "))a&&(a+" "+r).length>t?(l.push(a),
a=r):a=a?`${a} ${r}`:r;return a&&l.push(a),l}
export function frame(e,t,l,a){
const r=e.createLinearGradient(0,l,0,l+a),o=S()?[[0,"#16344a"],[.12,"#122a3e"],[1,"#0d2233"]]:[[0,"#4a2f12"],[.12,"#33200c"],[1,"#241505"]];for(const[e,t]of o)r.addColorStop(e,t)
;e.fillStyle=r,e.beginPath(),e.roundRect(t,l,150,a,8),e.fill();const n=E();e.strokeStyle=n,e.lineWidth=1.6,e.stroke()}
export function title(e,t,l,a){e(a,t+75,l+18,12.5,n.gold,"center",800)}
export function crew(e,t,l,a,r,o,i,c){e.save(),e.translate(l,a),e.scale(1.15,1.15);const s=e.createRadialGradient(0,-52,4,0,-52,58)
;s.addColorStop(0,c?"rgba(255,210,87,0.55)":"rgba(255,180,64,0.30)"),s.addColorStop(1,"rgba(255,180,64,0)"),e.fillStyle=s,e.beginPath(),e.arc(0,-52,58,0,2*Math.PI),e.fill(),
e.fillStyle=o,e.beginPath(),e.moveTo(-17,0),e.lineTo(-13,-58),e.lineTo(13,-58),e.lineTo(17,0),e.closePath(),e.fill(),e.strokeStyle="rgba(20,10,2,0.8)",e.lineWidth=2,e.stroke(),
e.fillStyle="#241505",e.fillRect(-14,-26,28,6),e.fillStyle=n.gold;for(const t of[-48,-38])e.beginPath(),e.arc(0,t,2.2,0,2*Math.PI),e.fill();e.strokeStyle=o,e.lineWidth=9,
e.lineCap="round",e.beginPath(),c?(e.moveTo(-12,-52),e.lineTo(-30,-82),e.moveTo(12,-52),e.lineTo(30,-82)):(e.moveTo(-12,-52),e.lineTo(-24,-30),e.moveTo(12,-52),e.lineTo(28,-44)),
e.stroke(),e.fillStyle="#e8b98a";const d=c?[[-30,-82],[30,-82]]:[[-24,-30],[28,-44]];for(const[t,l]of d)e.beginPath(),e.arc(t,l,5,0,2*Math.PI),e.fill()
;const[f,h]=c?[30,-70]:[28,-32];e.fillStyle="#241505",e.fillRect(f-6,h,12,15),e.fillStyle=c?"#fff3c4":n.gold,e.fillRect(f-4,h+3,8,9),e.fillStyle="#e8b98a",e.beginPath(),
e.arc(0,-74,17,0,2*Math.PI),e.fill(),e.strokeStyle="rgba(20,10,2,0.8)",e.lineWidth=2,e.stroke(),e.fillStyle="#241505";for(const t of[-6,6])e.beginPath(),
e.arc(t,-76,2.1,0,2*Math.PI),e.fill();e.strokeStyle="#7a4a20",e.lineWidth=2,e.beginPath(),c?e.arc(0,-68,6,.15*Math.PI,.85*Math.PI):e.arc(0,-66,5,.2*Math.PI,.8*Math.PI),e.stroke(),
e.fillStyle=i,e.fillRect(-19,-92,38,6),e.beginPath(),e.arc(0,-92,12,Math.PI,0),e.fill(),e.restore(),e.font='700 12px "Avenir Next", "Segoe UI", system-ui, sans-serif'
;const E=e.measureText(r).width+14;e.fillStyle="rgba(16,11,6,0.88)",e.beginPath(),e.roundRect(l-E/2,a+4,E,20,5),e.fill(),e.strokeStyle="rgba(255,210,87,0.6)",e.lineWidth=1,
e.stroke(),t(r,l,a+14,12,n.cream,"center",700)}
