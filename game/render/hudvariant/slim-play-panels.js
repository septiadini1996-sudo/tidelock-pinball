import{E,S,a,c,crew,d,e,f,frame,h,i,l,litShotNames,n,o,r,s,t,title,u,wrap}from"./lit-shots-and-crew.js";
export function slimPlayPanels(){return(t,r,o)=>{const g=o.rules,b=g.meta,P=i.hudH&&!(!g.banner||"FURNACE JACKPOT!"!==g.banner.text)
;!function(e){for(const t of[0,1090]){const l=e.createLinearGradient(t,0,t+190,0),a=S()?[[0,"#2e1d10"],[.5,"#3A2618"],[1,"#241505"]]:[[0,"#2a1a08"],[.5,"#3a2410"],[1,"#241505"]]
;for(const[e,t]of a)l.addColorStop(e,t);e.fillStyle=l,e.fillRect(t,82,190,588),e.strokeStyle="rgba(0,0,0,0.35)",e.lineWidth=1;for(let l=130;l<670;l+=48)e.beginPath(),e.moveTo(t,l),
e.lineTo(t+190,l),e.stroke()}}(t),frame(t,8,94,196),title(r,8,94,"EMBER TIDE");const R=a(g);r(`${Math.round(g.tide)}%`,83,160,P?54:46,"E"===i.hud?d(g.tide).accentCss:R.color,"center",800),
r(`${R.label} · TIER x${l(g)}`,83,196,14,n.cream,"center",700),t.fillStyle="rgba(0,0,0,0.55)",t.fillRect(20,214,126,14)
;const I=126*Math.min(Math.max(g.tide,0),100)/100,N=t.createLinearGradient(8,0,158,0),p=[f,"#ff7a26",n.gold],M=h()?s(g.tide).barStops:"E"===i.hud?d(g.tide).barStops:p
;[0,.55,1].forEach((e,t)=>N.addColorStop(e,M[t])),t.fillStyle=N,t.fillRect(20,214,I,14),
wrap(g.gateTimer>0?`GATE CLOSES ${g.gateTimer.toFixed(1)}s`:g.tide>=100?"GATE STANDS OPEN":"FULL TIDE OPENS GATE",16).forEach((e,t)=>{r(e,83,250+17*t,12.5,n.amber,"center",700)}),
frame(t,8,306,196),title(r,8,306,"IN THE HOLD"),r(c(g.hold),83,368,P?42:32,g.hold>0?n.amber:n.muted,"center",800),r("AT RISK",83,398,12.5,n.muted,"center",700)
;const O=g.cargoArmed?Math.round(1.5*g.hold):g.hold;r(`RAMP BANKS ${c(O)}`,83,426,12.5,n.cream,"center",600),
r(`DRAIN KEEPS ${c(Math.round(.1*g.hold))}`,83,446,12.5,n.cream,"center",600),frame(t,u,94,196),title(r,u,94,"LIT SHOTS"),
function(t){const a=l(t),r=[],o=litShotNames(t);o.has("GOLD LANE")&&r.push({name:"GOLD LANE",value:e.jackpot*a}),o.has("FERRY RAMP")&&r.push({name:"FERRY RAMP",value:t.hold})
;const n=["T","I","D","E"].filter(e=>t.letters[e]).length;return n>0&&r.push({name:`TIDE WORD ${n}/4`,value:e.tideWord*a}),o.has("BALL LOCK")&&r.push({name:"BALL LOCK",
value:e.lock*a}),r.length<3&&r.push({name:"SKILL SHOT",value:e.skillShot*a}),r.length<3&&r.push({name:"BUOY BUMPERS",value:e.bumper*a}),r.slice(0,3)}(g).forEach((e,l)=>{
const a=156+46*l;t.beginPath(),t.arc(1140,a-8,7,0,2*Math.PI),t.fillStyle=(e=>(h()?["#3FE0C5","#FF7A2E"]:[f,"#b78cff"])[e%2])(l),t.fill(),t.beginPath(),
t.arc(1140,a-8,12,0,2*Math.PI),t.strokeStyle=l%2?"rgba(183,140,255,0.5)":"rgba(46,230,200,0.5)",t.lineWidth=2,t.stroke(),r(e.name,1156,a-8,P?15:13,n.cream,"left",700),
r(c(e.value),1156,a+14,P?21:16,n.gold,"left",800)}),frame(t,u,306,196),title(r,u,306,"MODE");const y=function(e){if(e.banner&&"FURNACE JACKPOT!"===e.banner.text)return{
name:"FURNACE JACKPOT",fact:`GATE OPEN ${Math.ceil(e.gateTimer)}s`};if(e.multiball)return{name:"STORM MULTIBALL",fact:"2 BALLS LIVE · x2"};if(e.gateTimer>0)return{
name:"FURNACE GATE OPEN",fact:`CLOSES IN ${e.gateTimer.toFixed(1)}s`};if(e.order){
const t="LOAD THE BELLS"===e.order?"NEXT BANK PAYS x1.5":"STOKE THE FURNACE"===e.order?"BALL SAVE 14s · WALL x2":"LOCK CARRIES · TILT AT 2";return{name:e.order,fact:t}}return{
name:"RAISE THE TIDE",fact:"BUMPERS +6 · LANES +8"}}(g);wrap(y.name,P?11:13).slice(0,3).forEach((e,t)=>{r(e,1197,364+t*(P?30:26),P?24:19,f,"center",800)}),
wrap(y.fact,17).forEach((e,t)=>{r(e,1197,446+18*t,12.5,n.cream,"center",700)}),
function(e,t,l){const a=!(!l.banner||"FURNACE JACKPOT!"!==l.banner.text);crew(e,t,205,596,"THE FERRYMAN",S()?"#1d4258":"#8a5a20","#241505",a),
crew(e,t,1075,596,"THE LAMPLIGHTER","#175263","#0d2f38",a),crew(e,t,212,252,"THE HARBOURMASTER",S()?"#16344a":"F"===i.hud?"#3A2618":"#4a2f5e","#241505",a)}(t,r,g),function(e,t,l){
if(!l.banner)return;const a=l.banner.text.includes("TILT"),r=i.hudH&&!a,o=r?720:640,c=640-o/2,s=r?112:238,d=r?146:118;e.fillStyle=a?"rgba(60,14,10,0.55)":"rgba(36,21,5,0.55)",
e.beginPath(),e.roundRect(c,s,o,d,12),e.fill();const f=a?n.red:E();e.strokeStyle=f,e.lineWidth=2.5,e.stroke(),
t(l.banner.text,640,s+(r?56:44),r?62:46,a?"#ff8a7a":n.gold,"center",800),t(l.banner.sub,640,s+(r?114:88),r?26:19,n.cream,"center",700)}(t,r,g),function(t,a,r){
const o=r.cargoArmed?Math.round(1.5*r.hold):r.hold,n=r.gateTimer>0?`GOLD LANE PAYS ${c(e.jackpot*l(r))} — GATE SHUTS IN ${Math.ceil(r.gateTimer)}s`:r.hold>0?`BANK ${c(o)} NOW — OR DRAIN KEEPS ${c(Math.round(.1*r.hold))}`:`FULL TIDE OPENS THE GATE — JACKPOT ${c(3*e.jackpot)}`,i=t.createLinearGradient(140,618,1140,618)
;i.addColorStop(0,"#8f1206"),i.addColorStop(.5,"#c92408"),i.addColorStop(1,"#8f1206"),t.fillStyle=i,t.beginPath(),t.roundRect(140,618,1e3,50,10),t.fill(),t.strokeStyle="#FFD36B",
t.lineWidth=3,t.stroke();let s=36;for(t.font=`800 ${s}px "Avenir Next", "Segoe UI", system-ui, sans-serif`;t.measureText(n).width>964&&s>20;)s-=1,
t.font=`800 ${s}px "Avenir Next", "Segoe UI", system-ui, sans-serif`;a(n,640,643,s,"#FFF6E0","center",800)}(t,r,g)}}
