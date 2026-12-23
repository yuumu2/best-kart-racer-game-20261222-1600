import {tracks} from './track_catalog.js'
import {build} from './track_geometry.js'
import {Field} from './glaze_surface.js'
import {lineup} from './ai_racers.js'
import {pairs,stock} from './pregrid_contracts.js'
import {rank} from './cup_progression.js'
import {loadDevice,tickDevice,treatGlaze} from './course_gimmicks.js'

export function setup(g,idx,state='cover'){
 let t=build(tracks[idx]),contract=g.mode===2?stock:[...pairs[g.race%pairs.length],stock][g.choice]
 let karts=lineup(g.id,contract,g.mode===2)
 const spacing=Math.min(4.6,(t.width-1.5)*2/(t.count-1))
 let pads=t.pads.flatMap(f=>Array.from({length:t.count},(_,i)=>({
  s:f*t.len,d:(i-(t.count-1)/2)*spacing,until:0
 })))
 Object.assign(g,{state,t,contract,karts,p:karts.find(k=>k.id===g.id),pads,field:new Field(patch=>treatGlaze(g,patch)),fx:[],round:1,time:0,best:0})
 g.device=loadDevice(t)
 tickDevice(g)
 rank(g)
}
