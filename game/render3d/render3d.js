// EMBERTIDE 3D renderer: cameras, lamps, balls, crew labels.
import{FERRY as t}from"../ferry.js";import{gateIsOpen as e}from"../rules.js";import{FLIPPER as n}from"../flippers.js"
;import{BEACON as o,GATE as l,NAMED_SHOTS as a,buildTable as i}from"../table.js";import{STAGE as r}from"../render/palette.js"
;import{celebrationStrength as s}from"../render/celebrate.js"
;import{createGL as d,drawMesh as c,m3Normal as f,m4Identity as m,m4LookAt as y,m4Model as u,m4Multiply as p,m4Perspective as h,makeTexture as g,updateTexture as b}from"./gl.js"
;import{buildScene as x,rampHeightAt as v,CREW as w,LAMPS as F,SHOT_BADGES as G,W as A}from"./scene.js"
;import{makeAnchorTexture as M,makeCompassTexture as I,makeFacadeTexture as _,makeFloorTexture as j}from"./textures.js"
;import{disciplineRamp as D,pixelRamp as E,tideRamp as T}from"../render/tidepalette.js";const z={eye:[0,980,1120],tgt:[0,0,-40],fov:50},B={eye:[0,320,960],tgt:[0,10,-140],fov:48
},R={eye:[0,900,1010],tgt:[0,0,-40],fov:46},N={eye:[0,320,960],tgt:[0,10,-140],fov:48},P={eye:[0,860,950],tgt:[0,0,-20],fov:44},O={eye:[0,720,1e3],tgt:[0,0,230],fov:46},C={
eye:[0,470,980],tgt:[0,0,175],fov:48},H={fov:47,eye:[150,640,1020],tgt:[70,0,190]},L={fov:46,eye:[0,760,1020],tgt:[0,0,200]
},S=[-.45,.8,.55],k=[.085,.062,.042],U=(t,e,n)=>t+(e-t)*n,W=(t,e,n)=>[U(t[0],e[0],n),U(t[1],e[1],n),U(t[2],e[2],n)];export function createScene3D(V){const X=d(V)
;if(!X)return console.error("gen3d: WebGL unavailable, scene disabled"),{draw(){}};const{gl:q,loc:J}=X;X.identity=m(new Float32Array(16)),
X.identity3=new Float32Array([1,0,0,0,1,0,0,0,1]);const K=["E","F","G"].includes(r.hud),Q=["F","G"].includes(r.hud),Y="G"===r.hud;let Z=0;const $=t=>g(q,t),tt={
floor:$(j(K?0:null,Q,Y)),facade:$(_(7,Y)),facade2:$(_(21,Y)),compass:$(I(Y)),anchor:$(M(Y))
},et=i(),nt=x(q,et,tt),ot=Object.fromEntries(et.sensors.map(t=>[t.id,t])),lt=new Float32Array(16),at=new Float32Array(16),it=new Float32Array(16),rt=new Float32Array(16),st=new Float32Array(16),dt=new Float32Array(9),ct=new Float32Array(16)
;function ft(t){p(st,it,t),q.uniformMatrix4fv(J.uMVP,!1,st)}return{draw:function(i){
const d=i.rules,g=d.lastFerry&&d.lastFerry.phase===t.BOARDING?.85:0,x=Math.max(g,r.hudH?s(d):r.hud?0:s(d)),M="play"===i.screen&&("D"===r.hud||K),I={furnace:H,play:L
}[r.cam]||(M?O:r.hud?P:r.landscape?R:z),_=r.hudH?C:r.landscape?N:B,$=W(I.eye,_.eye,x),et=W(I.tgt,_.tgt,x),st=U(I.fov,_.fov,x)*Math.PI/180,mt=Y?E:Q?D:K?T:null,yt=mt?mt(d.tide):null
;if(yt){const t=2*Math.round(d.tide/2);if(t!==Z){Z=t;const e=j(t,Q,Y);b(q,tt.floor,e)}}
const ut=yt?yt.fog:W(k,[.16,.11,.058],x),pt=r.landscape?r.tableX:0,ht=r.landscape?r.tableW:V.width;q.viewport(pt,0,ht,V.height),q.clearColor(ut[0],ut[1],ut[2],1),
q.clear(q.COLOR_BUFFER_BIT|q.DEPTH_BUFFER_BIT),h(lt,st,ht/V.height,10,8e3),y(at,$,et,[0,1,0]),p(it,lt,at),q.uniform3fv(J.uSun,S),q.uniform3fv(J.uFogColor,ut),
q.uniform1f(J.uFogNear,U(3200,6e3,x)),q.uniform1f(J.uFogFar,U(8e3,13e3,x)),q.uniform3fv(J.uCamPos,$)
;const gt=d.lastFerry&&d.lastFerry.phase,bt=gt===t.RISING||gt===t.BOARDING||gt===t.DEPARTING?1:Math.min(Math.max(d.tide,0),100)/100;q.uniform1f(J.uTide,bt),
q.uniform1f(J.uTime,Number(d.now));const xt=(t,e,n)=>{const o=it[0]*t+it[4]*e+it[8]*n+it[12],l=it[1]*t+it[5]*e+it[9]*n+it[13],a=it[3]*t+it[7]*e+it[11]*n+it[15];if(a<=0)return null
;const i=o/a,r=l/a;return Math.abs(i)>1||r<-1||r>1?null:{x:pt+(.5*i+.5)*ht,y:(.5-.5*r)*V.height}};ft(X.identity);for(const e of nt.items){const n=e.texture===tt.floor
;let o=yt&&!n?yt.worldTint:void 0;if(Q&&e.texture&&!n){const t=e.texture===tt.compass||e.texture===tt.anchor?.42:.46;o=o.map(e=>e*t)}
gt!==t.BOARDING||e.texture!==tt.facade&&e.texture!==tt.facade2||(o=(o||[1,1,1]).map(t=>.3*t));const l={texture:e.texture,unlit:e.unlit,alpha:e.alpha,tint:o,floor:e.floor}
;c(X,e.mesh,l),ft(X.identity)}const vt=(t,e,n,o,l=0,a={})=>{u(rt,e,n,o,l),(a.sx||a.sz)&&(m(ct),ct[0]=a.sx||1,ct[10]=a.sz||1,p(rt,rt,ct)),ft(rt),f(dt,rt),c(X,t,{model:rt,normal:dt,
...a}),ft(X.identity)};[["laneT","T"],["laneI","I"],["laneD","D"],["laneE","E"]].forEach(([t,e],n)=>{const o=ot[t],[l,a]=A(o.x,o.y),i=d.letters[e]?nt.dyn.laneCols[n]:nt.dyn.laneDim
;vt(i,l,1.5,a,0,{unlit:!!d.letters[e]}),d.letters[e]&&(u(rt,l,2.5,a,0,0,0,13),ft(rt),c(X,nt.dyn.core,{model:rt,unlit:!0,alpha:.9}),ft(X.identity))})
;const[wt,Ft]=A(l.pivot.x,l.pivot.y);vt(nt.dyn.gate,wt,0,Ft,-i.devices.gate.angle);const[Gt,At]=A(o.x,o.y);vt(nt.dyn.beacon,Gt,0,At,-i.devices.beacon.angle)
;const[Mt,It]=A(ot.spinner.x,ot.spinner.y);vt(nt.dyn.spinner,Mt,0,It,i.spinnerAngle);for(const t of[i.flippers.left,i.flippers.right]){const[e,n]=A(t.pivot.x,t.pivot.y)
;vt(nt.dyn.flipper,e,0,n,-t.angle,M?{unlit:!0}:{})}const[_t,jt]=A(672,1146+16*i.devices.plunger.charge);vt(nt.dyn.plunger,_t,0,jt,0);const[Dt,Et]=A(49,960)
;vt(nt.dyn.tideBar,Dt,1,Et,0,{sz:Math.max(d.tide/100,.001)});for(const t of i.balls){if("gone"===t.mode)continue;const[e,n]=A(t.x,t.y),o="ramp"===t.mode?v(t.x,t.y)+11:11
;if(M||t.gold)if(!0===M){const l=t.big?2.6:1.35;u(rt,e,o,n,0,0,0,l),ft(rt),c(X,nt.dyn.ballGold,{model:rt,unlit:!0,tint:t.big?[1.45,1.02,.38]:K?[1.55,1.48,1.34]:void 0}),
ft(X.identity),t.big&&(u(rt,e-11,o+17,n-7,0,0,0,.85),ft(rt),c(X,nt.dyn.ballGold,{model:rt,unlit:!0,tint:[2.2,2.1,1.9]}),ft(X.identity))}else vt(nt.dyn.ballGold,e,o,n,0,{unlit:!0
});else vt(nt.dyn.ball,e,o,n,0)}if(x>.02){const t=(t,e,n,o,l,a)=>{u(rt,e,n,o,t.side>0?Math.PI:0,0,a,l),ft(rt),f(dt,rt),c(X,nt.dyn.flipperFG,{model:rt,normal:dt,alpha:x}),
ft(X.identity)};t(i.flippers.left,-150,30,600,1.7,-.15-.89*(i.flippers.left.angle-n.restAngle)),
t(i.flippers.right,150,55,595,1.7,-.22-.86*(Math.PI-i.flippers.right.angle-n.restAngle))}if(x>.02&&i.balls.length&&"gone"!==i.balls[0].mode){
const t=i.balls[0],[e,n]=A(t.x,t.y),o="ramp"===t.mode?v(t.x,t.y)+11:11,l=U(1,1.15,x);u(rt,U(e,0,x),U(o,130,x),U(n,630,x),0,0,0,l),ft(rt),f(dt,rt),c(X,nt.dyn.ballGold,{model:rt,
normal:dt,unlit:!0}),ft(X.identity)}if(q.depthMask(!1),d.tide>2){u(rt,-326,2.5,580),m(ct),ct[0]=616,ct[10]=d.tide/100*760,p(rt,rt,ct),ft(rt),f(dt,rt)
;const t=Q?.03+.05*yt.t:yt?.05+.13*yt.t:.2,e=Q?[.15,.75,.68]:yt?yt.worldTint:void 0;c(X,nt.dyn.tideFill,{model:rt,normal:dt,alpha:t,tint:e})}const Tt=.3*Math.sin(.3*d.now)-.45
;u(rt,-660,320,-820,Tt,0,-.05),ft(rt),f(dt,rt),c(X,nt.dyn.beam,{model:rt,normal:dt,alpha:.14,unlit:!0});for(const t of i.balls){if("gone"===t.mode||!t.trail)continue
;const e=t.trail.length;for(let n=0;n<e;n+=1){const o=t.trail[n],[l,a]=A(o.x,o.y),i="ramp"===t.mode?v(o.x,o.y)+11:12,r=(n+1)/e;u(rt,l,i,a,0,0,0,M?5+10*r:5+11*r),ft(rt),
c(X,nt.dyn.glow,{model:rt,alpha:r*(t.big?.55:M?.3:.14+.32*x),unlit:!0,tint:t.big?[.1,.85,.72]:void 0})}}for(const t of i.balls){if(!t.big||"gone"===t.mode)continue
;const[e,n]=A(t.x,t.y);u(rt,e,3,n,0,0,0,40),ft(rt),c(X,nt.dyn.glow,{model:rt,alpha:.95,unlit:!0,tint:[.1,.85,.72]}),u(rt,e,4,n,0,0,0,34),ft(rt),c(X,nt.dyn.glow,{model:rt,alpha:.98,
unlit:!0,tint:[.1,.07,.05]})}if(ft(X.identity),i.balls.filter(t=>"gone"!==t.mode).length>1&&(i.balls.forEach((t,e)=>{if("gone"===t.mode)return
;const[n,o]=A(t.x,t.y),l="ramp"===t.mode?v(t.x,t.y)+11:11;u(rt,n,l,o,0,0,0,30),ft(rt);const a=e%2?[1,.48,.18]:[.25,.88,.77];c(X,nt.dyn.glow,{model:rt,alpha:.55,unlit:!0,tint:a})}),
ft(X.identity)),!0===M){const t=K?.24:.16,e=K?[1.45,.52,.16]:void 0;for(const n of i.balls){if("gone"===n.mode)continue;const[o,l]=A(n.x,n.y),a="ramp"===n.mode?v(n.x,n.y)+11:11
;u(rt,o,a,l,0,0,0,1.55),ft(rt),c(X,nt.dyn.ballGold,{model:rt,alpha:t,unlit:!0,tint:e})}ft(X.identity)}if(x>.02&&i.balls.length&&"gone"!==i.balls[0].mode){const t=i.balls[0]
;u(rt,0,130,630,0,0,0,1.7),ft(rt),c(X,nt.dyn.ballGold,{model:rt,alpha:(r.hudH?.06:.12)*x,unlit:!0});const e=Math.max(t.trail?t.trail.length:0,1);for(let t=0;t<e;t+=1){
const n=(t+1)/e;u(rt,125*(1-n),130+170*(1-n),630-55*(1-n),0,0,0,.3+.55*n),ft(rt),c(X,nt.dyn.ballGold,{model:rt,alpha:n*(r.hudH?.2:.4)*x,unlit:!0})}ft(X.identity)}if(e(d)){
for(let t=0;t<3;t+=1){const[e,n]=A(502,500+140*t),o=(.25+.55*(.5+.5*Math.sin(5*d.now-1.1*t)))*("furnace"===r.cam?1:.35+.65*x);vt(nt.dyn.laneStrip,e,3,n,0,{unlit:!0,alpha:o})}
const t=1+.6*x,[e,n]=A(502,600);u(rt,e,3,n,0,0,0,34),ft(rt);const o="furnace"===r.cam?.85:.38*t;c(X,nt.dyn.glow,{model:rt,alpha:o,unlit:!0});const[l,a]=A(472,452)
;if("furnace"===r.cam){
const t=[[76,3,.95,[1,.58,.43]],[64,4,.98,[.48,.14,.07]],[48,5,.98,[.85,.24,.1]],[32,6,1,[1,.35,.24]],[17,7,1,[1.5,.85,.45]],[96,10,.35,[1,.5,.3]],[58,30,.6,[1,.45,.25]],[40,56,.45,[1,.42,.22]],[24,84,.3,[1,.4,.2]]]
;for(const[e,n,o,i]of t)u(rt,l,n,a,0,0,0,e),ft(rt),c(X,nt.dyn.glow,{model:rt,alpha:o,unlit:!0,tint:i})}else u(rt,l,4,a,0,0,0,27),ft(rt),c(X,nt.dyn.glow,{model:rt,alpha:.46*t,
unlit:!0});x>.02&&(u(rt,e,6,n,0,0,0,145),ft(rt),c(X,nt.dyn.glow,{model:rt,alpha:.38*x,unlit:!0}))}for(const t of nt.bumpers){const e=i.devices.bumperFlash[t.id]||0
;e<=.02||(u(rt,t.x,34,t.z,0,0,0,42),ft(rt),c(X,nt.dyn.glow,{model:rt,alpha:.72*e,unlit:!0}))}const zt=(Q?.16:.4)+.22*x,Bt=Q?.55:.95;for(const t of F){u(rt,t.x,t.y,t.z,0,0,0,22),
ft(rt),c(X,nt.dyn.glow,{model:rt,alpha:zt,unlit:!0});const e=19;u(rt,t.x,t.y,t.z,0,0,0,e),ft(rt),c(X,nt.dyn.core,{model:rt,unlit:!0,alpha:Bt}),ft(X.identity)}const Rt=Q?.45:.85
;for(const t of nt.bumpers){const e=11;u(rt,t.x,36,t.z,0,0,0,e),ft(rt),c(X,nt.dyn.core,{model:rt,unlit:!0,alpha:Rt}),ft(X.identity)}u(rt,-660,323,-820,0,0,0,4.2),ft(rt),
c(X,nt.dyn.ballGold,{model:rt,alpha:.24+.24*x,unlit:!0});{const[t,e]=A(ot.spinner.x,ot.spinner.y);u(rt,t,18,e,0,0,0,30),ft(rt),c(X,nt.dyn.blurDisc,{model:rt,alpha:.16+.22*x,
unlit:!0})}if(q.depthMask(!0),i.__crewLabels=[],x<.6)for(const t of w){const e=xt(t.x,t.y,t.z);e&&i.__crewLabels.push({name:t.name,...e})}if(i.__badges=[],
x<.6&&("play"===i.screen||"over"===i.screen))for(const t of G){const[e,n]=A(t.x,t.y),o=xt(e,14,n);o&&i.__badges.push({n:t.n,name:a[t.n-1],...o})}ft(X.identity)}}}
