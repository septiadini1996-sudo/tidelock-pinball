import{E,R,T,e,h,l,t}from"./cover-and-panel-ink.js";
export function cargoIcon(e,t,o,l,a="#3a2812"){switch(e.save(),e.translate(o,l),e.strokeStyle=a,e.fillStyle=a,e.lineWidth=1.6,e.beginPath(),t){
case"TEA CRATES":e.strokeRect(-6,-5,12,10),e.moveTo(-6,-5),e.lineTo(6,5),e.moveTo(6,-5),e.lineTo(-6,5),e.stroke();break;case"ROPE COILS":e.arc(0,0,6,0,2*Math.PI),e.stroke(),
e.beginPath(),e.arc(0,0,3.2,0,2*Math.PI),e.stroke();break;case"LAMP OIL":e.moveTo(-3,-7),e.lineTo(3,-7),e.lineTo(5,2),e.lineTo(-5,2),e.closePath(),e.stroke(),e.beginPath(),
e.moveTo(-5,5.5),e.lineTo(5,5.5),e.stroke(),e.beginPath(),e.arc(0,-1,1.4,0,2*Math.PI),e.fill();break;case"CHART TUBES":e.strokeRect(-8,-3,11,6),e.beginPath(),
e.arc(4.5,0,3,0,2*Math.PI),e.stroke(),e.beginPath(),e.arc(4.5,0,1,0,2*Math.PI),e.fill();break;case"FERRY BELLS":e.moveTo(-5,4),e.quadraticCurveTo(-5,-4,0,-5.5),
e.quadraticCurveTo(5,-4,5,4),e.lineTo(6.5,6),e.lineTo(-6.5,6),e.closePath(),e.stroke(),e.beginPath(),e.arc(0,6,1.3,0,2*Math.PI),e.fill();break;case"SAILCLOTH":e.moveTo(0,-7),
e.lineTo(6,5),e.lineTo(0,5),e.closePath(),e.fill(),e.beginPath(),e.moveTo(-1.5,5),e.lineTo(-6,5),e.lineTo(-1.5,-3),e.stroke();break;case"BRINE BARRELS":e.moveTo(-5,-6),
e.lineTo(5,-6),e.quadraticCurveTo(8,0,5,6),e.lineTo(-5,6),e.quadraticCurveTo(-8,0,-5,-6),e.stroke(),e.beginPath(),e.moveTo(-6.8,-2),e.lineTo(6.8,-2),e.moveTo(-6.8,2),
e.lineTo(6.8,2),e.stroke();break;case"COMPASS PARTS":e.arc(0,0,6.5,0,2*Math.PI),e.stroke(),e.beginPath(),e.moveTo(0,-4.5),e.lineTo(2,0),e.lineTo(0,4.5),e.lineTo(-2,0),
e.closePath(),e.fill();break;case"ANCHOR CHAIN":e.moveTo(0,-4),e.lineTo(0,6),e.moveTo(-4,-1.5),e.lineTo(4,-1.5),e.moveTo(-6,1),e.quadraticCurveTo(-6,7,0,7),
e.quadraticCurveTo(6,7,6,1),e.stroke(),e.beginPath(),e.arc(0,-5.5,1.8,0,2*Math.PI),e.stroke();break;case"SIGNAL FLAGS":e.moveTo(-5,-7),e.lineTo(-5,7),e.stroke(),e.beginPath(),
e.moveTo(-5,-7),e.lineTo(6,-4.5),e.lineTo(-5,-2),e.closePath(),e.fill();break;case"DRIED FISH":e.moveTo(-7,0),e.quadraticCurveTo(-2,-5,3,0),e.quadraticCurveTo(-2,5,-7,0),
e.moveTo(3,0),e.lineTo(7,-4),e.lineTo(7,4),e.closePath(),e.stroke(),e.beginPath(),e.arc(-3.5,-.5,1,0,2*Math.PI),e.fill();break;case"MAIL SACKS":e.moveTo(-4,-3),
e.quadraticCurveTo(-5.5,6,0,6),e.quadraticCurveTo(5.5,6,4,-3),e.stroke(),e.beginPath(),e.moveTo(-4,-3),e.lineTo(-5,-6.5),e.moveTo(4,-3),e.lineTo(5,-6.5),e.moveTo(-4.5,-3),
e.lineTo(4.5,-3),e.stroke();break;default:e.strokeRect(-5,-5,10,10)}e.restore()}
export function manifestOverlay(){return(o,a,r)=>{const n=r.rules.meta,i=E(n.career)
;if(l.landscape){o.fillStyle=T,o.fillRect(0,56,1280,614);const l=64,r=84,c=1152,s=572;o.fillStyle="rgba(0,0,0,0.35)",o.fillRect(l+12,r+16,c,s),o.fillStyle=e.cream,
o.fillRect(l,r,c,s),o.strokeStyle="#b98a2e",o.lineWidth=2.5,o.strokeRect(l,r,c,s),o.strokeStyle="rgba(125,95,30,0.55)",o.lineWidth=1,o.strokeRect(l+8,r+8,c-16,s-16),
o.strokeStyle="#b98a2e",o.lineWidth=4;for(const[e,t,a,n]of[[l+5,r+5,1,1],[l+c-5,r+5,-1,1],[l+5,r+s-5,1,-1],[l+c-5,r+s-5,-1,-1]])o.beginPath(),o.moveTo(e+26*a,t),o.lineTo(e,t),
o.lineTo(e,t+26*n),o.stroke();const E="#3a2812",f="#6b5b3e",S="#a08c5f",d="#7d5f1e";a("CARGO MANIFEST",640,r+40,28,E,"center",800),
a("EVERY PIECE IS LOADED BY A NAMED SHOT — THE HARBOUR KEEPS THE COUNT",640,r+64,10.5,f,"center",700),
a(`PIECES ${i.piecesGot}/${i.piecesTotal} · MARKS ${i.marksGot}/${i.marksTotal} · FERRY PASSENGERS ${t(n.passengersTotal)} · NIGHT ${n.night} OF 5`,640,r+90,13,d,"center",800)
;const A=258;return void i.categories.forEach((e,t)=>{const n=l+30+t%4*(A+20),i=r+122+146*Math.floor(t/4);cargoIcon(o,e.name,n+8,i-5),a(e.name,n+22,i,12.5,E,"left",800),
a(`${e.got}/4`,n+A,i,12.5,d,"right",800),a(`VIA ${e.sources.join(" + ")} · ${e.hits} HITS`,n,i+18,8.5,f,"left",600),o.fillStyle="#ddcda6",o.fillRect(n,i+26,A,9),
o.fillStyle=4===e.got?R:h,o.fillRect(n,i+26,A*(e.got/4),9),e.pieces.forEach((e,t)=>{const o=i+52+21*t;a(`${e.got?"■":"□"} ${e.name}`,n,o,11,e.got?"#2a2118":S,"left",600),
a(e.got?`${e.marks} MK`:`NEEDS ${e.need}`,n+A,o,9.5,e.got?d:S,"right",600)})})}o.fillStyle=T,o.fillRect(0,56,720,1174);const c=1074;o.fillStyle="rgba(0,0,0,0.35)",
o.fillRect(91,120,562,c),o.fillStyle=e.cream,o.fillRect(79,104,562,c),o.strokeStyle="#b98a2e",o.lineWidth=2.5,o.strokeRect(79,104,562,c),o.strokeStyle="rgba(125,95,30,0.55)",
o.lineWidth=1,o.strokeRect(87,112,546,1058),o.strokeStyle="#b98a2e",o.lineWidth=4;for(const[e,t,l,a]of[[84,109,1,1],[636,109,-1,1],[84,1173,1,-1],[636,1173,-1,-1]])o.beginPath(),
o.moveTo(e+26*l,t),o.lineTo(e,t),o.lineTo(e,t+26*a),o.stroke();const s="#3a2812",f="#6b5b3e",S="#a08c5f",d="#7d5f1e";a("CARGO MANIFEST",360,146,30,s,"center",800),
a("EVERY PIECE IS LOADED BY A NAMED SHOT — THE HARBOUR KEEPS THE COUNT",360,172,10.5,f,"center",700),
a(`PIECES ${i.piecesGot}/${i.piecesTotal} · MARKS ${i.marksGot}/${i.marksTotal} · FERRY PASSENGERS ${t(n.passengersTotal)} · NIGHT ${n.night} OF 5`,360,198,13.5,d,"center",800)
;const A=[101,381],g=258;i.categories.forEach((e,t)=>{const l=A[t%2],r=232+156*Math.floor(t/2);cargoIcon(o,e.name,l+8,r-5),a(e.name,l+22,r,13,s,"left",800),
a(`${e.got}/4`,l+g,r,13,d,"right",800),a(`VIA ${e.sources.join(" + ")} · ${e.hits} HITS`,l,r+19,9,f,"left",600),o.fillStyle="#ddcda6",o.fillRect(l,r+27,g,10),
o.fillStyle=4===e.got?R:h,o.fillRect(l,r+27,g*(e.got/4),10),e.pieces.forEach((e,t)=>{const o=r+56+23*t;a(`${e.got?"■":"□"} ${e.name}`,l,o,11.5,e.got?"#2a2118":S,"left",600),
a(e.got?`${e.marks} MK`:`NEEDS ${e.need}`,l+g,o,10,e.got?d:S,"right",600)})})}}
export function D(e,t){
return"T-LANE"===t?e.shotCounts["T-LANE"]||0:"WHARF INLANES"===t?e.shotCounts["WHARF INLANES"]||0:"BUOY BUMPERS"===t?e.shotCounts["BUOY BUMPERS"]||0:"PROPELLER"===t?e.shotCounts.PROPELLER||0:"HARBOUR WALL"===t?e.shotCounts["HARBOUR WALL"]||0:e.shotCounts[t]||0
}
