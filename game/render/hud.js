// EMBERTIDE portrait HUD: strips, chip, banner, callouts, footer.
import{POINTS as t,formulaLine as e,statusLine as o,tideMult as a,tideTier as r}from"../rules.js";import{NAMED_SHOTS as l,footerStrip as n}from"../table.js"
;import{manifestProgress as c,nightTarget as d}from"../meta.js";import{FONT as i,INK as E,SCREEN as f,STAGE as h,VIEW as s,fmt as u}from"./palette.js"
;const T=()=>h.landscape?h.tableX+h.tableW/2:s.width/2;export const createHud=m=>{const A=m.ctx,L=()=>"G"===h.hud?"#0d2233":E.panel;function b(t,e,o){A.fillStyle=o,
A.fillRect(0,t,s.width,e)}function g(t,e=2){b(t,e,E.gold)}function O(t,e,o,a,r,l=1.5){A.fillStyle=r,A.fillRect(t,e,o,a),A.strokeStyle=E.gold,A.lineWidth=l,A.strokeRect(t,e,o,a)}
return{drawHud:function(t){b(0,s.hud,L()),g(s.hud-2)
;const e=s.hud/2,o=r(t),l=t.hold>0?E.amber:E.muted,n=h.landscape?[["EMBERTIDE",12,19,E.gold,"left",800],[`BALL ${Math.min(t.ballNumber,3)} OF 3`,176,13,E.cream,void 0,void 0],[`SCORE ${u(t.score)}`,330,h.hud?17:14,E.cream,"left",700],[o.label,578,h.hud?12.5:11,o.color,"left",700],[`HOLD ${u(t.hold)}`,726,14,l,"left",700],[`TIER x${a(t)}`,916,13,E.cream,"left",700],[`HI ${u(Math.max(t.best,t.score))}`,1268,h.hud?12.5:11,E.muted,"right",void 0]]:[["EMBERTIDE",12,19,E.gold,"left",800],[`BALL ${Math.min(t.ballNumber,3)} OF 3`,116,12.5,E.cream,void 0,void 0],[`SCORE ${u(t.score)}`,200,14,E.cream,"left",700],[o.label,364,11,o.color,"left",700],[`HOLD ${u(t.hold)}`,470,13.5,l,"left",700],[`TIER x${a(t)}`,576,12.5,E.cream,"left",700],[`HI ${u(Math.max(t.best,t.score))}`,708,11,E.muted,"right",void 0]],c=h.landscape?566:352
;for(const[t,a,r,l,d,i]of n)t===o.label&&(A.beginPath(),A.arc(c,e,6,0,2*Math.PI),A.fillStyle=o.color,A.fill()),m.text(t,a,e,r,l,d,i)},drawNowLine:function(t){
b(s.hud,26,"G"===h.hud?"rgba(13,34,51,0.92)":"rgba(36,21,5,0.88)");const e=`NOW: ${o(t)}`;m.text(e,12,s.hud+13,13,E.cyan,"left",700)},drawFooter:function(t){
const e=s.height-s.footer;b(e,s.footer,L()),g(e),m.text(n(),12,e+25,h.hud?12.5:11,E.gold,"left",700),
t===f.PLAY&&m.text("FLIP · PLUNGE · NUDGE",s.width-12,e+25,h.hud?12.5:10.5,E.muted,"right")},drawChip:function(t){const o=e(t);A.font=`700 13px ${i}`
;const a=A.measureText(o).width+28,r=T(),l=s.height-s.footer-46;O(r-a/2,l,a,30,"rgba(36,21,5,0.90)"),m.text(o,r,l+15,13,E.cream,"center",700)},drawBanner:function(t){
if(!t.banner)return;const e=t.banner,o=e.text.includes("TILT"),a=T(),r=h.landscape?300:526;A.fillStyle="rgba(36,21,5,0.92)",A.fillRect(a-270,r,540,104),
A.strokeStyle=o?E.red:E.gold,A.lineWidth=2.5,A.strokeRect(a-270,r,540,104),m.text(e.text,a,r+38,34,o?E.red:E.gold,"center",800),m.text(e.sub,a,r+78,14,E.cream,"center",600)},
drawCallouts:function(t){const e=c(t.meta.career),o=(t,e,o)=>{O(t,168,252,58,"rgba(36,21,5,0.90)"),m.text(e,t+10,185,12.5,E.gold,"left",800),
m.text(o,t+10,208,11.5,E.cream,"left",600)};o(10,"CARGO MANIFEST",`${e.piecesGot}/${e.piecesTotal} PIECES · ${e.marksGot}/${e.marksTotal} MARKS LOADED`),
o(458,`NIGHT ${t.meta.night} OF 5 · TARGET ${u(d(t.meta.night))}`,`FERRY PASSENGERS TONIGHT ${t.meta.passengersTonight}`)},drawShotIndex:function(){
b(s.hud+26,42,"rgba(36,21,5,0.88)"),g(s.hud+68,1);const t=(t,e)=>l.slice(t,e).map((e,o)=>`${t+o+1} ${e}`).join(" · ");m.text(t(0,7),s.width/2,s.hud+37,10,E.cream,"center",600),
m.text(t(7,14),s.width/2,s.hud+57,10,E.cream,"center",600)},drawActionCallout:function(e){if(e.banner)return;let o,r;e.gateTimer>0?(o=`GOLD LANE LIT — PAYS ${u(t.jackpot*a(e))}`,
r=`FURNACE GATE OPEN ${Math.ceil(e.gateTimer)}s — THROUGH THE GATE, INTO THE HOLD`):e.hold>0?(o=`FERRY RAMP — BANKS ${u(e.hold)}`,
r=`AT FULL TIDE: GOLD LANE ${u(t.jackpot)} x3 = ${u(3*t.jackpot)} INTO THE HOLD`):(o=["RAISE","THE","EMBER","TIDE"].join(" "),
r="BUOY BUMPERS +6 TIDE · T-I-D-E LANES +8 · FULL TIDE OPENS THE FURNACE GATE");const l=h.landscape?h.tableX+60:110,n=h.landscape?556:970;O(l,n,500,68,"rgba(36,21,5,0.93)",2),
m.text(o,l+250,n+24,19,E.gold,"center",800),m.text(r,l+250,n+51,11.5,E.cream,"center",600)},drawProofPanels:function(t){if(!t.banner||"FURNACE JACKPOT!"!==t.banner.text)return
;const e=(t,e,o,a,r)=>{O(t,e,o,62,"rgba(36,21,5,0.92)"),m.text(a,t+12,e+19,13,E.gold,"left",800),m.text(r,t+12,e+42,11.5,E.cream,"left",600)
},o=`TIDE ${Math.round(t.tide)}% — ${r(t).label}`,l=`HOLD ${u(t.hold)} AT STAKE`,n=`GOLD LANE PAYS x${a(t)} — INTO THE HOLD`
;h.landscape?(e(10,470,310,o,"FURNACE GATE OPEN · GOLD LANE LIT"),e(10,544,310,l,n)):(e(10,660,250,o,"FURNACE GATE OPEN · GOLD LANE LIT"),e(460,660,250,l,n))}}};
