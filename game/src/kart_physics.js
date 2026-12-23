import {drift} from './drift_and_boost.js'
import {at,advance,rough,apron,dist} from './track_geometry.js'
import {wet} from './glaze_surface.js'
import {limitTravel,affectKart} from './course_gimmicks.js'
export function hit(k,owner){
 if(k.safe>0||k.done)return
 if(k.shield>0){k.shield=0;k.tank=100;return}
 k.spin=.65;k.safe=1.2;k.v*=.55
 k.charge=k.tier=k.boost=k.surge=k.lock=0
 k.pour=false
 if(owner)owner.spins++
}
export function drive(g,k,u,dt){
 let {t,time,field}=g,p=at(t,k.s,k.d)
 for(let key of ['spin','safe','shield'])k[key]=k[key]<=dt+1e-9?0:k[key]-dt
 let patches=field.near(p)
 for(let a of patches)if(a.owner!==k&&wet(a,time)){
  if(a.owner.neutral){
   if(a.owner.touched.has(k)||k.safe>0)continue
   a.owner.touched.add(k)
   hit(k)
  }else hit(k,a.owner)
 }
 let glass=patches.filter(a=>!wet(a,time))
 k.glass=glass.length>0
 affectKart(g,k,dt)
 if(k.spin)u={turn:0,gas:0}
 drift(k,u,dt)
 let factor=k.glass?(glass.some(a=>a.owner===k)?1.28:1.2):rough(t,k)?(k.pour||k.boost?.85:.58):1
 let target=(u.gas<0?-12:u.gas*(42+k.stats[0]))*factor*(k.boost?1.38:1)
 k.v+=(target-k.v)*dt*(u.gas<0?3:1.1+k.stats[1]*.08)
 let steering=k.lock?k.lock*(.82+.53*k.lock*u.turn):u.turn
 k.turn+=(steering-k.turn)*dt*8
 let side=k.turn*(12+k.stats[2])*Math.min(1,Math.abs(k.v)/10)-p.curve*k.v*k.v*.29+k.v*Math.sin(k.yaw||0)
 k.d=Math.max(-t.width-4,Math.min(t.width+4+apron(t,k.s),k.d+side*dt))
 let m=k.v*dt
 const travel=m*Math.sqrt(Math.max(.5,1-(side/(k.v||1))**2))/Math.max(.42,1-p.curve*k.d)
 advance(t,k,limitTravel(g,k,travel))
 if(k.glass)k.surf+=Math.abs(m)
 k.travel+=Math.abs(m)
 p=at(t,k.s-1.65,k.d)
 if(k.pour&&k.v>0&&(!k.last||dist(k.last,p)>1.6)){
  const patch={...p,slope:k.last&&dist(k.last,p)<4?(p.d-k.last.d)/(p.s-k.last.s||1):0,w:k.width*(k.surge>0?2:1),owner:k,time}
  field.add(patch)
  k.last=p;k.paved+=1.6
  if(p.d>t.width&&apron(t,p.s)>1){
   let corner=t.mids.findIndex(mid=>Math.abs(p.s%t.len-mid)<104)
   if(corner>=0)k.cuts.add(Math.floor(p.s/t.len)+'/'+corner)
   k.cut=k.cuts.size
  }
 }
 for(let o of g.karts)if(o!==k&&!o.out&&!o.done&&Math.abs(o.s-k.s)<3&&Math.abs(o.d-k.d)<2.8)k.d+=(k.d>o.d?1:-1)*dt*5
}
