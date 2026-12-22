import {mkdirSync,copyFileSync} from 'node:fs'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
mkdirSync('public',{recursive:true})
import {assemble} from './lib/assemble.mjs'
writeFileSync('public/index.html',assemble())
for(const name of ['reader.mjs','learn.mjs'])copyFileSync(name,'public/'+name)
for(const name of ['pdf.mjs','pdf.worker.mjs'])copyFileSync(require.resolve('pdfjs-dist/legacy/build/'+name),'public/'+name)
copyFileSync(require.resolve('pdfjs-dist/LICENSE'),'public/pdfjs-license.txt')
import {existsSync,readdirSync} from 'node:fs'
import {dirname,join} from 'node:path'
const ocrDir='public/ocr'
mkdirSync(ocrDir,{recursive:true})
for(const pkg of ['tesseract.js','tesseract.js-core','@tesseract.js-data/eng']){
 const root=dirname(require.resolve(pkg+'/package.json'))
 const license=readdirSync(root).find(f=>/^license/i.test(f))
 if(license)copyFileSync(join(root,license),ocrDir+'/'+pkg.split('/').pop()+'-license.txt')
 if(pkg==='tesseract.js'){
  for(const file of ['worker.min.js','tesseract.min.js','worker.min.js.LICENSE.txt','tesseract.min.js.LICENSE.txt']){
   if(existsSync(join(root,'dist',file)))copyFileSync(join(root,'dist',file),ocrDir+'/'+file)
  }
 }else if(pkg==='tesseract.js-core'){
  for(const file of readdirSync(root).filter(f=>f.endsWith('lstm.wasm.js')))copyFileSync(join(root,file),ocrDir+'/'+file)
 }else copyFileSync(join(root,'4.0.0_best_int','eng.traineddata.gz'),ocrDir+'/eng.traineddata.gz')
}
copyFileSync('photo.mjs','public/photo.mjs')

// Assemble a versioned, fixed list for the optional offline reader.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const assets=['/','/learn.mjs','/reader.mjs','/photo.mjs','/pdf.mjs','/pdf.worker.mjs',
 ...readdirSync(ocrDir).filter(file=>/\.(?:js|gz)$/.test(file)).sort().map(file=>'/ocr/'+file)]
const hash=createHash('sha256')
for(const path of assets)hash.update(path).update(readFileSync(path==='/'?'public/index.html':'public'+path))
const revision=hash.digest('hex').slice(0,16)
writeFileSync('public/offline-worker.js','const revision='+JSON.stringify(revision)+', assets='+JSON.stringify(assets)+'\n'+readFileSync('offline-worker.js','utf8'))
