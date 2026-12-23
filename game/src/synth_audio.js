let ctx
export function sound(f=440,d=.14){
 if(!window.AudioContext)return
 ctx??=new AudioContext()
 let a=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime
 a.connect(v);v.connect(ctx.destination);a.frequency.value=f
 v.gain.setValueAtTime(.065,t);v.gain.exponentialRampToValueAtTime(.0001,t+d)
 a.type='triangle';a.frequency.exponentialRampToValueAtTime(f*1.45,t+d)
 a.start();a.stop(t+d)
}
