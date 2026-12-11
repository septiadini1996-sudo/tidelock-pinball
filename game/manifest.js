// EMBERTIDE manifest: cargo pieces and marks derived from career.
import{CARGO_CATEGORIES as e,MARKS_TOTAL as t,PIECES_TOTAL as r}from"./meta.js";export function manifestProgress(s){let o=0,a=0;const n=e.map(e=>{const t=function(e,t){
return t.sources.reduce((t,r)=>t+(e[r]||0),0)}(s,e),r=e.pieces.map(e=>({...e,got:t>=e.need})),n=r.filter(e=>e.got).length,m=r.filter(e=>e.got).reduce((e,t)=>e+t.marks,0)
;return o+=n,a+=m,{name:e.name,sources:e.sources,hits:t,pieces:r,got:n,marksGot:m}});return{categories:n,piecesGot:o,piecesTotal:r,marksGot:a,marksTotal:t}}
export function marksBalance(e){return manifestProgress(e.meta.career).marksGot-e.meta.marksSpent}
