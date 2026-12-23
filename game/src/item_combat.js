import {at,dist,mod} from './track_geometry.js'
import {pickup} from './item_catalog.js'
import {hit} from './kart_physics.js'
export function use(g,k){
 if(k.item==null)return
 let type=k.item
 k.item=null
 let target=g.order[k.pos-2]||g.order[1]||k
 let s=type===5?target.s+target.v*1.25:k.s
 if(type===5)target.warning=g.time+1.25
 let d=type===5?target.d:k.d
 let f={type,k,target,s,d,age:0,dir:1}
 if(type===5)f.source=at(g.t,k.s,k.d)
 if(type===2){
  let nearest=90
  for(let a of g.field.ring){
   let ahead=mod(a.s-k.s,g.t.len)
   if(!a.broken&&g.time-a.time>=2.5&&ahead>0&&ahead<nearest){nearest=ahead;f.end=a}
  }
  if(!f.end)return
  k.boost=Math.max(k.boost,1.6)
 }
 if(type===3){
  if(k.pos===1||target.s<=k.s||target.out||target.done)return
  k.boost=Math.max(k.boost,1.45)
 }
 g.fx.push(f)
 if(type===0){k.surge=2;k.boost=2}
 if(type===1)for(let i=0;i<66;i+=2)g.field.add({...at(g.t,k.s+i,k.d),owner:k,w:k.width,time:g.time-3})
 if(type===7)k.shield=6
}
export function combat(g,dt){
 for(let k of g.karts)if(!k.out&&k.item==null)for(let a of g.pads){
  if(a.until<=g.time&&Math.abs(mod(k.s,g.t.len)-a.s)<2&&Math.abs(k.d-a.d)<2.2){
   k.item=pickup(k.pos);a.until=g.time+4;k.ready=g.time+1.3;break
  }
 }
 g.fx=g.fx.filter(f=>{
  f.age+=dt
  let {k,type,age,target}=f
  if((type===2||type===3)&&k.spin)return false
  if(type===3&&target.s<=k.s)return false
  if(type===6){f.s=k.s;f.d=k.d}
  if(type===4&&age<=.45){f.s=k.s+4;f.d=k.d}
  if(type===4&&age>.45){
   f.s+=78*dt;f.d+=19*dt*f.dir
   if(Math.abs(f.d)>g.t.width)f.dir=-Math.sign(f.d)
  }
  if(type===6&&age>.6){g.field.shatter(at(g.t,k.s,k.d),k);return false}
  if(type===5&&age>=1.25){
   let landing=at(g.t,f.s,f.d)
   for(let o of g.karts)if(o!==k&&!o.out&&dist(landing,at(g.t,o.s,o.d))<7)hit(o,k)
   return false
  }
  if(type===4){
   let p=at(g.t,f.s,f.d)
   for(let o of g.karts)if(o!==k&&!o.out){
    let ahead=mod(o.s-f.s,g.t.len),w=g.t.width
    let intercept=ahead/Math.max(1,78-o.v)
    let lane=w-Math.abs(mod(f.d+19*f.dir*intercept+w,4*w)-2*w)
    if(intercept<1.2&&Math.abs(lane-o.d)<4)o.warning=g.time+.35
    if(age>=.45&&dist(p,at(g.t,o.s,o.d))<2.6){hit(o,k);return false}
   }
  }
  return age<(type===4?3:1.6)
 })
}
