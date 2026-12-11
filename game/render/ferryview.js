// EMBERTIDE Last Ferry view: ship, dock, boards, decision banner.
import{FERRY as e,FERRY_ROSTER as t,aboardCount as l,boardingLeft as o,ferryCrossing as a,ferryWager as i,harbourDim as r,nextSoul as n,tideLevel as c,waitingSouls as s}from"../ferry.js"
;import{FONT as f,INK as h,STAGE as d,fmt as b}from"./palette.js";const T="#3A2618",S="#B8893A",P="#FF7A2E",g="#3FE0C5",k="#FFD36B",y="#f5ead2";function R(e){
const t=43758.5453*Math.sin(127.1*e+311.7);return t-Math.floor(t)}function v(e,t,l,o,a,i,r){e.fillStyle=i,e.beginPath(),e.roundRect(t,l,o,a,8),e.fill(),r&&(e.strokeStyle=r,
e.lineWidth=1.6,e.stroke())}function u(e,t){const l=c(t);if(l<=.01)return;const o=612,a=o-494*l;e.save(),e.beginPath(),e.moveTo(452,104),e.lineTo(828,104),e.lineTo(1026,616),
e.lineTo(254,616),e.closePath(),e.clip(),e.lineCap="round";for(let t=0;t<2;t+=1){const l=13.7*t,i=330+620*R(l),r=.35+.65*R(l+1),n=Math.max(a+6,o-(o-a)*r)
;e.strokeStyle="rgba(255,122,46,0.3)";const c=3.2;e.lineWidth=c,e.beginPath(),e.moveTo(i,o);let s=i;const f=5;for(let t=1;t<=f;t+=1)s+=64*(R(l+t)-.5),e.lineTo(s,o-t/f*(o-n))
;e.stroke()}for(let t=0;t<9;t+=1){const l=360+560*R(31*t),i=a+40+R(17*t)*Math.max(60,o-a-70),r=26+44*R(7*t),n=e.createRadialGradient(l,i,2,l,i,r)
;n.addColorStop(0,"rgba(255,140,50,0.18)"),n.addColorStop(1,"rgba(255,140,50,0)"),e.fillStyle=n,e.beginPath(),e.ellipse(l,i,r,.42*r,0,0,2*Math.PI),e.fill()}e.beginPath()
;for(let l=260;l<=1020;l+=20){const o=a+4*Math.sin(.021*l+2.2*t.clock);260===l?e.moveTo(l,o):e.lineTo(l,o)}e.strokeStyle="rgba(255,150,60,0.28)",e.lineWidth=9,e.stroke(),
e.strokeStyle=k,e.lineWidth=2.6,e.stroke(),e.restore();const i=r(t);i>0&&(e.fillStyle=`rgba(4,10,18,${.3*i})`,e.fillRect(0,82,190,588),e.fillRect(1090,82,190,588))}
function M(e,t,l,o,a){e.save(),e.translate(t,l),e.scale(o,o),e.fillStyle=a,e.beginPath(),e.moveTo(-8,12),e.lineTo(-5,-8),e.lineTo(5,-8),e.lineTo(8,12),e.closePath(),e.fill(),
e.fillStyle="#e8b98a",e.beginPath(),e.arc(0,-15,7,0,2*Math.PI),e.fill(),e.fillStyle="#241505",e.fillRect(-9,-22,18,3.5),e.beginPath(),e.arc(0,-22,6,Math.PI,0),e.fill(),e.restore()}
const m=["#7a4a2b","#5d6b4a","#8a6a24","#3e5a6b","#6b3a4a","#4a5d7a","#71563a","#44506b","#5a3a3a","#3a6b5d","#6b5a2e","#54486b"],p=292,I=[{hat:"cap",skin:"#e8b98a"},{hat:"bare",
skin:"#c98a5a"},{hat:"hood",skin:"#f0c8a0"},{hat:"cap",skin:"#e8b98a"},{hat:"bonnet",skin:"#f0c8a0"},{hat:"bare",skin:"#8a5a3a"},{hat:"bonnet",skin:"#e8b98a"},{hat:"cap",
skin:"#c98a5a"},{hat:"hood",skin:"#8a5a3a"},{hat:"cap",skin:"#f0c8a0"},{hat:"bonnet",skin:"#c98a5a"},{hat:"cap",skin:"#e8b98a"}];function C(e,t,l,o,a){
const i=I[t],r=m[t],n=3.1*a+1.37*t,c=o-3*Math.max(0,Math.sin(n));e.save();const s=e.createRadialGradient(l,c-28,3,l,c-28,34);s.addColorStop(0,"rgba(255,190,90,0.38)"),
s.addColorStop(1,"rgba(255,190,90,0)"),e.fillStyle=s,e.fillRect(l-36,c-64,72,68),e.fillStyle="#2a1c10",e.fillRect(l-6.5,c-17,5,16),e.fillRect(l+1.5,c-17,5,16),
e.fillRect(l-8,c-2,7.5,2.4),e.fillRect(l+.5,c-2,7.5,2.4),e.fillStyle=r,e.beginPath(),e.moveTo(l-9.5,c-16),e.lineTo(l-7.5,c-40),e.quadraticCurveTo(l,c-44.5,l+7.5,c-40),
e.lineTo(l+9.5,c-16),e.closePath(),e.fill(),e.strokeStyle="rgba(10,5,2,0.75)",e.lineWidth=1.4,e.stroke(),e.fillStyle="rgba(255,214,140,0.35)",e.fillRect(l+5.5,c-39,2.2,21),
e.fillStyle="rgba(20,12,4,0.55)",e.fillRect(l-8,c-26,16,2.6),e.strokeStyle=r,e.lineWidth=4.6,e.lineCap="round",e.beginPath(),e.moveTo(l-7,c-37),e.lineTo(l-13,c-25),e.stroke(),
e.beginPath(),e.arc(l-15,c-21,9.5,0,2*Math.PI),e.fillStyle=y,e.fill(),e.strokeStyle=S,e.lineWidth=1.8,e.stroke(),function(e,t,l,o){switch(e.save(),e.translate(l,o),
e.strokeStyle="#3a2812",e.fillStyle="#3a2812",e.lineWidth=1.5,e.lineCap="round",e.beginPath(),t){case 0:e.strokeRect(-5,-4,10,8),e.moveTo(-5,-4),e.lineTo(5,4),e.moveTo(5,-4),
e.lineTo(-5,4),e.stroke();break;case 1:e.arc(0,0,5,0,2*Math.PI),e.stroke(),e.beginPath(),e.arc(0,0,2.4,0,2*Math.PI),e.stroke();break;case 2:e.moveTo(-2.5,-5.5),e.lineTo(2.5,-5.5),
e.lineTo(4,2.5),e.lineTo(-4,2.5),e.closePath(),e.stroke(),e.beginPath(),e.arc(0,-.5,1.3,0,2*Math.PI),e.fill();break;case 3:e.strokeRect(-6.5,-2.5,9,5),e.beginPath(),
e.arc(3.5,0,2.5,0,2*Math.PI),e.stroke();break;case 4:e.moveTo(-4,3.5),e.quadraticCurveTo(-4,-3.5,0,-5),e.quadraticCurveTo(4,-3.5,4,3.5),e.lineTo(5.5,5),e.lineTo(-5.5,5),
e.closePath(),e.stroke();break;case 5:e.moveTo(0,-6),e.lineTo(5,4.5),e.lineTo(0,4.5),e.closePath(),e.fill(),e.beginPath(),e.moveTo(-1.5,4.5),e.lineTo(-5,4.5),e.lineTo(-1.5,-2.5),
e.stroke();break;case 6:e.moveTo(-4,-5),e.lineTo(4,-5),e.quadraticCurveTo(6.5,0,4,5),e.lineTo(-4,5),e.quadraticCurveTo(-6.5,0,-4,-5),e.stroke(),e.beginPath(),e.moveTo(-5.4,-1.8),
e.lineTo(5.4,-1.8),e.moveTo(-5.4,1.8),e.lineTo(5.4,1.8),e.stroke();break;case 7:e.arc(0,0,5.5,0,2*Math.PI),e.stroke(),e.beginPath(),e.moveTo(0,-3.8),e.lineTo(1.7,0),
e.lineTo(0,3.8),e.lineTo(-1.7,0),e.closePath(),e.fill();break;case 8:e.moveTo(0,-3),e.lineTo(0,5),e.moveTo(-3.5,-1),e.lineTo(3.5,-1),e.moveTo(-5,1),e.quadraticCurveTo(-5,6,0,6),
e.quadraticCurveTo(5,6,5,1),e.stroke(),e.beginPath(),e.arc(0,-4.6,1.6,0,2*Math.PI),e.stroke();break;case 9:e.moveTo(-4,-6),e.lineTo(-4,6),e.stroke(),e.beginPath(),e.moveTo(-4,-6),
e.lineTo(5.5,-3.8),e.lineTo(-4,-1.6),e.closePath(),e.fill();break;case 10:e.moveTo(-6,0),e.quadraticCurveTo(-1.5,-4.2,2.5,0),e.quadraticCurveTo(-1.5,4.2,-6,0),e.moveTo(2.5,0),
e.lineTo(6,-3.4),e.lineTo(6,3.4),e.closePath(),e.stroke(),e.beginPath(),e.arc(-3,-.4,.9,0,2*Math.PI),e.fill();break;default:e.moveTo(-3.5,-2.5),e.quadraticCurveTo(-4.8,5,0,5),
e.quadraticCurveTo(4.8,5,3.5,-2.5),e.stroke(),e.beginPath(),e.moveTo(-3.5,-2.5),e.lineTo(-4.4,-5.5),e.moveTo(3.5,-2.5),e.lineTo(4.4,-5.5),e.moveTo(-4,-2.5),e.lineTo(4,-2.5),
e.stroke()}e.restore()}(e,t,l-15,c-21);const f=.45*Math.sin(1.7*n),h=l+13+7*Math.sin(f),d=c-52-4*Math.cos(f);e.strokeStyle=r,e.lineWidth=4.6,e.beginPath(),e.moveTo(l+7,c-37),
e.lineTo(h,d),e.stroke(),e.fillStyle=i.skin,e.beginPath(),e.arc(h,d,3.4,0,2*Math.PI),e.fill(),e.fillStyle=i.skin,e.beginPath(),e.arc(l,c-47,7,0,2*Math.PI),e.fill(),
e.fillStyle="#241505",e.beginPath(),e.arc(l-2.4,c-48,1,0,2*Math.PI),e.arc(l+2.4,c-48,1,0,2*Math.PI),e.fill(),e.strokeStyle="rgba(36,21,5,0.7)",e.lineWidth=1,e.beginPath(),
e.arc(l,c-44.4,2.3,.25,Math.PI-.25),e.stroke(),e.fillStyle="#33240f","cap"===i.hat?(e.beginPath(),e.arc(l,c-50,7.4,Math.PI,0),e.fill(),
e.fillRect(l+1.5,c-51,9,2)):"bonnet"===i.hat?(e.beginPath(),e.arc(l,c-48.5,8.6,.95*Math.PI,2.05*Math.PI),e.lineTo(l+7.5,c-41.5),e.lineTo(l-7.5,c-41.5),e.closePath(),
e.fill()):"hood"===i.hat?(e.strokeStyle=r,e.lineWidth=3.8,e.beginPath(),e.arc(l,c-47,9,.85*Math.PI,2.15*Math.PI),e.stroke()):(e.beginPath(),
e.arc(l,c-49.5,7,1.05*Math.PI,1.95*Math.PI),e.lineTo(l+6.5,c-48.5),e.lineTo(l-6.5,c-48.5),e.closePath(),e.fill()),e.restore()}function W(e,t,l,o,a,i,r){
const n=e.createRadialGradient(l,o-62,4,l,o-62,66);n.addColorStop(0,r?"rgba(255,211,107,0.50)":"rgba(255,180,64,0.26)"),n.addColorStop(1,"rgba(255,180,64,0)"),e.fillStyle=n,
e.beginPath(),e.arc(l,o-62,66,0,2*Math.PI),e.fill(),e.fillStyle=i,e.beginPath(),e.moveTo(l-20,o),e.lineTo(l-15,o-68),e.lineTo(l+15,o-68),e.lineTo(l+20,o),e.closePath(),e.fill(),
e.fillStyle="rgba(0,0,0,0.32)",e.beginPath(),e.moveTo(l,o),e.lineTo(l,o-68),e.lineTo(l+15,o-68),e.lineTo(l+20,o),e.closePath(),e.fill(),e.strokeStyle="rgba(10,5,2,0.85)",
e.lineWidth=2,e.stroke(),e.fillStyle="#1c1206",e.fillRect(l-16,o-30,32,7),e.fillStyle=k;for(const t of[-56,-44])e.beginPath(),e.arc(l,o+t,2.6,0,2*Math.PI),e.fill();e.strokeStyle=i,
e.lineWidth=10,e.lineCap="round",e.beginPath(),r?(e.moveTo(l-13,o-60),e.lineTo(l-34,o-96),e.moveTo(l+13,o-60),e.lineTo(l+34,o-96)):(e.moveTo(l-13,o-60),e.lineTo(l-27,o-34),
e.moveTo(l+13,o-60),e.lineTo(l+31,o-50)),e.stroke();const c=r?[l+34,o-96]:[l+31,o-50];e.fillStyle="#e8b98a",e.beginPath(),e.arc(c[0],c[1],5.5,0,2*Math.PI),e.fill(),
e.fillStyle="#241505",e.fillRect(c[0]-7,c[1]+4,14,17),e.fillStyle="#fff3c4",e.fillRect(c[0]-4.5,c[1]+7.5,9,10),e.fillStyle="#e8b98a",e.beginPath(),e.arc(l,o-86,19,0,2*Math.PI),
e.fill(),e.strokeStyle="rgba(10,5,2,0.85)",e.lineWidth=2,e.stroke(),e.fillStyle="#241505";for(const t of[-7,7])e.beginPath(),e.arc(l+t,o-88,2.4,0,2*Math.PI),e.fill()
;e.strokeStyle="#7a4a20",e.beginPath(),e.arc(l,o-79,7,.15*Math.PI,.85*Math.PI),e.stroke(),e.fillStyle="#241505",e.fillRect(l-22,o-106,44,7),e.beginPath(),
e.arc(l,o-106,14,Math.PI,0),e.fill(),e.fillStyle=P,e.fillRect(l-14,o-108,28,4),e.font=`700 12px ${f}`;const s=e.measureText(a).width+16;v(e,l-s/2,o+5,s,21,"rgba(10,20,32,0.92)",S),
t(a,l,o+16,12,y,"center",700)}function E(t,l,a){
const i=Math.ceil(o(a)),r=a.phase===e.RISING?"THE LAST FERRY — SHE COMES":a.phase===e.DEPARTING?"THE LAST FERRY SAILS":`THE LAST FERRY — 0:${String(i).padStart(2,"0")}`
;v(t,390,84,500,38,"rgba(13,34,51,0.96)",S),l(r,640,103,26,k,"center",800)}function x(e,t,l){
const a=i(l),r=Math.ceil(o(l)),n=a.waiting>0?`${a.waiting} MORE IN ${r}s — ${b(a.atRisk)} STILL ON THE QUAY`:`ALL 12 ABOARD — BONUS ${b(a.bonus)} SECURED`,c=e.createLinearGradient(140,618,1140,618)
;c.addColorStop(0,"#8f1206"),c.addColorStop(.5,"#c92408"),c.addColorStop(1,"#8f1206"),e.fillStyle=c,e.beginPath(),e.roundRect(140,618,1e3,50,10),e.fill(),e.strokeStyle=k,
e.lineWidth=3,e.stroke();let s=36;for(e.font=`800 ${s}px ${f}`;e.measureText(n).width>964&&s>20;)s-=1,e.font=`800 ${s}px ${f}`;t(n,640,643,s,"#FFF6E0","center",800)}
export function drawLastFerry(r,c,I){const A=I.rules.lastFerry;if(!A||A.phase===e.IDLE||A.phase===e.RESULT)return;if(!d.landscape)return u(r,A),E(r,c,A),void x(r,c,A);!function(e){
for(const t of[0,1090]){const l=e.createLinearGradient(t,82,t,670);l.addColorStop(0,"#081a29"),l.addColorStop(1,"#050f1a"),e.fillStyle=l,e.fillRect(t,82,190,588),
e.fillStyle="rgba(4,12,20,0.92)";const o=0===t?[[0,150,62],[58,210,54],[108,120,82]]:[[0,120,82],[78,210,54],[128,150,62]];for(const[l,a,i]of o)e.fillRect(t+l,a,i,670-a)
;for(let l=0;l<26;l+=1){const o=t+10+168*R(3*l+t),a=130+500*R(7*l+t);e.fillStyle=R(l+t)>.72?"rgba(255,211,107,0.17)":"rgba(255,180,90,0.06)",e.fillRect(o,a,7,10)}
for(const[t,l]of[[190,1],[1090,-1]]){const o=e.createLinearGradient(t,0,t+150*l,0);o.addColorStop(0,"rgba(4,12,20,0.93)"),o.addColorStop(1,"rgba(4,12,20,0)"),e.fillStyle=o,
e.fillRect(l>0?t:t-150,82,150,588)}e.fillStyle=T,e.fillRect(0===t?182:1090,82,8,588),e.fillStyle=S,e.fillRect(0===t?188:1090,82,2,588)}}(r),u(r,A);const G=function(e,t){
const o=330+620*a(t),i=282+2.5*Math.sin(1.4*t.clock),r=46;e.save();const n=e.createRadialGradient(o,i+26,8,o,i+26,300);n.addColorStop(0,"rgba(255,122,46,0.55)"),
n.addColorStop(.5,"rgba(255,122,46,0.22)"),n.addColorStop(1,"rgba(255,122,46,0)"),e.fillStyle=n,e.fillRect(o-310,i-30,620,110),e.strokeStyle="rgba(255,211,107,0.65)",e.lineWidth=2
;for(let t=0;t<9;t+=1){const l=o-205+52*t+18*R(7*t),a=i+8+t%3*7;e.beginPath(),e.ellipse(l,a,22+14*R(3*t),4.5,0,.15*Math.PI,.85*Math.PI),e.stroke()}e.lineCap="round"
;for(let t=0;t<3;t+=1){const l=6+9*t,a=46+20*t;e.strokeStyle=`rgba(255,241,194,${.6-.18*t})`,e.lineWidth=2.4-.3*t,e.beginPath(),e.moveTo(o-196,i+3+2*t)
;const r=[o-196-.55*a,i+.55*l],n=[o-196-a,i+l];e.quadraticCurveTo(r[0],r[1],n[0],n[1]),e.stroke(),e.beginPath(),e.moveTo(o-196,i+3+2*t)
;const c=[o-196-.55*a,i-.18*l],s=[o-196-a,i-.34*l];e.quadraticCurveTo(c[0],c[1],s[0],s[1]),e.stroke()}const c=e.createRadialGradient(o,i+8,10,o,i+8,330)
;c.addColorStop(0,"rgba(255,140,50,0.30)"),c.addColorStop(1,"rgba(255,140,50,0)"),e.fillStyle=c,e.fillRect(o-340,i-6,680,34);const s=e.createLinearGradient(0,i-r,0,i)
;s.addColorStop(0,"#2b1a0e"),s.addColorStop(.55,"#1c1108"),s.addColorStop(1,"#3a1e08"),e.fillStyle=s,e.beginPath(),e.moveTo(o-230,i-r-8),e.lineTo(o+230-78,i-r+4),
e.quadraticCurveTo(o+230+30,i-r+22,o+230-52,i+2),e.lineTo(o-230+44,i-6),e.quadraticCurveTo(o-230-6,i-26,o-230,i-r-8),e.closePath(),e.fill(),e.strokeStyle="rgba(10,5,2,0.9)",
e.lineWidth=2,e.stroke(),e.fillStyle="rgba(255,190,90,0.28)",e.beginPath(),e.moveTo(o-230,i-r-8),e.lineTo(o-230+26,i-r-16),e.lineTo(o+230-52,i-r-4),e.lineTo(o+230-78,i-r+4),
e.closePath(),e.fill(),e.strokeStyle=S,e.lineWidth=3.5,e.beginPath(),e.moveTo(o-230,i-r-8),e.lineTo(o+230-78,i-r+4),e.stroke(),e.strokeStyle=P,e.lineWidth=5,e.beginPath(),
e.moveTo(o-230+40,i-10),e.lineTo(o+230-60,i-3),e.stroke();for(let t=0;t<11;t+=1){const l=o-200+4+40*t;e.beginPath(),e.arc(l,i-21+.7*t,5,0,2*Math.PI),e.fillStyle=k,e.fill(),
e.strokeStyle=S,e.lineWidth=1.6,e.stroke()}const f=i-86,h=e.createLinearGradient(0,f,0,f+42);h.addColorStop(0,"#6b4a2a"),h.addColorStop(1,"#402a15"),e.fillStyle=h,
e.fillRect(o-165,f,330,42),e.strokeStyle="rgba(10,5,2,0.9)",e.strokeRect(o-165,f,330,42),e.fillStyle="#7d5833",e.beginPath(),e.moveTo(o+165,f),e.lineTo(o+165+42,f+10),
e.lineTo(o+165+42,f+52),e.lineTo(o+165,f+42),e.closePath(),e.fill(),e.strokeStyle="rgba(10,5,2,0.9)",e.stroke();for(let t=0;t<2;t+=1)e.fillStyle=k,
e.fillRect(o+165+8+17*t,f+17+4*t,11,17),e.strokeStyle="rgba(36,20,7,0.95)",e.lineWidth=1.6,e.strokeRect(o+165+8+17*t,f+17+4*t,11,17);e.fillStyle=T,e.fillRect(o-165-10,f-7,350,8),
e.fillStyle=S,e.fillRect(o-165-10,f-7,350,2.5),e.fillStyle=T,e.beginPath(),e.moveTo(o+165+10,f-7),e.lineTo(o+165+50,f+3),e.lineTo(o+165+50,f+10),e.lineTo(o+165+10,f+1),
e.closePath(),e.fill();for(let t=0;t<9;t+=1){const l=o-147+36*t;e.fillStyle=t%3==1?"#fff3c4":k;const a=[l,f+11,22,20];e.fillRect(...a),e.strokeStyle="rgba(36,20,7,0.95)",
e.lineWidth=2,e.strokeRect(...a),e.beginPath();const i=l+11;e.moveTo(i,f+11),e.lineTo(i,f+11+20),e.stroke()}const d=o;e.fillStyle="#1c2733",e.fillRect(d-15,f-30,30,32),
e.fillStyle=P,e.fillRect(d-15,f-30,30,9);for(let l=0;l<5;l+=1){const o=(.22*t.clock+l/5)%1;e.beginPath(),e.arc(d+8+60*o,f-38-26*o,6+13*o,0,2*Math.PI),
e.fillStyle=`rgba(200,190,175,${.34*(1-o)})`,e.fill()}e.strokeStyle="#241407",e.lineWidth=4,e.beginPath(),e.moveTo(o-208,i-r-6),e.lineTo(o-208,f-34),e.stroke()
;const b=e.createRadialGradient(o-208,f-38,2,o-208,f-38,30);b.addColorStop(0,"rgba(255,211,107,0.85)"),b.addColorStop(1,"rgba(255,211,107,0)"),e.fillStyle=b,e.beginPath()
;const g=[o-208,f-38];e.arc(g[0],g[1],30,0,2*Math.PI),e.fill(),e.fillStyle="#fff3c4",e.beginPath(),e.arc(g[0],g[1],5,0,2*Math.PI),e.fill();const y=l(t);for(let t=0;t<y;t+=1){
const l=o-(150-30*t),a=i-48+.8*t;e.fillStyle="#14100c",e.beginPath(),e.arc(l,a-17,6.5,0,2*Math.PI),e.fill(),e.fillRect(l-6,a-12,12,12),e.fillStyle=k,e.beginPath(),
e.arc(l+9,a-8,2.6,0,2*Math.PI),e.fill()}return e.restore(),{cx:o,deckY:i-66}}(r,A);!function(l,o){if(o.phase!==e.BOARDING&&o.phase!==e.RISING)return
;const a=t.map((e,t)=>t).filter(e=>!o.aboard.includes(e));if(!a.length)return;l.save();const i=l.createLinearGradient(0,p,0,308);i.addColorStop(0,"#5a3d22"),i.addColorStop(1,T),
l.fillStyle=i,l.beginPath(),l.moveTo(198,p),l.lineTo(402,p),l.lineTo(412,307),l.lineTo(188,307),l.closePath(),l.fill(),l.strokeStyle="rgba(10,5,2,0.85)",l.lineWidth=1.6,l.stroke(),
l.strokeStyle="rgba(20,12,4,0.55)",l.lineWidth=1.4;for(let e=0;e<7;e+=1){const t=212+30*e;l.beginPath(),l.moveTo(t,293),l.lineTo(t-3,306),l.stroke()}l.fillStyle="#241407"
;for(const e of[204,300,396])l.fillRect(e,304,7,20);l.strokeStyle=S,l.lineWidth=2.4,l.beginPath(),l.moveTo(198,p),l.lineTo(402,p),l.stroke(),l.strokeStyle="rgba(255,211,107,0.55)",
l.lineWidth=1.8;for(const e of[207,303,399])l.beginPath(),l.ellipse(e,326,17,3.6,0,.15*Math.PI,.85*Math.PI),l.stroke();for(let e=a.length-1;e>=0;e-=1){const t=372-31*e
;C(l,a[e],t,p,o.clock)}l.restore()}(r,A),function(e,t,l,o,a){for(const t of o.arcs){const l={x:372,y:262},i=o.aboard.indexOf(t.index),r={x:a.cx-150+30*Math.max(i,0),y:a.deckY
},n=Math.min(1,t.t),c=(l.x+r.x)/2,s=Math.min(l.y,r.y)-30-30*t.jitter,f=Math.max(185,s),h=(1-n)*(1-n)*l.x+2*(1-n)*n*c+n*n*r.x,d=(1-n)*(1-n)*l.y+2*(1-n)*n*f+n*n*r.y
;e.fillStyle="rgba(255,211,107,0.75)";for(let t=0;t<=10;t+=1){const o=t/10*n,a=(1-o)*(1-o)*l.x+2*(1-o)*o*c+o*o*r.x,i=(1-o)*(1-o)*l.y+2*(1-o)*o*f+o*o*r.y;e.beginPath(),
e.arc(a,i,2.4,0,2*Math.PI),e.fill()}M(e,h,d,1.25,m[t.index])}o.floaters.forEach((l,o)=>{const a=330-(34*l.t+30*o);e.font=`800 21px ${f}`;const i=e.measureText(l.text).width+30
;v(e,640-i/2,a-17,i,34,"rgba(13,34,51,0.92)",S),t(l.text,640,a,21,k,"center",800)})}(r,c,0,A,G),function(e,t){const l=(t,l,o,a)=>{e.save(),e.lineCap="round",
e.strokeStyle="rgba(20,8,2,0.55)",e.lineWidth=34,e.beginPath(),e.moveTo(t,o+7),e.lineTo(l,a+7),e.stroke();const i=e.createLinearGradient(t,o,l,a);i.addColorStop(0,"#c93a1e"),
i.addColorStop(1,P),e.strokeStyle=i,e.lineWidth=30,e.beginPath(),e.moveTo(t,o),e.lineTo(l,a),e.stroke(),e.strokeStyle="#fff3c4",e.lineWidth=11,e.beginPath(),e.moveTo(t,o-6),
e.lineTo(l,a-6),e.stroke(),e.beginPath(),e.arc(t,o,13,0,2*Math.PI),e.fillStyle=S,e.fill(),e.strokeStyle="#241407",e.lineWidth=2.5,e.stroke(),e.beginPath(),e.arc(t,o,5,0,2*Math.PI),
e.fillStyle="#241407",e.fill(),e.restore()};e.fillStyle="rgba(4,8,14,0.88)",e.beginPath(),e.moveTo(548,540),e.lineTo(732,540),e.lineTo(688,620),e.lineTo(592,620),e.closePath(),
e.fill(),e.strokeStyle=S,e.lineWidth=2,e.stroke(),l(322,540,586,548),l(958,740,586,548);const o=486,a=512+2*Math.sin(2*t.clock),i=e.createRadialGradient(o,a,4,o,a,58)
;i.addColorStop(0,"rgba(255,180,70,0.55)"),i.addColorStop(1,"rgba(255,180,70,0)"),e.fillStyle=i,e.beginPath(),e.arc(o,a,58,0,2*Math.PI),e.fill()
;const r=e.createRadialGradient(474,a-14,3,o,a,37);r.addColorStop(0,"#fff8dc"),r.addColorStop(.45,k),r.addColorStop(1,"#b06a14"),e.fillStyle=r,e.beginPath(),
e.arc(o,a,36,0,2*Math.PI),e.fill(),e.strokeStyle="rgba(60,30,4,0.8)",e.lineWidth=2,e.stroke()}(r,A),function(e,o,a){v(e,8,94,150,408,"rgba(13,34,51,0.96)",g),
o("ABOARD",83,118,15,g,"center",800),o(`${l(a)} OF 12`,83,152,34,y,"center",800),a.aboard.forEach((l,a)=>{const i=192+24*a;e.beginPath(),e.arc(26,i,7,0,2*Math.PI),e.fillStyle=g,
e.fill(),o("✓",26,i+.5,11,"#0E2233","center",800),o(t[l].role,40,i,12.5,y,"left",700)});const i=n(a);i&&(o("NEXT ABOARD",83,468,12,h.muted,"center",700),
o(i.role,83,488,13.5,k,"center",800))}(r,c,A),function(e,t,l){const a=i(l);v(e,1122,94,150,408,"rgba(13,34,51,0.96)",P);const r=Math.ceil(o(l))
;t(`0:${String(r).padStart(2,"0")}`,1197,132,40,y,"center",800),t("DRAIN SAILS HER EARLY",1197,162,11,P,"center",800),t(`WAITING ${a.waiting}`,1197,192,15,k,"center",800),
s(l).slice(0,6).forEach((l,o)=>{const a=220+24*o;e.beginPath(),e.arc(1140,a,6,0,2*Math.PI),e.strokeStyle=P,e.lineWidth=2,e.stroke(),t(l.role,1154,a,12.5,y,"left",700)}),
t("HOLD WAGERED",1197,382,12,h.muted,"center",700),t(b(a.hold),1197,406,24,y,"center",800),t("BONUS NOW",1197,436,12,h.muted,"center",700),t(b(a.bonus),1197,460,24,k,"center",800),
t(`AT RISK ${b(a.atRisk)}`,1197,486,12.5,P,"center",800)}(r,c,A);const L=A.phase===e.BOARDING,$=[[172,"THE FERRYMAN","#1d4258"],[1108,"THE LAMPLIGHTER","#175263"]]
;for(const[e,t,l]of $)W(r,c,e,596,t,l,L);E(r,c,A),x(r,c,A)}
