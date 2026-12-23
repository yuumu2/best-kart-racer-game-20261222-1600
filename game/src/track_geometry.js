export const mod=(a,b)=>(a%b+b)%b
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function build(t){
 const controls=[[-64,t.b],[56,t.b]]
 for(let [i,p] of t.corners.entries()){
  const blend=(q,f)=>p.map((v,j)=>v+(q[j]-v)*f)
  let before=t.corners.at(i-1),after=t.corners[(i+1)%t.corners.length]
  let A=blend(before,i===0?.21:.34),B=blend(after,i===t.corners.length-1?.21:.34)
  controls.push(A,p.map((v,j)=>(2*v+A[j]+B[j])/4),B)
 }
 let raw=[],L=0
 for(let n=0;n<=controls.length*200;n++){
  let k=Math.floor(n/200),u=n/200-k
  let [x,z]=[0,1].map(d=>{
   let [A,B,C,D]=[-1,0,1,2].map(j=>controls[mod(k+j,controls.length)][d])
   return B+.5*u*(C-A+u*(2*A-5*B+4*C-D+u*(3*(B-C)+D-A)))
  })
  if(n)L+=dist(raw[n-1],{x,z})
  raw.push({x,z,L})
 }
 let len=Math.round(L/8)*8,pts=[],j=1
 for(let s=0;s<len;s+=8){
  let d=s*L/len
  while(raw[j].L<d)j++
  let A=raw[j-1],B=raw[j],f=(d-A.L)/(B.L-A.L)
  pts.push({x:A.x+(B.x-A.x)*f,z:A.z+(B.z-A.z)*f,s})
 }
 const get=n=>pts[mod(n,pts.length)]
 pts.forEach((p,n)=>p.h=Math.atan2(get(n+1).x-get(n-1).x,get(n+1).z-get(n-1).z))
 const mids=t.cuts.map(i=>Math.round(raw[(3+i*3)*200].L/8)*8)
 const a=Math.max(...pts.map(p=>Math.max(Math.abs(p.x),Math.abs(p.z))))
 const track={...t,pts,len,mid:mids[0],mids,a,par:len/41}
 track.depths=mids.map(mid=>Math.min(34,.84/Math.max(...pts.filter(p=>Math.abs(p.s-mid)<64).map(p=>at(track,p.s).curve))))
 return track
}
export function at(t,s,d=0){
 let u=mod(s,t.len)/8,n=Math.floor(u),p=t.pts[n],q=t.pts[(n+1)%t.pts.length],f=u-n
 let dh=Math.atan2(Math.sin(q.h-p.h),Math.cos(q.h-p.h)),h=p.h+dh*f
 return {x:p.x+f*(q.x-p.x)+d*Math.cos(h),z:p.z+f*(q.z-p.z)-d*Math.sin(h),h,s,d,curve:dh/8}
}
export function apron(t,s){
 const local=mod(s,t.len)
 for(let i=0;i<t.mids.length;i++){
  const distance=Math.abs(local-t.mids[i])
  if(distance<104)return t.depths[i]*Math.cos(distance*Math.PI/208)
 }
 return 0
}
export const rough=(t,k)=>Math.abs(k.d)>t.width
export function advance(t,k,ds){
 k.s+=ds
 while(k.s>=(k.sector+1)*t.len/8)k.sector++
 k.lap=1+Math.floor(k.sector/8)
}
