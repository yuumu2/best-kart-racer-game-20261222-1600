// KILN KART — pack the offline foundry league and audit its delivery limits.
import {cpSync,existsSync,mkdirSync,readdirSync,statSync,writeFileSync} from 'node:fs'
import {join,relative} from 'node:path'
import {fileURLToPath} from 'node:url'
import {buildDossier,DossierError} from './vendor/makefun-game.ts'

const root=fileURLToPath(new URL('.',import.meta.url))
const out=process.env.MAKEFUN_OUTPUT_DIR??'/output'
const caps={
 text_max_bytes:163840,
 screenshots:{max:4,max_bytes:262144},
 game_max_files:993,game_max_bytes:50331648,game_path_max_bytes:1000
}
mkdirSync(out,{recursive:true})
for(const folder of ['game','screenshots']){
 const source=join(root,folder)
 if(folder==='game'||existsSync(source))cpSync(source,join(out,folder),{recursive:true})
}
function audit(){
 function check(label:string,value:number,limit:number){
  if(value>limit)console.error('  '+label+' — '+value+' exceeds '+limit)
 }
 for(const name of ['game','screenshots']){
  const base=join(out,name)
  if(!existsSync(base))continue
  let bytes=0,count=0,sourceBytes=0
  function walk(dir:string){
   for(const e of readdirSync(dir,{withFileTypes:true})){
    const path=join(dir,e.name),key=relative(base,path)
    if(e.isDirectory()){walk(path);continue}
    if(!e.isFile()){console.error('  Unsupported entry '+path);continue}
    const size=statSync(path).size
    count++;bytes+=size
    if(name==='screenshots')check(key+' screenshot bytes',size,caps.screenshots.max_bytes)
    else{
     check(key+' path bytes',Buffer.byteLength(key),caps.game_path_max_bytes)
     if(/\.(js|html|css|json|svg|ts|md|txt|mjs)$/i.test(key)){
      sourceBytes+=size
      check(key+' text bytes',size,caps.text_max_bytes)
     }
    }
   }
  }
  walk(base)
  if(name==='game'){
   check('Game files',count,caps.game_max_files)
   check('Game bytes',bytes,caps.game_max_bytes)
   check('Combined source bytes',sourceBytes,caps.text_max_bytes)
  }else check('Screenshots',count,caps.screenshots.max)
 }
}
try{
 const dossier=await buildDossier(out,caps)
 writeFileSync(join(out,'dossier.json'),dossier)
}catch(error){
 if(!(error instanceof DossierError))throw error
 console.error('KILN KART delivery refused — '+error.message)
 process.exitCode=1
 audit()
}
