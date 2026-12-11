// EMBERTIDE tide palette: indigo field, ember vs tide-blue ramps.
export const TIDE_INK={night:"#170B40",brown:"#3A2618",ember:"#FF6A14",teal:"#2E8CFF",gold:"#FFD36B"};function s(s){const e=parseInt(s.slice(1),16);return[e>>16&255,e>>8&255,255&e]
}
const e=s(TIDE_INK.night),o=s(TIDE_INK.brown),r=s(TIDE_INK.ember),t=s(TIDE_INK.teal),c=s(TIDE_INK.gold),l=s=>Math.min(1,Math.max(0,s)),a=(s,e,o)=>s+(e-s)*o,n=(s,e,o)=>[a(s[0],e[0],o),a(s[1],e[1],o),a(s[2],e[2],o)],I=(s,e)=>[s[0]*e,s[1]*e,s[2]*e],i=(s,e,o)=>{
const r=l((s-e)/(o-e));return r*r*(3-2*r)};export const css=(s,e=1)=>`rgba(${s.map(s=>Math.round(Math.min(255,Math.max(0,s)))).join(",")},${e})`
;const p=s=>s.map(s=>s/255),D=s=>s<.5?n(t,r,i(s,.05,.5)):n(r,c,i(s,.5,1));export function tideRamp(s){
const a=l(s/100),m=i(a,.55,1),f=i(a,.1,.6),N=n(e,I(o,.92),.16*f),b=n(N,[255,196,64],m),h=.42+.58*Math.sin(Math.PI*l(1.12*a)),d=(.14+.26*h)*(1-.55*m),E=.78+.22*a,C=i(a,.68,.98),K=a<.5?n([.78,.9,1.1],[1.02,.99,.94],i(a,0,.5)):n([1.02,.99,.94],[1.1,.94,.66],i(a,.5,1)),L=n(I(e,.72),I(o,.66),f),_=n(L,I(c,.34),m)
;return{t:a,goldFlood:m,pulse:h,floorTop:css(I(b,1.08),1),floorMid:css(b),floorBot:css(I(b,.82)),emberWash:css(r,.7*d),emberCore:css(I(r,1.12),Math.min(.62,d+.2)),
tealWash:css(t,.62*E),tealLane:css(t,E),tealDeep:css(I(t,.4),.92),goldLine:css(c,.55+.45*a),brownDeck:css(o,.34),brownDeep:css(I(o,.62),.88),insertLit:css(c,.95),
insertDim:css(I(c,.42),.5),insertsLit:a,ferryAlpha:C,ferryInk:css(I(o,.55),C),rivetWarm:css(r,.2+.16*h),rivetCool:css(t,.16+.1*a),scallop:css(n(t,c,m),.14),
poolWarm:css(c,.05+.1*a),worldTint:K,fog:p(_),accentCss:css(D(a)),barStops:[TIDE_INK.teal,TIDE_INK.ember,TIDE_INK.gold]}}export const DISCIPLINE_INK={floorDeep:"#170B40",
floorNear:"#2A1470",hull:"#3A2618",brass:"#D9A441",ember:"#FF6A14",teal:"#2E8CFF",gold:"#FFD36B",lampOff:"#4A2E12"}
;const m=s(DISCIPLINE_INK.floorDeep),f=s(DISCIPLINE_INK.floorNear),N=s(DISCIPLINE_INK.hull),b=s(DISCIPLINE_INK.brass),h=s(DISCIPLINE_INK.lampOff);export function disciplineRamp(s){
const e=l(s/100),o=.35+.65*Math.sin(Math.PI*l(1.08*e)),a=.1+.3*o*(.4+.6*e),d=.45+.55*e,E=n([.82,.92,1.06],[.98,.96,.9],i(e,0,1)),C=n(I(m,.66),I(N,.5),.35);return{t:e,goldFlood:0,
pulse:o,floorTop:css(I(m,.58),1),floorMid:css(I(n(m,f,.55),.58)),floorBot:css(I(f,.58),1),emberWash:css(r,a),emberCore:css(r,Math.min(.55,a+.16)),tealWash:css(t,.16*d*1),
tealLane:css(t,d),tealDeep:css(I(n(f,t,.2),.7),.95),goldLine:css(b,.85),brownDeck:css(N,.2),brownDeep:css(I(N,.66),.92),insertLit:css(c,.97),insertDim:css(h,.9),insertsLit:e,
ferryAlpha:i(e,.68,.98),ferryInk:css(I(N,.6),i(e,.68,.98)),rivetWarm:css(b,.2),rivetCool:css(t,.1+.08*e),scallop:css(t,.1),poolWarm:css(c,.03+.05*e),worldTint:E,fog:p(C),
accentCss:css(D(e)),barStops:[DISCIPLINE_INK.teal,DISCIPLINE_INK.ember,DISCIPLINE_INK.gold]}}export function pixelRamp(s){const e=disciplineRamp(s),o=e.t;return{...e,
floorTop:css(I(m,1.12)),floorMid:css(n(m,f,.55)),floorBot:css(I(f,1.08)),emberWash:css(r,.05+.1*e.pulse*o),emberCore:css(r,.16+.14*o),tealWash:css(t,.05+.05*o),
tealLane:css(t,.55+.45*o),tealDeep:css(n(f,t,.1),.96),brownDeck:css(n(m,f,.4),.3),brownDeep:css(I(m,.9),.94),rivetWarm:css(b,.07),rivetCool:css(t,.04+.03*o),scallop:css(t,.035),
poolWarm:css(c,.015+.025*o),worldTint:n([.86,.95,1.08],[.95,.98,1],i(o,0,1)),fog:p(I(m,.85)),ferryInk:css(I(m,.55),e.ferryAlpha)}}
