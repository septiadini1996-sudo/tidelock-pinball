import{o}from"./cover-and-panel-ink.js";
export function bunting(e,t,o,l,a,r=1){const n=["#ffb340","#f5ead2","#ffb340","#c0453e","#1d6a72","#ffb340","#f5ead2"]
;e.strokeStyle="rgba(24,14,6,0.9)",e.lineWidth=2,e.beginPath(),e.moveTo(t,o),e.quadraticCurveTo((t+l)/2,o+2*a,l,o),e.stroke();const i=Math.max(3,Math.floor((l-t)/(34*r)))
;for(let c=0;c<i;c+=1){const s=(c+.5)/i,E=(1-s)*(1-s)*t+2*(1-s)*s*((t+l)/2)+s*s*l,f=(1-s)*(1-s)*o+2*(1-s)*s*(o+2*a)+s*s*o,S=9*r,T=15*r;e.fillStyle=n[c%n.length],e.beginPath(),
e.moveTo(E-S,f),e.lineTo(E+S,f),e.lineTo(E,f+T),e.closePath(),e.fill()}}
export const I={0:["01110","10001","10011","10101","11001","10001","01110"],
1:["00100","01100","00100","00100","00100","00100","01110"],2:["01110","10001","00001","00010","00100","01000","11111"],3:["11111","00010","00100","00010","00001","10001","01110"],
4:["00010","00110","01010","10010","11111","00010","00010"],5:["11111","10000","11110","00001","00001","10001","01110"],6:["00110","01000","10000","11110","10001","10001","01110"],
7:["11111","00001","00010","00100","01000","01000","01000"],8:["01110","10001","10001","01110","10001","10001","01110"],9:["01110","10001","10001","01111","00001","00010","01100"],
",":["00","00","00","00","00","01","10"],".":["0","0","0","0","0","0","1"]," ":["000","000","000","000","000","000","000"]};
export function glyphW(e){let t=0
;for(const o of e)t+=(I[o]||I[" "])[0].length+1;return t-1}
export function lampDigits(e,t,o,l,a,r=1){const n=[];let i=o-glyphW(t)*a*r/2;for(const e of t){const t=I[e]||I[" "];t.forEach((e,t)=>{
for(let o=0;o<e.length;o+=1)"1"===e[o]&&n.push([i+(o+.5)*a*r,l+(t-3)*a])}),i+=(t[0].length+1)*a*r}
const c=[[.62*a,"rgba(255,124,0,0.15)"],[.4*a,"#ff9a1a"],[.27*a,"#ffc44d"],[.15*a,"#fffef8"]];for(const[t,o]of c){e.fillStyle=o,e.beginPath();for(const[o,l]of n)e.moveTo(o+t,l),
e.arc(o,l,t,0,2*Math.PI);e.fill()}}
export function plaque(e,t,o,l,a){const r=e.createRadialGradient(t+l/2,o+a/2,.3*a,t+l/2,o+a/2,.62*l);r.addColorStop(0,"rgba(255,150,40,0.34)"),
r.addColorStop(.55,"rgba(255,130,30,0.14)"),r.addColorStop(1,"rgba(255,120,20,0)"),e.fillStyle=r,e.fillRect(t-34,o-26,l+68,a+52);const n=e.createLinearGradient(0,o,0,o+a)
;n.addColorStop(0,"#1c1106"),n.addColorStop(.5,"#120a04"),n.addColorStop(1,"#0c0603"),e.save(),e.shadowColor="rgba(255,150,40,0.75)",e.shadowBlur=20,e.fillStyle=n,
e.fillRect(t,o,l,a),e.restore(),e.fillStyle="rgba(255,170,60,0.15)",e.beginPath();for(let r=o+4;r<o+a-2;r+=2.33)for(let o=t+4;o<t+l-2;o+=2.33)e.moveTo(o+.85,r),
e.arc(o,r,.85,0,2*Math.PI);e.fill(),e.strokeStyle="rgba(255,205,90,0.85)",e.lineWidth=1.6,e.strokeRect(t,o,l,a),e.strokeStyle="rgba(255,170,60,0.28)",e.lineWidth=1,
e.strokeRect(t+3,o+3,l-6,a-6),e.fillStyle="#d9ab5e";for(const[r,n]of[[t+7,o+7],[t+l-7,o+7],[t+7,o+a-7],[t+l-7,o+a-7]])e.beginPath(),e.arc(r,n,2.4,0,2*Math.PI),e.fill()}
export function fitSize(e,t,l,a,r){let n=l;for(e.font=`${a} ${n}px ${o}`;e.measureText(t).width>r&&n>8;)n-=.5,e.font=`${a} ${n}px ${o}`;return n}
