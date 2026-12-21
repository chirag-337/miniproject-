import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import handler from './api/read.mjs'
const src=readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
const elements={}
const context=new Proxy({},{get:()=>()=>{}})
function element(){return {hidden:true,classList:{toggle(){}},getContext:()=>context,append(){},replaceChildren(){},close(){},showModal(){},value:''}}
const env={window:{},document:{getElementById:id=>elements[id]??=element(),createElement:element},cancelAnimationFrame(){},assert}
vm.runInNewContext(src+`
assert.equal(describe(examples[0].rows[0]).label,'Below')
assert.equal(describe(examples[0].rows[2]).label,'Above')
const row=parseCSV('test,value,unit,low,high\\nA,2,U,2,5')[0]
assert.equal(describe(row).label,'Within')
assert.throws(()=>validate([row,row]))
assert.throws(()=>validate([['A','?','U','2','5']]))
assert.throws(()=>validate([['A','3','U','5','2']]))
assert.match(comparison(examples[0].rows[0],examples[1]),/-0.9/)
assert.equal(comparison(['Haemoglobin','112','g/L','120','160'],examples[1]),'')
for(const ex of examples){show(ex);for(let t=0;t<=ex.rows.length*8000;t+=100)draw(t)}
show(examples[0])
assert.ok(insertItem(current,'notes','Ask about results'))
assert.ok(!insertItem(current,'notes',' ASK ABOUT RESULTS '))
insertItem(current,'tasks','Private text','2027-05-01')
insertItem(current,'tasks','Earlier','2027-01-03')
assert.equal(current.tasks[0].text,'Earlier')
const event=calendar(current.tasks[1].day,'abc','20261221T101010Z')
assert.match(event,/DTSTART;VALUE=DATE:20270501/)
assert.ok(!event.includes('Private text'))
show(examples[1]);assert.equal(current.notes.length,0)
show(examples[0]);assert.equal(current.notes.length,1)
$('unclear').onclick();assert.equal($('accept').hidden,true)
review({kind:'rx',rows:[['?','?','?','?']]},'2026-01-01')
$('accept').onclick();assert.equal(imported.length,0)
review({kind:'lab',rows:[row]},'2026-01-01')
$('accept').onclick();assert.equal(imported.length,1);assert.equal(previous,undefined)
`,env)
const res={setHeader(){},status(n){this.n=n;return this},json(x){return [this.n,x]}}
const req={method:'POST',headers:{}}
delete process.env.GEMINI_API_KEY
assert.equal((await handler(req,res))[0],503)
Object.assign(process.env,{GEMINI_API_KEY:'test',DEMO_CODE:'abcdefghijklmnop',GEMINI_MODEL:'test-model'})
assert.equal((await handler(req,res))[0],403)
req.headers['x-demo-code']=process.env.DEMO_CODE
req.body={mime:'application/pdf',data:'garbage'}
assert.equal((await handler(req,res))[0],400)
req.body.data='JVBERi0xLjQ='
let draft={kind:'lab',rows:[['A','2','U','1','4']]}
global.fetch=async()=>({ok:true,json:async()=>({candidates:[{content:{parts:[{text:JSON.stringify(draft)}]}}]})})
assert.deepEqual(await handler(req,res),[200,draft])
draft={kind:'rx',rows:[['A']]}
assert.equal((await handler(req,res))[0],422)
console.log('Passed report logic, canvas calls (mock), draft isolation and mock API tests')
