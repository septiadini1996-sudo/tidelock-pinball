import{INK as e,fmt as t}from"../render.js";
import{FONT as o,STAGE as l}from"../render/palette.js";
import{NAMED_SHOTS as a}from"../table.js";
import{UPGRADES as s,manifestProgress as E,nightTarget as f}from"../meta.js";
export{e,t,o,l,a,s,E,f};
export const S="rgba(20,14,8,0.55)",T="rgba(20,14,8,0.22)",d="#33200e",R="#b98a2e",h="#a79a85",A="ONE ORDER. THE QUAY REMEMBERS IT.",g=[["1","LOAD THE BELLS","NEXT BANK PAYS x1.5","THIS BALL STARTS AT EMBER TIDE 25"],["2","STOKE THE FURNACE","BALL SAVE 8s → 14s","QUAY WALL SAVES TWICE"],["3","RIDE THE EMBERS","LOCKED BALL CARRIES OVER","TILT AT 2 NUDGES THIS BALL"]]
;
export const STAKE="FILL THE EMBER TIDE BEFORE THE LAST FERRY SAILS — WHEN THE TIDE RUNS MOLTEN, THE FURNACE GATE SWINGS OPEN AND THE JACKPOT IS POURED IN GOLD.";
export function wrap(e,t){
const o=e.split(" "),l=[];let a="";for(const e of o)(a+" "+e).trim().length>t&&a?(l.push(a.trim()),a=e):a+=" "+e;return a.trim()&&l.push(a.trim()),l}
export function box(t,o,a,r,n){
const i="G"===l.hud?"rgba(13,34,51,0.96)":"rgba(36,21,5,0.94)";t.fillStyle=i,t.fillRect(o,a,r,n),t.strokeStyle=e.gold,t.lineWidth=2,t.strokeRect(o,a,r,n)}
export function coverOverlay(t){return(t,o)=>{t.fillStyle="rgba(20,14,8,0.30)",t.fillRect(0,56,720,1174),box(t,46,104,628,222),o("EMBERTIDE",360,158,56,e.gold,"center",800),
o("T H E · T I D E · R U N S · M O L T E N",360,200,13,e.muted,"center",700),wrap(STAKE,48).forEach((t,l)=>o(t,360,232+23*l,15.5,e.cream,"center",700)),
o("TAP OR PRESS SPACE TO START",360,306,16,e.cyan,"center",800)}}
