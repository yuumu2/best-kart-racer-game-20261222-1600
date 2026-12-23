import {at,dist} from './track_geometry.js'

const brass='#e8a34c',rim='#ffe2a0',iron='#29273a',water='#49def5',heat='#ff6226'
function box(ctx,x,y,width,height,color){
 ctx.fillStyle=color;ctx.fillRect(x,y,width,height)
}
function disc(ctx,x,y,radius,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill()
}
function gear(ctx,radius,angle){
 ctx.save();ctx.rotate(angle)
 disc(ctx,0,0,radius,iron);disc(ctx,0,0,radius*.94,brass);disc(ctx,0,0,radius*.81,iron)
 for(let spoke=0;spoke<8;spoke++){
  ctx.rotate(Math.PI/4)
  box(ctx,-radius*.045,0,radius*.09,radius,brass)
  disc(ctx,0,radius*.88,radius*.035,rim)
 }
 disc(ctx,0,0,radius*.24,rim);disc(ctx,0,0,radius*.13,iron);ctx.restore()
}
export function renderDevice(ctx,g,cam,poly,stand){
 const device=g.device
 if(!device||!['race','pause'].includes(g.state))return
 const {s,left,right,length,kind,active,warning,phase}=device
 const center=(left+right)/2,span=right-left
 const point=(along,lane)=>at(g.t,s+along,lane)
 if(dist(cam.a,point(length/2,center))>220)return
 const lamp=warning?(Math.sin(g.time*16)>0?'#ffb127':'#fff3a6'):active?'#ff643b':'#65ffe1'
 const pulse=.5+.5*Math.sin(g.time*12)
 function band(start,end,color,low=left,high=right){
  poly(color,[point(start,low),point(start,high),point(end,high),point(end,low)])
 }
 for(let index=0;index<3;index++)band(-8+index*2,-7.55+index*2,lamp+'ab')
 band(0,length,'#161729b0')
 for(let lane=left;lane<right-1;lane+=2){
  band(0,.8,lamp,lane,lane+1)
  band(length-.8,length,lamp,lane,lane+1)
 }
 if(kind==='embers'){
  for(let row=1;row<length-1;row+=2)for(let lane=left;lane<right-1;lane+=2){
   band(row,row+1.55,Math.sin(row*lane+g.time*4)>.3?'#ffcb46':'#e74421',lane,lane+1.65)
  }
 }else if(['trough','sluice','bucket'].includes(kind)){
  band(1,length-1,active?'#209cbcba':'#25619177')
  for(let row=1;row<length-2;row+=3)band(row+g.time%1,row+.24+g.time%1,water)
 }else if(kind==='table'){
  for(let index=0;index<32;index++){
   let angle=index*Math.PI/16+g.time*1.6
   const edge=theta=>point(12+12*Math.sin(theta),12*Math.cos(theta))
   poly(index%4===0?brass:'#776080',[point(12,0),edge(angle),edge(angle+Math.PI/16)])
  }
 }else if(['vent','bridge','lift'].includes(kind)){
  for(let row=1;row<length-1;row+=2)band(row,row+1.4,'#687285')
  if(kind==='vent'&&warning){
   ctx.save();ctx.globalAlpha=.22+.58*pulse
   for(let row=2.4;row<length-1;row+=2)band(row,row+.45,'#ffb234')
   ctx.restore()
  }
 }
 function mount(along,lane,draw){
  stand(point(along,lane),projection=>{
   ctx.save();ctx.translate(projection.x,projection.y);ctx.scale(projection.m,projection.m)
   draw();ctx.restore()
  })
 }
 for(let lane of [left,right])mount(0,lane,()=>{
  box(ctx,-.28,-2.6,.56,2.6,iron);box(ctx,-.28,-1.5,.56,.55,brass)
  disc(ctx,0,-2.65,.55,iron);disc(ctx,0,-2.65,.38,lamp)
 })
 if(kind==='vent'){
  for(let lane of [left+2,-5,2,right-2])mount(8,lane,()=>{
   if(warning||active){
    ctx.save();ctx.translate(0,-.4);ctx.scale(1,.46)
    const glow=ctx.createRadialGradient(0,0,0,0,0,3.2)
    glow.addColorStop(0,warning?'#ffdf6d':'#caffff')
    glow.addColorStop(1,warning?'#ff660000':'#45eaff00')
    ctx.globalAlpha=warning?.38+.6*pulse:.64
    disc(ctx,0,0,3.2,glow);ctx.restore()
   }
   box(ctx,-1.4,-.4,2.8,.5,iron);box(ctx,-1.2,-.5,2.4,.25,brass)
   if(warning)box(ctx,-1.1,-.56,2.2,.22,pulse>.5?'#ffffc2':'#ff8827')
   if(!active)return
   for(let puff=0;puff<9;puff++){
    let rise=(g.time*1.7+puff/9+lane+20)%1
    disc(ctx,Math.sin(puff*4+lane+rise*2)*rise,-.7-rise*6,.4+rise*.95,'#dfffff65')
   }
  })
 }else if(kind==='gate'){
  mount(0,left,()=>{
   box(ctx,-.6,-4,1.2,4,iron)
   ctx.translate(0,-1.6)
   const angle=active?0:Math.min(1,phase/.6,Math.max(0,-device.elapsed/.65))*1.38
   ctx.rotate(-angle)
   box(ctx,0,-.42,span,.84,brass);box(ctx,0,-.42,span,.14,rim)
   for(let index=1;index<span;index+=2)box(ctx,index,-.36,.7,.72,iron)
   gear(ctx,1.35,angle)
  })
 }else if(kind==='pump'||kind==='bucket'){
  mount(length/2,center,()=>{
   const pump=kind==='pump',base=pump?6:9
   for(let side of [-1,1])box(ctx,side*span/2-.4,-base,.8,base,iron)
   box(ctx,-span/2-.5,-base-1,span+1,1,brass)
   if(pump){
    for(let lane=-span/2+1;lane<span/2;lane+=2){
     box(ctx,lane-.5,-6,1,1,iron)
     if(active)box(ctx,lane-.18,-5,.36,5,'#ffa314bd')
    }
   }else{
    box(ctx,-.1,-9,.2,3,iron)
    ctx.save();ctx.translate(0,-6);ctx.rotate(active?1.1:0)
    box(ctx,-1.7,-.6,3.4,2.6,iron);box(ctx,-1.9,-.7,3.8,.5,rim)
    box(ctx,-1.7,.1,3.4,1.35,brass);ctx.restore()
    if(active)for(let drop=0;drop<32;drop++){
     const fall=(phase*2+drop*.37)%1
     box(ctx,-1+Math.sin(drop*8)*fall*4,-5+fall*5,.22,.85,water)
    }
   }
  })
 }else if(kind==='gust'){
  mount(length/2,left-1,()=>{
   box(ctx,-4,-4,4,4,iron)
   for(let fold=0;fold<5;fold++)box(ctx,-4+fold*.72,-3.6,.4,3.2,brass)
   box(ctx,-.5,-2.6,1.7,1.2,rim)
   if(active)for(let jet=0;jet<10;jet++){
    box(ctx,(phase*22+jet*5)%span,-.5-jet*.33,3.6,.09,'#e3ffffcf')
   }
  })
 }else if(kind==='wheel'){
  mount(length/2,left-4,()=>{
   ctx.translate(0,-6)
   const angle=active?.18+.55*device.elapsed/device.duration:
    .73+phase/(device.period-device.duration)*(2*Math.PI-.55)
   ctx.save();ctx.rotate(angle)
   box(ctx,0,-.62,12,1.24,brass);box(ctx,9,-.8,3,1.6,lamp);ctx.restore()
   gear(ctx,6.4,angle)
  })
 }else if(kind==='lift'||kind==='bridge'){
  const lift=kind==='lift'
  const height=lift?(active?1.5*Math.sin(Math.PI*device.elapsed/device.duration):0):
   active?6:device.lowering?6*(1-phase/.9):0
  if(height>0)mount(0,center,()=>{
   const front=cam.point(point(0,center))
   const top=(along,lane)=>{
    const projected=cam.point(point(along,lane),lift?height:height*(1-along/length))
    if(projected.z>1)ctx.lineTo((projected.x-front.x)/front.m,(projected.y-front.y)/front.m)
   }
   for(let row=0;row<length;row+=2){
    ctx.fillStyle=row%4?'#58637a':'#747f92';ctx.beginPath()
    top(row,left);top(row,right);top(row+2,right);top(row+2,left);ctx.fill()
   }
   box(ctx,-span/2,-height,span,height,iron)
   box(ctx,-span/2,-height,span,.35,brass)
   for(let lane=-span/2;lane<span/2;lane+=2)box(ctx,lane,-height,1,Math.min(.8,height),lamp)
  })
 }
}
