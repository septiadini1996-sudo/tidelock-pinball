// EMBERTIDE overlays: cover, orders, drain, manifest, result ledger.
import{INK as e,fmt as t}from"./render.js";import{FONT as o,STAGE as l}from"./render/palette.js";import{NAMED_SHOTS as a}from"./table.js"
;import{POINTS as r,ballSaveFor as n,tideMult as i,tideTier as c}from"./rules.js";import{UPGRADES as s,manifestProgress as E,nightTarget as f}from"./meta.js"
;const S="rgba(20,14,8,0.55)",T="rgba(20,14,8,0.22)",d="#33200e",R="#b98a2e",h="#a79a85",A="ONE ORDER. THE QUAY REMEMBERS IT.",g=[["1","LOAD THE BELLS","NEXT BANK PAYS x1.5","THIS BALL STARTS AT EMBER TIDE 25"],["2","STOKE THE FURNACE","BALL SAVE 8s → 14s","QUAY WALL SAVES TWICE"],["3","RIDE THE EMBERS","LOCKED BALL CARRIES OVER","TILT AT 2 NUDGES THIS BALL"]]
;export const STAKE="FILL THE EMBER TIDE BEFORE THE LAST FERRY SAILS — WHEN THE TIDE RUNS MOLTEN, THE FURNACE GATE SWINGS OPEN AND THE JACKPOT IS POURED IN GOLD.";function m(e,t){
const o=e.split(" "),l=[];let a="";for(const e of o)(a+" "+e).trim().length>t&&a?(l.push(a.trim()),a=e):a+=" "+e;return a.trim()&&l.push(a.trim()),l}function b(t,o,a,r,n){
const i="G"===l.hud?"rgba(13,34,51,0.96)":"rgba(36,21,5,0.94)";t.fillStyle=i,t.fillRect(o,a,r,n),t.strokeStyle=e.gold,t.lineWidth=2,t.strokeRect(o,a,r,n)}
export function coverOverlay(t){return(t,o)=>{t.fillStyle="rgba(20,14,8,0.30)",t.fillRect(0,56,720,1174),b(t,46,104,628,222),o("EMBERTIDE",360,158,56,e.gold,"center",800),
o("T H E · T I D E · R U N S · M O L T E N",360,200,13,e.muted,"center",700),m(STAKE,48).forEach((t,l)=>o(t,360,232+23*l,15.5,e.cream,"center",700)),
o("TAP OR PRESS SPACE TO START",360,306,16,e.cyan,"center",800)}}function P(e,t,o,l,a,r=1){const n=["#ffb340","#f5ead2","#ffb340","#c0453e","#1d6a72","#ffb340","#f5ead2"]
;e.strokeStyle="rgba(24,14,6,0.9)",e.lineWidth=2,e.beginPath(),e.moveTo(t,o),e.quadraticCurveTo((t+l)/2,o+2*a,l,o),e.stroke();const i=Math.max(3,Math.floor((l-t)/(34*r)))
;for(let c=0;c<i;c+=1){const s=(c+.5)/i,E=(1-s)*(1-s)*t+2*(1-s)*s*((t+l)/2)+s*s*l,f=(1-s)*(1-s)*o+2*(1-s)*s*(o+2*a)+s*s*o,S=9*r,T=15*r;e.fillStyle=n[c%n.length],e.beginPath(),
e.moveTo(E-S,f),e.lineTo(E+S,f),e.lineTo(E,f+T),e.closePath(),e.fill()}}const I={0:["01110","10001","10011","10101","11001","10001","01110"],
1:["00100","01100","00100","00100","00100","00100","01110"],2:["01110","10001","00001","00010","00100","01000","11111"],3:["11111","00010","00100","00010","00001","10001","01110"],
4:["00010","00110","01010","10010","11111","00010","00010"],5:["11111","10000","11110","00001","00001","10001","01110"],6:["00110","01000","10000","11110","10001","10001","01110"],
7:["11111","00001","00010","00100","01000","01000","01000"],8:["01110","10001","10001","01110","10001","10001","01110"],9:["01110","10001","10001","01111","00001","00010","01100"],
",":["00","00","00","00","00","01","10"],".":["0","0","0","0","0","0","1"]," ":["000","000","000","000","000","000","000"]};function u(e){let t=0
;for(const o of e)t+=(I[o]||I[" "])[0].length+1;return t-1}function O(e,t,o,l,a,r=1){const n=[];let i=o-u(t)*a*r/2;for(const e of t){const t=I[e]||I[" "];t.forEach((e,t)=>{
for(let o=0;o<e.length;o+=1)"1"===e[o]&&n.push([i+(o+.5)*a*r,l+(t-3)*a])}),i+=(t[0].length+1)*a*r}
const c=[[.62*a,"rgba(255,124,0,0.15)"],[.4*a,"#ff9a1a"],[.27*a,"#ffc44d"],[.15*a,"#fffef8"]];for(const[t,o]of c){e.fillStyle=o,e.beginPath();for(const[o,l]of n)e.moveTo(o+t,l),
e.arc(o,l,t,0,2*Math.PI);e.fill()}}function $(e,t,o,l,a){const r=e.createRadialGradient(t+l/2,o+a/2,.3*a,t+l/2,o+a/2,.62*l);r.addColorStop(0,"rgba(255,150,40,0.34)"),
r.addColorStop(.55,"rgba(255,130,30,0.14)"),r.addColorStop(1,"rgba(255,120,20,0)"),e.fillStyle=r,e.fillRect(t-34,o-26,l+68,a+52);const n=e.createLinearGradient(0,o,0,o+a)
;n.addColorStop(0,"#1c1106"),n.addColorStop(.5,"#120a04"),n.addColorStop(1,"#0c0603"),e.save(),e.shadowColor="rgba(255,150,40,0.75)",e.shadowBlur=20,e.fillStyle=n,
e.fillRect(t,o,l,a),e.restore(),e.fillStyle="rgba(255,170,60,0.15)",e.beginPath();for(let r=o+4;r<o+a-2;r+=2.33)for(let o=t+4;o<t+l-2;o+=2.33)e.moveTo(o+.85,r),
e.arc(o,r,.85,0,2*Math.PI);e.fill(),e.strokeStyle="rgba(255,205,90,0.85)",e.lineWidth=1.6,e.strokeRect(t,o,l,a),e.strokeStyle="rgba(255,170,60,0.28)",e.lineWidth=1,
e.strokeRect(t+3,o+3,l-6,a-6),e.fillStyle="#d9ab5e";for(const[r,n]of[[t+7,o+7],[t+l-7,o+7],[t+7,o+a-7],[t+l-7,o+a-7]])e.beginPath(),e.arc(r,n,2.4,0,2*Math.PI),e.fill()}
function y(e,t,l,a,r){let n=l;for(e.font=`${a} ${n}px ${o}`;e.measureText(t).width>r&&n>8;)n-=.5,e.font=`${a} ${n}px ${o}`;return n}export const ORDERS_ROWS=[{n:1,y0:490,y1:586},{
n:2,y0:598,y1:694},{n:3,y0:706,y1:802}];export function ordersOverlay(t){return(o,a)=>{if(l.landscape)return o.fillStyle=S,o.fillRect(0,56,1280,614),b(o,350,104,580,512),
a(`FURNACE ORDERS — BALL ${t}`,640,142,21,e.gold,"center",800),a(A,640,168,11.5,e.muted,"center",700),g.forEach((t,r)=>{const n=196+116*r;o.fillStyle="G"===l.hud?"#16344a":d,
o.fillRect(374,n,532,100),o.strokeStyle=e.gold,o.lineWidth=1.5,o.strokeRect(374,n,532,100),a(t[0],410,n+50,28,e.gold,"center",800),a(t[1],446,n+30,17,e.gold,"left",800),
a(t[2],446,n+58,12.5,e.cream,"left",700),a(t[3],446,n+80,12.5,e.muted,"left",600)}),void a("PRESS 1 · 2 · 3 OR TAP YOUR ORDER",640,584,14,e.cyan,"center",800);o.fillStyle=S,
o.fillRect(0,56,720,1174),b(o,80,400,560,460),a(`FURNACE ORDERS — BALL ${t}`,360,446,22,e.gold,"center",800),a(A,360,472,12,e.muted,"center",700),g.forEach((t,l)=>{
const r=ORDERS_ROWS[l];o.fillStyle=d,o.fillRect(104,r.y0,512,r.y1-r.y0),o.strokeStyle=e.gold,o.lineWidth=1.5,o.strokeRect(104,r.y0,512,r.y1-r.y0),
a(t[0],140,(r.y0+r.y1)/2,30,e.gold,"center",800),a(t[1],176,r.y0+30,18,e.gold,"left",800),a(t[2],176,r.y0+60,13,e.cream,"left",700),a(t[3],176,r.y0+80,13,e.muted,"left",600)}),
a("PRESS 1 · 2 · 3 OR TAP YOUR ORDER",360,834,15,e.cyan,"center",800)}}export function drainOverlay(o,l){return(a,r)=>{b(a,110,440,500,300),
r(`BALL ${o.ball} — ${o.where}`,360,486,22,e.gold,"center",800),r(`BANKED BY FERRY RAMP   ${t(o.banked)}`,360,536,16,e.cream,"center",700),
o.wordBonus>0&&r(`TIDE WORD BONUS   +${t(o.wordBonus)}`,360,566,16,e.cream,"center",700),r(`KEPT FROM HOLD (10%)   ${t(o.kept)}`,360,596,16,e.cream,"center",700),
r(`DRIFTED AWAY   ${t(o.drifted)}`,360,626,16,e.red,"center",700),r(`TIER ${o.tier} · ORDER ${o.order}`,360,664,13,e.muted,"center",700),
r(l?"THE LAST FERRY HAS SAILED":"CHOOSE YOUR NEXT ORDER",360,702,13,e.cyan,"center",700)}}export const LEDGER_ROWS=s.map((e,t)=>({id:e.id,y0:931+28*t,y1:957+28*t}));function L(e){
return e.score>=e.best?"EMBERMASTER":e.score>=.85*e.best?"LEGEND":e.score>=.7*e.best?"CAPTAIN":e.score>=.5*e.best?"FIRST MATE":"DECKHAND"}const k=[{name:"MARA VANE",
role:"TEA MERCHANT",coat:"#7a4a2b",hat:"cap",skin:"#e8b98a"},{name:"TOMAS REED",role:"ROPE MAKER",coat:"#5d6b4a",hat:"bare",skin:"#c98a5a"},{name:"INES HALD",role:"LAMP KEEPER",
coat:"#8a6a24",hat:"hood",skin:"#f0c8a0"},{name:"PIETER LUND",role:"CHART SELLER",coat:"#3e5a6b",hat:"cap",skin:"#e8b98a"},{name:"ANNA KOVAC",role:"BELL FOUNDER",coat:"#6b3a4a",
hat:"bonnet",skin:"#f0c8a0"},{name:"JONAS PIKE",role:"SAIL MAKER",coat:"#4a5d7a",hat:"bare",skin:"#8a5a3a"},{name:"GRETA MOSS",role:"BRINE COOPER",coat:"#71563a",hat:"bonnet",
skin:"#e8b98a"},{name:"ELIAS VORN",role:"COMPASS SMITH",coat:"#54486b",hat:"cap",skin:"#c98a5a"},{name:"RUTH HARROW",role:"CHAIN SMITH",coat:"#5a3a3a",hat:"hood",skin:"#8a5a3a"},{
name:"NILS BERG",role:"FLAG SEWER",coat:"#3a6b5d",hat:"cap",skin:"#f0c8a0"},{name:"SARA LIND",role:"FISH MONGER",coat:"#6b5a2e",hat:"bonnet",skin:"#c98a5a"},{name:"OTTO FENN",
role:"MAIL CLERK",coat:"#44506b",hat:"cap",skin:"#e8b98a"}];function M(t,o,l,a,r,n=1.14){t.save(),t.translate(a,r),t.scale(n,n),t.translate(-a,-r)
;const i=t.createRadialGradient(a,r-38,4,a,r-38,52);i.addColorStop(0,"rgba(255,190,90,0.44)"),i.addColorStop(1,"rgba(255,190,90,0)"),t.fillStyle=i;const c=[a-54,r-92,108,100]
;t.fillRect(...c),t.fillStyle="#2a1c10",t.fillRect(a-9,r-24,7,22),t.fillRect(a+2,r-24,7,22),t.fillRect(a-11,r-3,10,3),t.fillRect(a+1,r-3,10,3),t.fillStyle=o.coat,t.beginPath(),
t.moveTo(a-13,r-22),t.lineTo(a-10,r-56),t.quadraticCurveTo(a,r-62,a+10,r-56),t.lineTo(a+13,r-22),t.closePath(),t.fill(),t.fillStyle="rgba(255,214,140,0.35)",
t.fillRect(a+8,r-54,3,30),t.fillStyle="rgba(20,12,4,0.55)",t.fillRect(a-11,r-36,22,3.5),t.strokeStyle=o.coat,t.lineWidth=6,t.lineCap="round",t.beginPath(),t.moveTo(a-10,r-52),
t.lineTo(a-16,r-34),t.stroke(),t.beginPath(),t.moveTo(a+10,r-52),t.lineTo(a+19,r-42),t.stroke(),t.save(),t.translate(a+24,r-44),t.scale(1.9,1.9),N(t,l,0,0,e.gold),t.restore(),
t.fillStyle=o.skin,t.beginPath(),t.arc(a,r-66,9.5,0,2*Math.PI),t.fill(),t.fillStyle="#241505",t.beginPath(),t.arc(a-3.2,r-67,1.3,0,2*Math.PI),t.arc(a+3.2,r-67,1.3,0,2*Math.PI),
t.fill(),t.strokeStyle="rgba(36,21,5,0.7)",t.lineWidth=1.2,t.beginPath(),t.arc(a,r-62.5,3,.25,Math.PI-.25),t.stroke(),t.fillStyle="#33240f","cap"===o.hat?(t.beginPath(),
t.arc(a,r-70,10,Math.PI,0),t.fill(),t.fillRect(a+2,r-71.5,12,2.6)):"bonnet"===o.hat?(t.beginPath(),t.arc(a,r-68,11.5,.95*Math.PI,2.05*Math.PI),t.lineTo(a+10,r-58),
t.lineTo(a-10,r-58),t.closePath(),t.fill()):"hood"===o.hat?(t.strokeStyle=o.coat,t.lineWidth=5,t.beginPath(),t.arc(a,r-66,12,.85*Math.PI,2.15*Math.PI),t.stroke()):(t.beginPath(),
t.arc(a,r-69,9.5,1.05*Math.PI,1.95*Math.PI),t.lineTo(a+9,r-68),t.lineTo(a-9,r-68),t.closePath(),t.fill()),t.restore()}export function endOverlay(r){return(n,i,c)=>{
const S=c.rules,T=S.meta,R=E(T.career),h=R.marksGot-T.marksSpent;if(l.landscape){
const l=S.drainLog[0],E=S.drainLog.reduce((e,t)=>e+t.banked,0),A=S.drainLog.reduce((e,t)=>e+t.kept,0),g=S.drainLog.reduce((e,t)=>e+t.wordBonus,0),m=S.drainLog.reduce((e,t)=>e+t.drifted,0)
;if(l){const t=`BALL ${l.ball} · ${l.tier} TIDE · ${l.where}`;n.font=`700 13px ${o}`;const a=n.measureText(t).width+28,r="rgba(36,21,5,0.88)";n.fillStyle=r
;const c=[190-a/2,498,a,34];n.fillRect(...c),n.strokeStyle=e.gold,n.lineWidth=1.5,n.strokeRect(...c);const s=[190,515];i(t,s[0],s[1],13,e.cream,"center",700)}
i("PLAY AGAIN — TAP OR PRESS SPACE",190,576,12.5,e.cyan,"center",800);const I=388,N=512;b(n,I,84,N,578),P(n,I+16,62,I+N-16,7,.75);const C=I+20
;i("THE PASSENGER MANIFEST",C,116,27,e.gold,"left",800),i("12 souls booked on the last ferry · 4 pieces each",C,140,12.5,e.cream,"left",600),
i("EVERY PIECE CARRIES ITS MARKS —",C,158,11,e.muted,"left",700),n.font=`700 11px ${o}`;const p=n.measureText("EVERY PIECE CARRIES ITS MARKS — ").width
;i(`${R.marksTotal} IN ALL`,C+p,158,11,e.gold,"left",800),R.categories.forEach((t,o)=>{const l=k[o],a=C+o%4*118,r=174+98*Math.floor(o/4),i=[a+34,r+80];M(n,l,t.name,i[0],i[1]),
t.pieces.forEach((t,o)=>{const l=a+82,i=r+8+17*o;t.got?(n.fillStyle=e.gold,n.fillRect(l,i,13,13)):(n.strokeStyle="rgba(167,154,133,0.75)",n.lineWidth=1.4,n.strokeRect(l,i,13,13))})
}),R.categories.forEach((t,o)=>{const l=C+o%4*118,a=174+98*Math.floor(o/4);i(k[o].role,l+2,a+93,10.5,e.gold,"left",800)})
;const H=R.categories.flatMap((e,t)=>e.pieces.filter(e=>e.got).map(o=>({...o,cat:e,soul:k[t]
}))).sort((e,t)=>t.need-e.need).filter((e,t,o)=>o.findIndex(t=>t.cat===e.cat)===t).slice(0,2);i("LOADED SO FAR",C,480,12,e.gold,"left",800),H.forEach((t,o)=>{const l=497+30*o
;i(`${t.soul.name} · ${t.soul.role.toLowerCase()} — ${t.name}`,C,l,11.5,e.cream,"left",700),
i(`loaded by ${t.cat.sources.join(" + ").toLowerCase()} · ${t.cat.hits} hits · ${t.marks} marks`,C,l+15,10.5,e.muted,"left",600)}),
i("THE TABLE, NUMBERED — SHOTS × HITS · POINTS",C,556,11,e.gold,"left",800),a.forEach((o,l)=>{const a=C+246*Math.floor(l/7),r=571+l%7*13;i(`${l+1}`,a,r,10,e.gold,"left",800),
i(`${o} ×${D(S,o)}`,a+22,r,10,e.cream,"left",600);const n=S.shotPoints[o],c=n?t(n):"—";i(c,a+226,r,10,e.muted,"right",700)});const B=908,F=348;b(n,B,84,F,578),
P(n,B+16,62,B+F-16,7,.75);const G=B+16,v=B+F-16,W=B+F/2;i("EMBERTIDE",W,114,30,e.gold,"center",800),i("T H E · T I D E · R U N S · M O L T E N",W,136,10,e.muted,"center",700),
i("Lit shots fill the tide. The gate pours gold.",W,154,11.5,e.cream,"center",600);const K=r.find(e=>!e.you)||{name:"CAPT. AURELIA VOSS",score:S.best
},U=S.score-K.score,Y=U>=0?`AHEAD OF ${K.name}`:`BEHIND ${K.name}`,x=t(Math.abs(U));$(n,G,168,v-G,116);const w=3.1,V=u(x)*w*1.1,j=y(n,Y,11,800,v-G-V-34)
;i(Y,G+12,188,j,"#ffb340","left",800),O(n,x,v-12-V/2,188,w,1.1);const q=t(S.score),_=Math.min(7.6,(v-G-24)/(1.18*u(q)));O(n,q,W,232,_,1.18),
i("GAME OVER",W,270,12,"#ffb340","center",800),[["BALL",`${S.ballNumber} OF 3`],["NIGHT",`${T.night} OF 5`],["GRADE",L(S)]].forEach(([t,o],l)=>{const a=G+(v-G)*(l+.5)/3
;i(t,a,302,10,e.muted,"center",700),i(o,a,320,15,e.cream,"center",800)
}),[[`${R.piecesGot} OF ${R.piecesTotal}`,"PIECES LOADED"],[`${R.marksGot} OF ${R.marksTotal}`,"MARKS STAMPED"],[`${T.passengersTonight}`,"PASSENGERS TONIGHT"],[`${t(T.passengersTotal)}`,"SOULS ALL NIGHTS"]].forEach(([t,o],l)=>{
const a=G+l%2*162,r=334+66*Math.floor(l/2);n.fillStyle=d,n.fillRect(a,r,154,58),n.strokeStyle=e.gold,n.lineWidth=1.5,n.strokeRect(a,r,154,58),i(t,a+77,r+24,23,e.gold,"center",800),
i(o,a+77,r+45,9.5,e.muted,"center",700)});const J=(e,o,l,a,r,n)=>{i(e,G,l,r,a,"left",n),i(t(o),v,l,r,a,"right",700)};J("BANKED BY FERRY RAMP",E,478,e.cream,11.5,600),
J("+ KEPT FROM HOLDS (10%)",A,496,e.cream,11.5,600),J("+ TIDE WORD BONUSES",g,514,e.cream,11.5,600),J("= THE FINAL SCORE",S.score,534,e.gold,13.5,800),
n.fillStyle="rgba(120,30,28,0.55)",n.fillRect(G,546,v-G,26),n.strokeStyle=e.red,n.lineWidth=1.5,n.strokeRect(G,546,v-G,26),
i(`DRIFTED AWAY — ${t(m)} LOST TO THE DRAINS`,W,559,11,e.cream,"center",800),
i(`THE EMBER LEDGER — BALANCE ${h} MK · NIGHT TARGET ${t(f(T.night))}`,G,590,y(n,`THE EMBER LEDGER — BALANCE ${h} MK · NIGHT TARGET ${t(f(T.night))}`,10.5,800,v-G),e.gold,"left",800)
;const X=s.map(e=>T.upgrades[e.id]?`${e.name} OWNED`:`${e.name} ${e.cost} MK`).join(" · ");i(X,G,606,y(n,X,10,600,v-G),e.muted,"left",600)
;const Q=r.slice(0,3).map((e,o)=>`${o+1} ${e.name} ${t(e.score)}`).join(" · ");if(i(`TOP EMBERMASTERS — ${Q}`,G,630,y(n,`TOP EMBERMASTERS — ${Q}`,10,700,v-G),e.cream,"left",700),
i(`PEAK TIDE ${Math.round(S.tidePeak)}% · TIDE WORDS x${S.missions.tideWords} · MULTIBALLS ${S.missions.multiballs} · JACKPOTS ${S.missions.jackpots}`,G,646,y(n,`PEAK TIDE ${Math.round(S.tidePeak)}% · TIDE WORDS x${S.missions.tideWords} · MULTIBALLS ${S.missions.multiballs} · JACKPOTS ${S.missions.jackpots}`,10,600,v-G),e.muted,"left",600),
c.__badges)for(const t of c.__badges)n.beginPath(),n.arc(t.x,t.y,15,0,2*Math.PI),n.fillStyle="rgba(255,210,87,0.22)",n.fill(),n.beginPath(),n.arc(t.x,t.y,11.5,0,2*Math.PI),
n.fillStyle="#241505",n.fill(),n.strokeStyle=e.gold,n.lineWidth=2.6,n.stroke(),i(`${t.n}`,t.x,t.y+.5,11,e.gold,"center",800);return}n.fillStyle="rgba(20,14,8,0.6)",
n.fillRect(0,56,720,1174),b(n,36,96,648,1088),i("FINAL SCORE",360,140,15,e.muted,"center",700),i(t(S.score),360,182,52,e.gold,"center",800),
i(`PEAK TIDE ${Math.round(S.tidePeak)}% · TIDE WORDS x${S.missions.tideWords} · MULTIBALLS ${S.missions.multiballs} · JACKPOTS ${S.missions.jackpots}`,360,218,12.5,e.cream,"center",700)
;const A=f(T.night),g=`EMBER NIGHT ${T.night} OF 5 — TARGET ${t(A)}`,I=T.pendingAdvance?`${g} MET · NIGHT ${T.night+1} BEGINS NEXT GAME`:`${g} · BANKED ${t(S.score)}`
;i(I,360,246,12,e.gold,"center",700),
i(`CARGO ${R.piecesGot}/${R.piecesTotal} PIECES · ${R.marksGot}/${R.marksTotal} MARKS · PASSENGERS TONIGHT ${T.passengersTonight} · ALL NIGHTS ${t(T.passengersTotal)}`,360,270,12,e.cream,"center",700),
i("POINTS BY SHOT",64,306,14,e.gold,"left",800);const N=Object.entries(S.shotPoints).sort((e,t)=>t[1]-e[1]).slice(0,5),C=N.length?N[0][1]:1;N.forEach(([o,l],a)=>{const r=336+30*a
;i(o,64,r,13,e.cream,"left",600),n.fillStyle="rgba(255,210,87,0.25)",n.fillRect(210,r-8,300,16),n.fillStyle=e.gold,n.fillRect(210,r-8,l/C*300,16),
i(t(l),656,r,13,e.cream,"right",700)}),i("EVERY DRAIN — NEWEST FIRST",64,500,14,e.gold,"left",800),S.drainLog.slice(0,3).forEach((o,l)=>{
const a=528+26*l,r=o.wordBonus>0?` · WORD +${t(o.wordBonus)}`:""
;i(`BALL ${o.ball} · ${o.order} · ${o.tier} · BANKED ${t(o.banked)} · KEPT ${t(o.kept)} · DRIFTED ${t(o.drifted)}${r}`,64,a,11.5,0===l?e.cream:e.muted,"left",600)}),
i("TOP 5 EMBERMASTERS",64,614,14,e.gold,"left",800),r.forEach((o,l)=>{const a=642+30*l;i(`${l+1}. ${o.name}`,64,a,15,o.you?e.gold:e.cream,"left",o.you?800:600),
i(t(o.score),656,a,15,o.you?e.gold:e.cream,"right",700)}),i("TABLE MANIFEST — NAMED SHOTS × TIMES HIT",64,796,14,e.gold,"left",800),
m(a.map(e=>`${e} x${D(S,e)}`).join(" · "),58).forEach((t,o)=>i(t,64,816+20*o,12,e.muted,"left",600)),i(`THE EMBER LEDGER — MARKS BALANCE ${h}`,64,916,14,e.gold,"left",800),
s.forEach((t,o)=>{const l=944+28*o,a=T.upgrades[t.id],r=a?"OWNED":h>=t.cost?`PRESS ${4+o} OR TAP TO BUY`:t.cost-h+" MARKS SHORT"
;i(`${t.name} — ${t.desc} · ${t.cost} MARKS · ${r}`,64,l,12,a?e.muted:e.cream,"left",600)}),
i("SCORES ARE KEPT ON THIS DEVICE — TOP THE BOARD TO BE EMBERMASTER",360,1040,12,e.muted,"center"),i("PLAY AGAIN — TAP OR PRESS SPACE",360,1086,17,e.cyan,"center",800)}}
export function slimManifestOverlay(o){return(l,a,r)=>{const n=r.rules,i=n.meta,c=E(i.career),s=n.lastFerry&&n.lastFerry.result?n.lastFerry.result.aboard:9;!function(t,o,l){
const a=24,r=340;t.save(),t.beginPath(),t.rect(a,84,r,578),t.clip();const n=t.createLinearGradient(0,84,0,414);n.addColorStop(0,"#0d0630"),n.addColorStop(1,"#241259"),
t.fillStyle=n,t.fillRect(a,84,r,330),t.fillStyle="rgba(10,24,38,0.9)";const i=[[0,120,34],[40,84,26],[72,140,30],[250,96,28],[284,132,32],[318,78,22]]
;i.forEach(([e,o,l])=>t.fillRect(a+e,414-o,l,o)),t.fillStyle="rgba(255,211,107,0.35)",i.forEach(([e,o],l)=>{for(let r=0;r<4;r+=1)t.fillRect(a+e+6+r%2*12,414-o+14+22*r+l%3*5,5,7)})
;const c=t.createLinearGradient(0,414,0,662);c.addColorStop(0,"#3a1c86"),c.addColorStop(.35,"#241259"),c.addColorStop(1,"#12083a"),t.fillStyle=c,t.fillRect(a,414,r,248),
t.strokeStyle="rgba(255,211,107,0.55)",t.lineWidth=2;for(let e=0;e<7;e+=1){const o=436+30*e;t.beginPath();for(let l=0;l<=r;l+=16){const r=o+3*Math.sin((l+37*e)/26)
;0===l?t.moveTo(a+l,r):t.lineTo(a+l,r)}t.stroke()}t.strokeStyle="rgba(255,241,194,0.6)",t.lineWidth=2.5;for(let e=0;e<3;e+=1)t.beginPath(),
t.ellipse(100-26*e,448+7*e,34+20*e,6+3*e,0,.15*Math.PI,.95*Math.PI),t.stroke();t.fillStyle="#1d130b",t.beginPath(),t.moveTo(84,406),t.lineTo(270,406),t.lineTo(310,428),
t.lineTo(276,444),t.lineTo(108,444),t.lineTo(84,426),t.closePath(),t.fill(),t.strokeStyle="#FF7A2E",t.lineWidth=3,t.beginPath(),t.moveTo(96,438),t.lineTo(288,434),t.stroke(),
t.fillStyle="#2c1c10",t.fillRect(114,362,132,46),t.fillStyle="#3a2618",t.fillRect(108,354,144,10),t.fillStyle="#FFD36B";for(let e=0;e<6;e+=1)t.fillRect(124+21*e,372,13,18)
;t.fillStyle="#1d130b",t.fillRect(184,318,22,40),t.fillStyle="#FF7A2E",t.fillRect(184,318,22,8),t.fillStyle="rgba(220,225,230,0.5)",
[[-22,-138,13],[-48,-150,17],[-80,-160,21],[-116,-168,25]].forEach(([e,o,l])=>{t.beginPath(),t.arc(192+e,440+o,l,0,2*Math.PI),t.fill()}),t.fillStyle="#0b0f14",
t.strokeStyle="rgba(255,211,107,0.85)",t.lineWidth=1.2;for(let e=0;e<l;e+=1){const o=128+16*e,l=406;t.beginPath(),t.arc(o,l-26,6,0,2*Math.PI),t.fill(),t.stroke(),
t.fillRect(o-5,l-20,10,20),t.strokeRect(o-5,l-20,10,20)}t.fillStyle="rgba(8,20,32,0.88)",t.fillRect(a,588,r,74),
o(`THE LAST FERRY SAILS — ${l} OF 12 ABOARD`,194,618,15,"#FFD36B","center",800),o("PLAY AGAIN · SPACE",194,644,13,e.cyan,"center",800),t.restore(),t.strokeStyle=e.gold,
t.lineWidth=2,t.strokeRect(a,84,r,578)}(l,a,s);if(b(l,388,84,512,578),P(l,404,62,884,7,.75),a("THE PASSENGER MANIFEST",408,122,34,e.gold,"left",800),
a("12 souls booked on the last ferry · 4 pieces each",408,152,15,e.cream,"left",600),c.categories.forEach((t,o)=>{const r=k[o],i=408+o%4*118,c=172+160*Math.floor(o/4),s=n.lastFerry
;s&&s.result&&!s.aboard.includes(o)&&(l.globalAlpha=.5),M(l,r,t.name,i+30,c+112,1.5),l.globalAlpha=1,t.pieces.forEach((t,o)=>{const a=i+94,r=c+12+24*o;t.got?(l.fillStyle=e.gold,
l.fillRect(a,r,17,17)):(l.strokeStyle="rgba(167,154,133,0.75)",l.lineWidth=1.6,l.strokeRect(a,r,17,17))}),a(r.name,i+2,c+130,14,e.cream,"left",800),
a(r.role,i+2,c+149,12,e.gold,"left",700);const E=n.lastFerry;E&&E.result&&E.aboard.includes(o)&&(l.save(),l.translate(i+86,c+14),l.rotate(-.22),l.strokeStyle="#3FE0C5",
l.lineWidth=1.6,l.strokeRect(-17,-6,34,12),a("SAILED",0,.5,7,"#3FE0C5","center",800),l.restore())}),n.lastFerry&&n.lastFerry.result){
const e=n.lastFerry.result,o=l.createLinearGradient(402,0,886,0);o.addColorStop(0,"#8f1206"),o.addColorStop(.5,"#c92408"),o.addColorStop(1,"#8f1206"),l.fillStyle=o,l.beginPath(),
l.roundRect(402,604,484,48,9),l.fill(),l.strokeStyle="#FFD36B",l.lineWidth=2.5,l.stroke();const r=`${e.aboard} OF 12 SAILED — BONUS +${t(e.bonus)}`
;a(r,644,628,25,"#FFF6E0","center",800)}b(l,908,84,348,578),P(l,924,62,1240,7,.75);const f=924,S=1082;a("EMBERTIDE",S,120,38,e.gold,"center",800),
a("Lit shots fill the tide. The gate pours gold.",S,148,13,e.cream,"center",600);const T=o.find(e=>!e.you)||{name:"CAPT. AURELIA VOSS",score:n.best
},R=n.score-T.score,h=R>=0?`AHEAD OF ${T.name}`:`BEHIND ${T.name}`,A=t(Math.abs(R));$(l,f,164,316,152);const g=3.8*u(A)*1.1,m=y(l,h,13,800,316-g-34)
;a(h,936,190,m,"#ffb340","left",800),O(l,A,1228-g/2,190,3.8,1.1);const I=t(n.score),N=Math.min(9.2,292/(1.18*u(I)));O(l,I,S,244,N,1.18),
a("GAME OVER",S,292,15,"#ffb340","center",800),[["BALL",`${n.ballNumber} OF 3`],["NIGHT",`${i.night} OF 5`],["GRADE",L(n)]].forEach(([t,o],l)=>{const r=f+316*(l+.5)/3
;a(t,r,338,12,e.muted,"center",700),a(o,r,360,18,e.cream,"center",800)
}),[[`${c.piecesGot}/${c.piecesTotal}`,"PIECES LOADED"],[`${c.marksGot} OF ${c.marksTotal}`,"MARKS STAMPED"],[`${i.passengersTonight}`,"PASSENGERS TONIGHT"],[`${t(i.passengersTotal)}`,"SOULS ALL NIGHTS"]].forEach(([t,o],r)=>{
const n=f+r%2*162,i=386+104*Math.floor(r/2);l.fillStyle=d,l.fillRect(n,i,154,92),l.strokeStyle=e.gold,l.lineWidth=1.5,l.strokeRect(n,i,154,92),
a(t,n+77,i+36,32,e.gold,"center",800),a(o,n+77,i+68,12,e.muted,"center",700)})
;const D=e=>e.toLowerCase().replace(/\b\w/g,e=>e.toUpperCase()),C=k.findIndex((e,t)=>!(n.lastFerry&&n.lastFerry.aboard.includes(t))),p=[null!=n.tideFullAt?`Night ${i.night}. The tide ran molten at ${H=n.tideFullAt,
`${Math.floor(H/60)}:${String(Math.floor(H%60)).padStart(2,"0")}`}.`:`Night ${i.night}. The tide never ran molten.`,C>=0?`${D(k[C].name)} missed the gangway by a breath.`:"Every soul made the gangway.",R>=0?`${D(T.name)} left ${t(R)} behind.`:`${D(T.name)} finished ${t(-R)} ahead.`]
;var H;l.fillStyle=d,l.fillRect(f,588,316,66),l.strokeStyle=e.gold,l.lineWidth=1.5,l.strokeRect(f,588,316,66),a("CAPTAIN'S LOG",936,602,11.5,e.gold,"left",800),p.forEach((t,o)=>{
a(t,936,619+15*o,11.5,e.cream,"left",600)})}}function N(e,t,o,l,a="#3a2812"){switch(e.save(),e.translate(o,l),e.strokeStyle=a,e.fillStyle=a,e.lineWidth=1.6,e.beginPath(),t){
case"TEA CRATES":e.strokeRect(-6,-5,12,10),e.moveTo(-6,-5),e.lineTo(6,5),e.moveTo(6,-5),e.lineTo(-6,5),e.stroke();break;case"ROPE COILS":e.arc(0,0,6,0,2*Math.PI),e.stroke(),
e.beginPath(),e.arc(0,0,3.2,0,2*Math.PI),e.stroke();break;case"LAMP OIL":e.moveTo(-3,-7),e.lineTo(3,-7),e.lineTo(5,2),e.lineTo(-5,2),e.closePath(),e.stroke(),e.beginPath(),
e.moveTo(-5,5.5),e.lineTo(5,5.5),e.stroke(),e.beginPath(),e.arc(0,-1,1.4,0,2*Math.PI),e.fill();break;case"CHART TUBES":e.strokeRect(-8,-3,11,6),e.beginPath(),
e.arc(4.5,0,3,0,2*Math.PI),e.stroke(),e.beginPath(),e.arc(4.5,0,1,0,2*Math.PI),e.fill();break;case"FERRY BELLS":e.moveTo(-5,4),e.quadraticCurveTo(-5,-4,0,-5.5),
e.quadraticCurveTo(5,-4,5,4),e.lineTo(6.5,6),e.lineTo(-6.5,6),e.closePath(),e.stroke(),e.beginPath(),e.arc(0,6,1.3,0,2*Math.PI),e.fill();break;case"SAILCLOTH":e.moveTo(0,-7),
e.lineTo(6,5),e.lineTo(0,5),e.closePath(),e.fill(),e.beginPath(),e.moveTo(-1.5,5),e.lineTo(-6,5),e.lineTo(-1.5,-3),e.stroke();break;case"BRINE BARRELS":e.moveTo(-5,-6),
e.lineTo(5,-6),e.quadraticCurveTo(8,0,5,6),e.lineTo(-5,6),e.quadraticCurveTo(-8,0,-5,-6),e.stroke(),e.beginPath(),e.moveTo(-6.8,-2),e.lineTo(6.8,-2),e.moveTo(-6.8,2),
e.lineTo(6.8,2),e.stroke();break;case"COMPASS PARTS":e.arc(0,0,6.5,0,2*Math.PI),e.stroke(),e.beginPath(),e.moveTo(0,-4.5),e.lineTo(2,0),e.lineTo(0,4.5),e.lineTo(-2,0),
e.closePath(),e.fill();break;case"ANCHOR CHAIN":e.moveTo(0,-4),e.lineTo(0,6),e.moveTo(-4,-1.5),e.lineTo(4,-1.5),e.moveTo(-6,1),e.quadraticCurveTo(-6,7,0,7),
e.quadraticCurveTo(6,7,6,1),e.stroke(),e.beginPath(),e.arc(0,-5.5,1.8,0,2*Math.PI),e.stroke();break;case"SIGNAL FLAGS":e.moveTo(-5,-7),e.lineTo(-5,7),e.stroke(),e.beginPath(),
e.moveTo(-5,-7),e.lineTo(6,-4.5),e.lineTo(-5,-2),e.closePath(),e.fill();break;case"DRIED FISH":e.moveTo(-7,0),e.quadraticCurveTo(-2,-5,3,0),e.quadraticCurveTo(-2,5,-7,0),
e.moveTo(3,0),e.lineTo(7,-4),e.lineTo(7,4),e.closePath(),e.stroke(),e.beginPath(),e.arc(-3.5,-.5,1,0,2*Math.PI),e.fill();break;case"MAIL SACKS":e.moveTo(-4,-3),
e.quadraticCurveTo(-5.5,6,0,6),e.quadraticCurveTo(5.5,6,4,-3),e.stroke(),e.beginPath(),e.moveTo(-4,-3),e.lineTo(-5,-6.5),e.moveTo(4,-3),e.lineTo(5,-6.5),e.moveTo(-4.5,-3),
e.lineTo(4.5,-3),e.stroke();break;default:e.strokeRect(-5,-5,10,10)}e.restore()}export function manifestOverlay(){return(o,a,r)=>{const n=r.rules.meta,i=E(n.career)
;if(l.landscape){o.fillStyle=T,o.fillRect(0,56,1280,614);const l=64,r=84,c=1152,s=572;o.fillStyle="rgba(0,0,0,0.35)",o.fillRect(l+12,r+16,c,s),o.fillStyle=e.cream,
o.fillRect(l,r,c,s),o.strokeStyle="#b98a2e",o.lineWidth=2.5,o.strokeRect(l,r,c,s),o.strokeStyle="rgba(125,95,30,0.55)",o.lineWidth=1,o.strokeRect(l+8,r+8,c-16,s-16),
o.strokeStyle="#b98a2e",o.lineWidth=4;for(const[e,t,a,n]of[[l+5,r+5,1,1],[l+c-5,r+5,-1,1],[l+5,r+s-5,1,-1],[l+c-5,r+s-5,-1,-1]])o.beginPath(),o.moveTo(e+26*a,t),o.lineTo(e,t),
o.lineTo(e,t+26*n),o.stroke();const E="#3a2812",f="#6b5b3e",S="#a08c5f",d="#7d5f1e";a("CARGO MANIFEST",640,r+40,28,E,"center",800),
a("EVERY PIECE IS LOADED BY A NAMED SHOT — THE HARBOUR KEEPS THE COUNT",640,r+64,10.5,f,"center",700),
a(`PIECES ${i.piecesGot}/${i.piecesTotal} · MARKS ${i.marksGot}/${i.marksTotal} · FERRY PASSENGERS ${t(n.passengersTotal)} · NIGHT ${n.night} OF 5`,640,r+90,13,d,"center",800)
;const A=258;return void i.categories.forEach((e,t)=>{const n=l+30+t%4*(A+20),i=r+122+146*Math.floor(t/4);N(o,e.name,n+8,i-5),a(e.name,n+22,i,12.5,E,"left",800),
a(`${e.got}/4`,n+A,i,12.5,d,"right",800),a(`VIA ${e.sources.join(" + ")} · ${e.hits} HITS`,n,i+18,8.5,f,"left",600),o.fillStyle="#ddcda6",o.fillRect(n,i+26,A,9),
o.fillStyle=4===e.got?R:h,o.fillRect(n,i+26,A*(e.got/4),9),e.pieces.forEach((e,t)=>{const o=i+52+21*t;a(`${e.got?"■":"□"} ${e.name}`,n,o,11,e.got?"#2a2118":S,"left",600),
a(e.got?`${e.marks} MK`:`NEEDS ${e.need}`,n+A,o,9.5,e.got?d:S,"right",600)})})}o.fillStyle=T,o.fillRect(0,56,720,1174);const c=1074;o.fillStyle="rgba(0,0,0,0.35)",
o.fillRect(91,120,562,c),o.fillStyle=e.cream,o.fillRect(79,104,562,c),o.strokeStyle="#b98a2e",o.lineWidth=2.5,o.strokeRect(79,104,562,c),o.strokeStyle="rgba(125,95,30,0.55)",
o.lineWidth=1,o.strokeRect(87,112,546,1058),o.strokeStyle="#b98a2e",o.lineWidth=4;for(const[e,t,l,a]of[[84,109,1,1],[636,109,-1,1],[84,1173,1,-1],[636,1173,-1,-1]])o.beginPath(),
o.moveTo(e+26*l,t),o.lineTo(e,t),o.lineTo(e,t+26*a),o.stroke();const s="#3a2812",f="#6b5b3e",S="#a08c5f",d="#7d5f1e";a("CARGO MANIFEST",360,146,30,s,"center",800),
a("EVERY PIECE IS LOADED BY A NAMED SHOT — THE HARBOUR KEEPS THE COUNT",360,172,10.5,f,"center",700),
a(`PIECES ${i.piecesGot}/${i.piecesTotal} · MARKS ${i.marksGot}/${i.marksTotal} · FERRY PASSENGERS ${t(n.passengersTotal)} · NIGHT ${n.night} OF 5`,360,198,13.5,d,"center",800)
;const A=[101,381],g=258;i.categories.forEach((e,t)=>{const l=A[t%2],r=232+156*Math.floor(t/2);N(o,e.name,l+8,r-5),a(e.name,l+22,r,13,s,"left",800),
a(`${e.got}/4`,l+g,r,13,d,"right",800),a(`VIA ${e.sources.join(" + ")} · ${e.hits} HITS`,l,r+19,9,f,"left",600),o.fillStyle="#ddcda6",o.fillRect(l,r+27,g,10),
o.fillStyle=4===e.got?R:h,o.fillRect(l,r+27,g*(e.got/4),10),e.pieces.forEach((e,t)=>{const o=r+56+23*t;a(`${e.got?"■":"□"} ${e.name}`,l,o,11.5,e.got?"#2a2118":S,"left",600),
a(e.got?`${e.marks} MK`:`NEEDS ${e.need}`,l+g,o,10,e.got?d:S,"right",600)})})}}function D(e,t){
return"T-LANE"===t?e.shotCounts["T-LANE"]||0:"WHARF INLANES"===t?e.shotCounts["WHARF INLANES"]||0:"BUOY BUMPERS"===t?e.shotCounts["BUOY BUMPERS"]||0:"PROPELLER"===t?e.shotCounts.PROPELLER||0:"HARBOUR WALL"===t?e.shotCounts["HARBOUR WALL"]||0:e.shotCounts[t]||0
}
