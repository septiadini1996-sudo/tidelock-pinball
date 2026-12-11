export function m4Perspective(e,t,n,o,r){const a=1/Math.tan(t/2);return e.fill(0),e[0]=a/n,e[5]=a,e[10]=(r+o)/(o-r),e[11]=-1,e[14]=2*r*o/(o-r),e}
export function m4LookAt(e,t,n,o){
let r=t[0]-n[0],a=t[1]-n[1],i=t[2]-n[2];const l=Math.hypot(r,a,i)||1;r/=l,a/=l,i/=l;let u=o[1]*i-o[2]*a,s=o[2]*r-o[0]*i,c=o[0]*a-o[1]*r;const m=Math.hypot(u,s,c)||1;u/=m,s/=m,c/=m
;const v=a*c-i*s,h=i*u-r*c,f=r*s-a*u;return e[0]=u,e[1]=v,e[2]=r,e[3]=0,e[4]=s,e[5]=h,e[6]=a,e[7]=0,e[8]=c,e[9]=f,e[10]=i,e[11]=0,e[12]=-(u*t[0]+s*t[1]+c*t[2]),
e[13]=-(v*t[0]+h*t[1]+f*t[2]),e[14]=-(r*t[0]+a*t[1]+i*t[2]),e[15]=1,e}
export const e=new Float32Array(16);
export function m4Multiply(t,n,o){
for(let t=0;t<4;t+=1)for(let r=0;r<4;r+=1)e[4*t+r]=n[r]*o[4*t]+n[4+r]*o[4*t+1]+n[8+r]*o[4*t+2]+n[12+r]*o[4*t+3];return t.set(e),t}
export function m4Model(e,t,n,o,r=0,a=0,i=0,l=1){
const u=Math.cos(r),s=Math.sin(r),c=Math.cos(a),m=Math.sin(a),v=Math.cos(i),h=Math.sin(i);return e[0]=(u*v+s*m*h)*l,e[1]=c*h*l,e[2]=(-s*v+u*m*h)*l,e[3]=0,e[4]=(-u*h+s*m*v)*l,
e[5]=c*v*l,e[6]=(s*h+u*m*v)*l,e[7]=0,e[8]=s*c*l,e[9]=-m*l,e[10]=u*c*l,e[11]=0,e[12]=t,e[13]=n,e[14]=o,e[15]=1,e}
export function m4Identity(e){return e.fill(0),
e[0]=e[5]=e[10]=e[15]=1,e}
