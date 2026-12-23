import {census} from './content_census.js'
import {items} from './item_catalog.js'
import {at,apron} from './track_geometry.js'
export const ink='#111727',gold='#ffcb45',cream='#fff4d8'
export function text(c,s,x,y,size=18,color=cream,align='left',italic=false){
 c.font=(italic?'italic ':'')+'900 '+size+'px Arial, sans-serif';c.textAlign=align;c.fillStyle=color;c.fillText(s,x,y)
}
export function panel(c,x,y,w,h,col='#101624ef',r=12){
 c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 c.strokeStyle='#ffcb4559';c.lineWidth=1.5;c.beginPath();c.roundRect(x+.75,y+.75,w-1.5,h-1.5,Math.max(0,r-1));c.stroke()
}
export function strip(c,small=false){
 let h=small?22:44
 panel(c,0,720-h,1280,h,'#090f1f',0)
 text(c,census,640,small?714:705,small?15:19,cream,'center')
}
export const clock=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')
function map(c,g){
 let {t}=g,m=91/(t.a+20)
 c.save();c.translate(1150,128)
 panel(c,-111,-109,222,218,'#0e172bd9',24)
 function dot(p,r,col){c.fillStyle=col;c.beginPath();c.arc(p.x*m,p.z*m,r,0,7);c.fill()}
 for(let p of t.pts)dot(at(t,p.s,apron(t,p.s)/2),m*(15+apron(t,p.s)/2),'#ac7133')
 for(let p of t.pts)dot(p,m*t.width,'#c6c8ce')
 for(let p of g.field.ring)if(!p.broken)dot(p,2,g.time-p.time<2.5?'#ff9b00':'#00dfef')
 if(g.device){
  const marker=at(t,g.device.s+g.device.length/2,(g.device.left+g.device.right)/2)
  dot(marker,6,ink);dot(marker,4,g.device.warning?'#ff7042':gold)
 }
 for(let k of [...g.karts,g.p])if(!k.out){
  let p=at(t,k.s,k.d),r=k===g.p?6:4
  dot(p,r+2,k===g.p?'white':ink);dot(p,r,k.color)
 }
 c.restore()
}
export function hud(c,g){
 let k=g.p
 if(k.boost)for(let i=0;i<45;i++){
  let a=i*2.4,r=360+((i*117+g.time*500)%330)
  c.strokeStyle='#fffbce99';c.lineWidth=3;c.beginPath();c.moveTo(640+Math.cos(a)*r,360+Math.sin(a)*r*.68);c.lineTo(640+Math.cos(a)*(r+100),360+Math.sin(a)*(r+100)*.68);c.stroke()
 }
 panel(c,20,20,289,105);panel(c,20,20,103,105,gold)
 text(c,'P'+k.pos,71,86,k.pos>9?40:54,ink,'center',true)
 text(c,'LAP   '+Math.min(3,k.lap)+' / 3',141,52,24)
 text(c,clock(g.time),141,84,27,gold)
 text(c,'Δ  '+(k.delta>0?'+':'')+(k.delta||0).toFixed(2)+' s',141,111,17,k.delta>0?'#ff9874':'#54ecda')
 if(g.muted)text(c,'MUTED',31,213,16,cream)
 const device=g.device
 if(device){
  panel(c,20,133,289,56)
  text(c,device.name,35,155,17,gold)
  text(c,device.state,35,178,16,device.warning?'#ff955d':'#78f4ea')
  if(device.period){
   const lit=Math.ceil(5*device.phase/device.period)
   for(let pip=0;pip<5;pip++)panel(c,215+pip*15,167,10,10,pip<lit?gold:'#3b4551',3)
  }
 }
 panel(c,492,20,296,52)
 let siphon=g.fx.some(f=>f.k===k&&f.type===2&&f.end)
 text(c,siphon?'SIPHON ACTIVE':k.item==null?(k.boost?'KILN BOOST':'◇   ITEM SLOT'):items[k.item].toUpperCase()+'   [E]',640,54,21,gold,'center',true)
 if(k.warning>g.time){panel(c,521,79,238,33,'#c33026');text(c,'⚠   INCOMING',640,102,18,'white','center')}
 map(c,g)
 panel(c,971,532,287,147)
 text(c,Math.round(Math.abs(k.v)*3.6),992,590,54,cream,'left',true)
 text(c,'KM/H',1112,588,18)
 for(let i=0;i<3;i++)panel(c,1180+i*20,554,14,35,i<k.tier?[gold,'cyan','white'][i]:'#414961',3)
 text(c,'GLAZE TANK',993,620,16,gold);text(c,Math.round(k.tank)+'%',1236,620,16,cream,'right')
 panel(c,993,632,242,22,'#3b4551');panel(c,993,632,2.42*k.tank,22,'#14e5df')
 if(k.pour||k.glass||k.spin){
  panel(c,508,630,264,38,ink)
  text(c,k.spin?'SPIN!':k.pour?'◆  POURING   /   T'+k.tier:'»  SPEED GLASS',640,656,21,gold,'center',true)
 }
 strip(c,true)
}
