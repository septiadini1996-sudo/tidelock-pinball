// EMBERTIDE renderer: WebGL table plus screen-space HUD overlay.
import{VIEW as e,SCREEN as t,INK as r,FONT as l,STAGE as n}from"./render/palette.js";import{NAMED_SHOTS as s}from"./table.js";import{createHud as a}from"./render/hud.js"
;import{litShotNames as o}from"./render/hudvariant.js";import{createScene3D as i}from"./render3d/render3d.js";import{drawLastFerry as d}from"./render/ferryview.js"
;import{FERRY as f}from"./ferry.js";export{VIEW,SCREEN,INK,fmt}from"./render/palette.js";export function createRenderer(c){const h=i(c),u=document.createElement("canvas")
;u.width=e.width,u.height=e.height,u.style.position="fixed",u.style.pointerEvents="none",u.style.zIndex="5",document.body.appendChild(u);const y=u.getContext("2d")
;function p(e,t,r,n,s,a="left",o=600){y.font=`${o} ${n}px ${l}`,y.fillStyle=s,y.textAlign=a,y.textBaseline="middle",y.fillText(e,t,r)}const x=a({ctx:y,text:p
}),m=new Set(["T-LANE","I-LANE","D-LANE","E-LANE","FERRY RAMP","GOLD LANE","BALL LOCK"]);return{draw:function(a){const i=c.getBoundingClientRect();if(u.style.left=`${i.left}px`,
u.style.top=`${i.top}px`,u.style.width=`${i.width}px`,u.style.height=`${i.height}px`,h.draw(a),y.clearRect(0,0,e.width,e.height),x.drawHud(a.rules),x.drawNowLine(a.rules),
a.screen===t.PLAY&&(n.hud||(x.drawChip(a.rules),x.drawBanner(a.rules)),n.landscape||x.drawCallouts(a.rules),!a.overlay)){if(n.hud&&a.__badges){const e=o(a.rules)
;for(const t of a.__badges){const r=s[t.n-1];if(!e.has(r)||m.has(r))continue;const l=["F","G"].includes(n.hud),a=t.n%2==0&&!l,o=l&&t.n%2==0;y.beginPath(),
y.arc(t.x,t.y,26,0,2*Math.PI),y.fillStyle=a?"rgba(183,140,255,0.28)":o?"rgba(255,122,46,0.30)":"rgba(46,230,200,0.28)",y.fill(),y.beginPath(),y.arc(t.x,t.y,17,0,2*Math.PI),
y.strokeStyle=a?"#b78cff":o?"#FF7A2E":"#2ee6c8",y.lineWidth=3.5,y.stroke(),y.beginPath(),y.arc(t.x,t.y,6,0,2*Math.PI),y.fillStyle="#fff3c4",y.fill()}
}else if(a.__badges)for(const e of a.__badges){y.beginPath();const t=17.5;y.arc(e.x,e.y,t,0,2*Math.PI),y.fillStyle="rgba(255,210,87,0.22)",y.fill(),y.beginPath();const l=14
;y.arc(e.x,e.y,l,0,2*Math.PI),y.fillStyle="#241505",y.fill(),y.strokeStyle=r.gold;const n=3.2;y.lineWidth=n,y.stroke(),p(`${e.n}`,e.x,e.y+.5,13,r.gold,"center",800)}
a.rules.lastFerry&&a.rules.lastFerry.phase!==f.IDLE&&a.rules.lastFerry.phase!==f.RESULT?d(y,p,a):n.landscape?a.sidePanels&&a.sidePanels(y,p,a):x.drawShotIndex(),
n.hud||(x.drawActionCallout(a.rules),x.drawProofPanels(a.rules))}if(a.screen===t.OVER&&"A"===n.hud&&a.sidePanels&&a.sidePanels(y,p,a),
a.__crewLabels&&!n.hud)for(const t of a.__crewLabels){y.font=`700 11px ${l}`
;const n=y.measureText(t.name).width+12,s=Math.min(Math.max(t.x,n/2+4),e.width-n/2-4),a="rgba(16,11,6,0.82)";y.fillStyle=a,y.fillRect(s-n/2,t.y-10,n,20),
p(t.name,s,t.y,11,r.cream,"center",700)}a.overlay&&a.overlay(y,p,a),x.drawFooter(a.screen)},text:p}}
