import{DISCIPLINE_INK as l,disciplineRamp as t,pixelRamp as i,tideRamp as a}from"../../render/tidepalette.js";
export{l,t,i,a};
export function o(l,e){for(const[t,i]of e)l.addColorStop(t,i)
;return l}
export function r(l,e){const t=document.createElement("canvas");return t.width=l,t.height=e,[t,t.getContext("2d")]}
