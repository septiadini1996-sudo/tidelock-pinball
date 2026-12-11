import{I,dockSoul,m,p,soul}from"./dock-passengers.js";
import{P,S,T,a,b,c,chip,d,e,f,g,h,i,k,l,n,o,r,s,sparkle,t,tideWash,y}from"./ferry-ink-and-tide-wash.js";
import{board,lampGlow,quaySign}from"./ferry-lamps-and-boards.js";
export function drawLastFerry(r,c,I){const A=I.rules.lastFerry;if(!A||A.phase===e.IDLE||A.phase===e.RESULT)return;if(!d.landscape)return tideWash(r,A),board(r,c,A),void quaySign(r,c,A);!function(e){
for(const t of[0,1090]){const l=e.createLinearGradient(t,82,t,670);l.addColorStop(0,"#081a29"),l.addColorStop(1,"#050f1a"),e.fillStyle=l,e.fillRect(t,82,190,588),
e.fillStyle="rgba(4,12,20,0.92)";const o=0===t?[[0,150,62],[58,210,54],[108,120,82]]:[[0,120,82],[78,210,54],[128,150,62]];for(const[l,a,i]of o)e.fillRect(t+l,a,i,670-a)
;for(let l=0;l<26;l+=1){const o=t+10+168*sparkle(3*l+t),a=130+500*sparkle(7*l+t);e.fillStyle=sparkle(l+t)>.72?"rgba(255,211,107,0.17)":"rgba(255,180,90,0.06)",e.fillRect(o,a,7,10)}
for(const[t,l]of[[190,1],[1090,-1]]){const o=e.createLinearGradient(t,0,t+150*l,0);o.addColorStop(0,"rgba(4,12,20,0.93)"),o.addColorStop(1,"rgba(4,12,20,0)"),e.fillStyle=o,
e.fillRect(l>0?t:t-150,82,150,588)}e.fillStyle=T,e.fillRect(0===t?182:1090,82,8,588),e.fillStyle=S,e.fillRect(0===t?188:1090,82,2,588)}}(r),tideWash(r,A);const G=function(e,t){
const o=330+620*a(t),i=282+2.5*Math.sin(1.4*t.clock),r=46;e.save();const n=e.createRadialGradient(o,i+26,8,o,i+26,300);n.addColorStop(0,"rgba(255,122,46,0.55)"),
n.addColorStop(.5,"rgba(255,122,46,0.22)"),n.addColorStop(1,"rgba(255,122,46,0)"),e.fillStyle=n,e.fillRect(o-310,i-30,620,110),e.strokeStyle="rgba(255,211,107,0.65)",e.lineWidth=2
;for(let t=0;t<9;t+=1){const l=o-205+52*t+18*sparkle(7*t),a=i+8+t%3*7;e.beginPath(),e.ellipse(l,a,22+14*sparkle(3*t),4.5,0,.15*Math.PI,.85*Math.PI),e.stroke()}e.lineCap="round"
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
;dockSoul(l,a[e],t,p,o.clock)}l.restore()}(r,A),function(e,t,l,o,a){for(const t of o.arcs){const l={x:372,y:262},i=o.aboard.indexOf(t.index),r={x:a.cx-150+30*Math.max(i,0),y:a.deckY
},n=Math.min(1,t.t),c=(l.x+r.x)/2,s=Math.min(l.y,r.y)-30-30*t.jitter,f=Math.max(185,s),h=(1-n)*(1-n)*l.x+2*(1-n)*n*c+n*n*r.x,d=(1-n)*(1-n)*l.y+2*(1-n)*n*f+n*n*r.y
;e.fillStyle="rgba(255,211,107,0.75)";for(let t=0;t<=10;t+=1){const o=t/10*n,a=(1-o)*(1-o)*l.x+2*(1-o)*o*c+o*o*r.x,i=(1-o)*(1-o)*l.y+2*(1-o)*o*f+o*o*r.y;e.beginPath(),
e.arc(a,i,2.4,0,2*Math.PI),e.fill()}soul(e,h,d,1.25,m[t.index])}o.floaters.forEach((l,o)=>{const a=330-(34*l.t+30*o);e.font=`800 21px ${f}`;const i=e.measureText(l.text).width+30
;chip(e,640-i/2,a-17,i,34,"rgba(13,34,51,0.92)",S),t(l.text,640,a,21,k,"center",800)})}(r,c,0,A,G),function(e,t){const l=(t,l,o,a)=>{e.save(),e.lineCap="round",
e.strokeStyle="rgba(20,8,2,0.55)",e.lineWidth=34,e.beginPath(),e.moveTo(t,o+7),e.lineTo(l,a+7),e.stroke();const i=e.createLinearGradient(t,o,l,a);i.addColorStop(0,"#c93a1e"),
i.addColorStop(1,P),e.strokeStyle=i,e.lineWidth=30,e.beginPath(),e.moveTo(t,o),e.lineTo(l,a),e.stroke(),e.strokeStyle="#fff3c4",e.lineWidth=11,e.beginPath(),e.moveTo(t,o-6),
e.lineTo(l,a-6),e.stroke(),e.beginPath(),e.arc(t,o,13,0,2*Math.PI),e.fillStyle=S,e.fill(),e.strokeStyle="#241407",e.lineWidth=2.5,e.stroke(),e.beginPath(),e.arc(t,o,5,0,2*Math.PI),
e.fillStyle="#241407",e.fill(),e.restore()};e.fillStyle="rgba(4,8,14,0.88)",e.beginPath(),e.moveTo(548,540),e.lineTo(732,540),e.lineTo(688,620),e.lineTo(592,620),e.closePath(),
e.fill(),e.strokeStyle=S,e.lineWidth=2,e.stroke(),l(322,540,586,548),l(958,740,586,548);const o=486,a=512+2*Math.sin(2*t.clock),i=e.createRadialGradient(o,a,4,o,a,58)
;i.addColorStop(0,"rgba(255,180,70,0.55)"),i.addColorStop(1,"rgba(255,180,70,0)"),e.fillStyle=i,e.beginPath(),e.arc(o,a,58,0,2*Math.PI),e.fill()
;const r=e.createRadialGradient(474,a-14,3,o,a,37);r.addColorStop(0,"#fff8dc"),r.addColorStop(.45,k),r.addColorStop(1,"#b06a14"),e.fillStyle=r,e.beginPath(),
e.arc(o,a,36,0,2*Math.PI),e.fill(),e.strokeStyle="rgba(60,30,4,0.8)",e.lineWidth=2,e.stroke()}(r,A),function(e,o,a){chip(e,8,94,150,408,"rgba(13,34,51,0.96)",g),
o("ABOARD",83,118,15,g,"center",800),o(`${l(a)} OF 12`,83,152,34,y,"center",800),a.aboard.forEach((l,a)=>{const i=192+24*a;e.beginPath(),e.arc(26,i,7,0,2*Math.PI),e.fillStyle=g,
e.fill(),o("✓",26,i+.5,11,"#0E2233","center",800),o(t[l].role,40,i,12.5,y,"left",700)});const i=n(a);i&&(o("NEXT ABOARD",83,468,12,h.muted,"center",700),
o(i.role,83,488,13.5,k,"center",800))}(r,c,A),function(e,t,l){const a=i(l);chip(e,1122,94,150,408,"rgba(13,34,51,0.96)",P);const r=Math.ceil(o(l))
;t(`0:${String(r).padStart(2,"0")}`,1197,132,40,y,"center",800),t("DRAIN SAILS HER EARLY",1197,162,11,P,"center",800),t(`WAITING ${a.waiting}`,1197,192,15,k,"center",800),
s(l).slice(0,6).forEach((l,o)=>{const a=220+24*o;e.beginPath(),e.arc(1140,a,6,0,2*Math.PI),e.strokeStyle=P,e.lineWidth=2,e.stroke(),t(l.role,1154,a,12.5,y,"left",700)}),
t("HOLD WAGERED",1197,382,12,h.muted,"center",700),t(b(a.hold),1197,406,24,y,"center",800),t("BONUS NOW",1197,436,12,h.muted,"center",700),t(b(a.bonus),1197,460,24,k,"center",800),
t(`AT RISK ${b(a.atRisk)}`,1197,486,12.5,P,"center",800)}(r,c,A);const L=A.phase===e.BOARDING,$=[[172,"THE FERRYMAN","#1d4258"],[1108,"THE LAMPLIGHTER","#175263"]]
;for(const[e,t,l]of $)lampGlow(r,c,e,596,t,l,L);board(r,c,A),quaySign(r,c,A)}
