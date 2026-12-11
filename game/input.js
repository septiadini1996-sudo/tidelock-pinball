// EMBERTIDE input: keys, touch zones, plunger pull, nudge.
export const ACTION_CONFIRM=1;export const ACTION_NUDGE_L=2;export const ACTION_NUDGE_R=4;export const ACTION_PAUSE=8;export const ACTION_ORDER_1=16;export const ACTION_ORDER_2=32
;export const ACTION_ORDER_3=64;export const ACTION_LEDGER_1=128;export const ACTION_LEDGER_2=256;export const ACTION_LEDGER_3=512;export const ACTION_MANIFEST=1024
;export function createInput(e,t){const n={left:!1,right:!1,plunger:!1};let o=0,r=null;const c=new Map;function i(){t&&t()}function d(e,t,n){const o=(e-n.left)/n.width
;return(t-n.top)/n.height>.82&&o>.3&&o<.7?"plunger":o<.5?"left":"right"}function p(){n.left=[...c.values()].includes("left"),n.right=[...c.values()].includes("right"),
n.plunger=[...c.values()].includes("plunger")}e.addEventListener("pointerdown",t=>{i();const n=e.getBoundingClientRect();r={x:(t.clientX-n.left)/n.width*720,
y:(t.clientY-n.top)/n.height*1280};const l=d(t.clientX,t.clientY,n);c.set(t.pointerId,l),o|=1,p(),t.preventDefault()}),e.addEventListener("pointermove",t=>{
c.has(t.pointerId)&&(c.set(t.pointerId,d(t.clientX,t.clientY,e.getBoundingClientRect())),p())});const l=e=>{c.delete(e.pointerId),p()};e.addEventListener("pointerup",l),
e.addEventListener("pointercancel",l);const s={ArrowLeft:"left",ArrowRight:"right",ArrowDown:"plunger",Space:"plunger"};return window.addEventListener("keydown",e=>{i()
;const t=s[e.code]
;t?("plunger"!==t||n.plunger||(o|=1),n[t]=!0,e.preventDefault()):"KeyZ"===e.code?o|=2:"KeyM"===e.code?o|=4:"Digit1"===e.code?o|=16:"Digit2"===e.code?o|=32:"Digit3"===e.code?o|=64:"Digit4"===e.code?o|=128:"Digit5"===e.code?o|=256:"Digit6"===e.code?o|=512:"KeyC"===e.code?o|=1024:"Enter"===e.code?o|=1:"KeyP"!==e.code&&"Escape"!==e.code||(o|=8)
}),window.addEventListener("keyup",e=>{const t=s[e.code];t&&(n[t]=!1,e.preventDefault())}),{held:n,takeActions(){const e=o;return o=0,e},get lastTap(){return r}}}
