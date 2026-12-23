export const roster='SOLA:ff4024 LUME:00dfed MICA:ffd435 ROOK:975cff ZINC:52ec87 VELA:ff509a ORSO:ff9823 NIX:478cff PEARL:fff4da KITO:b7ef32 JET:829fff FERN:00ba99 BRIO:f569ed TALC:a7cfff EMBER:be2843 OX:da985a'.split(' ').map((s,i)=>{
 const [name,c]=s.split(':')
 return {name,color:'#'+c,id:i,stats:[5,6,4,7,3].map((_,j)=>[5,6,4,7,3][(i+j)%5]),ai:['paver','hunter','surfer','apex'][i%4]}
})
export const grid=Array.from({length:Math.min(12,roster.length)},(_,i)=>i)
