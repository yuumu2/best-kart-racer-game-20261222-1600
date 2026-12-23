import {apron,at} from './track_geometry.js'
import {wet} from './glaze_surface.js'
import {grid,roster} from './kart_roster.js'
export function think(g,k){
 let d=(k.id%6-2.5)*3,cut=apron(g.t,k.s+12)
 if(cut&&k.ai!=='hunter')d=1.03*cut
 let p=at(g.t,k.s+13,k.d),a=g.field.near(p)[0]
 if(a&&a.owner!==k&&wet(a,g.time))d=k.d+(k.d>0?-5:5)
 else if(a&&!wet(a,g.time))d=a.d
 let turn=Math.max(-1,Math.min(1,(d-k.d)/5+p.curve*k.v*.86))
 return {turn,gas:.83+k.stats[3]*.016,drift:k.tank>10&&(cut>0||Math.abs(p.curve)>.009),use:k.item!=null&&g.time>k.ready}
}
export function lineup(id,contract,solo){
 let ids=grid.map(i=>(id+i+1)%roster.length)
 ids.pop();ids.splice(contract[2]-1,0,id)
 return (solo?[id]:ids).map((n,i)=>{
  let bonus=n===id?contract[3]:''
  return {...roster[n],s:-5-Math.floor(i/2)*6.15-(i%2)*1.2,d:i%2?6.5:-6.5,v:0,turn:0,lap:1,sector:0,tank:bonus.includes('Full')?100:60,width:bonus.includes('40%')?3.5:2.5,drain:bonus.includes('25%')?.75:1,boost:bonus.includes('T2')?.7:0,spin:0,shield:0,safe:0,surge:0,charge:0,tier:0,travel:0,surf:0,paved:0,cut:0,cuts:new Set(),spins:0,split:0}
 })
}
