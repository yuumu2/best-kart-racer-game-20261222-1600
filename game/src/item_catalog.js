export const items=['Kiln Surge','Cold Quench','Siphon Magnet','Draft Hook','Cinder Disc','Slag Lob','Shatter Mallet','Prism Shield']
export const weights=[[3,7,2,1,17,18,22,30],[12,18,14,12,15,13,9,7],[30,12,24,22,4,4,1,3]]
export function pickup(p,r=Math.random()*100){return weights[p<=3?0:p<=8?1:2].findIndex(w=>(r-=w)<0)}
