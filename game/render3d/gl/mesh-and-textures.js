export function updateTexture(e,t,n){e.bindTexture(e.TEXTURE_2D,t),
e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,n)}
export function makeTexture(e,t){const n=e.createTexture();return e.bindTexture(e.TEXTURE_2D,n),
e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),
e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),
e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),n}
export class MeshBuilder{constructor(){this.data=[]}tri(e,t,n,o,r=[0,0],a=[1,0],i=[0,1]){
const l=t[0]-e[0],u=t[1]-e[1],s=t[2]-e[2],c=n[0]-e[0],m=n[1]-e[1],v=n[2]-e[2];let h=u*v-s*m,f=s*c-l*v,d=l*m-u*c;const p=Math.hypot(h,f,d)||1;h/=p,f/=p,d/=p;const T=(e,t)=>{
this.data.push(e[0],e[1],e[2],h,f,d,o[0],o[1],o[2],t[0],t[1])};T(e,r),T(t,a),T(n,i)}quad(e,t,n,o,r,a=null){const i=a||[[0,0],[1,0],[1,1],[0,1]];this.tri(e,t,n,r,i[0],i[1],i[2]),
this.tri(e,n,o,r,i[0],i[2],i[3])}box(e,t,n,o,r,a,i,l=null,u=null){const s=e-o/2,c=e+o/2,m=t-r/2,v=t+r/2,h=n-a/2,f=n+a/2,d=l||i,p=u||i;this.quad([s,v,f],[c,v,f],[c,v,h],[s,v,h],d),
this.quad([s,m,h],[c,m,h],[c,m,f],[s,m,f],p),this.quad([s,m,f],[c,m,f],[c,v,f],[s,v,f],i),this.quad([c,m,h],[s,m,h],[s,v,h],[c,v,h],i),this.quad([c,m,f],[c,m,h],[c,v,h],[c,v,f],i),
this.quad([s,m,h],[s,m,f],[s,v,f],[s,v,h],i)}prism(e,t,n,o,r,a,i,l,u=null){
const s=n-e,c=o-t,m=Math.hypot(s,c)||1,v=-c/m*(i/2),h=s/m*(i/2),f=r+a,d=[e+v,r,t+h],p=[n+v,r,o+h],T=[n-v,r,o-h],g=[e-v,r,t-h],x=[e+v,f,t+h],A=[n+v,f,o+h],E=[n-v,f,o-h],b=[e-v,f,t-h]
;this.quad(x,A,E,b,u||l),this.quad(p,T,E,A,l),this.quad(d,x,b,g,l),this.quad(g,b,E,T,l),this.quad(d,p,A,x,l)}cylinder(e,t,n,o,r,a,i=null,l=18){const u=i||a;for(let i=0;i<l;i+=1){
const s=i/l*Math.PI*2,c=(i+1)/l*Math.PI*2,m=[e+n*Math.cos(s),o,t+n*Math.sin(s)],v=[e+n*Math.cos(c),o,t+n*Math.sin(c)],h=[m[0],o+r,m[2]],f=[v[0],o+r,v[2]];this.quad(v,m,h,f,a),
this.tri([e,o+r,t],f,h,u,[.5,.5],[.5+.5*Math.cos(c),.5+.5*Math.sin(c)],[.5+.5*Math.cos(s),.5+.5*Math.sin(s)])}}sphere(e,t,n,o,r,a=10,i=14){for(let l=0;l<a;l+=1){
const u=l/a*Math.PI,s=(l+1)/a*Math.PI;for(let a=0;a<i;a+=1){
const l=a/i*Math.PI*2,c=(a+1)/i*Math.PI*2,m=(r,a)=>[e+o*Math.sin(r)*Math.cos(a),t+o*Math.cos(r),n+o*Math.sin(r)*Math.sin(a)];this.quad(m(u,l),m(u,c),m(s,c),m(s,l),r)}}}build(e){
const t=new Float32Array(this.data),n=e.createBuffer();return e.bindBuffer(e.ARRAY_BUFFER,n),e.bufferData(e.ARRAY_BUFFER,t,e.STATIC_DRAW),{buf:n,count:t.length/11}}}
export function drawMesh(e,t,n={}){const{gl:o,loc:r}=e;o.bindBuffer(o.ARRAY_BUFFER,t.buf),o.enableVertexAttribArray(r.aPos),o.enableVertexAttribArray(r.aNormal),
o.enableVertexAttribArray(r.aColor),o.enableVertexAttribArray(r.aUv),o.vertexAttribPointer(r.aPos,3,o.FLOAT,!1,44,0),o.vertexAttribPointer(r.aNormal,3,o.FLOAT,!1,44,12),
o.vertexAttribPointer(r.aColor,3,o.FLOAT,!1,44,24),o.vertexAttribPointer(r.aUv,2,o.FLOAT,!1,44,36),o.uniformMatrix4fv(r.uModel,!1,n.model||e.identity),
o.uniformMatrix3fv(r.uNormal,!1,n.normal||e.identity3),o.uniform1f(r.uAlpha,n.alpha??1),o.uniform1f(r.uUnlit,n.unlit?1:0),o.uniform1f(r.uTexOn,n.texture?1:0);const a=n.floor?1:0
;o.uniform1f(r.uFloor,a);const i=n.tint?n.tint:[1,1,1];o.uniform3f(r.uTint,...i),o.bindTexture(o.TEXTURE_2D,n.texture||e.white),o.drawArrays(o.TRIANGLES,0,t.count)}
