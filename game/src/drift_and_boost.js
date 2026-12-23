export function drift(k,input,dt){
 let on=input.drift&&(k.lock||Math.abs(input.turn)>.05)&&k.v>6&&!k.spin
 if(on&&!k.lock)k.lock=Math.sign(input.turn)
 k.boost=Math.max(0,k.boost-dt)
 if(on)k.charge+=dt
 else{
  if(k.tier){k.boost=Math.max(k.boost,.35*k.tier);k.tank+=5*k.tier}
  k.charge=0;k.lock=0
 }
 k.tier=[.35,.95,1.65].filter(t=>k.charge>=t).length
 k.pour=!k.spin&&((on&&k.tank>0)||k.surge>0)
 k.surge-=dt
 k.tank=Math.min(100,Math.max(0,k.tank+dt*((k.v>18?1.5+k.stats[4]*.1:0)+(k.glass&&k.v>3?9:0)-(k.pour?10*k.drain:0))))
}
