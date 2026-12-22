// A loopback server makes service workers available without an account.
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import binary from '@sparticuz/chromium'
const root=resolve('public')
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.gz':'application/gzip'}
const server=createServer(async(req,res)=>{
 const file=resolve(root,'.'+(req.url==='/'?'/index.html':req.url))
 try{
  if(!file.startsWith(root+sep))throw Error()
  const data=await readFile(file)
  res.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream'})
  res.end(data)
 }catch{res.writeHead(404);res.end()}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port+'/'
const browser=await chromium.launch({args:binary.args,executablePath:await binary.executablePath(),headless:true})
try{
 const ctx=await browser.newContext()
 const p=await ctx.newPage()
 p.setDefaultTimeout(9000)
 p.on('pageerror',e=>console.log('Browser error',e.message))
 await p.goto(url)
 await p.click('#profile')
 await p.click('#offlineSettings summary')
 await p.click('#installOffline')
 await p.waitForFunction(()=>!document.querySelector('#installOffline').disabled,null,{timeout:95000})
 const status=await p.innerText('#offlineStatus')
 console.log('Install',status)
 assert.match(status,/Offline files are available/)
 await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
 const paths=await p.evaluate(async()=>{
  const cache=await caches.open((await caches.keys()).find(x=>x.startsWith('meditalk-static-')))
  return (await cache.keys()).map(req=>new URL(req.url).pathname)
 })
 console.log('Static assets',paths.length)
 assert.ok(paths.includes('/ocr/eng.traineddata.gz')&&paths.includes('/pdf.worker.mjs'))
 assert.ok(paths.every(x=>x==='/'||x.startsWith('/ocr/')||x.endsWith('.mjs')))
 await ctx.setOffline(true)
 await p.reload({waitUntil:'domcontentloaded'})
 assert.ok(await p.isVisible('#offlineNotice'))
 await p.click('#beginUpload')
 await p.click('#exampleLab')
 await p.waitForSelector('#review[open]',{timeout:15000})
 assert.equal(await p.locator('.edit').count(),4)
 await p.click('#cancel')
 const encoded=await p.evaluate(()=>{
  const c=document.createElement('canvas');c.width=1300;c.height=430
  const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black';g.font='40px sans-serif'
  g.fillText('Test          Result     Unit       Reference range',40,100)
  g.fillText('Sodium       139       mmol/L        135 - 145',40,200)
  return c.toDataURL().split(',')[1]
 })
 await p.setInputFiles('#localFile',{name:'sample.png',mimeType:'image/png',buffer:Buffer.from(encoded,'base64')})
 await p.click('#localRead')
 await p.waitForSelector('#review[open]',{timeout:65000})
 assert.match(await p.innerText('#raw'),/139/)
 await p.click('#cancel')
 await p.click('#profile')
 await p.click('#offlineSettings summary')
 await p.click('#removeOffline')
 await p.getByText(/Offline files removed/).waitFor()
 assert.equal(await p.evaluate(async()=>(await caches.keys()).filter(x=>x.startsWith('meditalk-static-')).length),0)
 console.log('Offline reload, PDF, OCR and offline file removal passed')
}finally{await browser.close();server.close()}
