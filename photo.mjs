import {parsePages} from './reader.mjs'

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
  if(table.kind==='lab')return {...table,raw,ocr:true}
 }catch{}
 return {kind:'text',raw,rows:[],ocr:true}
}
export async function photo(file,update){
 if(!file||file.size>3000000||!['image/png','image/jpeg'].includes(file.type))throw Error('Select a JPG or PNG under 3 MB.')
 const bitmap=await createImageBitmap(file)
 const scale=Math.min(2,2200/Math.max(bitmap.width,bitmap.height))
 const canvas=document.createElement('canvas')
 canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale)
 const g=canvas.getContext('2d')
 g.fillStyle='white';g.fillRect(0,0,canvas.width,canvas.height)
 g.filter='grayscale(100%) contrast(115%)'
 g.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close()
 const T=await loadEngine()
 let worker,timer
 try{
  const pipeline=async()=>{
   worker=await T.createWorker('eng',1,{workerPath:folder+'worker.min.js',workerBlobURL:false,corePath:folder.slice(0,-1),langPath:folder.slice(0,-1),cacheMethod:'none',logger:e=>{
    if(e.status==='recognizing text')update('Reading printed text · '+Math.round(100*e.progress)+'%')
   }})
   await worker.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'})
   const {data}=await worker.recognize(canvas)
   return printedDraft(data.text)
  }
  return await Promise.race([pipeline(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Photo processing timed out. Crop the image and try again.')),65000)})])
 }finally{clearTimeout(timer);await worker?.terminate()}
}
