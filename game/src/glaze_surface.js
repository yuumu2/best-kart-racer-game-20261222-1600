export class Field{
 constructor(onPour){this.onPour=onPour}
 cells=new Map()
 ring=[]
 index=0
 add(p){
  this.onPour?.(p)
  if(p.broken)return
  let key=Math.floor(p.x/10)+','+Math.floor(p.z/10)
  if(!this.cells.has(key))this.cells.set(key,new Set())
  let old=this.ring[this.index]
  if(old)old.cell.delete(old)
  p.cell=this.cells.get(key)
  p.cell.add(p)
  this.ring[this.index]=p
  this.index=(this.index+1)%6000
 }
 near(p,r=1){
  let out=[]
  for(let x=Math.floor(p.x/10)-r;x<=Math.floor(p.x/10)+r;x++)
   for(let z=Math.floor(p.z/10)-r;z<=Math.floor(p.z/10)+r;z++)
    for(let a of this.cells.get(x+','+z)||[])if(!a.broken&&Math.hypot(p.x-a.x,p.z-a.z)<a.w+1)out.push(a)
  return out
 }
 shatter(p,k){for(let a of this.ring)if(a.owner!==k&&Math.hypot(p.x-a.x,p.z-a.z)<32)a.broken=true}
}
export const wet=(a,time)=>time-a.time<2.5
