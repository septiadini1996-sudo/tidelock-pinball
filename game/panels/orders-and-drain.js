import{A,S,box,d,e,g,l,t}from"./cover-and-panel-ink.js";
export const ORDERS_ROWS=[{n:1,y0:490,y1:586},{
n:2,y0:598,y1:694},{n:3,y0:706,y1:802}];
export function ordersOverlay(t){return(o,a)=>{if(l.landscape)return o.fillStyle=S,o.fillRect(0,56,1280,614),box(o,350,104,580,512),
a(`FURNACE ORDERS — BALL ${t}`,640,142,21,e.gold,"center",800),a(A,640,168,11.5,e.muted,"center",700),g.forEach((t,r)=>{const n=196+116*r;o.fillStyle="G"===l.hud?"#16344a":d,
o.fillRect(374,n,532,100),o.strokeStyle=e.gold,o.lineWidth=1.5,o.strokeRect(374,n,532,100),a(t[0],410,n+50,28,e.gold,"center",800),a(t[1],446,n+30,17,e.gold,"left",800),
a(t[2],446,n+58,12.5,e.cream,"left",700),a(t[3],446,n+80,12.5,e.muted,"left",600)}),void a("PRESS 1 · 2 · 3 OR TAP YOUR ORDER",640,584,14,e.cyan,"center",800);o.fillStyle=S,
o.fillRect(0,56,720,1174),box(o,80,400,560,460),a(`FURNACE ORDERS — BALL ${t}`,360,446,22,e.gold,"center",800),a(A,360,472,12,e.muted,"center",700),g.forEach((t,l)=>{
const r=ORDERS_ROWS[l];o.fillStyle=d,o.fillRect(104,r.y0,512,r.y1-r.y0),o.strokeStyle=e.gold,o.lineWidth=1.5,o.strokeRect(104,r.y0,512,r.y1-r.y0),
a(t[0],140,(r.y0+r.y1)/2,30,e.gold,"center",800),a(t[1],176,r.y0+30,18,e.gold,"left",800),a(t[2],176,r.y0+60,13,e.cream,"left",700),a(t[3],176,r.y0+80,13,e.muted,"left",600)}),
a("PRESS 1 · 2 · 3 OR TAP YOUR ORDER",360,834,15,e.cyan,"center",800)}}
export function drainOverlay(o,l){return(a,r)=>{box(a,110,440,500,300),
r(`BALL ${o.ball} — ${o.where}`,360,486,22,e.gold,"center",800),r(`BANKED BY FERRY RAMP   ${t(o.banked)}`,360,536,16,e.cream,"center",700),
o.wordBonus>0&&r(`TIDE WORD BONUS   +${t(o.wordBonus)}`,360,566,16,e.cream,"center",700),r(`KEPT FROM HOLD (10%)   ${t(o.kept)}`,360,596,16,e.cream,"center",700),
r(`DRIFTED AWAY   ${t(o.drifted)}`,360,626,16,e.red,"center",700),r(`TIER ${o.tier} · ORDER ${o.order}`,360,664,13,e.muted,"center",700),
r(l?"THE LAST FERRY HAS SAILED":"CHOOSE YOUR NEXT ORDER",360,702,13,e.cyan,"center",700)}}
