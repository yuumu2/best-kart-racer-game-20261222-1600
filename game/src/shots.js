import {at,apron,build,dist,advance} from './track_geometry.js'
import {tracks} from './track_catalog.js'
import {rank,progress} from './cup_progression.js'
import {lineup,think} from './ai_racers.js'
import {Field} from './glaze_surface.js'
import {drive} from './kart_physics.js'
import {stock,pairs} from './pregrid_contracts.js'
import {gimmicks,loadDevice,tickDevice} from './course_gimmicks.js'
export function stage(g,name){
 if(!name||name==='cover')return
 let {t,p,karts}=g,glaze=name==='glaze',finish=name==='finish'
 let ai=karts.filter(k=>k!==p)
 let s=glaze?t.len+t.mid-42:finish?t.len*3:t.len*2+52
 g.state='race';g.time=glaze?54.32:finish?104.7:86.35;g.frozen=true
 Object.assign(p,{s,lap:glaze?2:3,sector:Math.floor(s/t.len*8),v:glaze?43:62,d:glaze?19:0,tank:glaze?46:83,delta:glaze?-.62:.62})
 ai.forEach((k,i)=>Object.assign(k,{s:s-18-i*24,d:i%2?5:-4,v:42,lap:p.lap}))
 if(finish){
  g.contract=pairs[0][0]
  ai.forEach((k,i)=>{
   let gap=[.31,.94,1.16,2.58,3.08,4.77,5.06,7.24,7.82,10.19,13.53][i]
   k.s=s-gap*42
  })
  g.scores[p.id]=27
  Object.assign(p,{lap:4,done:g.time,surf:987,travel:4100,cut:1,paved:431,spins:4})
  g.purse-=g.contract[1];progress(g);return
 }
 ai[0].s=s+62
 if(glaze){
  g.pads=[]
  Object.assign(p,{turn:1,pour:true,tier:3,charge:2})
  Object.assign(ai[0],{s:s+41,d:7})
  Object.assign(ai[2],{s:s+23,d:13})
  Object.assign(ai[1],{s:s-1.35,d:p.d-4.45,spin:.64,safe:1.19})
  for(let i=-18;i<115;i+=1.5){
   g.field.add({...at(t,s+i,apron(t,s+i)*.94),slope:(apron(t,s+i+1)-apron(t,s+i-1))*.47,owner:p,w:3,time:12})
  }
  // End the wet strip exactly at the axle. The pursuer clips its left edge.
  const trail=i=>p.d+13*Math.tanh(i/17)
  for(let i=0;i>=-76;i-=.75){
   const slope=(trail(i)-trail(i-2.5))/2.5
   g.field.add({...at(t,s+i,trail(i)),slope,owner:p,w:p.width,time:g.time+i/p.v})
  }
 }else{
  p.boost=1.2;p.item=null;p.warning=g.time+1.3
  Object.assign(ai[0],{s:s+43,d:-5,pour:true,tier:2})
  Object.assign(ai[1],{s:s-2,d:-7.3})
  Object.assign(ai[2],{s:s-3,d:7.6})
  g.pads.forEach((a,i)=>{if(i<t.count){a.s=106;a.d=(i-2.5)*4}})
  for(let i=4;i<=41;i+=1.5)g.field.add({...at(t,s+i,-5),owner:ai[0],w:2.7,time:g.time-(43-i)/42})
  tickDevice(g)
  const end=g.field.ring.find(patch=>patch.flash)
  for(let [type,z,d] of [[2,0,0],[5,10,0],[4,4,6]])g.fx.push({type,k:type===2?p:type===5?ai[0]:ai[2],target:p,s:s+z,d,age:.84,dir:-1,end})
 }
 if(glaze)tickDevice(g)
 rank(g)
}
export function validate(){
 const report=[]
 const flags=['','cure','wash','','pour','','','wash','cure','','','']
 const complete=gimmicks.length===12&&tracks.length===12&&new Set(gimmicks.map(spec=>spec.gimmickId)).size===12
 report.push([complete,'Registry | '+gimmicks.length+' signature gimmicks'])
 function cross(a,b,p){return (b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x)}
 for(let t of tracks.map(build)){
  const spec=gimmicks[t.i],interaction=flags[t.i]||null
  const valid=spec?.trackId===t.i&&gimmicks.filter(entry=>entry.trackId===t.i).length===1&&
   spec.glaze===interaction&&spec.interactsWithGlaze===!!interaction&&spec.start(t)>0&&spec.start(t)+spec.length<t.len
  report.push([valid,t.name+' | '+spec?.name+' | glaze '+(interaction||'none')])
  let clear=true,r=Infinity,straight=0,cut=0,main=0,last,probe={s:0,sector:0,lap:1}
  for(let a of t.pts){
   let b=at(t,a.s+8)
   for(let c of t.pts)if(c.s>a.s+8&&c.s-a.s<t.len-8){
    let d=at(t,c.s+8)
    if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0)clear=false
   }
   r=Math.min(r,1/Math.abs(at(t,a.s).curve))
   if(a.s===straight&&Math.abs(b.z-t.b)<.01)straight+=8
  }
  for(let s=0;s<=t.len;s+=2){
   let p=at(t,s,apron(t,s)*.91)
   if(last){cut+=dist(last,p);main+=dist(at(t,s-2),at(t,s))}
   if(s)advance(t,probe,2)
   last=p
  }
  const savings=t.mids.map(mid=>{
   let saved=0
   for(let s=mid-104;s<mid+104;s+=2){
    let line=u=>at(t,u,apron(t,u)*.91)
    saved+=dist(at(t,s),at(t,s+2))-dist(line(s),line(s+2))
   }
   return saved
  })
  report.push([clear&&r>t.width*1.3&&straight>=90&&cut<main&&savings.every(v=>v>0)&&probe.sector===8&&probe.lap===2,t.name+' | clear '+clear+' | radius '+r.toFixed(1)+' | straight '+straight+' m | saves '+savings.map(v=>v.toFixed(1)).join(' / ')+' m | sectors '+probe.sector])
 }
 let t=build(tracks[0]),karts=lineup(0,stock,false),g={t,karts,time:0,field:new Field(),device:loadDevice(t)}
 for(let i=0;i<18000&&karts.some(k=>!k.done);i++){
  g.time+=1/60
  tickDevice(g)
  for(let k of karts)if(!k.done){
   drive(g,k,think(g,k),1/60)
   if(k.lap===4)k.done=g.time
  }
 }
 report.push([karts.every(k=>k.done),'3 laps | '+karts.filter(k=>k.done).length+' AI finished in '+g.time.toFixed(2)+' s'])
 return report.map(([ok,s])=>(ok?'PASS ':'FAIL ')+s).join('\n')
}
