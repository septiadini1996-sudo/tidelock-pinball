import{P,S,a,b,c,chip,e,f,i,k,l,n,o,r,s,t,y}from"./ferry-ink-and-tide-wash.js";
export function lampGlow(e,t,l,o,a,i,r){
const n=e.createRadialGradient(l,o-62,4,l,o-62,66);n.addColorStop(0,r?"rgba(255,211,107,0.50)":"rgba(255,180,64,0.26)"),n.addColorStop(1,"rgba(255,180,64,0)"),e.fillStyle=n,
e.beginPath(),e.arc(l,o-62,66,0,2*Math.PI),e.fill(),e.fillStyle=i,e.beginPath(),e.moveTo(l-20,o),e.lineTo(l-15,o-68),e.lineTo(l+15,o-68),e.lineTo(l+20,o),e.closePath(),e.fill(),
e.fillStyle="rgba(0,0,0,0.32)",e.beginPath(),e.moveTo(l,o),e.lineTo(l,o-68),e.lineTo(l+15,o-68),e.lineTo(l+20,o),e.closePath(),e.fill(),e.strokeStyle="rgba(10,5,2,0.85)",
e.lineWidth=2,e.stroke(),e.fillStyle="#1c1206",e.fillRect(l-16,o-30,32,7),e.fillStyle=k;for(const t of[-56,-44])e.beginPath(),e.arc(l,o+t,2.6,0,2*Math.PI),e.fill();e.strokeStyle=i,
e.lineWidth=10,e.lineCap="round",e.beginPath(),r?(e.moveTo(l-13,o-60),e.lineTo(l-34,o-96),e.moveTo(l+13,o-60),e.lineTo(l+34,o-96)):(e.moveTo(l-13,o-60),e.lineTo(l-27,o-34),
e.moveTo(l+13,o-60),e.lineTo(l+31,o-50)),e.stroke();const c=r?[l+34,o-96]:[l+31,o-50];e.fillStyle="#e8b98a",e.beginPath(),e.arc(c[0],c[1],5.5,0,2*Math.PI),e.fill(),
e.fillStyle="#241505",e.fillRect(c[0]-7,c[1]+4,14,17),e.fillStyle="#fff3c4",e.fillRect(c[0]-4.5,c[1]+7.5,9,10),e.fillStyle="#e8b98a",e.beginPath(),e.arc(l,o-86,19,0,2*Math.PI),
e.fill(),e.strokeStyle="rgba(10,5,2,0.85)",e.lineWidth=2,e.stroke(),e.fillStyle="#241505";for(const t of[-7,7])e.beginPath(),e.arc(l+t,o-88,2.4,0,2*Math.PI),e.fill()
;e.strokeStyle="#7a4a20",e.beginPath(),e.arc(l,o-79,7,.15*Math.PI,.85*Math.PI),e.stroke(),e.fillStyle="#241505",e.fillRect(l-22,o-106,44,7),e.beginPath(),
e.arc(l,o-106,14,Math.PI,0),e.fill(),e.fillStyle=P,e.fillRect(l-14,o-108,28,4),e.font=`700 12px ${f}`;const s=e.measureText(a).width+16;chip(e,l-s/2,o+5,s,21,"rgba(10,20,32,0.92)",S),
t(a,l,o+16,12,y,"center",700)}
export function board(t,l,a){
const i=Math.ceil(o(a)),r=a.phase===e.RISING?"THE LAST FERRY — SHE COMES":a.phase===e.DEPARTING?"THE LAST FERRY SAILS":`THE LAST FERRY — 0:${String(i).padStart(2,"0")}`
;chip(t,390,84,500,38,"rgba(13,34,51,0.96)",S),l(r,640,103,26,k,"center",800)}
export function quaySign(e,t,l){
const a=i(l),r=Math.ceil(o(l)),n=a.waiting>0?`${a.waiting} MORE IN ${r}s — ${b(a.atRisk)} STILL ON THE QUAY`:`ALL 12 ABOARD — BONUS ${b(a.bonus)} SECURED`,c=e.createLinearGradient(140,618,1140,618)
;c.addColorStop(0,"#8f1206"),c.addColorStop(.5,"#c92408"),c.addColorStop(1,"#8f1206"),e.fillStyle=c,e.beginPath(),e.roundRect(140,618,1e3,50,10),e.fill(),e.strokeStyle=k,
e.lineWidth=3,e.stroke();let s=36;for(e.font=`800 ${s}px ${f}`;e.measureText(n).width>964&&s>20;)s-=1,e.font=`800 ${s}px ${f}`;t(n,640,643,s,"#FFF6E0","center",800)}
