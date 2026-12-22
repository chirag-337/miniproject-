import assert from 'node:assert/strict'
import {assemble} from './lib/assemble.mjs'
import vm from 'node:vm'
import handler from './api/read.mjs'
const src=assemble().split('<script>')[1].split('</script>')[0]
const elements={}
const context=new Proxy({},{get:()=>()=>{}})
function element(){return {dataset:{},hidden:true,classList:{toggle(){}},getContext:()=>context,append(){},replaceChildren(){},close(){},showModal(){},value:''}}
const env={crypto,AbortSignal,window:{},document:{getElementById:id=>elements[id]??=element(),createElement:element},cancelAnimationFrame(){},assert}
vm.runInNewContext(src+`
assert.equal(describe(examples[0].rows[0]).label,'Below')
assert.equal(describe(examples[0].rows[2]).label,'Above')
const edgeRow=['LDL','200','mg/dL','<','200']
for(const [symbol,labels] of [
 ['<',['Within','Outside','Above']],
 ['≤',['Within','Within','Above']],
 ['<=',['Within','Within','Above']],
 ['>',['Below','Outside','Within']],
 ['≥',['Below','Within','Within']],
 ['>=',['Below','Within','Within']]
]){
 for(const [index,value] of ['-0.001','0','0.001'].entries()){
  const r=['Test',value,'U',symbol,'0']
  validate([r])
  const result=describe(r)
  assert.equal(result.label,labels[index])
  for(const lang of ['en','hi','kn']){
   assert.ok(result[lang].includes(value))
   assert.ok(!result[lang].includes('undefined'))
   assert.ok(!rangeSentence(r,lang).includes('NaN'))
  }
  show({sample:true,rows:[r],date:'2026-01-01'})
  draw(1000)
 }
}
assert.match(describe(edgeRow).en,/excludes/)
assert.ok(sameReference(['Test','1','U','≤','200.0'],['Test','1','U','<=','200']))
assert.ok(!sameReference(edgeRow,['LDL','200','mg/dL','<=','200']))
assert.throws(()=>validate([['X','<2','U','<','5']]))
assert.throws(()=>validate([['X','2','U','=>','5']]))
assert.throws(()=>validate([['X','2','U','','5']]))
assert.equal(parseCSV('test,value,unit,low,high\\nA,3,U,<=,3')[0][3],'<=')
show(examples[0])
const serial=seriesFor([
 {date:'2026-09-01',rows:[['Haemoglobin','12','g/dL','12','16']]},
 {date:'2026-07-01',rows:[['Hb','11','g/dL','12','16']]},
 {date:'2026-08-01',rows:[['Hb','11','g/L','12','16']]}
])
assert.equal(serial.length,1)
assert.equal(serial[0].length,2)
assert.equal(serial[0][0].date,'2026-07-01')
assert.doesNotMatch(chartMarkup(serial[0]),/NaN|undefined/)
for(const lang of ['en','kn','hi']){
 const topics=names=>sharedTopics(names.map((n,i)=>({row:[n],id:i})),lang)
 assert.equal(topics(['Hb','Hgb']).length,0)
 assert.equal(topics(['Glucose','Fasting glucose']).length,0)
 assert.equal(topics(['Hb','MCV','K','Sodium']).length,1)
 for(const pair of [['A1c','glucose'],['LDL','HDL'],['Sodium (Na)','Potassium'],['RBC','HCT']]){
  const groups=topics(pair)
  assert.equal(groups.length,1)
  assert.ok(groups[0].text&&groups[0].reference.startsWith('https://medlineplus.gov/'))
 }
}
const original=current
for(const lang of ['en','kn','hi']){
 language=lang
 const plan=reportPlan()
 checkPlan(plan)
 assert.equal(plan.facts.length,3)
 assert.ok(plan.facts.every(f=>f.baseline&&f.reference))
 assert.equal(plan.scenes[1].ids[0],'R1')
 assert.ok(briefText(plan).includes('11.2 g/dL'))
 assert.ok(subtitles(plan).includes(clock(plan.seconds)+',000'))
 assert.ok(!JSON.stringify(plan).includes('undefined'))
 plan.scenes[1].narration='tampered'
 assert.throws(()=>checkPlan(plan),/changed/)
}
language='en'
current={sample:true,date:'2026-08-01',rows:[['Hb','10','g/L','9','11'],edgeRow],partial:true}
const mixed=reportPlan()
assert.equal(mixed.facts[0].baseline,null)
assert.equal(mixed.facts[0].skipped.unit,'g/dL')
assert.equal(mixed.scenes[1].visual,'limit')
assert.equal(mixed.facts[1].status,'Outside')
rememberLabRow(current.rows[0],'PDF',{excerpt:'PRIVATE'})
const copied=copyLabRow(current.rows[0]);copied[1]='12'
assert.equal(labOrigins.get(copied).draft[1],'10')
assert.ok(!JSON.stringify(reportPlan()).includes('PRIVATE'))
current.rows[0]=copied
assert.throws(()=>checkPlan(mixed))
current=examples[2];assert.throws(()=>reportPlan())
current=original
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

assert.equal(key(['Hb','12','g/dL']),key(['Haemoglobin','12','g/dL']))
assert.notEqual(key(['PLT','3','U']),key(['Platelets','3','u']))
assert.throws(()=>checkedVisit({date:'2026-02-31',rows:[row]}))
assert.throws(()=>checkedVisit({date:'2026-01-01',rows:[row],tasks:[{text:'x',day:'2025-01-01',done:false}]}))
assert.equal(dictionary.size,52)
for(const lang of ['en','hi','kn'])for(const test of ['MCH','MCHC','RDW','MPV','ESR','Absolute Neutrophil Count','Lymphocytes %','Eosinophils','Basophils','Monocytes'])assert.ok(gloss(test,lang))
assert.notEqual(canonical('Neutrophils %'),canonical('Absolute Neutrophil Count'))
assert.equal(glossaryFor('Negative pressure sample','en').length,0)
assert.equal(glossaryFor('Test A: Negative','en')[0][0],'Negative')
assert.equal(glossaryFor('Findings: No change. Impression: No comparison.','en').length,3)
assert.equal(glossaryFor('Serum creatinine and creatinine','kn').length,1)
assert.ok(glossaryFor('Microscopic description','hi').some(r=>r[1].includes('विशेषज्ञ')))
for(const def of dictionary.values())for(const lang of ['en','kn','hi'])assert.ok(def[lang])
assert.match(gloss('Hb A1c'),/average blood sugar/)
assert.match(rangeSentence(['X','0.7','U','1','2'] ),/0.3 U below/)
assert.match(rangeSentence(['X','2.000001','U','1','2']),/0.000001 U above/)
assert.match(rangeSentence(['X','2','U','1','2']),/inside/)
assert.equal(unclearField('not specified'),true)
assert.ok(unclearField('strength partially visible'))
assert.ok(unclearField('Dose unclear on photo'))
for(const lang of ['en','hi','kn']){
 const sheet=rxQuestions({paper:[new Set([3,4,5,6,7]),new Set()],lang,date:'2026-01-01',rows:[['private text']]})
 assert.equal(sheet.length,2)
 assert.ok(sheet.every(q=>q.length<=240&&!q.includes('private text')&&!q.includes('undefined')))
 assert.ok(sheet[0].includes(paperText[lang][4]))
 assert.ok(!sheet[1].includes(paperText[lang][4]))
}
const cleanDraft={rx:true,rows:[['Example','strength','instructions','duration']],flags:new Set()}
assert.ok(calendarAllowed(cleanDraft))
for(const attrs of [{paper:[]},{partial:true},{flags:new Set(['0-1'])},{rows:[['Demo','?','Example','Example']]}])assert.ok(!calendarAllowed({...cleanDraft,...attrs}))
const checkRx=rxQuestions({date:'2026-01-01',rows:[['Example medicine','?','unreadable','12 days']],flags:new Set(['0-0'])})
assert.match(checkRx[0],/medicine, strength, directions/)
assert.ok(!checkRx[0].includes('Example medicine'))

assert.equal(gloss('Mystery'), '')
assert.equal(gloss('RBC'),gloss('red blood cells'))
assert.match(describe(row).hi,/2 U/)
assert.match(describe(row).kn,/2 U/)
const reminder={name:'Fictional',day:'2026-02-01',time:'09:15',days:7,id:crypto.randomUUID()}
assert.throws(()=>checkedMeds([{...reminder,time:'26:89'}],current.date))
assert.throws(()=>checkedMeds([{...reminder,days:0}],current.date))
assert.equal(reminderDay('2028-02-28',1),'2028-02-29')
for(const completed of [[1,1],[7],[-1],[0.5],'all'])assert.throws(()=>checkedMeds([{...reminder,completed}],current.date))
const overlap=[['Hb','11','g/dL','12','16']]
for(const [val,unit,low,label] of [['11','g/dL','12','Repeated result'],['11','g/L','12','Different units'],['11','g/dL','10','Different reference limits'],['9','g/dL','12','Different results']]){
 assert.ok(visitConflicts(overlap,[['HGB',val,unit,low,'16']])[0].startsWith(label))
}
assert.equal(visitConflicts(overlap,[['Other','11','g/dL','12','16']]).length,0)
const stand=newPrescriptionVisit('2026-01-01')
stand.meds=[reminder]
stand.notes=[{text:'Unshared note',day:'',done:false}]
const restored=restoredVisits(JSON.parse(JSON.stringify(stand)),[])[0]
assert.ok(planOnly(restored)&&restored.rx)
assert.equal(seriesFor([restored]).length,0)
assert.equal(agendaFor([restored],'2026-02-01').rows.length,1)
assert.throws(()=>checkedVisit({...stand,rows:[['unverified medicine']]}))
assert.equal(handoutText(restored,{results:true}),'')
for(const lang of ['en','kn','hi']){
 const storyboard=reminderPlan(restored,lang)
 assert.equal(storyboard.facts[0].end,'2026-02-07')
 assert.ok(subtitles(storyboard).includes('09:15'))
 assert.ok(!JSON.stringify(storyboard).includes('Unshared note'))
}
const schedule=[{meds:[{...reminder,completed:[0,1]}]},{tasks:[{day:'2026-02-01',text:'Check',done:false}]},{sample:true,meds:[reminder]}]
assert.equal(agendaFor(schedule,'2026-02-01').rows.length,2)
assert.equal(agendaFor(schedule,'2026-01-31').next,'2026-02-01')
assert.equal(agendaFor(schedule,'2026-02-01').next,'2026-02-03')
assert.equal(agendaFor(schedule,'2026-02-08').rows.length,0)
assert.match(medCalendar(reminder),/COUNT=7/)
assert.ok(!medCalendar(reminder).includes('Fictional'))
current.meds=[reminder]
current.notes=[{text:'Private note',day:'',done:false}]
assert.ok(!handoutText(current,{meds:true}).includes('Private note'))
assert.equal(handoutText(current,{}),'')
assert.equal(snapshot().meds.length,1)
current.partial=true
current.notes[0].answer='Private answer'
const snap=snapshot()
const originalRows=current.rows
const changed=current.rows.map(r=>[...r]);changed[0][1]='9'
applyEdits(current,changed)
assert.equal(current.rows[0][1],'9')
assert.equal(snapshot().corrected,true)
assert.equal(current.notes[0].answer,'Private answer')
assert.throws(()=>applyEdits(current,[]))
$('undo').onclick()
assert.equal(current.rows,originalRows)
assert.equal(current.meds.length,1)
assert.equal(current.notes[0].answer,'Private answer')
assert.equal(checkedVisit(snap).partial,true)
assert.equal(checkedVisit(snap).notes[0].answer,'Private answer')
assert.throws(()=>checkedVisit({...snap,notes:[{...snap.notes[0],answer:42}]}))
assert.ok(!handoutText(current,{results:true,meds:true}).includes('Private answer'))
assert.match(askAbout(row),/what this test measures/)

assert.equal(restoredVisits(snap,[])[0].notes[0].answer,'Private answer')
assert.throws(()=>restoredVisits({format:'meditalk-visits-v1',visits:[snap,snap]},[]),/Duplicate date/)
assert.throws(()=>restoredVisits({format:'meditalk-visits-v1',visits:[snap,{}]},[]))
assert.throws(()=>restoredVisits(snap,imported),/Duplicate date/)
const records=[{report:snap,visit_date:snap.date,revision:'abcdeabc-1234-1234-1234-abcdef123456'}]
assert.throws(()=>mergeVisits(records,imported))
assert.equal(mergeVisits(records,[]).length,1)
const reloadedPlan=mergeVisits([{...records[0],visit_date:stand.date,report:checkedVisit(stand)}],[])[0]
assert.ok(planOnly(reloadedPlan)&&reloadedPlan.rx)
assert.equal(reloadedPlan.meds[0].time,reminder.time)
assert.throws(()=>mergeVisits([...records,...records],[]))
assert.equal(checkedVisit({...snap,sample:true,rx:true}).rx,undefined)
`,env)
const res={setHeader(){},status(n){this.n=n;return this},json(x){return [this.n,x]}}
const req={method:'POST',headers:{}}
assert.equal((await handler(req,res))[0],401)
Object.assign(process.env,{GEMINI_API_KEY:'test',GEMINI_MODEL:'test-model',SUPABASE_URL:'https://test.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fake'})
req.headers['x-demo-code']='deprecated-demo-code'
assert.equal((await handler(req,res))[0],401)
req.headers.authorization='Bearer fictional.session.token'
req.body={mime:'application/pdf',data:'garbage'}
assert.equal((await handler(req,res))[0],400)
req.body.data='JVBERi0xLjQ='
let draft={kind:'lab',rows:[['A','2','U','1','4']]}
let status=401,confirmed=false,allowed=false,calls=0
global.fetch=async(url,opts)=>{
 if(url.endsWith('/user'))return {status,ok:status===200,json:async()=>({id:'test',email_confirmed_at:confirmed?'date':null})}
 if(url.includes('/rpc/'))return {ok:true,json:async()=>allowed}
 calls++
 assert.ok(!opts.headers.authorization)
 return {ok:true,json:async()=>({candidates:[{content:{parts:[{text:JSON.stringify(draft)}]}}]})}
}
assert.equal((await handler(req,res))[0],401)
status=200
assert.equal((await handler(req,res))[0],403)
confirmed=true
assert.equal((await handler(req,res))[0],429)
assert.equal(calls,0)
allowed=true
assert.deepEqual(await handler(req,res),[200,draft])
draft={kind:'rx',rows:[['A']]}
assert.equal((await handler(req,res))[0],422)
const {printedDraft}=await import('./photo.mjs')
assert.equal(printedDraft('illegible').kind,'text')
assert.equal(printedDraft('Test Result Unit Reference range\nHb 11 g/dL 12 - 16').rows[0][1],'11')
console.log('Passed report logic, canvas calls (mock), draft isolation and mock API tests')
const {default:config}=await import('./api/config.mjs')
process.env.SUPABASE_URL='https://test.supabase.co'
process.env.SUPABASE_PUBLISHABLE_KEY='sb_secret_fake'
assert.equal(config({},res)[0],503)
process.env.SUPABASE_PUBLISHABLE_KEY='sb_publishable_fake'
assert.equal(config({},res)[0],200)
env.fetch=async(url,opts)=>{
 assert.equal(opts.headers.Authorization,'Bearer test')
 assert.ok(!opts.body.includes('owner_id'))
 return {ok:true,status:200,json:async()=>[{revision:'abcdeabc-1234-1234-1234-abcdef123456'}]}
}
await vm.runInNewContext("settings={url:'https://test.supabase.co',key:'fake'};account='test';$('saveVisit').onclick()",env)
assert.match(elements.cloudMessage.textContent,/Saved snapshot/)
env.fetch=async(url,opts)=>{
 assert.equal(opts.method,'PATCH')
 assert.match(url,/revision=eq/)
 return {ok:true,status:200,json:async()=>[]}
}
await vm.runInNewContext("$('saveVisit').onclick()",env)
assert.match(elements.cloudMessage.textContent,/Version conflict/)
console.log('Passed visit backup, alias, configuration and mock save conflict tests')

