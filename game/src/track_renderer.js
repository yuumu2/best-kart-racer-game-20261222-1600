import {camera,polygon} from './camera_projection.js'
import {at,apron,dist} from './track_geometry.js'
import {drawKart,effects} from './kart_renderer.js'
import {ribbons,signals} from './glaze_fx_renderer.js'
import {renderDevice} from './gimmick_renderer.js'
const palettes=[
 ['#259ac4','#ffdc96','#d47741','#ac4230','#773045','#ffb14a'],
 ['#399ac9','#ffefb2','#e9cca0','#af805d','#796481','#ffbd53'],
 ['#2266ac','#91ecff','#127898','#325a8b','#203b69','#ff9940'],
 ['#361e53','#ef7751','#532738','#45223a','#251b34','#ff632e']]
function sky(c,g,Y){
 let [blue,light,sand,far,rock,gold]=palettes[g.t.biome]
 let horizon=Math.max(136,Y),grad=c.createLinearGradient(0,0,0,horizon)
 grad.addColorStop(0,blue);grad.addColorStop(1,light);c.fillStyle=grad;c.fillRect(0,0,1280,720)
 c.fillStyle='#fff2aa';c.beginPath();c.arc(973,horizon-88,64,0,7);c.fill()
 for(let layer=0;layer<2;layer++)for(let j=-1;j<15;j++){
  let x=j*119+layer*54,h=29+Math.sin(j*72+layer)*25+(1-layer)*38
  c.fillStyle=layer?rock:far
  c.beginPath()
  for(let [a,b] of [[-60,0],[-23,-.42],[-12,-.95],[33,-1],[43,-.45],[105,0]])c.lineTo(x+a,horizon+h*b)
  c.fill()
  c.fillStyle='#ffbc632f';c.fillRect(x-10,horizon-h*.91,40,h*.14)
  if(g.t.biome>=2){
   c.fillStyle=rock;c.fillRect(x,horizon-h-50,13,h+50)
   c.fillStyle=gold;c.fillRect(x,horizon-h-45,13,5)
   if(g.t.biome===2){c.fillStyle=rock;c.fillRect(x-18,horizon-h-50,99,6);c.fillRect(x+53,horizon-h-50,2,35)}
  }
 }
 c.fillStyle=sand;c.fillRect(0,horizon,1280,720)
 for(let i=0;i<100;i++){c.fillStyle='#fff4c532';c.fillRect(i*347%1280,horizon+i*i%540,8+i%45,2+i%4)}
}
function boostTrails(ctx,width,time){
 ctx.save();ctx.scale(width,width)
 for(const side of [-1,1])for(let index=0;index<3;index++){
  const lateral=side*(.34+index*.11)
  const start=(time*2+index*.37)%1*.08
  const end=start+.19+.06*(index%2)
  ctx.fillStyle=index===1?'#fff6bbcf':'#ffa636a8'
  ctx.beginPath();ctx.moveTo(lateral-.009,start);ctx.lineTo(lateral+.009,start)
  ctx.lineTo(lateral*1.27,end);ctx.closePath();ctx.fill()
 }
 ctx.restore()
}
export function scene(c,g){
 let cam=camera(g),t=g.t,poly=polygon(c,cam),objects=[]
 c.save()
 if(g.state==='race'){
  c.translate(640,360);c.rotate(-g.p.turn*.034);c.scale(1.065,1.065);c.translate(-640,-360)
 }
 sky(c,g,cam.Y)
 function stand(v,fn){let p=cam.point(v);if(p.z>2&&p.z<270&&p.x>-600&&p.x<1880)objects.push({p,fn})}
 let rows=t.pts.filter(v=>dist(v,cam.a)<265&&(g.state!=='cover'||cam.view(v).z<164)).sort((a,b)=>cam.view(b).z-cam.view(a).z)
 for(let v of rows){
  let s=v.s,n=s/8,a=apron(t,s),b=apron(t,s+8)
  function strip(l,r,color,L=l,R=r){poly(color,[at(t,s,l),at(t,s,r),at(t,s+8,R),at(t,s+8,L)])}
  let w=t.width
  strip(-w-4,w+4+a,'#97602e',-w-4,w+4+b)
  strip(-w,w,n%2?'#35394a':'#383d50')
  if(n%4===0)strip(-w*.55,w*.55,'#ffffff0e')
  if(n%7===0)strip(-((n*13)%11)+5,-((n*13)%11)+5.16,'#ffd9a028')
  for(let side of [-1,1]){
   strip(side*(w-1),side*w,'#fff2cb')
   strip(side*(w-1),side*w,'#ec5934',side*w,side*w)
   strip(side*(w-1.5),side*(w-1.35),'#e9b466')
   if(n%3===0)strip(side*5,side*5.14,'#ffffff60')
   const nearDevice=g.device&&s>=g.device.s-8&&s<=g.device.s+g.device.length+8
   if(n%5===0&&s!==0&&g.state!=='cover'&&!nearDevice)stand(at(t,s,side*(17+(side>0?a:0))),p=>prop(c,p,t.biome,n))
   if(g.state==='cover'&&s>=t.len-56&&n%2===0)stand(at(t,s,side*20),p=>prop(c,p,0,0,side))
  }
 }
 for(let i=0;i<24;i++)for(let j=0;j<2;j++){
  let x=i-12;poly((i+j)%2?'#fff9db':'#111329',[at(t,j,x),at(t,j,x+1),at(t,j+1,x+1),at(t,j+1,x)])
 }
 renderDevice(c,g,cam,poly,stand)
 if(g.state==='cover'){
  let ring=Array.from({length:24},(_,i)=>{
   let s=4+i*1.5,u=(s-4)/9
   return {...at(t,s,-7*Math.cos(u)),slope:7*Math.sin(u)/9,w:3.4,owner:g.p,time:-3}
  })
  ribbons(c,{...g,field:{ring}},cam,poly)
 }else ribbons(c,g,cam,poly)
 signals(c,g,cam)
 stand(at(t,0),p=>{
  c.save();c.translate(p.x,p.y)
  if(g.state==='cover')c.scale(1.55,.76)
  if(g.state==='finish')c.scale(1,.58)
  gate(c,{...p,x:0,y:0});c.restore()
 })
 for(let pad of g.pads)if(pad.until<=g.time)stand(at(t,pad.s,pad.d),p=>gem(c,p))
 for(let f of g.fx)if([4,5].includes(f.type)){
  let fraction=Math.min(1,f.age/1.25)
  let source=f.source||at(t,f.k.s,f.k.d),end=at(t,f.s,f.d)
  stand(f.type===4?end:{x:source.x+(end.x-source.x)*fraction,z:source.z+(end.z-source.z)*fraction},p=>{
   if(f.type===4){blade(c,p,f.age);return}
   let y=p.y-p.m*(1-fraction)*(1+32*fraction),goal=cam.point(end)
   if(goal.z>1){
    c.save();c.setLineDash([9,7]);c.lineWidth=4;c.strokeStyle='#ffde64';c.shadowColor='#ff6025';c.shadowBlur=9
    c.beginPath();c.moveTo(p.x,y);c.quadraticCurveTo((p.x+goal.x)/2,y+(goal.y-y)*.24,goal.x,goal.y);c.stroke();c.restore()
   }
   c.fillStyle='#ff4c19';c.strokeStyle='#ffe26b';c.lineWidth=5;c.beginPath()
   c.arc(p.x,y,p.m*1.15,0,7);c.fill();c.stroke()
  })
 }
 for(let k of g.karts)if(!k.out)stand(at(t,k.s,k.d),p=>{
  let w=p.m*(g.state==='cover'?4.4:k===g.p?3.55:3.25)
  if(g.state==='cover'&&k===g.p){
   c.save();c.strokeStyle='#fff6a1';c.shadowColor='#ffac22';c.shadowBlur=12;c.lineWidth=4
   c.beginPath();c.ellipse(p.x,p.y-4,w*.78,w*.29,0,0,7);c.stroke()
   c.font='italic 900 18px sans-serif';c.fillStyle='#fff49a';c.textAlign='left'
   c.fillText('◀ YOU',p.x+w*.85,p.y-6);c.restore()
  }
  if(k.height>0)shadow(c,p)
  c.save();c.translate(p.x,p.y-(k.height||0)*p.m);c.rotate(k.yaw||0)
  if(g.state==='race'&&k===g.p&&k.boost)boostTrails(c,w,g.time)
  effects(c,k,{x:0,y:0},w,g.time);drawKart(c,k,0,0,w);c.restore()
 })
 objects.sort((a,b)=>b.p.z-a.p.z).forEach(o=>o.fn(o.p))
 c.restore()
}
function prop(c,p,i,n,side=1){
 c.save();c.translate(p.x,p.y);c.scale(p.m*side,p.m)
 if(n===0)c.scale(1.55,1.55)
 c.fillStyle='#2a2130';c.fillRect(-.13,-6,.26,6)
 c.fillStyle=n%2?'#ff5527':'#ffc135';c.fillRect(-.9,-6,1.8,4)
 c.fillStyle='#fff4cb';c.font='bold 2px sans-serif';c.textAlign='center';c.fillText('»',0,-3.4)
 if(n%3===0){
  c.fillStyle=['#ae482c','#efe7bf','#427ead','#73323d'][i]
  c.beginPath();c.roundRect(2,-7,7,7,2);c.fill();c.fillRect(4,-10,3,4)
  c.fillStyle='#301e30';c.fillRect(4,-3,3,3);c.fillStyle='#ff9723';c.fillRect(4.5,-2,2,2)
 }
 c.restore()
}
function gate(c,p){
 c.save();c.translate(p.x,p.y);c.scale(p.m,p.m)
 for(let s of [-14,14]){
  c.fillStyle='#251f30';c.fillRect(s-1,-10,2,10)
  c.fillStyle='#ff612b';c.fillRect(s-.6,-9,1.2,9)
 }
 c.fillStyle='#181c2c';c.fillRect(-15,-11,30,3.4)
 for(let i=0;i<40;i++)for(let j=0;j<2;j++)if((i+j)%2){c.fillStyle='#fff3d6';c.fillRect(-15+i*.75,-11+j*.75,.75,.75)}
 c.fillStyle='#ffca43';c.font='italic 900 1.6px sans-serif';c.textAlign='center';c.fillText('SUNCAST   /   FOUNDRY LEAGUE',0,-7.95)
 c.restore()
}
function gem(c,p){
 shadow(c,p)
 c.save();c.translate(p.x,p.y-p.m*1.6);c.scale(p.m,p.m)
 c.rotate(.785);c.fillStyle='#12e6ed';c.fillRect(-1,-1,2,2);c.fillStyle='#134360';c.fillRect(-.84,-.84,1.68,1.68);c.rotate(-.785)
 c.fillStyle='white';c.font='900 1.7px sans-serif';c.textAlign='center';c.fillText('?',0,.6);c.restore()
}
function shadow(c,p){
 c.fillStyle='#0a0b22aa';c.beginPath();c.ellipse(p.x,p.y,p.m*1.3,p.m*.27,0,0,7);c.fill()
}
function blade(c,p,age){
 shadow(c,p)
 c.save();c.translate(p.x,p.y-p.m*1.2);c.scale(p.m,p.m*.69);c.rotate(age*13)
 c.fillStyle='#ff5626';c.strokeStyle='#fff68a';c.lineWidth=.1;c.beginPath()
 for(let i=0;i<20;i++){let r=i%2?1.45:.94,a=i*Math.PI/10;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}
 c.closePath();c.fill();c.stroke();c.fillStyle='#261530';c.beginPath();c.arc(0,0,.59,0,7);c.fill();c.stroke();c.restore()
}
