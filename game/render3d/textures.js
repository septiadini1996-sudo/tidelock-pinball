// EMBERTIDE procedural textures: floor, facades, medallions.
import{DISCIPLINE_INK as l,TIDE_INK as e,disciplineRamp as t,pixelRamp as i,tideRamp as a}from"../render/tidepalette.js";function o(l,e){for(const[t,i]of e)l.addColorStop(t,i)
;return l}function r(l,e){const t=document.createElement("canvas");return t.width=l,t.height=e,[t,t.getContext("2d")]}export function makeFloorTexture(f=null,n=!1,c=!1){
const s=1024,g=1670,b=s/720,[h,y]=r(s,g);if(null!==f)return function(r,f,n,c,s,g=!1,b=!1){
const h=(b?i:g?t:a)(s),y=l=>l*c,S=l=>l*c,P=o(r.createLinearGradient(0,0,0,n),[[0,h.floorTop],[.45,h.floorMid],[1,h.floorBot]]);r.fillStyle=P,r.fillRect(0,0,f,n)
;const d=o(r.createRadialGradient(y(20),S(760),40,y(20),S(760),y(380)),[[0,h.emberCore],[.55,h.emberWash],[1,"rgba(255,122,46,0)"]]);r.fillStyle=d,r.fillRect(0,0,f,n)
;const T=o(r.createRadialGradient(y(700),S(620),40,y(700),S(620),y(440)),[[0,h.tealWash],[1,"rgba(63,224,197,0)"]]);r.fillStyle=T,r.fillRect(0,0,f,n)
;for(let l=0;l<46;l+=1)for(let e=0;e<20;e+=1){const t=54*e+(l%2?27:0),i=37*l+18;r.fillStyle=t<.42*f?h.rivetWarm:h.rivetCool,r.beginPath(),r.arc(t,i,5.2,0,2*Math.PI),r.fill(),
r.fillStyle="rgba(10,14,20,0.20)",r.beginPath(),r.arc(t,i+2.4,5.2,0,2*Math.PI),r.fill()}r.lineWidth=3,r.strokeStyle=h.scallop;for(let l=0;l<12;l+=1)for(let e=0;e<7;e+=1){
const t=170*e+(l%2?85:0),i=150*l+40;r.beginPath(),r.arc(t,i,78,.08*Math.PI,.92*Math.PI),r.stroke()}r.strokeStyle=h.goldLine,r.lineWidth=5,r.beginPath(),
r.arc(y(330),S(890),y(118),0,2*Math.PI),r.stroke(),r.lineWidth=2,r.beginPath(),r.arc(y(330),S(890),y(100),0,2*Math.PI),r.stroke(),r.beginPath(),
r.arc(y(330),S(890),y(136),0,2*Math.PI),r.stroke(),r.fillStyle=h.brownDeck,r.fillRect(y(40),S(424),y(412),S(96)),r.fillRect(y(112),S(688),y(196),S(160)),
r.fillRect(y(560),S(790),y(92),S(150)),r.fillRect(y(40),S(1096),y(206),S(70)),r.fillRect(y(474),S(1096),y(172),S(70))
;for(const[l,e,t]of[[360,700,430],[360,1020,300],[280,480,280]]){const i=r.createRadialGradient(y(l),S(e),30,y(l),S(e),y(t));i.addColorStop(0,h.poolWarm),
i.addColorStop(1,"rgba(255,211,107,0)"),r.fillStyle=i,r.fillRect(0,0,f,n)}r.fillStyle=h.tealDeep,r.fillRect(y(452),S(424),y(104),S(640)),r.fillStyle=h.tealLane
;const R=b?[495,18]:g?[486,36]:[466,76];r.fillRect(y(R[0]),S(424),y(R[1]),S(640)),r.fillStyle=h.goldLine,r.fillRect(y(452),S(424),y(5),S(640)),r.fillRect(y(551),S(424),y(5),S(640))
;const k=g?"rgba(184,137,58,0.55)":"rgba(245,234,210,0.80)";r.fillStyle=k;for(let l=0;l<4;l+=1){const e=560+120*l;r.beginPath(),r.moveTo(y(478),S(e)),r.lineTo(y(504),S(e-22)),
r.lineTo(y(530),S(e)),r.lineTo(y(530),S(e+12)),r.lineTo(y(504),S(e-8)),r.lineTo(y(478),S(e+12)),r.closePath(),r.fill()}
(b?["rgba(18,44,62,0.72)","rgba(18,44,62,0.72)","rgba(18,44,62,0.72)","rgba(22,58,74,0.72)"]:g?["rgba(74,46,18,0.55)","rgba(74,46,18,0.55)","rgba(74,46,18,0.55)","rgba(22,58,74,0.65)"]:["rgba(255,122,46,0.36)","rgba(255,160,60,0.34)","rgba(255,211,107,0.32)","rgba(63,224,197,0.36)"]).forEach((l,e)=>{
r.fillStyle=l,r.fillRect(y(44+104*e),S(412),y(96),S(114))}),r.font=`800 ${Math.round(44*c)}px "Avenir Next", "Segoe UI", system-ui, sans-serif`,r.textAlign="center",
r.textBaseline="middle";const u=g?"rgba(214,178,110,0.62)":"rgba(245,234,210,0.72)";r.fillStyle=u,
[["T",87],["I",186],["D",278],["E",372]].forEach(([l,e])=>r.fillText(l,y(e),S(472)));for(let l=0;l<7;l+=1){const e=y(360),t=S(560+44*l),i=y(16),a=(l+1)/7<=h.insertsLit+.001
;r.fillStyle="rgba(20,14,8,0.55)",r.beginPath(),r.moveTo(e,t-i),r.lineTo(e+.8*i,t+.72*i),r.lineTo(e-.8*i,t+.72*i),r.closePath(),r.fill(),r.fillStyle=a?h.insertLit:h.insertDim,
r.beginPath(),r.moveTo(e,t-.84*i),r.lineTo(e+.66*i,t+.58*i),r.lineTo(e-.66*i,t+.58*i),r.closePath(),r.fill(),a&&(r.fillStyle="rgba(255,255,255,0.75)",r.beginPath(),
r.moveTo(e,t-.84*i),r.lineTo(e+.66*i,t+.58*i),r.lineTo(e,t+.1*i),r.closePath(),r.fill())}r.strokeStyle=h.goldLine,r.lineWidth=4,r.beginPath(),
r.arc(y(178),S(876),y(27),0,2*Math.PI),r.stroke(),r.fillStyle=h.brownDeep,r.fillRect(y(26),S(584),y(46),S(402)),r.strokeStyle=h.goldLine,r.lineWidth=2,
r.strokeRect(y(26),S(584),y(46),S(402)),r.font=`800 ${Math.round(11*c)}px "Avenir Next", "Segoe UI", system-ui, sans-serif`;const m=g?l.brass:e.gold;r.fillStyle=m,
r.fillText("TIDE",y(49),S(602)),r.fillStyle="rgba(255,211,107,0.32)";for(let l=0;l<10;l+=1){const e=960-34*(l+.5);r.fillRect(y(35),S(e-2),y(28),S(4))}r.fillStyle=h.tealWash
;for(let l=0;l<4;l+=1)r.fillRect(y(560),S(880+34*l),y(120),S(24));const I=b?"rgba(22,58,74,0.55)":"rgba(255,122,46,0.30)";r.fillStyle=I
;for(let l=0;l<3;l+=1)r.fillRect(y(52),S(1060+30*l),y(110),S(20));r.fillStyle="rgba(26,16,8,0.40)";for(let l=0;l<5;l+=1)r.fillRect(y(56+40*l),S(1100),y(3),S(62))
;for(let l=0;l<4;l+=1)r.fillRect(y(490+40*l),S(1100),y(3),S(62));if(h.ferryAlpha>.02){r.fillStyle=h.ferryInk;const l=y(360),e=S(398),t=.8*c;r.beginPath(),r.moveTo(l-92*t,e),
r.lineTo(l+92*t,e),r.lineTo(l+66*t,e+30*t),r.lineTo(l-66*t,e+30*t),r.closePath(),r.fill(),r.fillRect(l-30*t,e-34*t,60*t,34*t),r.fillRect(l-6*t,e-58*t,12*t,24*t),
r.fillStyle=`rgba(255,211,107,${.9*h.ferryAlpha})`,r.fillRect(l-5*t,e-26*t,10*t,12*t)}}(y,s,g,b,f,n,c),h
;const S=l=>l*b,P=l=>l*b,d=o(y.createLinearGradient(0,0,0,g),[[0,"#241254"],[.45,"#1e0f4a"],[1,"#170b38"]]);y.fillStyle=d,y.fillRect(0,0,s,g)
;const T=o(y.createRadialGradient(S(60),P(760),40,S(60),P(760),S(560)),[[0,"rgba(255,92,12,0.66)"],[.55,"rgba(220,64,16,0.30)"],[1,"rgba(214,70,24,0)"]]);y.fillStyle=T,
y.fillRect(0,0,s,g);const R=o(y.createRadialGradient(S(700),P(620),40,S(700),P(620),S(440)),[[0,"rgba(6,168,200,0.64)"],[.55,"rgba(8,120,160,0.28)"],[1,"rgba(12,110,140,0)"]])
;y.fillStyle=R,y.fillRect(0,0,s,g);for(let l=0;l<46;l+=1)for(let e=0;e<20;e+=1){const t=54*e+(l%2?27:0),i=37*l+18,a=t<430.08
;y.fillStyle=a?"rgba(255,150,70,0.16)":"rgba(120,190,230,0.13)",y.beginPath(),y.arc(t,i,5.2,0,2*Math.PI),y.fill(),y.fillStyle="rgba(10,6,24,0.20)",y.beginPath(),
y.arc(t,i+2.4,5.2,0,2*Math.PI),y.fill()}y.lineWidth=3;for(let l=0;l<12;l+=1)for(let e=0;e<7;e+=1){const t=170*e+(l%2?85:0),i=150*l+40
;y.strokeStyle=l%2?"rgba(245,234,210,0.13)":"rgba(80,200,210,0.10)",y.beginPath(),y.arc(t,i,78,.08*Math.PI,.92*Math.PI),y.stroke()}y.strokeStyle="rgba(255,210,87,0.28)",
y.lineWidth=5,y.beginPath(),y.arc(S(330),P(890),S(118),0,2*Math.PI),y.stroke(),y.strokeStyle="rgba(245,234,210,0.16)",y.lineWidth=2,y.beginPath(),
y.arc(S(330),P(890),S(100),0,2*Math.PI),y.stroke(),y.beginPath(),y.arc(S(330),P(890),S(136),0,2*Math.PI),y.stroke(),y.fillStyle="rgba(70,40,130,0.40)",
y.fillRect(S(40),P(424),S(412),P(96)),y.fillRect(S(112),P(688),S(196),P(160)),y.fillRect(S(560),P(790),S(92),P(150)),y.fillStyle="rgba(90,44,140,0.42)",
y.fillRect(S(40),P(1096),S(206),P(70)),y.fillRect(S(474),P(1096),S(172),P(70))
;const k=[[360,700,40,430,"255,214,130",.16],[360,1020,30,300,"255,196,110",.1],[280,480,30,280,"255,205,120",.09]];for(const[l,e,t,i,a,r]of k){
const f=o(y.createRadialGradient(S(l),P(e),t,S(l),P(e),S(i)),[[0,`rgba(${a},${r})`],[1,`rgba(${a},0)`]]);y.fillStyle=f,y.fillRect(0,0,s,g)}y.fillStyle="rgba(4,150,180,0.72)",
y.fillRect(S(452),P(424),S(104),P(640)),y.fillStyle="rgba(24,200,220,0.35)",y.fillRect(S(466),P(424),S(76),P(640)),y.fillStyle="rgba(255,210,87,0.85)",
y.fillRect(S(452),P(424),S(5),P(640)),y.fillRect(S(551),P(424),S(5),P(640)),y.fillStyle="rgba(245,234,210,0.75)";for(let l=0;l<4;l+=1){const e=560+120*l;y.beginPath(),
y.moveTo(S(478),P(e)),y.lineTo(S(504),P(e-22)),y.lineTo(S(530),P(e)),y.lineTo(S(530),P(e+12)),y.lineTo(S(504),P(e-8)),y.lineTo(S(478),P(e+12)),y.closePath(),y.fill()}
["rgba(255,90,26,0.34)","rgba(255,150,40,0.32)","rgba(255,210,87,0.30)","rgba(18,181,165,0.34)"].forEach((l,e)=>{y.fillStyle=l,y.fillRect(S(44+104*e),P(412),S(96),P(114))}),
y.fillStyle="rgba(245,234,210,0.06)",y.fillRect(S(40),P(408),S(412),P(122)),y.font=`800 ${Math.round(44*b)}px "Avenir Next", "Segoe UI", system-ui, sans-serif`,
y.textAlign="center",y.textBaseline="middle",y.fillStyle="rgba(245,234,210,0.68)",[["T",87],["I",186],["D",278],["E",372]].forEach(([l,e])=>y.fillText(l,S(e),P(472))),
["#ff3b30","#ff7a1a","#ffb340","#ffd257","#fff3c4","#37e0ff","#12b5a5"].forEach((l,e)=>{const t=S(360),i=P(560+44*e),a=S(17);y.fillStyle="rgba(8,5,20,0.55)",y.beginPath(),
y.moveTo(t,i-a),y.lineTo(t+.72*a,i),y.lineTo(t,i+a),y.lineTo(t-.72*a,i),y.closePath(),y.fill(),y.fillStyle=l,y.beginPath(),y.moveTo(t,i-.86*a),y.lineTo(t+.6*a,i),
y.lineTo(t,i+.86*a),y.lineTo(t-.6*a,i),y.closePath(),y.fill(),y.fillStyle="rgba(255,255,255,0.85)",y.beginPath(),y.moveTo(t,i-.86*a),y.lineTo(t+.6*a,i),y.lineTo(t,i),y.closePath(),
y.fill()}),y.strokeStyle="rgba(255,210,87,0.55)",y.lineWidth=4,y.beginPath(),y.arc(S(178),P(876),S(27),0,2*Math.PI),y.stroke(),y.fillStyle="rgba(255,210,87,0.10)",y.beginPath(),
y.arc(S(178),P(876),S(27),0,2*Math.PI),y.fill(),y.fillStyle="rgba(14,10,6,0.88)",y.fillRect(S(26),P(584),S(46),P(402)),y.strokeStyle="rgba(255,210,87,0.8)",y.lineWidth=2,
y.strokeRect(S(26),P(584),S(46),P(402)),y.font=`800 ${Math.round(11*b)}px "Avenir Next", "Segoe UI", system-ui, sans-serif`,y.fillStyle="#ffd257",y.fillText("TIDE",S(49),P(602)),
y.fillStyle="rgba(255,210,87,0.30)";for(let l=0;l<10;l+=1){const e=960-34*(l+.5);y.fillRect(S(35),P(e-2),S(28),P(4))}y.fillStyle="rgba(8,140,160,0.34)"
;for(let l=0;l<4;l+=1)y.fillRect(S(560),P(880+34*l),S(120),P(24));for(let l=0;l<3;l+=1)y.fillRect(S(52),P(1060+30*l),S(110),P(20));y.fillStyle="rgba(20,12,4,0.35)"
;for(let l=0;l<5;l+=1)y.fillRect(S(56+40*l),P(1100),S(3),P(62));for(let l=0;l<4;l+=1)y.fillRect(S(490+40*l),P(1100),S(3),P(62));return h}
export function makeFacadeTexture(l=7,e=!1){const[t,i]=r(256,256),a=function(l){let e=l>>>0;return()=>(e=1664525*e+1013904223>>>0,e/4294967296)}(l),o=e?"#102636":"#201409"
;i.fillStyle=o,i.fillRect(0,0,256,256);for(let l=0;l<14;l+=1)for(let t=0;t<9;t+=1){const o=10+27*t,r=8+17.5*l,f=a()
;if(f<.76)i.fillStyle=f<.34?"rgba(255,190,80,0.98)":"rgba(245,234,210,0.95)";else{const l=e?"#16303f":"#241a12";i.fillStyle=l}i.fillRect(o,r,14,10)}return t}
export function makeCompassTexture(l=!1){const[e,t]=r(256,256),i=l?"#122c3e":"#23150a";t.fillStyle=i,t.fillRect(0,0,256,256)
;const a=128,o=128,f=l?["#2a4a5e","#8a6a30"]:["#f5ead2","#c9a227"];for(let l=0;l<16;l+=1){const e=l/16*Math.PI*2,i=(l+1)/16*Math.PI*2;t.fillStyle=f[l%2],t.beginPath(),
t.moveTo(a,o),t.lineTo(a+108*Math.cos(e),o+108*Math.sin(e)),t.lineTo(a+108*Math.cos(i),o+108*Math.sin(i)),t.closePath(),t.fill()}return t.strokeStyle="#7d5f1e",t.lineWidth=10,
t.beginPath(),t.arc(a,o,112,0,2*Math.PI),t.stroke(),t.fillStyle=i,t.beginPath(),t.arc(a,o,26,0,2*Math.PI),t.fill(),t.fillStyle="#ffd257",t.beginPath(),t.arc(a,o,12,0,2*Math.PI),
t.fill(),e}export function makeAnchorTexture(l=!1){const[e,t]=r(128,128),i=l?"#122c3e":"#23150a";t.fillStyle=i,t.fillRect(0,0,128,128);const a=64;t.strokeStyle="#7d5f1e",
t.lineWidth=6,t.beginPath(),t.arc(a,64,56,0,2*Math.PI),t.stroke(),t.strokeStyle="#ffd257",t.fillStyle="#ffd257",t.lineWidth=7,t.beginPath(),t.arc(a,34,9,0,2*Math.PI),t.stroke(),
t.beginPath(),t.moveTo(a,43),t.lineTo(a,98),t.stroke(),t.beginPath(),t.moveTo(44,56),t.lineTo(84,56),t.stroke(),t.beginPath(),t.moveTo(34,78),t.quadraticCurveTo(36,102,a,100),
t.quadraticCurveTo(92,102,94,78),t.stroke();for(const l of[-1,1])t.beginPath(),t.moveTo(a+30*l,66),t.lineTo(a+30*l,84),t.lineTo(a+16*l,76),t.closePath(),t.fill();return e}
