// Run against npm run build output. No real reports or network access.
import {chromium} from 'playwright-core'
import binary from '@sparticuz/chromium'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:binary.args,executablePath:await binary.executablePath(),headless:true})
try{
 const page=await browser.newPage()
 await page.route('**/*',route=>{
  const {origin,pathname}=new URL(route.request().url())
  if(origin!=='https://fixtures.invalid')return route.abort()
  if(pathname==='/')return route.fulfill({contentType:'text/html',body:'<title>Synthetic test only</title>'})
  if(pathname.startsWith('/ocr/')||['/reader.mjs','/photo.mjs'].includes(pathname))return route.fulfill({path:resolve('public'+pathname)})
  return route.abort()
 })
 await page.goto('https://fixtures.invalid/')
 const labels=['Sodium','Calcium','TSH','Ferritin']
 const expected=[
  ['Sodium','148','mmol/L','136','145'],
  ['Calcium','9.4','mg/dL','8.6','10.2'],
  ['TSH','0.98','mIU/L','0.4','4.0'],
  ['Ferritin','31','ng/mL','12','150']
 ]
 let exact=0,review=0,missed=0,wrong=0,total=0,extra=0,partialErrors=0
 for(const font of ['42px sans-serif','bold 40px serif','35px monospace']){
  for(const profile of ['clean','jpeg','small','faint','tilt','columns']){
   const draft=await page.evaluate(async({font,profile,expected})=>{
    const {photo}=await import('./photo.mjs')
    const c=document.createElement('canvas')
    const ratio=profile==='small'?.46:1
    c.width=1760*ratio;c.height=680*ratio
    const g=c.getContext('2d')
    g.scale(ratio,ratio);g.fillStyle='white';g.fillRect(0,0,1760,680)
    g.fillStyle=profile==='faint'?'#999':'#151515';g.font=font
    if(profile==='tilt')g.rotate(-.018)
    const reverse=profile==='columns'
    const data=[['Test','Result','Unit','Reference range'],...expected.map(([n,v,u,l,h])=>[n,v,u,l+' - '+h])]
    data.forEach(([name,value,unit,limits],i)=>{
     const cells=reverse?[name,value,limits,unit]:[name,value,unit,limits]
     const coords=reverse?[60,480,800,1340]:[60,480,800,1140]
     cells.forEach((text,j)=>g.fillText(text,coords[j],105+i*117))
    })
    const blob=await new Promise(done=>c.toBlob(done,profile==='jpeg'?'image/jpeg':'image/png',.55))
    return photo(blob,()=>{})
   },{font,profile,expected})
   const rowStats=[]
   for(const ref of expected){
    total++
    const row=draft.rows.find(r=>r[0]===ref[0])
    if(!row){missed++;rowStats.push('missing');continue}
    if(row.includes('')){review++;if(row.some((v,i)=>v&&v!==ref[i]))partialErrors++;rowStats.push('review '+row.map((v,i)=>v===ref[i]?'':i+'='+v).filter(Boolean).join(','));continue}
    if(row.every((v,i)=>v===ref[i])){exact++;rowStats.push('exact')}
    else{wrong++;rowStats.push('mismatch '+row.join(' '))}
   }
   const unexpected=draft.rows.filter(row=>!labels.includes(row[0]))
   extra+=unexpected.length
   console.log(font,profile,rowStats.join(' / '),'extra',JSON.stringify(unexpected))
  }
 }
 console.log('Synthetic OCR summary',JSON.stringify({total,exact,review,missed,wrong,extra,partialErrors}))
 assert.equal(total,72)
}finally{await browser.close()}
