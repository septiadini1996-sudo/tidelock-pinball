import{r}from"./texture-helpers.js";
export function makeFacadeTexture(l=7,e=!1){const[t,i]=r(256,256),a=function(l){let e=l>>>0;return()=>(e=1664525*e+1013904223>>>0,e/4294967296)}(l),o=e?"#102636":"#201409"
;i.fillStyle=o,i.fillRect(0,0,256,256);for(let l=0;l<14;l+=1)for(let t=0;t<9;t+=1){const o=10+27*t,r=8+17.5*l,f=a()
;if(f<.76)i.fillStyle=f<.34?"rgba(255,190,80,0.98)":"rgba(245,234,210,0.95)";else{const l=e?"#16303f":"#241a12";i.fillStyle=l}i.fillRect(o,r,14,10)}return t}
export function makeCompassTexture(l=!1){const[e,t]=r(256,256),i=l?"#122c3e":"#23150a";t.fillStyle=i,t.fillRect(0,0,256,256)
;const a=128,o=128,f=l?["#2a4a5e","#8a6a30"]:["#f5ead2","#c9a227"];for(let l=0;l<16;l+=1){const e=l/16*Math.PI*2,i=(l+1)/16*Math.PI*2;t.fillStyle=f[l%2],t.beginPath(),
t.moveTo(a,o),t.lineTo(a+108*Math.cos(e),o+108*Math.sin(e)),t.lineTo(a+108*Math.cos(i),o+108*Math.sin(i)),t.closePath(),t.fill()}return t.strokeStyle="#7d5f1e",t.lineWidth=10,
t.beginPath(),t.arc(a,o,112,0,2*Math.PI),t.stroke(),t.fillStyle=i,t.beginPath(),t.arc(a,o,26,0,2*Math.PI),t.fill(),t.fillStyle="#ffd257",t.beginPath(),t.arc(a,o,12,0,2*Math.PI),
t.fill(),e}
export function makeAnchorTexture(l=!1){const[e,t]=r(128,128),i=l?"#122c3e":"#23150a";t.fillStyle=i,t.fillRect(0,0,128,128);const a=64;t.strokeStyle="#7d5f1e",
t.lineWidth=6,t.beginPath(),t.arc(a,64,56,0,2*Math.PI),t.stroke(),t.strokeStyle="#ffd257",t.fillStyle="#ffd257",t.lineWidth=7,t.beginPath(),t.arc(a,34,9,0,2*Math.PI),t.stroke(),
t.beginPath(),t.moveTo(a,43),t.lineTo(a,98),t.stroke(),t.beginPath(),t.moveTo(44,56),t.lineTo(84,56),t.stroke(),t.beginPath(),t.moveTo(34,78),t.quadraticCurveTo(36,102,a,100),
t.quadraticCurveTo(92,102,94,78),t.stroke();for(const l of[-1,1])t.beginPath(),t.moveTo(a+30*l,66),t.lineTo(a+30*l,84),t.lineTo(a+16*l,76),t.closePath(),t.fill();return e}
