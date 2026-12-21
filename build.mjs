import {mkdirSync,copyFileSync} from 'node:fs'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
mkdirSync('public',{recursive:true})
for(const name of ['index.html','reader.mjs'])copyFileSync(name,'public/'+name)
for(const name of ['pdf.mjs','pdf.worker.mjs'])copyFileSync(require.resolve('pdfjs-dist/legacy/build/'+name),'public/'+name)
copyFileSync(require.resolve('pdfjs-dist/LICENSE'),'public/pdfjs-license.txt')
