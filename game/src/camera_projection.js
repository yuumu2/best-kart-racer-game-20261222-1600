import {at} from './track_geometry.js'
export function camera(g){
 let cover=g.state==='cover',finish=g.state==='finish',p=g.p
 let a=at(g.t,cover?-24:p.s,cover?0:p.d),h=a.h+(cover?0:Math.max(-.32,Math.min(.32,a.curve*13)))
 let back=cover?104:finish?24:14,H=cover?53:finish?5.6:p.boost?7.64:7.1,F=cover?1110:p.boost?715:780,Y=cover?-219:finish?48:222
 function view(v,y=0){
  let x=v.x-a.x,z=v.z-a.z
  return {x:x*Math.cos(h)-z*Math.sin(h),z:back+x*Math.sin(h)+z*Math.cos(h),y:H-y}
 }
 function screen(v){let m=F/v.z;return {x:640+v.x*m*(cover?1.55:1),y:Y+v.y*m,m,z:v.z}}
 return {Y,view,screen,a,point:(v,y)=>screen(view(v,y))}
}
export function polygon(c,cam){
 return (color,vertices)=>{
  let v=vertices.map(p=>cam.view(p)),a=v.at(-1)
  c.beginPath()
  for(let b of v){
   if((a.z>1)!==(b.z>1)){
    let f=(1-a.z)/(b.z-a.z),p=cam.screen({x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,z:1})
    c.lineTo(p.x,p.y)
   }
   if(b.z>1){let p=cam.screen(b);c.lineTo(p.x,p.y)}
   a=b
  }
  c.fillStyle=color;c.fill()
 }
}
