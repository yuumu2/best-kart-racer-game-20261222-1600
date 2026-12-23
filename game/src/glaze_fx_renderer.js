import {wet} from './glaze_surface.js'
import {at,dist} from './track_geometry.js'
export function ribbons(c,g,cam,poly){
 let list=g.field.ring.filter(a=>!a.broken&&dist(a,cam.a)<260&&cam.view(a).z>1)
 list.sort((a,b)=>cam.view(b).z-cam.view(a).z)
 for(let a of list){
  let hot=wet(a,g.time),mine=a.owner===g.p
  let pt=(x,z)=>at(g.t,a.s+z,a.d+x*a.w+z*(a.slope||0))
  function band(w,color){poly(color,[pt(-w,-2.5),pt(w,-2.5),pt(w,0),pt(-w,0)])}
  band(1,hot?'#361424':mine?'#efffff':a.owner.color+'aa')
  band(.87,hot?'#ff7200':mine?'#009daa':a.owner.color+'88')
  if(hot){
   band(.59,'#ffb313')
   let wave=Math.sin(g.time*7+a.s)*.26
   poly('#ffe35f',[pt(-.57,-1.6),pt(wave,-1.1),pt(.56,-1.45),pt(.25,-.84),pt(-.38,-.83)])
   let spark=cam.point(pt(wave*3,-1),.35+.24*Math.cos(a.s+g.time*10))
   if(spark.z>1){
    c.fillStyle='#fff6be';c.beginPath();c.arc(spark.x,spark.y,.09*spark.m,0,7);c.fill()
    if(spark.z<55){
     const foam=cam.point(pt(wave>0?-.62:.62,-1.7),.06)
     if(foam.z>1){
      c.beginPath();c.ellipse(foam.x,foam.y,.13*foam.m,.05*foam.m,wave,0,7);c.fill()
     }
    }
   }
  }
  else if(mine){band(.79,'#deffff');band(.69,'#08c5d8')}
  if(!hot&&a.flash>g.time){
   c.save();c.globalAlpha=Math.min(1,(a.flash-g.time)*4)
   band(.95,'#66fff3')
   band(.69,'#efffff')
   c.restore()
  }
  if(!hot&&(mine||a.flash>g.time)){
   for(const side of [-1,1]){
    const edge=side*.69,inner=side*.645
    poly('#ffffff',[pt(edge,-2.5),pt(inner,-2.5),pt(inner,0),pt(edge,0)])
   }
  }
  if(!hot&&Math.floor(a.s)%8<2)for(let offset of mine?[-1.3,.4]:[0]){
   let arrow=(x,z)=>pt(x,z+offset)
   poly(mine?'#ffffff':'#c1f7ff',[arrow(-.63,-1),arrow(0,.1),arrow(.63,-1),arrow(.63,0),arrow(0,1.4),arrow(-.63,0)])
  }
 }
}
export function signals(c,g,cam){
 for(let f of g.fx){
  let a=cam.point(at(g.t,f.s,f.d)),b=cam.point(at(g.t,f.k.s,f.k.d),1)
  if(f.type===2||f.type===3){
   let e=cam.point(f.end||at(g.t,f.target.s,f.target.d),1)
   if(e.z<1||b.z<1)continue
   for(let [w,color] of [[15,'#28edffc0'],[9,'#ffad14'],[4,'#fff4a5']]){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(b.x,b.y);c.quadraticCurveTo((b.x+e.x)/2,Math.min(b.y,e.y)-45,e.x,e.y);c.stroke()
   }
  }else if(a.z>1&&[4,5,6].includes(f.type)){
   c.strokeStyle='#ffdf44';c.fillStyle='#ff301855';c.lineWidth=5;c.beginPath()
   if(f.type===4){
    let w=g.t.width
    function path(i){
     let d=f.d+f.dir*i*19/78
     return cam.point(at(g.t,f.s+i,d>w?2*w-d:d< -w?-2*w-d:d))
    }
    c.save();c.strokeStyle='#ff7028';c.lineWidth=5;c.moveTo(a.x,a.y)
    for(let i=1;i<=86;i++){let p=path(i);c.lineTo(p.x,p.y)}
    c.stroke();c.strokeStyle='#fff379';c.lineWidth=7
    for(let i=4;i<85;i+=5){
     let p=path(i),q=path(i+1)
     c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(q.y-p.y,q.x-p.x))
     c.beginPath();c.moveTo(-8,-9);c.lineTo(4,0);c.lineTo(-8,9);c.stroke();c.restore()
    }
    c.restore()
   }else{
    let r=a.m*(f.type===6?8:5)
    c.ellipse(a.x,a.y,r,r*.25,0,0,7);c.fill();c.stroke()
    c.save();c.fillStyle='#fff3ac';c.font='900 34px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('!',a.x,a.y);c.restore()
   }
  }
 }
}
