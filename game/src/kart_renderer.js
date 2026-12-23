export function drawKart(c,k,x,y,w){
 c.save();c.translate(x,y);c.scale(w/100,w/100)
 const ink='#101322',paint=k.color
 function box(x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
 function shape(col,...p){c.fillStyle=col;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()}
 oval(0,1,60,12,'#07081acc');oval(0,0,46,8,'#05060fb0')
 if(k.shield>0)oval(0,-32,60,55,'#67ffff77')
 c.rotate(k.spin?Math.PI*2*(1-k.spin/.65):k.turn*.09+(k.lock||0)*.15)
 for(let s of [-1,1]){
  let a=s*38
  box(a-12,-27,24,30,6,ink);box(a-10,-25,20,20,4,'#343849')
  for(let j=-7;j<=7;j+=7)box(a+j,-24,2,23,1,'#141927')
  box(a-9,-24,18,3,1,'#626578')
 }
 box(-34,-25,68,25,7,ink)
 shape(ink,-39,-15,-23,-48,23,-48,39,-15,31,-5,-31,-5)
 shape(paint,-36,-17,-22,-46,22,-46,36,-17,29,-9,-29,-9)
 shape('#fff5cf',-35,-17,-24,-40,-21,-39,-29,-17,29,-17,21,-39,24,-40,35,-17)
 box(-29,-17,58,12,5,'#552433')
 box(-13,-14,26,4,2,'#ffae32')
 for(let s of [-1,1]){
  let a=s*22
  if(k.boost){shape('#ff7422',a-9,-14,a,29,a+9,-14);shape('#fff799',a-6,-14,a,18,a+6,-14)}
  for(let [r,col] of [[10,ink],[8,'#b7baca'],[6,'#442331'],[4,k.boost?'white':'#ff7626']])oval(a,-14,r,r*.85,col)
 }
 box(-19,-52,38,22,9,ink)
 shape('#ffbc28',-10,-48,-34,-55,-29,-48,-42,-45,-10,-41)
 box(-17,-49,34,7,3,'#ffcb36')
 oval(0,-59,19,18,ink);oval(0,-60,16,15,paint)
 box(-4,-75,8,28,3,'#fff6d9');box(-17,-63,34,11,5,ink)
 box(-13,-62,19,3,2,'#77cce0')
 oval(0,-31,11,10,'#fff5d8')
 c.fillStyle=ink;c.font='900 15px sans-serif';c.textAlign='center';c.fillText(k.id+1,0,-26)
 c.restore()
}
export function effects(c,k,p,w,time){
 c.save();c.translate(p.x,p.y);c.scale(w/100,w/100)
 if(k.spin){
  c.beginPath();c.ellipse(0,-27,73,37,-.35,time,time+5.5)
  for(let [w,color] of [[15,'#241535'],[10,'#abffff'],[6,'#fff067']]){c.lineWidth=w;c.strokeStyle=color;c.stroke()}
 }
 if(k.spin||k.pour)for(let j=0;j<38;j++){
  let f=(j*.731+time*2)%1,s=j%2?1:-1
  c.fillStyle=k.spin?'#ff9425':['#ff8127','#ffbe32','#29ffff','#fff8be'][k.tier]
  c.beginPath();c.arc(s*(39+f*42),k.spin?-32+Math.sin(j)*57:f*39-16*Math.sin(j),4*(1-f)+.6,0,7);c.fill()
 }
 c.restore()
}
