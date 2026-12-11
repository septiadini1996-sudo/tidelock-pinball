import{bunting,fitSize,glyphW,lampDigits,plaque}from"./bunting-lamp-digits.js";
import{E,box,d,e,t}from"./cover-and-panel-ink.js";
import{k,passenger}from"./quay-passengers.js";
import{rank}from"./result-ledger.js";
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
t.lineWidth=2,t.strokeRect(a,84,r,578)}(l,a,s);if(box(l,388,84,512,578),bunting(l,404,62,884,7,.75),a("THE PASSENGER MANIFEST",408,122,34,e.gold,"left",800),
a("12 souls booked on the last ferry · 4 pieces each",408,152,15,e.cream,"left",600),c.categories.forEach((t,o)=>{const r=k[o],i=408+o%4*118,c=172+160*Math.floor(o/4),s=n.lastFerry
;s&&s.result&&!s.aboard.includes(o)&&(l.globalAlpha=.5),passenger(l,r,t.name,i+30,c+112,1.5),l.globalAlpha=1,t.pieces.forEach((t,o)=>{const a=i+94,r=c+12+24*o;t.got?(l.fillStyle=e.gold,
l.fillRect(a,r,17,17)):(l.strokeStyle="rgba(167,154,133,0.75)",l.lineWidth=1.6,l.strokeRect(a,r,17,17))}),a(r.name,i+2,c+130,14,e.cream,"left",800),
a(r.role,i+2,c+149,12,e.gold,"left",700);const E=n.lastFerry;E&&E.result&&E.aboard.includes(o)&&(l.save(),l.translate(i+86,c+14),l.rotate(-.22),l.strokeStyle="#3FE0C5",
l.lineWidth=1.6,l.strokeRect(-17,-6,34,12),a("SAILED",0,.5,7,"#3FE0C5","center",800),l.restore())}),n.lastFerry&&n.lastFerry.result){
const e=n.lastFerry.result,o=l.createLinearGradient(402,0,886,0);o.addColorStop(0,"#8f1206"),o.addColorStop(.5,"#c92408"),o.addColorStop(1,"#8f1206"),l.fillStyle=o,l.beginPath(),
l.roundRect(396,598,496,56,9),l.fill(),l.strokeStyle="#FFD36B",l.lineWidth=2.5,l.stroke();const r=`${e.aboard}/12 SAILED — BONUS +${t(e.bonus)}`
;a(r,644,627,fitSize(l,r,36,800,472),"#FFF6E0","center",800)}box(l,908,84,348,578),bunting(l,924,62,1240,7,.75);const f=924,S=1082;a("EMBERTIDE",S,120,38,e.gold,"center",800),
a("Lit shots fill the tide. The gate pours gold.",S,148,13,e.cream,"center",600);const T=o.find(e=>!e.you)||{name:"CAPT. AURELIA VOSS",score:n.best
},R=n.score-T.score,h=R>=0?`AHEAD OF ${T.name}`:`BEHIND ${T.name}`,A=t(Math.abs(R));plaque(l,f,164,316,152);const g=3.8*glyphW(A)*1.1,m=fitSize(l,h,13,800,316-g-34)
;a(h,936,190,m,"#ffb340","left",800),lampDigits(l,A,1228-g/2,190,3.8,1.1);const I=t(n.score),N=Math.min(9.2,292/(1.18*glyphW(I)));lampDigits(l,I,S,244,N,1.18),
a("GAME OVER",S,292,15,"#ffb340","center",800),[["BALL",`${n.ballNumber} OF 3`],["NIGHT",`${i.night} OF 5`],["GRADE",rank(n)]].forEach(([t,o],l)=>{const r=f+316*(l+.5)/3
;a(t,r,338,12,e.muted,"center",700),a(o,r,360,18,e.cream,"center",800)
}),[[`${c.piecesGot}/${c.piecesTotal}`,"PIECES LOADED"],[`${c.marksGot} OF ${c.marksTotal}`,"MARKS STAMPED"],[`${i.passengersTonight}`,"PASSENGERS TONIGHT"],[`${t(i.passengersTotal)}`,"SOULS ALL NIGHTS"]].forEach(([t,o],r)=>{
const n=f+r%2*162,i=386+104*Math.floor(r/2);l.fillStyle=d,l.fillRect(n,i,154,92),l.strokeStyle=e.gold,l.lineWidth=1.5,l.strokeRect(n,i,154,92),
a(t,n+77,i+36,32,e.gold,"center",800),a(o,n+77,i+68,12,e.muted,"center",700)})
;const D=e=>e.toLowerCase().replace(/\b\w/g,e=>e.toUpperCase()),C=k.findIndex((e,t)=>!(n.lastFerry&&n.lastFerry.aboard.includes(t))),p=[null!=n.tideFullAt?`Night ${i.night}. The tide ran molten at ${H=n.tideFullAt,
`${Math.floor(H/60)}:${String(Math.floor(H%60)).padStart(2,"0")}`}.`:`Night ${i.night}. The tide never ran molten.`,C>=0?`${D(k[C].name)} missed the gangway by a breath.`:"Every soul made the gangway.",R>=0?`${D(T.name)} left ${t(R)} behind.`:`${D(T.name)} finished ${t(-R)} ahead.`]
;var H;l.fillStyle=d,l.fillRect(f,588,316,66),l.strokeStyle=e.gold,l.lineWidth=1.5,l.strokeRect(f,588,316,66),a("CAPTAIN'S LOG",936,602,11.5,e.gold,"left",800),p.forEach((t,o)=>{
a(t,936,619+15*o,11.5,e.cream,"left",600)})}}
