import{bunting,fitSize,glyphW,lampDigits,plaque}from"./bunting-lamp-digits.js";
import{D}from"./cargo-manifest.js";
import{E,a,box,d,e,f,l,o,s,t,wrap}from"./cover-and-panel-ink.js";
import{k,passenger}from"./quay-passengers.js";
export const LEDGER_ROWS=s.map((e,t)=>({id:e.id,y0:931+28*t,y1:957+28*t}));
export function rank(e){
return e.score>=e.best?"EMBERMASTER":e.score>=.85*e.best?"LEGEND":e.score>=.7*e.best?"CAPTAIN":e.score>=.5*e.best?"FIRST MATE":"DECKHAND"}
export function endOverlay(r){return(n,i,c)=>{
const S=c.rules,T=S.meta,R=E(T.career),h=R.marksGot-T.marksSpent;if(l.landscape){
const l=S.drainLog[0],E=S.drainLog.reduce((e,t)=>e+t.banked,0),A=S.drainLog.reduce((e,t)=>e+t.kept,0),g=S.drainLog.reduce((e,t)=>e+t.wordBonus,0),m=S.drainLog.reduce((e,t)=>e+t.drifted,0)
;if(l){const t=`BALL ${l.ball} · ${l.tier} TIDE · ${l.where}`;n.font=`700 13px ${o}`;const a=n.measureText(t).width+28,r="rgba(36,21,5,0.88)";n.fillStyle=r
;const c=[190-a/2,498,a,34];n.fillRect(...c),n.strokeStyle=e.gold,n.lineWidth=1.5,n.strokeRect(...c);const s=[190,515];i(t,s[0],s[1],13,e.cream,"center",700)}
i("PLAY AGAIN — TAP OR PRESS SPACE",190,576,12.5,e.cyan,"center",800);const I=388,N=512;box(n,I,84,N,578),bunting(n,I+16,62,I+N-16,7,.75);const C=I+20
;i("THE PASSENGER MANIFEST",C,116,27,e.gold,"left",800),i("12 souls booked on the last ferry · 4 pieces each",C,140,12.5,e.cream,"left",600),
i("EVERY PIECE CARRIES ITS MARKS —",C,158,11,e.muted,"left",700),n.font=`700 11px ${o}`;const p=n.measureText("EVERY PIECE CARRIES ITS MARKS — ").width
;i(`${R.marksTotal} IN ALL`,C+p,158,11,e.gold,"left",800),R.categories.forEach((t,o)=>{const l=k[o],a=C+o%4*118,r=174+98*Math.floor(o/4),i=[a+34,r+80];passenger(n,l,t.name,i[0],i[1]),
t.pieces.forEach((t,o)=>{const l=a+82,i=r+8+17*o;t.got?(n.fillStyle=e.gold,n.fillRect(l,i,13,13)):(n.strokeStyle="rgba(167,154,133,0.75)",n.lineWidth=1.4,n.strokeRect(l,i,13,13))})
}),R.categories.forEach((t,o)=>{const l=C+o%4*118,a=174+98*Math.floor(o/4);i(k[o].role,l+2,a+93,10.5,e.gold,"left",800)})
;const H=R.categories.flatMap((e,t)=>e.pieces.filter(e=>e.got).map(o=>({...o,cat:e,soul:k[t]
}))).sort((e,t)=>t.need-e.need).filter((e,t,o)=>o.findIndex(t=>t.cat===e.cat)===t).slice(0,2);i("LOADED SO FAR",C,480,12,e.gold,"left",800),H.forEach((t,o)=>{const l=497+30*o
;i(`${t.soul.name} · ${t.soul.role.toLowerCase()} — ${t.name}`,C,l,11.5,e.cream,"left",700),
i(`loaded by ${t.cat.sources.join(" + ").toLowerCase()} · ${t.cat.hits} hits · ${t.marks} marks`,C,l+15,10.5,e.muted,"left",600)}),
i("THE TABLE, NUMBERED — SHOTS × HITS · POINTS",C,556,11,e.gold,"left",800),a.forEach((o,l)=>{const a=C+246*Math.floor(l/7),r=571+l%7*13;i(`${l+1}`,a,r,10,e.gold,"left",800),
i(`${o} ×${D(S,o)}`,a+22,r,10,e.cream,"left",600);const n=S.shotPoints[o],c=n?t(n):"—";i(c,a+226,r,10,e.muted,"right",700)});const B=908,F=348;box(n,B,84,F,578),
bunting(n,B+16,62,B+F-16,7,.75);const G=B+16,v=B+F-16,W=B+F/2;i("EMBERTIDE",W,114,30,e.gold,"center",800),i("T H E · T I D E · R U N S · M O L T E N",W,136,10,e.muted,"center",700),
i("Lit shots fill the tide. The gate pours gold.",W,154,11.5,e.cream,"center",600);const K=r.find(e=>!e.you)||{name:"CAPT. AURELIA VOSS",score:S.best
},U=S.score-K.score,Y=U>=0?`AHEAD OF ${K.name}`:`BEHIND ${K.name}`,x=t(Math.abs(U));plaque(n,G,168,v-G,116);const w=3.1,V=glyphW(x)*w*1.1,j=fitSize(n,Y,11,800,v-G-V-34)
;i(Y,G+12,188,j,"#ffb340","left",800),lampDigits(n,x,v-12-V/2,188,w,1.1);const q=t(S.score),_=Math.min(7.6,(v-G-24)/(1.18*glyphW(q)));lampDigits(n,q,W,232,_,1.18),
i("GAME OVER",W,270,12,"#ffb340","center",800),[["BALL",`${S.ballNumber} OF 3`],["NIGHT",`${T.night} OF 5`],["GRADE",rank(S)]].forEach(([t,o],l)=>{const a=G+(v-G)*(l+.5)/3
;i(t,a,302,10,e.muted,"center",700),i(o,a,320,15,e.cream,"center",800)
}),[[`${R.piecesGot} OF ${R.piecesTotal}`,"PIECES LOADED"],[`${R.marksGot} OF ${R.marksTotal}`,"MARKS STAMPED"],[`${T.passengersTonight}`,"PASSENGERS TONIGHT"],[`${t(T.passengersTotal)}`,"SOULS ALL NIGHTS"]].forEach(([t,o],l)=>{
const a=G+l%2*162,r=334+66*Math.floor(l/2);n.fillStyle=d,n.fillRect(a,r,154,58),n.strokeStyle=e.gold,n.lineWidth=1.5,n.strokeRect(a,r,154,58),i(t,a+77,r+24,23,e.gold,"center",800),
i(o,a+77,r+45,9.5,e.muted,"center",700)});const J=(e,o,l,a,r,n)=>{i(e,G,l,r,a,"left",n),i(t(o),v,l,r,a,"right",700)};J("BANKED BY FERRY RAMP",E,478,e.cream,11.5,600),
J("+ KEPT FROM HOLDS (10%)",A,496,e.cream,11.5,600),J("+ TIDE WORD BONUSES",g,514,e.cream,11.5,600),J("= THE FINAL SCORE",S.score,534,e.gold,13.5,800),
n.fillStyle="rgba(120,30,28,0.55)",n.fillRect(G,546,v-G,26),n.strokeStyle=e.red,n.lineWidth=1.5,n.strokeRect(G,546,v-G,26),
i(`DRIFTED AWAY — ${t(m)} LOST TO THE DRAINS`,W,559,11,e.cream,"center",800),
i(`THE EMBER LEDGER — BALANCE ${h} MK · NIGHT TARGET ${t(f(T.night))}`,G,590,fitSize(n,`THE EMBER LEDGER — BALANCE ${h} MK · NIGHT TARGET ${t(f(T.night))}`,10.5,800,v-G),e.gold,"left",800)
;const X=s.map(e=>T.upgrades[e.id]?`${e.name} OWNED`:`${e.name} ${e.cost} MK`).join(" · ");i(X,G,606,fitSize(n,X,10,600,v-G),e.muted,"left",600)
;const Q=r.slice(0,3).map((e,o)=>`${o+1} ${e.name} ${t(e.score)}`).join(" · ");if(i(`TOP EMBERMASTERS — ${Q}`,G,630,fitSize(n,`TOP EMBERMASTERS — ${Q}`,10,700,v-G),e.cream,"left",700),
i(`PEAK TIDE ${Math.round(S.tidePeak)}% · TIDE WORDS x${S.missions.tideWords} · MULTIBALLS ${S.missions.multiballs} · JACKPOTS ${S.missions.jackpots}`,G,646,fitSize(n,`PEAK TIDE ${Math.round(S.tidePeak)}% · TIDE WORDS x${S.missions.tideWords} · MULTIBALLS ${S.missions.multiballs} · JACKPOTS ${S.missions.jackpots}`,10,600,v-G),e.muted,"left",600),
c.__badges)for(const t of c.__badges)n.beginPath(),n.arc(t.x,t.y,15,0,2*Math.PI),n.fillStyle="rgba(255,210,87,0.22)",n.fill(),n.beginPath(),n.arc(t.x,t.y,11.5,0,2*Math.PI),
n.fillStyle="#241505",n.fill(),n.strokeStyle=e.gold,n.lineWidth=2.6,n.stroke(),i(`${t.n}`,t.x,t.y+.5,11,e.gold,"center",800);return}n.fillStyle="rgba(20,14,8,0.6)",
n.fillRect(0,56,720,1174),box(n,36,96,648,1088),i("FINAL SCORE",360,140,15,e.muted,"center",700),i(t(S.score),360,182,52,e.gold,"center",800),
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
wrap(a.map(e=>`${e} x${D(S,e)}`).join(" · "),58).forEach((t,o)=>i(t,64,816+20*o,12,e.muted,"left",600)),i(`THE EMBER LEDGER — MARKS BALANCE ${h}`,64,916,14,e.gold,"left",800),
s.forEach((t,o)=>{const l=944+28*o,a=T.upgrades[t.id],r=a?"OWNED":h>=t.cost?`PRESS ${4+o} OR TAP TO BUY`:t.cost-h+" MARKS SHORT"
;i(`${t.name} — ${t.desc} · ${t.cost} MARKS · ${r}`,64,l,12,a?e.muted:e.cream,"left",600)}),
i("SCORES ARE KEPT ON THIS DEVICE — TOP THE BOARD TO BE EMBERMASTER",360,1040,12,e.muted,"center"),i("PLAY AGAIN — TAP OR PRESS SPACE",360,1086,17,e.cyan,"center",800)}}
