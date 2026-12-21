import { readFileSync } from 'node:fs'
import handler from '../api/read.mjs'
const inputs=JSON.parse(readFileSync('index.html','utf8').match(/const fictionalPDFs=(.+)/)[1])
const res={setHeader(){},status(n){this.n=n;return this},json(value){return value}}
for(const kind of ['lab','rx']){
 const payload=await handler({method:'POST',headers:{'x-demo-code':process.env.DEMO_CODE},body:{mime:'application/pdf',data:inputs[kind]}},res)
 const expected=kind==='lab'?[['Haemoglobin','11.2','g/dL','12','16'],['Platelets','245','10^9/L','150','450'],['White blood cells','12','10^9/L','4','11'],['Sodium','139','mmol/L','135','145']]:[['Fictional Alpha','?','?','3 days'],['Fictional Beta','?','?','?']]
 const ok=payload.kind===kind&&JSON.stringify(payload.rows)===JSON.stringify(expected)
 console.log('Fictional test',kind,res.n,ok?'exact match':'review needed')
 if(!ok)process.exitCode=1
}
