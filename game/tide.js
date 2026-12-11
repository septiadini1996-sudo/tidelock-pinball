// EMBERTIDE ember tide: tiers, multiplier, furnace gate window.
export const GATE_WINDOW=20;export function tideMult(e){return e.gateTimer>0||e.tide>=100?3:e.tide>=40?2:1}export function tideTier(e){return e.gateTimer>0||e.tide>=100?{
label:"FULL",color:"#37e0ff",mult:3}:e.tide>=40?{label:"RISING",color:"#ffd257",mult:2}:{label:"SLACK",color:"#8fa3c8",mult:1}}export function gateIsOpen(e){return e.gateTimer>0}
