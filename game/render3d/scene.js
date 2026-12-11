// EMBERTIDE 3D scene: cabinet, devices, harbour, ferry ramp.
import{NAMED_SHOTS as o,RAMP_PATH as e,TABLE as n}from"../table.js";import{STAGE as t}from"../render/palette.js";import{MeshBuilder as r}from"./gl.js"
;export const W=(o,e)=>[o-n.width/2,e-n.height/2];const s={wood:[.43,.3,.13],woodDark:[.22,.15,.07],woodLight:[.68,.51,.26],brass:[.66,.51,.2],gold:[1,.84,.36],cream:[.96,.92,.82],
steel:[.58,.47,.35],steelDark:[.2,.16,.12],bumper:[.8,.42,.14],bumperCap:[1,1,1],rock:[.24,.22,.24],water:[.04,.08,.15],stone:[.56,.52,.47],dark:[.05,.045,.04],target:[.84,.3,.2],
amber:[1,.7,.25],ember:[1.32,.4,.04],emberDeep:[.85,.26,.05],teal:[.02,.72,.82],tealDeep:[.02,.44,.56],violet:[.34,.16,.66],red:[1.05,.14,.1]};let c=Boolean(0),a=!1,d=s.gold
;function l(o,e,n,t,r,s,c=20){for(let a=0;a<c;a+=1){const d=a/c*Math.PI*2,l=(a+1)/c*Math.PI*2
;o.tri([e,r,n],[e+t*Math.cos(l),r,n+t*Math.sin(l)],[e+t*Math.cos(d),r,n+t*Math.sin(d)],s,[.5,.5],[.5+.5*Math.cos(l),.5+.5*Math.sin(l)],[.5+.5*Math.cos(d),.5+.5*Math.sin(d)])}}
export const RAMP_HEIGHTS=[6,26,44,56,60,60,48,30];export function rampHeightAt(o,n){let t=null;for(let r=0;r<e.length-1;r+=1){
const s=e[r],c=e[r+1],a=c.x-s.x,d=c.y-s.y,l=a*a+d*d||1;let i=((o-s.x)*a+(n-s.y)*d)/l;i=Math.max(0,Math.min(1,i));const b=s.x+a*i,u=s.y+d*i,x=Math.hypot(o-b,n-u);(!t||x<t.d)&&(t={
d:x,h:RAMP_HEIGHTS[r]+(RAMP_HEIGHTS[r+1]-RAMP_HEIGHTS[r])*i})}return t?t.h:0}export const LAMPS=[];export const CREW=[];const i=[.4,.3,.14],b=[.13,.12,.11];function u(o,e,n,t){
const[r,c]=W(e,n);o.cylinder(r,c,13,t,24,s.wood,s.woodLight,14),o.cylinder(r,c,13.6,t+5,3,b,b,14),o.cylinder(r,c,13.6,t+16,3,b,b,14)}function x(o,e,n,t,r){const[c,a]=W(e,n)
;o.box(c,r+t/2,a,t,t,t,s.wood,s.woodLight);for(const e of[-1,1])for(const n of[-1,1])o.box(c+e*(t/2-3),r+t/2,a+n*(t/2-3),5,t,5,s.woodDark)}function w(o,e,n,t,r=6){const[c,a]=W(e,n)
;o.cylinder(c,a,r,t,9,s.brass,s.gold,10)}function h(o,e,n,t,r=10){const[s,c]=W(e,n);o.cylinder(s,c,r,t,4,i,i,16),o.cylinder(s,c,.55*r,t+3,3,i,i,12)}function p(o,e,n,t,r,s){
const[c,a]=W(n,t);o.cylinder(c,a,2.5,r,s,b,b,8),e.sphere(c,r+s+4,a,10,[1,.97,.88],8,10),LAMPS.push({x:c,y:r+s+4,z:a})}function f(o,e,n,t,r,d){
const[l,i]=W(e,n),b=a?[.1,.06,.3]:e<360?s.emberDeep:s.tealDeep,u=a?[.16,.1,.42]:c?s.wood:s.woodLight;o.box(l,d/2,i,t,d,r,b,u)}function m(o,e,n,t,r,c,a=1){
for(const r of[-1,1])o.box(e+6*r*a,t+13*a,n,7*a,26*a,8*a,s.dark);o.box(e,t+43*a,n,26*a,34*a,13*a,r,s.cream);for(const s of[-1,1])o.box(e+17*s*a,t+42*a,n,7*a,28*a,7*a,r)
;if(o.sphere(e,t+68*a,n,8.5*a,[.85,.65,.5],8,10),a>1.2){for(const r of[-1,1])o.box(e+3.4*r*a,t+70*a,n+7.6*a,2.2*a,2.8*a,1.8*a,s.dark)
;o.box(e,t+63.5*a,n+8*a,4.4*a,1.4*a,1.8*a,s.dark)}o.cylinder(e,n,11*a,t+74*a,3*a,c,c,12),o.cylinder(e,n,7.5*a,t+76*a,7*a,c,c,10)}
export const SHOT_BADGES=[[672,392],[84,424],[186,424],[278,424],[370,424],[116,552],[423,300],[504,505],[138,826],[104,1104],[596,915],[362,536],[574,602],[112,576]].map(([e,n],t)=>({
n:t+1,name:o[t],x:e,y:n}));export function buildScene(o,i,y){(()=>{if(c=["F","G"].includes(t.hud),a=["G"].includes(t.hud),!1===c)return;const o=[.19,.115,.065];s.wood=o,
s.woodDark=[.16,.1,.06],s.woodLight=[.36,.255,.125],s.brass=[.5,.365,.155],s.cream=[.6,.53,.4],s.steel=[.3,.36,.4],s.steelDark=[.1,.13,.16];const e=[.13,.07,.38];s.bumper=a?e:o,
s.bumperCap=[.72,.58,.34],s.violet=a?e:o,s.red=[1.25,.36,.08],s.ember=[1.38,.42,.05],s.emberDeep=[.72,.26,.06],s.teal=[.06,.52,1.3],s.tealDeep=[.04,.22,.66],s.target=[.55,.24,.08],
s.amber=[.42,.26,.1],s.water=[.035,.03,.12],s.stone=[.3,.26,.42],s.gold=[1.05,.8,.34],s.brass=[.78,.56,.2],d=s.brass,a&&(s.water=[.05,.04,.16],s.stone=[.17,.13,.34],
s.cream=[.55,.52,.62],s.woodLight=[.3,.22,.11],s.dark=[.04,.08,.12])})();const g=d,k=[],D=(e,n={})=>{e.data.length&&k.push({mesh:e.build(o),...n})};{const o=new r
;o.quad([-360,0,-587],[-360,0,587],[360,0,587],[360,0,-587],[1,1,1],[[0,0],[0,1],[1,1],[1,0]]),D(o,{texture:y.floor,floor:!0})}{const o=new r;for(const e of i.segments){
const[n,t]=W(e.x1,e.y1),[r,c]=W(e.x2,e.y2)
;e.y1<340&&e.y2<340&&Math.abs(e.x1-e.x2)<90?o.prism(n,t,r,c,0,20,12,s.woodDark,g):"slingL"===e.kind?o.prism(n,t,r,c,0,16,10,s.emberDeep,s.ember):"slingR"===e.kind?o.prism(n,t,r,c,0,16,10,s.tealDeep,s.teal):o.prism(n,t,r,c,0,13,9,s.wood,s.woodLight)
}o.box(-376,4,0,26,30,1230,s.woodDark,s.wood),o.box(376,4,0,26,30,1230,s.woodDark,s.wood),o.box(0,4,603,770,30,26,s.woodDark,s.wood)
;const e=[[-376,20.5,0,28,3,1232],[376,20.5,0,28,3,1232],[0,20.5,603,772,3,28]];for(const n of e)o.box(n[0],n[1],n[2],n[3],n[4],n[5],g,g);D(o)}const M=[];{const o=new r,e=new r
;for(const n of i.circles){const[t,r]=W(n.x,n.y);if("beaconHub"===n.id&&e.sphere(t,23,r,6,[1,.97,.88],8,10),"bumper"===n.kind){
const e=c?[s.ember,s.teal,s.ember,s.teal]:[s.ember,s.teal,s.gold,s.red],a=e[M.length%e.length];o.cylinder(t,r,n.r,0,24,s.violet,s.violet,20),
o.cylinder(t,r,n.r-5,24,7,a,s.bumperCap,20),M.push({x:t,z:r,id:n.id})}else if("target"===n.kind){const e=t<0?s.red:s.teal;o.box(t,13,r,15,26,15,e,s.cream)
}else o.cylinder(t,r,n.r,0,17,s.brass,g,10)}D(o),D(e,{unlit:!0})}{const[o,e]=W(330,890),[n,t]=W(465,895),c=new r;c.cylinder(o,e,84,0,10,s.brass,s.brass,36),
c.cylinder(n,t,30,0,9,s.brass,s.brass,24),D(c);const a=new r;l(a,o,e,84,10.6,[1,1,1],36),D(a,{texture:y.compass});const d=new r;l(d,n,t,30,9.6,[1,1,1],24),D(d,{texture:y.anchor})}{
const o=new r;[[1,.23,.19],[1,.48,.1],[1,.7,.25],[1,.84,.36],[1,.95,.77],[.22,.88,1],[.07,.71,.65]].forEach((e,n)=>{const[t,r]=W(360,560+44*n);l(o,t,r,13,2.2,c?[.29,.18,.07]:e,4)
}),D(o,{unlit:!0})}{const o=new r;!function(o){const n=19,t=e.map((o,n)=>{const t=e[Math.min(n+1,e.length-1)],r=e[Math.max(n-1,0)];let s=t.x-r.x,c=t.y-r.y
;const a=Math.hypot(s,c)||1;s/=a,c/=a;const[d,l]=W(o.x,o.y);return{cx:d,cz:l,nx:-c,nz:s,h:RAMP_HEIGHTS[n]}});for(let e=0;e<t.length-1;e+=1){const r=t[e],c=t[e+1],a=(e,n,t,s)=>{
o.quad([r.cx+r.nx*n,r.h+t,r.cz+r.nz*n],[c.cx+c.nx*n,c.h+t,c.cz+c.nz*n],[c.cx+c.nx*e,c.h+t,c.cz+c.nz*e],[r.cx+r.nx*e,r.h+t,r.cz+r.nz*e],s)};a(-14,14,0,s.ember)
;const l=[[-19,-14],[14,n]];for(const[o,e]of l)a(o,e,3,d)
;for(const e of[-1,1])o.quad([r.cx+r.nx*n*e,0,r.cz+r.nz*n*e],[c.cx+c.nx*n*e,0,c.cz+c.nz*n*e],[c.cx+c.nx*n*e,c.h,c.cz+c.nz*n*e],[r.cx+r.nx*n*e,r.h,r.cz+r.nz*n*e],s.steelDark)}}(o)
;for(const n of[2,3,5]){const[t,r]=W(e[n].x,e[n].y);o.cylinder(t,r,5,0,RAMP_HEIGHTS[n],s.woodDark,s.woodDark,8)}D(o)}{const o=new r,e=new r,n=new r;!function(o,e,n){
n.quad([-2600,-3,-2600],[-2600,-3,2600],[2600,-3,2600],[2600,-3,-2600],s.water);const t=a?[.55,.48,.95]:[1.02,.96,.86]
;[[-1250,-1150,300,520,240],[-880,-1250,240,680,220],[-560,-1120,200,430,200],[-260,-1220,260,620,260],[60,-1140,220,480,210],[380,-1240,280,700,240],[720,-1130,240,520,220],[1060,-1210,300,640,250],[1420,-1140,260,460,220],[-700,-520,220,430,200],[-590,-120,210,540,200],[-610,300,220,420,200],[710,-500,230,470,210],[600,-80,220,580,210],[620,320,230,440,200]].forEach(([n,r,s,c,a],d)=>{
(d%2?e:o).box(n,c/2-4,r,s,c,a,t)});const r=a?[.58,.5,1]:[1.12,1.02,.86]
;[[-640,-740,190,170],[-430,-720,170,220],[-225,-745,180,150],[0,-725,170,200],[225,-740,185,165],[435,-720,175,215],[645,-745,195,180]].forEach(([n,t,s,c],a)=>{
(a%2?e:o).box(n,c/2-4,t,s,c,130,r)}),n.box(0,16,-870,430,38,74,s.dark),n.box(-40,50,-870,240,32,54,s.cream),n.box(120,66,-870,60,62,40,s.dark),n.box(760,150,-760,26,300,26,s.dark),
n.box(560,292,-760,440,22,22,s.dark),n.box(430,210,-760,6,150,6,s.dark),n.box(430,128,-760,54,22,40,s.woodDark),n.cylinder(-660,-820,40,-3,300,s.stone,s.stone,14),
n.cylinder(-660,-820,54,292,16,s.dark,s.dark,14)}(o,e,n),D(o,{texture:y.facade}),D(e,{texture:y.facade2}),D(n)}{const o=new r,e=new r;!function(o,e){f(o,186,705,132,18,10),
f(o,236,789,24,94,8),f(o,276,704,44,52,8),f(o,155,828,74,16,6),f(o,198,793,84,15,6);for(const e of[130,180,242]){const[n,t]=W(e,718)
;o.cylinder(n,t,4.5,-10,20,s.woodDark,s.woodDark,8)}{const[e,n]=W(186,730);o.box(e,5,n,116,10,20,s.tealDeep,s.teal),o.box(e-20,13,n,30,6,14,s.emberDeep,s.ember)}x(o,146,687,18,10),
u(o,205,677,10),w(o,132,705,10,5),w(o,240,705,10,5),h(o,276,664,8,9),w(o,276,704,8,7),w(o,130,828,6,4),w(o,180,828,6,4),w(o,168,793,6,4),w(o,228,793,6,4),h(o,200,764,0,10),
p(o,e,236,850,0,42),f(o,606,865,80,138,8),w(o,584,820,8,7),w(o,628,820,8,7),w(o,584,908,8,7),w(o,628,908,8,7),h(o,606,864,8,12),p(o,e,574,806,8,38),p(o,e,638,924,8,38),
f(o,143,1131,206,62,5),f(o,560,1131,172,62,5);for(const e of[72,132,192,512,572,624])w(o,e,1138,5,7);h(o,80,948,0,11),w(o,114,974,0,6),w(o,620,948,0,6),x(o,64,1072,26,0),
x(o,632,1072,26,0),u(o,408,800,0),x(o,120,795,38,0);{const[e,n]=W(603,689);o.box(e,11,n,38,22,20,s.dark,s.dark);const t=a?[.06,.14,.2]:s.woodDark;o.prism(e-19,n,e+19,n,22,7,24,t,t)
}x(o,588,732,26,0),u(o,620,718,0),x(o,603,752,14,0),h(o,603,638,0,10),p(o,e,596,614,0,24)}(o,e),function(o){const e=a?[.06,.14,.2]:s.woodDark,n=a?[.09,.2,.28]:s.wood
;if(o.box(0,0,-640,920,12,54,e,n),m(o,0,-640,6,[.2,.27,.44],s.dark),CREW.push({name:"THE HARBOURMASTER",x:0,y:94,z:-640}),t.crewClear)return;const r=2.3
;for(const e of[180,540])x(o,e,1147,38,5),x(o,e,1147,28,43);m(o,-180,560,71,[.75,.55,.2],s.dark,r),CREW.push({name:"THE FERRYMAN",x:-180,y:71+Math.round(88*r),z:560}),
m(o,180,560,71,[.34,.45,.6],s.dark,r),CREW.push({name:"THE LAMPLIGHTER",x:180,y:71+Math.round(88*r),z:560}),o.cylinder(-219.1,566,2.4,71,122,b,b,8),
o.sphere(-219.1,199,566,3.6,s.brass,6,8),h(o,146,1155,5,9),o.cylinder(219.1,566,2.2,109,68,b,b,8),o.sphere(219.1,185,566,7,s.gold,8,10),LAMPS.push({x:219.1,y:185,z:566})}(o),D(o),
D(e,{unlit:!0})}{const o=new r;o.cylinder(-660,-820,22,308,30,s.gold,s.gold,12),D(o,{unlit:!0})}const z={};{const e=new r;e.box(33,8,0,66,16,21,s.red,s.cream),
e.cylinder(0,0,13,0,19,s.brass,g,14),z.flipper=e.build(o)}{const e=new r;e.cylinder(0,0,15,0,24,s.brass,s.brass,20),e.cylinder(0,0,9.5,24,5,s.gold,s.gold,16),
e.cylinder(0,0,3.2,29,4,s.steelDark,s.steelDark,10);const n=(o,n,t,r,s,c,a,d,l)=>{e.quad([o,r,n],[s,d,c],[s,d,-c],[o,r,-n],l),e.quad([o,t,-n],[s,a,-c],[s,a,c],[o,t,n],l),
e.quad([o,t,n],[s,a,c],[s,d,c],[o,r,n],l),e.quad([s,a,-c],[o,t,-n],[o,r,-n],[s,d,-c],l),e.quad([s,a,c],[s,a,-c],[s,d,-c],[s,d,c],l)};n(8,13,3,19,68,8.5,4,17,s.cream),
n(68,9.2,3.3,17.7,92,6.7,4.3,16.3,[.45,.12,.1]),z.flipperFG=e.build(o)}{const e=new r;e.sphere(0,0,0,n.ballRadius,s.gold,12,16),z.ballGold=e.build(o)}{const e=new r
;e.box(0,1.5,0,54,3,110,s.gold,s.gold),z.laneStrip=e.build(o)}{const e=new r;l(e,0,0,1,0,[.62,.58,.5],24),z.blurDisc=e.build(o)}{const e=new r
;e.box(28,9,0,56,18,14,s.gold,s.cream),e.cylinder(0,0,10,0,20,s.brass,s.brass,12),z.gate=e.build(o)}{const e=new r;e.box(0,22,0,70,6,9,s.amber,g),z.beacon=e.build(o)}{const e=new r
;e.box(0,17,0,46,34,7,s.brass,g),z.spinner=e.build(o)}{const e=new r;e.sphere(0,0,0,n.ballRadius,[.93,.87,.68],12,16),z.ball=e.build(o)}{const e=new r
;e.box(0,7,0,30,14,20,s.wood,s.woodLight),z.plunger=e.build(o)}{const e=new r,n=[.85,.42,.1],t=[1,.62,.18];e.box(0,3,-170,20,6,340,n,t),z.tideBar=e.build(o)}{
const e=new r,n=[1.15,.34,.05];e.quad([0,0,0],[1,0,0],[1,0,-1],[0,0,-1],n),z.tideFill=e.build(o)}{const e=new r;l(e,0,0,1,0,s.gold,24),z.glow=e.build(o)}{const e=new r
;l(e,0,0,1,0,[1,.97,.88],16),z.core=e.build(o)}{const e=[1,.95,.65],n=new r;l(n,0,0,38,0,e,20);const t=c?[.29,.18,.07]:[.32,.3,.28],s=new r;l(s,0,0,24,0,t,20),z.laneLit=n.build(o),
z.laneDim=s.build(o);const a=c?[[1,.48,.18],[1,.83,.42],[1,.83,.42],[.25,.88,.77]]:[[1,.45,.12],[1,.66,.2],[1,.85,.35],[.15,.9,.85]];z.laneCols=a.map(e=>{const n=new r
;return l(n,0,0,38,0,e,20),n.build(o)})}{const e=new r;e.quad([0,0,-26],[560,-60,-6],[560,-60,6],[0,0,26],s.gold),e.quad([0,0,-26],[560,-60,6],[560,-60,-6],[0,0,26],s.gold),
z.beam=e.build(o)}return{items:k,dyn:z,bumpers:M}}
