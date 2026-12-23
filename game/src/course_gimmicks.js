import {at,apron,mod} from './track_geometry.js'
import {wet} from './glaze_surface.js'

// Zones start at the entry lip. Timed devices act at the end of each cycle.
function device(trackId,kind,name,start,length,period,duration,action,glaze=null){
 return {trackId,gimmickId:'foundry-'+kind,kind,name,start,length,period,duration,action,
  telegraph:period?1.6:0,glaze,interactsWithGlaze:glaze!==null}
}
export const gimmicks=[
 device(0,'gate','KILN GATE',track=>track.mid-38,5,8,3,'CLOSED'),
 device(1,'vent','STEAM VENT',()=>72,16,8,2,'JETTING','cure'),
 device(2,'trough','QUENCH TROUGH',()=>524,10,0,0,'WASHING','wash'),
 device(3,'gust','BELLOWS GUST',()=>724,38,6,2.2,'BLOWING'),
 device(4,'pump','GLAZE PUMP',()=>424,7,7,1,'POURING','pour'),
 device(5,'lift','SAGGAR LIFT',()=>608,26,5,1.2,'RISING'),
 device(6,'table','TURNTABLE',()=>366,24,0,0,'TURNING'),
 device(7,'bucket','HANGING BUCKET',()=>714,20,7,1.3,'DUMPING','wash'),
 device(8,'embers','EMBER BED',()=>496,27,0,0,'SUPER-CURING','cure'),
 device(9,'bridge','DRAWBRIDGE',()=>1008,30,9,3.2,'RAISED'),
 device(10,'sluice','SIPHON SLUICE',()=>748,48,0,0,'DRAINING'),
 device(11,'wheel','GREAT KILN WHEEL',track=>track.len-224,20,5,1.2,'SWEEPING')
]

export function loadDevice(track){
 const spec=gimmicks[track.i],s=spec.start(track)
 let left=-track.width,right=track.width
 if(spec.kind==='gate'){left=track.width;right=left+apron(track,s)+4}
 if(spec.kind==='wheel')right=left+8
 if(spec.kind==='sluice'){left=-5;right=5}
 if(spec.kind==='bucket'){left=-10;right=3}
 if(spec.kind==='table'){left=-12;right=12}
 return {...spec,s,left,right,cycle:-1,active:false}
}
export function inZone(track,device,point){
 const along=mod(point.s-device.s,track.len)
 if(along>device.length||point.d<device.left||point.d>device.right)return false
 return device.kind!=='table'||Math.hypot(along-12,point.d)<=12
}
export function treatGlaze(g,patch){
 const device=g.device
 if(!device?.active||patch.broken||!wet(patch,g.time)||!inZone(g.t,device,patch))return
 if(device.glaze==='wash')patch.broken=true
 if(device.glaze==='cure'){
  patch.time=g.time-2.5
  patch.flash=g.time+.45
 }
}

function pump(g,device){
 const pour={color:'#40e8cf',neutral:true,touched:new Set()}
 for(let lane=device.left+1;lane<=device.right;lane+=2){
  for(let step=1;step<=device.length;step+=2){
   g.field.add({...at(g.t,device.s+step,lane),owner:pour,time:g.time,w:1.35})
  }
 }
}

export function tickDevice(g){
 const device=g.device
 const {period,duration,telegraph,kind}=device
 const phase=period?mod(g.time,period):0
 const cycle=period?Math.floor(g.time/period):0
 const remaining=period-duration-phase
 device.phase=phase
 device.elapsed=phase-(period-duration)
 device.active=!period||remaining<=0
 device.warning=!device.active&&remaining<=telegraph
 device.lowering=kind==='bridge'&&cycle>0&&phase<.9
 device.state=kind==='lift'&&device.elapsed>.6?'DESCENDING':
  kind==='pump'&&cycle>0&&phase<1.5?'WET STRIP':
  device.active?device.action:device.lowering?'LOWERING':
  (kind==='gate'?'OPEN  ':'')+remaining.toFixed(1)+' s'
 if(!device.active||device.cycle===cycle)return
 device.cycle=cycle
 if(kind==='pump')pump(g,device)
 if(device.glaze==='wash'||device.glaze==='cure'){
  for(const patch of g.field.ring)treatGlaze(g,patch)
 }
}

export function limitTravel(g,k,travel){
 const device=g.device
 if(!device?.active||!['gate','bridge'].includes(device.kind)||travel<=0)return travel
 if(k.d<device.left||k.d>device.right)return travel
 const gap=mod(device.s-k.s,g.t.len)
 if(gap>travel+.15)return travel
 k.v=0
 return Math.max(0,gap-.15)
}

export function affectKart(g,k,dt){
 const device=g.device
 if(!device)return
 const {kind,active,cycle,lowering}=device
 const inside=inZone(g.t,device,k)
 if(k.air>0){
  k.air=Math.max(0,k.air-dt)
  k.height=1.8*Math.sin(Math.PI*k.air/.72)
  if(k.air<=.36&&k.landingBoost){
   if(!k.spin)k.boost=Math.max(k.boost,.42)
   k.landingBoost=false
  }
 }
 if(inside&&((kind==='lift'&&active&&device.elapsed<.6)||(kind==='bridge'&&lowering))&&k.launchCycle!==cycle){
  k.launchCycle=cycle;k.air=.72;k.landingBoost=kind==='lift'
 }
 if(kind==='table'){
  k.yaw=inside?Math.min(.68,(k.yaw||0)+dt*1.35):Math.max(0,(k.yaw||0)-dt*2)
 }
 if(inside&&active){
  if(kind==='trough')k.v*=Math.exp(-.48*dt)
  if(kind==='bucket')k.drenched=g.time+.65
  if(kind==='sluice')k.tank=Math.max(0,k.tank-24*dt)
  if(kind==='embers'&&k.glass&&!k.spin)k.boost=Math.max(k.boost,.38)
  if(kind==='gust')k.d+=dt*11
  if(kind==='wheel'&&k.sweepCycle!==cycle){
   k.sweepCycle=cycle;k.push=.36
  }
 }
 if(k.push>0){k.d+=dt*22;k.push-=dt}
 if(k.drenched>g.time)k.v*=Math.exp(-1.45*dt)
}
