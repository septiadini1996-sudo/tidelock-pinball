// EMBERTIDE dossier HUD: slim panels, crew, giant decision banner.
import{POINTS as e,formulaLine as t,tideMult as l,tideTier as a}from"../rules.js";import{manifestProgress as r,nightTarget as o}from"../meta.js"
;import{INK as n,STAGE as i,fmt as c}from"./palette.js";import{disciplineRamp as s,tideRamp as d}from"./tidepalette.js"
;const f="#2ee6c8",h=()=>["F","G"].includes(i.hud),E=()=>h()?"#B8893A":n.gold,S=()=>"G"===i.hud,u=1122;export function litShotNames(e){const t=new Set
;return e.letters.T&&t.add("T-LANE"),e.letters.I&&t.add("I-LANE"),e.letters.D&&t.add("D-LANE"),e.letters.E&&t.add("E-LANE"),e.gateTimer>0&&t.add("GOLD LANE"),
e.hold>0&&t.add("FERRY RAMP"),1===e.lockCount&&t.add("BALL LOCK"),t}function T(e,t){const l=[];let a="";for(const r of e.split(" "))a&&(a+" "+r).length>t?(l.push(a),
a=r):a=a?`${a} ${r}`:r;return a&&l.push(a),l}function A(e,t,l,a){
const r=e.createLinearGradient(0,l,0,l+a),o=S()?[[0,"#16344a"],[.12,"#122a3e"],[1,"#0d2233"]]:[[0,"#4a2f12"],[.12,"#33200c"],[1,"#241505"]];for(const[e,t]of o)r.addColorStop(e,t)
;e.fillStyle=r,e.beginPath(),e.roundRect(t,l,150,a,8),e.fill();const n=E();e.strokeStyle=n,e.lineWidth=1.6,e.stroke()}function m(e,t,l,a){e(a,t+75,l+18,12.5,n.gold,"center",800)}
function L(e,t,l,a,r,o,i,c){e.save(),e.translate(l,a),e.scale(1.15,1.15);const s=e.createRadialGradient(0,-52,4,0,-52,58)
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
e.stroke(),t(r,l,a+14,12,n.cream,"center",700)}export function slimPlayPanels(){return(t,r,o)=>{const g=o.rules,b=g.meta,P=i.hudH&&!(!g.banner||"FURNACE JACKPOT!"!==g.banner.text)
;!function(e){for(const t of[0,1090]){const l=e.createLinearGradient(t,0,t+190,0),a=S()?[[0,"#2e1d10"],[.5,"#3A2618"],[1,"#241505"]]:[[0,"#2a1a08"],[.5,"#3a2410"],[1,"#241505"]]
;for(const[e,t]of a)l.addColorStop(e,t);e.fillStyle=l,e.fillRect(t,82,190,588),e.strokeStyle="rgba(0,0,0,0.35)",e.lineWidth=1;for(let l=130;l<670;l+=48)e.beginPath(),e.moveTo(t,l),
e.lineTo(t+190,l),e.stroke()}}(t),A(t,8,94,196),m(r,8,94,"EMBER TIDE");const R=a(g);r(`${Math.round(g.tide)}%`,83,160,P?54:46,"E"===i.hud?d(g.tide).accentCss:R.color,"center",800),
r(`${R.label} · TIER x${l(g)}`,83,196,14,n.cream,"center",700),t.fillStyle="rgba(0,0,0,0.55)",t.fillRect(20,214,126,14)
;const I=126*Math.min(Math.max(g.tide,0),100)/100,N=t.createLinearGradient(8,0,158,0),p=[f,"#ff7a26",n.gold],M=h()?s(g.tide).barStops:"E"===i.hud?d(g.tide).barStops:p
;[0,.55,1].forEach((e,t)=>N.addColorStop(e,M[t])),t.fillStyle=N,t.fillRect(20,214,I,14),
T(g.gateTimer>0?`GATE CLOSES ${g.gateTimer.toFixed(1)}s`:g.tide>=100?"GATE STANDS OPEN":"FULL TIDE OPENS GATE",16).forEach((e,t)=>{r(e,83,250+17*t,12.5,n.amber,"center",700)}),
A(t,8,306,196),m(r,8,306,"IN THE HOLD"),r(c(g.hold),83,368,P?42:32,g.hold>0?n.amber:n.muted,"center",800),r("AT RISK",83,398,12.5,n.muted,"center",700)
;const O=g.cargoArmed?Math.round(1.5*g.hold):g.hold;r(`RAMP BANKS ${c(O)}`,83,426,12.5,n.cream,"center",600),
r(`DRAIN KEEPS ${c(Math.round(.1*g.hold))}`,83,446,12.5,n.cream,"center",600),r(`SCORE ${c(g.score)}`,83,478,15,n.gold,"center",800),A(t,u,94,196),m(r,u,94,"LIT SHOTS"),
function(t){const a=l(t),r=[],o=litShotNames(t);o.has("GOLD LANE")&&r.push({name:"GOLD LANE",value:e.jackpot*a}),o.has("FERRY RAMP")&&r.push({name:"FERRY RAMP",value:t.hold})
;const n=["T","I","D","E"].filter(e=>t.letters[e]).length;return n>0&&r.push({name:`TIDE WORD ${n}/4`,value:e.tideWord*a}),o.has("BALL LOCK")&&r.push({name:"BALL LOCK",
value:e.lock*a}),r.length<3&&r.push({name:"SKILL SHOT",value:e.skillShot*a}),r.length<3&&r.push({name:"BUOY BUMPERS",value:e.bumper*a}),r.slice(0,3)}(g).forEach((e,l)=>{
const a=156+46*l;t.beginPath(),t.arc(1140,a-8,7,0,2*Math.PI),t.fillStyle=(e=>(h()?["#3FE0C5","#FF7A2E"]:[f,"#b78cff"])[e%2])(l),t.fill(),t.beginPath(),
t.arc(1140,a-8,12,0,2*Math.PI),t.strokeStyle=l%2?"rgba(183,140,255,0.5)":"rgba(46,230,200,0.5)",t.lineWidth=2,t.stroke(),r(e.name,1156,a-8,P?15:13,n.cream,"left",700),
r(c(e.value),1156,a+14,P?21:16,n.gold,"left",800)}),A(t,u,306,196),m(r,u,306,"MODE");const y=function(e){if(e.banner&&"FURNACE JACKPOT!"===e.banner.text)return{
name:"FURNACE JACKPOT",fact:`GATE OPEN ${Math.ceil(e.gateTimer)}s`};if(e.multiball)return{name:"STORM MULTIBALL",fact:"2 BALLS LIVE · x2"};if(e.gateTimer>0)return{
name:"FURNACE GATE OPEN",fact:`CLOSES IN ${e.gateTimer.toFixed(1)}s`};if(e.order){
const t="LOAD THE BELLS"===e.order?"NEXT BANK PAYS x1.5":"STOKE THE FURNACE"===e.order?"BALL SAVE 14s · WALL x2":"LOCK CARRIES · TILT AT 2";return{name:e.order,fact:t}}return{
name:"RAISE THE TIDE",fact:"BUMPERS +6 · LANES +8"}}(g);T(y.name,P?11:13).slice(0,3).forEach((e,t)=>{r(e,1197,364+t*(P?30:26),P?24:19,f,"center",800)}),
T(y.fact,17).forEach((e,t)=>{r(e,1197,446+18*t,12.5,n.cream,"center",700)}),r(`BALL ${Math.min(g.ballNumber,3)}/3 · NIGHT ${b.night}/5`,1197,486,12.5,n.muted,"center",700),
function(e,t,l){const a=!(!l.banner||"FURNACE JACKPOT!"!==l.banner.text);L(e,t,205,596,"THE FERRYMAN",S()?"#1d4258":"#8a5a20","#241505",a),
L(e,t,1075,596,"THE LAMPLIGHTER","#175263","#0d2f38",a),L(e,t,212,252,"THE HARBOURMASTER",S()?"#16344a":"F"===i.hud?"#3A2618":"#4a2f5e","#241505",a)}(t,r,g),function(e,t,l){
if(!l.banner)return;const a=l.banner.text.includes("TILT"),r=i.hudH&&!a,o=r?720:640,c=640-o/2,s=r?112:238,d=r?146:118;e.fillStyle=a?"rgba(60,14,10,0.55)":"rgba(36,21,5,0.55)",
e.beginPath(),e.roundRect(c,s,o,d,12),e.fill();const f=a?n.red:E();e.strokeStyle=f,e.lineWidth=2.5,e.stroke(),
t(l.banner.text,640,s+(r?56:44),r?62:46,a?"#ff8a7a":n.gold,"center",800),t(l.banner.sub,640,s+(r?114:88),r?26:19,n.cream,"center",700)}(t,r,g),function(t,a,r){
const o=r.cargoArmed?Math.round(1.5*r.hold):r.hold,n=r.gateTimer>0?`GOLD LANE PAYS ${c(e.jackpot*l(r))} — GATE SHUTS IN ${Math.ceil(r.gateTimer)}s`:r.hold>0?`BANK ${c(o)} NOW — OR DRAIN KEEPS ${c(Math.round(.1*r.hold))}`:`FULL TIDE OPENS THE GATE — JACKPOT ${c(3*e.jackpot)}`,i=t.createLinearGradient(140,618,1140,618)
;i.addColorStop(0,"#8f1206"),i.addColorStop(.5,"#c92408"),i.addColorStop(1,"#8f1206"),t.fillStyle=i,t.beginPath(),t.roundRect(140,618,1e3,50,10),t.fill(),t.strokeStyle="#FFD36B",
t.lineWidth=3,t.stroke();let s=36;for(t.font=`800 ${s}px "Avenir Next", "Segoe UI", system-ui, sans-serif`;t.measureText(n).width>964&&s>20;)s-=1,
t.font=`800 ${s}px "Avenir Next", "Segoe UI", system-ui, sans-serif`;a(n,640,643,s,"#FFF6E0","center",800)}(t,r,g)}}
