import {text,panel,strip,ink,gold,cream,clock} from './hud_overlay.js'
import {modes} from './content_census.js'
import {pairs,stock} from './pregrid_contracts.js'
import {points} from './cup_progression.js'
import {cups} from './track_catalog.js'
function kilnParticles(ctx,time,finish){
 ctx.save()
 ctx.shadowColor='#ff8b27';ctx.shadowBlur=5
 for(let index=0;index<(finish?46:21);index++){
  const phase=(index*.618+time*(.12+.016*(index%5)))%1
  const side=index%2?1:-1
  const offset=finish?100+index*137%456:60+index*79%466
  const shard=finish&&index%3===0
  ctx.save()
  ctx.translate(640+side*offset+16*Math.sin(time*1.7+index),finish?phase*250:430-phase*278)
  ctx.rotate(shard?time*2+index:.4*Math.sin(time+index))
  ctx.globalAlpha=Math.sin(phase*Math.PI)*.92
  ctx.fillStyle=shard?'#8af9ff':index%2?'#ffbf43':'#fff4ab'
  if(shard){
   ctx.beginPath();ctx.moveTo(-3,-5);ctx.lineTo(3,-2);ctx.lineTo(1,6);ctx.closePath();ctx.fill()
  }else ctx.fillRect(-1,-2,2,3+index%5)
  ctx.restore()
 }
 ctx.restore()
}
export function cover(c,g){
 const time=performance.now()/1000
 c.save();c.translate(640,82+3*Math.sin(time*1.7));c.scale(1,.19)
 const halo=c.createRadialGradient(0,0,0,0,0,580)
 halo.addColorStop(0,'#fff7b293');halo.addColorStop(.62,'#ffcd624f');halo.addColorStop(1,'#ff9c3100')
 c.fillStyle=halo;c.fillRect(-580,-580,1160,1160);c.restore()
 kilnParticles(c,time,false)
 c.save();c.translate(640,105);c.transform(1,0,-.18,1,0,0)
 c.font='1000 112px Arial, sans-serif';c.textAlign='center';c.lineJoin='round'
 c.strokeStyle=ink;c.lineWidth=17;c.strokeText('KILN KART',0,7);c.strokeText('KILN KART',0,0)
 let grad=c.createLinearGradient(0,-80,0,0);grad.addColorStop(0,'#fffcd8');grad.addColorStop(.55,'#ffcc39');grad.addColorStop(1,'#ff581b')
 c.fillStyle=grad;c.fillText('KILN KART',0,0)
 panel(c,-208,11,416,32,ink,3);text(c,'S U N C A S T   /   F O U N D R Y   L E A G U E',0,33,16,cream,'center')
 c.restore()
 panel(c,0,438,1280,244,'#121726fb',0)
 panel(c,0,438,1280,4,gold,0)
 text(c,g.mode===2?'GLASS TRIAL':'PRE-GRID CONTRACT',43,478,26,cream,'left',true)
 text(c,'PURSE   '+g.purse+' KC',1235,478,23,gold,'right')
 text(c,cups[g.t.biome].toUpperCase()+'   /   '+g.t.name.toUpperCase(),640,476,18,cream,'center')
 if(g.mode!==2)[...pairs[g.race%4],stock].forEach(([name,cost,pos,desc],i)=>{
  let x=[42,525,1008][i],w=i===2?230:465,on=g.choice===i
  panel(c,x,495,w,85,on?gold:'#30394b',8)
  text(c,(i+1)+'   '+name,x+16,530,21,on?ink:cream,'left',true)
  text(c,cost+' KC',x+w-14,530,19,on?ink:gold,'right')
  text(c,(i===2?'':desc+'   •   ')+'START P'+pos,x+16,561,16,on?ink:'#c4d4dd')
 })
 else text(c,'SOLO   /   THREE LAPS   /   BEAT YOUR BEST SPLIT',640,549,24,gold,'center')
 text(c,g.mode?'[M]  '+modes[g.mode].toUpperCase():(g.race?'':'[M]  ')+'GRAND CUP '+(g.race+1)+'/3',44,619,19)
 text(c,(g.race?'':'[T]  ')+'TRACK '+(g.t.i+1)+' / 12',345,619,19)
 text(c,(g.race?'':'[R]  ')+g.p.name+'   '+g.p.stats.join(' · '),590,619,19,g.p.color)
 panel(c,955,593,282,40,'#ed4928',6);text(c,'ENTER   ▶   RACE',1096,620,20,'white','center',true)
 text(c,'1 / 2 CONTRACT · 3 STOCK     WASD / ARROWS DRIVE     SHIFT / SPACE POUR     E / F ITEM     ESC / P PAUSE     M MUTE',640,661,16,'#c0d0e4','center')
 strip(c)
}
export function debrief(c,g){
 let p=g.p
 if(!p.out&&p.pos<=3)kilnParticles(c,performance.now()/1000,true)
 panel(c,0,252,1280,430,'#101525',0)
 c.save();c.shadowColor='#ff7a24';c.shadowBlur=14
 panel(c,0,252,1280,5,gold,0)
 c.restore()
 text(c,p.out?'ELIMINATED LAP '+p.elim:'P'+p.pos+'   /   '+(p.pos===1?'VICTORY':'FINISH'),40,303,35,gold,'left',true)
 text(c,g.t.name.toUpperCase()+'    /    '+clock(g.time),1236,300,23,cream,'right')
 let lead=g.order[0]
 g.order.forEach((k,i)=>{
  let x=40+Math.floor(i/6)*601,y=318+i%6*34
  panel(c,x,y,585,31,k===p?'#9d3e29':'#252d40',4)
  text(c,'P'+(i+1),x+12,y+22,17);panel(c,x+67,y+7,16,16,k.color,3)
  text(c,k.name,x+99,y+22,17)
  let gap=k.done&&lead.done?k.done-lead.done:(lead.s-k.s)/42
  text(c,k.out?'OUT L'+k.elim:i?(k.done?'':'≈')+'+'+gap.toFixed(2)+' s':clock(lead.done||g.time),x+360,y+22,17)
  text(c,points[i]+' PT',x+565,y+22,17,gold,'right')
 })
 let count=(n,word)=>n+' '+word+(n===1?'':'S')
 text(c,'GLAZE    /    '+Math.round(p.paved)+' m PAVED       '+Math.round(p.surf)+' m SURFED  ('+Math.round(p.surf/(p.travel||1)*100)+'%)       '+count(p.cut,'SHORTCUT')+' PAVED       '+count(p.spins,'SPIN')+' CAUSED',640,555,19,'#57e5de','center')
 let net=g.earned-g.contract[1],signed=(net>=0?'+':'−')+Math.abs(net)
 text(c,g.mode===2?'BEST LAP   '+clock(g.best||p.prev||0):g.contract[0]+' −'+g.contract[1]+' KC · P'+p.pos+' PRIZE +'+g.earned+' KC → '+signed+' KC NET / PURSE '+g.purse+' KC',640,591,19,cream,'center')
 if(!g.mode)text(c,'CUP  '+(g.race+1)+'/3     '+g.scores[p.id]+' PT'+(g.race===2?'   INCL. '+Math.floor(g.purse/25)+' BONUS    /    CHAMPION  '+g.champion.name:''),40,651,18,gold)
 panel(c,855,612,368,52,'#f05427');text(c,'ENTER    ▶    '+(!g.mode&&g.race===2?'NEW CUP':'NEXT RACE'),1039,646,22,'white','center',true)
 strip(c)
}
