import{cargoIcon}from"./cargo-manifest.js";
import{e}from"./cover-and-panel-ink.js";
export const k=[{name:"MARA VANE",
role:"TEA MERCHANT",coat:"#7a4a2b",hat:"cap",skin:"#e8b98a"},{name:"TOMAS REED",role:"ROPE MAKER",coat:"#5d6b4a",hat:"bare",skin:"#c98a5a"},{name:"INES HALD",role:"LAMP KEEPER",
coat:"#8a6a24",hat:"hood",skin:"#f0c8a0"},{name:"PIETER LUND",role:"CHART SELLER",coat:"#3e5a6b",hat:"cap",skin:"#e8b98a"},{name:"ANNA KOVAC",role:"BELL FOUNDER",coat:"#6b3a4a",
hat:"bonnet",skin:"#f0c8a0"},{name:"JONAS PIKE",role:"SAIL MAKER",coat:"#4a5d7a",hat:"bare",skin:"#8a5a3a"},{name:"GRETA MOSS",role:"BRINE COOPER",coat:"#71563a",hat:"bonnet",
skin:"#e8b98a"},{name:"ELIAS VORN",role:"COMPASS SMITH",coat:"#54486b",hat:"cap",skin:"#c98a5a"},{name:"RUTH HARROW",role:"CHAIN SMITH",coat:"#5a3a3a",hat:"hood",skin:"#8a5a3a"},{
name:"NILS BERG",role:"FLAG SEWER",coat:"#3a6b5d",hat:"cap",skin:"#f0c8a0"},{name:"SARA LIND",role:"FISH MONGER",coat:"#6b5a2e",hat:"bonnet",skin:"#c98a5a"},{name:"OTTO FENN",
role:"MAIL CLERK",coat:"#44506b",hat:"cap",skin:"#e8b98a"}];
export function passenger(t,o,l,a,r,n=1.14){t.save(),t.translate(a,r),t.scale(n,n),t.translate(-a,-r)
;const i=t.createRadialGradient(a,r-38,4,a,r-38,52);i.addColorStop(0,"rgba(255,190,90,0.44)"),i.addColorStop(1,"rgba(255,190,90,0)"),t.fillStyle=i;const c=[a-54,r-92,108,100]
;t.fillRect(...c),t.fillStyle="#2a1c10",t.fillRect(a-9,r-24,7,22),t.fillRect(a+2,r-24,7,22),t.fillRect(a-11,r-3,10,3),t.fillRect(a+1,r-3,10,3),t.fillStyle=o.coat,t.beginPath(),
t.moveTo(a-13,r-22),t.lineTo(a-10,r-56),t.quadraticCurveTo(a,r-62,a+10,r-56),t.lineTo(a+13,r-22),t.closePath(),t.fill(),t.fillStyle="rgba(255,214,140,0.35)",
t.fillRect(a+8,r-54,3,30),t.fillStyle="rgba(20,12,4,0.55)",t.fillRect(a-11,r-36,22,3.5),t.strokeStyle=o.coat,t.lineWidth=6,t.lineCap="round",t.beginPath(),t.moveTo(a-10,r-52),
t.lineTo(a-16,r-34),t.stroke(),t.beginPath(),t.moveTo(a+10,r-52),t.lineTo(a+19,r-42),t.stroke(),t.save(),t.translate(a+24,r-44),t.scale(1.9,1.9),cargoIcon(t,l,0,0,e.gold),t.restore(),
t.fillStyle=o.skin,t.beginPath(),t.arc(a,r-66,9.5,0,2*Math.PI),t.fill(),t.fillStyle="#241505",t.beginPath(),t.arc(a-3.2,r-67,1.3,0,2*Math.PI),t.arc(a+3.2,r-67,1.3,0,2*Math.PI),
t.fill(),t.strokeStyle="rgba(36,21,5,0.7)",t.lineWidth=1.2,t.beginPath(),t.arc(a,r-62.5,3,.25,Math.PI-.25),t.stroke(),t.fillStyle="#33240f","cap"===o.hat?(t.beginPath(),
t.arc(a,r-70,10,Math.PI,0),t.fill(),t.fillRect(a+2,r-71.5,12,2.6)):"bonnet"===o.hat?(t.beginPath(),t.arc(a,r-68,11.5,.95*Math.PI,2.05*Math.PI),t.lineTo(a+10,r-58),
t.lineTo(a-10,r-58),t.closePath(),t.fill()):"hood"===o.hat?(t.strokeStyle=o.coat,t.lineWidth=5,t.beginPath(),t.arc(a,r-66,12,.85*Math.PI,2.15*Math.PI),t.stroke()):(t.beginPath(),
t.arc(a,r-69,9.5,1.05*Math.PI,1.95*Math.PI),t.lineTo(a+9,r-68),t.lineTo(a-9,r-68),t.closePath(),t.fill()),t.restore()}
