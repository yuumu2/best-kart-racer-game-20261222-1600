import {think} from './ai_racers.js'
import {drive} from './kart_physics.js'
import {combat,use} from './item_combat.js'
import {progress} from './cup_progression.js'
import {scene} from './track_renderer.js'
import {hud,panel,text} from './hud_overlay.js'
import {cover,debrief} from './cover_and_debrief.js'
import {sound} from './synth_audio.js'
import {stage,validate} from './shots.js'
import {setup as prepare} from './race_setup.js'
import {tickDevice} from './course_gimmicks.js'
let canvas=document.querySelector('canvas'),c=canvas.getContext('2d'),keys={},query=new URLSearchParams(location.search)
let g={purse:100,race:0,scores:{},mode:0,id:0,choice:0},idx=0
function setup(state='cover'){
 prepare(g,idx,state)
}
function tick(){
 if(g.state!=='race'||g.frozen)return
 let dt=1/60
 g.time+=dt
 tickDevice(g)
 for(let k of g.karts)if(!k.done&&!k.out){
  let player=k===g.p
  let u=player?{turn:+!!(keys.d||keys.arrowright)-!!(keys.a||keys.arrowleft),gas:keys.s||keys.arrowdown?-1:+!!(keys.w||keys.arrowup),drift:keys.shift||keys[' '],use:keys.e||keys.f}:think(g,k)
  if(u.use&&k.item!=null){use(g,k);if(player&&!g.muted)sound(775)}
  let tier=k.tier
  drive(g,k,u,dt)
  if(player&&!g.muted&&k.tier>tier)sound(300+k.tier*180)
 }
 combat(g,dt);progress(g)
 if(g.p.prev)g.best=Math.min(g.best||Infinity,g.p.prev)
}
function press(key){
 if(['race','pause'].includes(g.state)){
  if(key==='escape'||key==='p'){g.state=g.state==='race'?'pause':'race';return}
  if(key==='m'){g.muted=!g.muted;return}
 }
 if(g.state==='finish'&&key==='enter'){
  if(!g.mode&&g.race<2){g.race++;idx=idx-idx%3+(idx+1)%3}
  else{g.race=0;g.scores={};g.purse=100}
  g.choice=0;g.frozen=false;setup();return
 }
 if(g.state==='cover'){
  if(!g.race){
   if(key==='m')g.mode=(g.mode+1)%4
   if(key==='t')idx=(idx+1)%12
   if(key==='r')g.id=(g.id+1)%16
  }
  if(['1','2','3'].includes(key))g.choice=+key-1
  setup()
  if(key==='enter'&&g.purse>=g.contract[1]){
   g.purse-=g.contract[1];g.state='race';if(!g.muted)sound()
  }
 }else if(g.state==='race')g.frozen=false
}
window.onkeydown=e=>{let k=e.key.toLowerCase();keys[k]=true;if(!e.repeat)press(k)}
window.onkeyup=e=>keys[e.key.toLowerCase()]=false
window.onblur=()=>{keys={}}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 let b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*1280/b.width,y=(e.clientY-b.top)*720/b.height
 if(g.state==='race'){g.frozen=false;keys[e.button===2?'e':e.button===1?'s':'w']=true;return}
 press(g.state==='pause'?'escape':g.state==='finish'?'enter':y<585?(x<520?'1':x<1005?'2':'3'):x<335?'m':x<575?'t':x<950?'r':'enter')
}
canvas.onpointermove=e=>{
 if(g.state!=='race'||!(e.buttons&1))return
 let x=e.offsetX/canvas.clientWidth
 keys.a=x<.43;keys.d=x>.57;keys.shift=x<.25||x>.75
}
window.onpointerup=e=>{
 if(e.button===2)keys.e=false
 else if(e.button===1)keys.s=false
 else keys.a=keys.d=keys.shift=keys.w=false
}
let last=0,acc=0
function frame(now){
 acc+=Math.min(.12,(now-last)/1000);last=now
 while(acc>=1/60){tick();acc-=1/60}
 scene(c,g)
 if(g.state==='cover')cover(c,g)
 else if(g.state==='finish')debrief(c,g)
 else hud(c,g)
 if(g.state==='pause'){panel(c,400,290,480,120);text(c,'PAUSED   /   P OR ESC TO RESUME',640,362,24,'white','center')}
 requestAnimationFrame(frame)
}
if(query.has('validate')){
 let s=validate();console.log(s);let pre=document.createElement('pre');pre.textContent=s;canvas.replaceWith(pre)
}else{
 let shot=query.get('shot')
 idx=({glaze:3,battle:1,finish:11})[shot]||0
 if(shot==='finish')g.race=2
 setup();stage(g,shot);requestAnimationFrame(frame)
}
