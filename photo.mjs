import {parsePages,compareReads} from './reader.mjs'

const folder=new URL('./ocr/',import.meta.url).href
let moduleReady
function loadEngine(){
 if(!moduleReady)moduleReady=new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src=folder+'tesseract.min.js'
  script.onload=()=>resolve(window.Tesseract)
  script.onerror=()=>{moduleReady=null;reject(Error('Reader assets unavailable. Reload or use manual entry.'))}
  document.head.append(script)
 })
 return moduleReady
}
export function printedDraft(text){
 const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)
 const raw=lines.join('\n').slice(0,16000)
 try{
  const table=parsePages([lines.map(l=>[l])])
  if(['rx','lab'].includes(table.kind))return {...table,raw,ocr:true}
 }catch{}
 return {kind:'text',raw,rows:[],ocr:true}
}
export async function photo(file,update,signal){
 if(!file||file.size>3000000||!['image/png','image/jpeg'].includes(file.type))throw Error('Select a JPG or PNG under 3 MB.')
 const bitmap=await createImageBitmap(file)
 const scale=Math.min(2,2200/Math.max(bitmap.width,bitmap.height))
 const canvas=document.createElement('canvas')
 canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale)
 const g=canvas.getContext('2d')
 g.fillStyle='white';g.fillRect(0,0,canvas.width,canvas.height)
 g.filter='grayscale(100%) contrast(115%)'
 g.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close()
 const reader=ocrSession(signal)
 try{
  const first=printedDraft(await reader.read(canvas,t=>update('1/2 · '+t)))
  if(first.kind==='text')return first
  const copy=document.createElement('canvas')
  copy.width=Math.ceil(canvas.width*.85);copy.height=Math.ceil(canvas.height*.85)
  copy.getContext('2d').drawImage(canvas,0,0,copy.width,copy.height)
  const second=printedDraft(await reader.read(copy,t=>update('2/2 · '+t)))
  return compareReads(first,second)
 }
 finally{reader.close()}
}
export function ocrSession(signal){
 let worker,closed=false,notify
 return {
  async read(canvas,update){
   signal?.throwIfAborted()
   notify=update
   let timer
   async function run(){
    if(!worker){
     const T=await loadEngine()
     if(closed)return ''
     worker=await T.createWorker('eng',1,{workerPath:folder+'worker.min.js',workerBlobURL:false,corePath:folder.slice(0,-1),langPath:folder.slice(0,-1),cacheMethod:'none',logger:e=>{
      if(e.status==='recognizing text')notify('Reading printed text · '+Math.round(100*e.progress)+'%')
     }})
     if(closed){await worker.terminate();return ''}
     await worker.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'})
    }
    return (await worker.recognize(canvas)).data.text
   }
   let abort
   const cancelled=new Promise((_,reject)=>{
    abort=()=>reject(signal.reason)
    signal?.addEventListener('abort',abort,{once:true})
   })
   try{return await Promise.race([run(),cancelled,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Photo processing timed out. Try a smaller scan.')),65000)})])}
   finally{clearTimeout(timer);signal?.removeEventListener('abort',abort)}
  },
  close(){closed=true;worker?.terminate()}
 }
}