const wrappedLab = [
 'Creatinine','ICD-10: R94.4    0.9  mg/dL   0.6','- 1.2 NORMAL',
 'Method: colorimetric','Sodium (Na)','ICD-10: E87.1   148',
 'mmol/L 136 - 145 HIGH','Method: ISE','Page 1/3'
].join('\n')
const expectedLab=[['Creatinine','0.9','mg/dL','0.6','1.2'],['Sodium (Na)','148','mmol/L','136','145']]
assert.deepEqual(printedDraft(wrappedLab).rows,expectedLab)
assert.deepEqual(printedDraft(wrappedLab.replace('\n-',' -').replace('\nmmol',' mmol')).rows,expectedLab)
assert.deepEqual(printedDraft(wrappedLab.replace('0.9','')).rows,expectedLab.slice(1))
assert.deepEqual(printedDraft(wrappedLab.replace('148','<148')).rows,expectedLab.slice(0,1))
assert.equal(printedDraft('Creatinine\nICD-10: R94.4\nMethod: ISE\n148 mmol/L 136 - 145 HIGH').kind,'text')
assert.equal(printedDraft('Medicine Strength Directions Duration\n'+wrappedLab).kind,'text')
assert.deepEqual(printedDraft('Test Result Unit Reference range\nCalcium 9.4 mg/dL 8.6-10.2 NORMAL').rows,[['Calcium','9.4','mg/dL','8.6','10.2']])
console.log('Split lab rows, status flags and incomplete data checks passed')
const {compareReads}=await import('./reader.mjs')
const decimal={kind:'lab',rows:[['Calcium','9.4','mg/dL','8.6','10.2']]}
const lostDot={kind:'lab',rows:[['Calcium','94','mg/dL','8.6','10.2']]}
assert.deepEqual(compareReads(lostDot,decimal).rows,[['Calcium','','mg/dL','8.6','10.2']])
assert.ok(compareReads(decimal,undefined).conflict)
assert.equal(compareReads(decimal,decimal).conflict,false)
const forwardTable='Test Name | Result | Units | Reference Range'
const reverseTable='Investigation Observed Value Biological Reference Interval Units'
for(const op of ['<','>','≤','≥','<=','>=']){
 for(const header of [forwardTable,reverseTable]){
  const fields=header===forwardTable?'mg/dL '+op+' 200':op+'200 mg/dL'
  assert.deepEqual(printedDraft(header+'\nLDL 196 '+fields).rows,[['LDL','196','mg/dL',op,'200']])
 }
}
assert.deepEqual(printedDraft(reverseTable+'\nWBC 5 4 - 11 10^9/L').rows,[['WBC','5','10^9/L','4','11']])
assert.deepEqual(printedDraft(forwardTable+'\nHaemoglobin | 11 | g/dL | 12 to 16').rows,[['Haemoglobin','11','g/dL','12','16']])
for(const line of ['CRP <5 mg/L 0-6','Marker ? 2 U 0-6','LDL 200 mg/dL 200','Total 1 2 3 4','TSH 0.8 mIU/L <=','Method: 0.1 U 1-2']){
 assert.equal(printedDraft(forwardTable+'\n'+line).kind,'text')
}
console.log('One-sided and reversed lab tables passed')
for(const unit of ['miU/L','mlU/L','mg/di']){
 const uncertain={kind:'lab',rows:[['Example','0.8',unit,'04','40']]}
 assert.deepEqual(compareReads(uncertain,uncertain).rows,[['Example','0.8','','','']])
}
const {lesson}=await import('./learn.mjs')
for(const lang of ['en','hi','kn']){
 const activity=lesson(['Example','4','U','<','4'],lang,'< 4',false,'Example')
 assert.equal(activity.questions.length,2)
 assert.equal(activity.questions[0].answer,1)
 const closed=lesson(['Example','4','U','4','5'],lang,'4 – 5',true,'Example')
 assert.deepEqual(closed.questions[0].options,['4 U','5 U'])
}
const {parsePages}=await import('./reader.mjs')
const splitEvidence=parsePages([[['Cover']],[
 ['Creatinine'],['ICD-10: R94.4 0.9 mg/dL 0.6'],['- 1.2 NORMAL'],
 ['Sodium (Na)'],['ICD-10: E87.1 148'],['mmol/L 136 - 145 HIGH']
]])
assert.deepEqual(splitEvidence.rows,[['Creatinine','0.9','mg/dL','0.6','1.2'],['Sodium (Na)','148','mmol/L','136','145']])
assert.deepEqual(splitEvidence.evidence[1],{page:2,line:4,excerpt:'Sodium (Na) ICD-10: E87.1 148 mmol/L 136 - 145 HIGH'})
console.log('Multiline evidence, planner integrity and reminder validation passed')
for(const middle of ['Directions','Dose|Frequency','Dose|Frequency|Timing']){
 const fields=middle.split('|').map(x=>'sample '+x)
 const title='Medicine|Strength|'+middle+'|Duration'
 const raw='Example|fictional|'+fields.join('|')+'|sample duration'
 const result=printedDraft(title+'\n'+raw)
 assert.equal(result.kind,'rx')
 assert.equal(result.rows[0].length,4)
 for(const value of fields)assert.ok(result.rows[0][2].includes(value))
 assert.equal(printedDraft(title+'\n'+raw+'|extra').kind,'text')
 const second=printedDraft(title+'\n'+raw.replace('fictional','unverified'))
 assert.equal(compareReads(result,second).rows[0][1],'?')
 assert.ok(compareReads(result,undefined).rows[0].every(v=>v==='?'))
}
console.log('Printed four, five and six column prescription formats and OCR conflicts passed')
function *orders(names){
 if(!names.length){yield [];return}
 for(const name of names)for(const rest of orders(names.filter(n=>n!==name)))yield [name,...rest]
}
let tested=0
for(const middle of [['Directions'],['Dose','Frequency'],['Dose','Frequency','Timing']]){
 for(const columns of orders(['Medicine','Strength','Duration',...middle])){
  const values=columns.map(name=>'sample '+name)
  const directions=middle.length===1?'sample Directions':middle.map(k=>k+' · sample '+k).join(' / ')
  for(const sep of ['|','\t',null]){
   const cells=row=>sep?[row.join(sep)]:row
   const out=parsePages([[cells(columns),cells(values)]])
   assert.deepEqual(out.rows,[['sample Medicine','sample Strength',directions,'sample Duration']])
   assert.equal(out.partial,false)
   tested++
  }
 }
}
assert.throws(()=>parsePages([[['Medicine|Strength|Strength|Duration'],['A|B|C|D']]]))
const incomplete=parsePages([[['Duration|Instructions|Strength|Drug name'],['D|C|B|A'],['missing|column'],['Drug name|Frequency|Strength|Duration'],['A|X|B|D']]])
assert.deepEqual(incomplete.rows,[['A','B','C','D']])
assert.equal(incomplete.partial,true)
assert.deepEqual(incomplete.skipped.map(s=>s.line),[3,4,5])
console.log(tested+' synthetic prescription layouts passed, including reordered fields and three separator formats')
