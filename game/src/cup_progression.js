import {reward} from './pregrid_contracts.js'
export const points=[15,12,10,8,7,6,5,4,3,2,1,0]
export function rank(g){
 g.order=[...g.karts].sort((a,b)=>(a.out||0)-(b.out||0)||(a.done||Infinity)-(b.done||Infinity)||b.s-a.s)
 g.order.forEach((k,i)=>k.pos=i+1)
}
export function progress(g){
 rank(g)
 for(let k of g.order)if(!k.out&&!k.done&&k.lap>1+k.split){
  let lap=g.time-(k.stamp||0)
  k.delta=lap-(k.bestLap??g.t.par)
  k.bestLap=Math.min(k.bestLap??Infinity,lap)
  k.prev=lap;k.stamp=g.time;k.split++
  if(k.split===3)k.done=g.time
 }
 if(g.mode===3&&g.order[0].lap>g.round&&g.round<3){
  for(let k of g.order.filter(k=>!k.out).slice(-3)){k.out=3-g.round;k.elim=g.round}
  g.round++
 }
 if(g.p.done||g.p.out){
  g.state='finish';g.earned=reward(g.p.pos);g.purse+=g.earned
  for(let k of g.order)g.scores[k.id]=(g.scores[k.id]||0)+points[k.pos-1]
  if(g.mode===0&&g.race===2){
   g.scores[g.p.id]+=Math.floor(g.purse/25)
   g.champion=g.order.slice().sort((a,b)=>g.scores[b.id]-g.scores[a.id])[0]
  }
 }
}
