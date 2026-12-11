// EMBERTIDE sound: synthesized pinball effects, no assets.
export function createSfx(){let e=null;function t(){if(e)return"suspended"===e.state&&e.resume(),e;try{e=new(window.AudioContext||window.webkitAudioContext)}catch{e=null}return e}
function n(e,n,a,o="square",i=.05){const r=t();if(!r)return;const u=r.currentTime,s=r.createOscillator(),c=r.createGain();s.type=o,s.frequency.setValueAtTime(e,u),
s.frequency.exponentialRampToValueAtTime(Math.max(30,n),u+a),c.gain.setValueAtTime(i,u),c.gain.exponentialRampToValueAtTime(1e-4,u+a),s.connect(c).connect(r.destination),
s.start(u),s.stop(u+a)}return{unlock:t,flipper:()=>n(220,90,.06,"square",.03),bumper:()=>n(660,330,.09,"square",.06),sling:()=>n(330,180,.06,"square",.04),
lane:()=>n(880,880,.07,"sine",.06),spinner:()=>n(1200,900,.04,"sine",.03),ramp:()=>{n(440,880,.18,"sawtooth",.04)},lock:()=>{n(520,520,.08,"square",.05),
setTimeout(()=>n(780,780,.1,"square",.05),70)},jackpot:()=>{[523,659,784,1046].forEach((e,t)=>setTimeout(()=>n(e,e,.16,"square",.06),90*t))},gate:()=>{n(392,392,.1,"sine",.06),
setTimeout(()=>n(587,587,.14,"sine",.06),100)},plunger:()=>n(140,420,.16,"sawtooth",.05),drain:()=>n(300,60,.35,"sawtooth",.05),tilt:()=>n(160,40,.5,"sawtooth",.08),
nudge:()=>n(120,80,.05,"square",.04)}}
