'use strict'
// Visit planning, answers, calendar reminders, handout and editable rows.
function calendar(day,uid,stamp){
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MediTalk//Followup//EN','BEGIN:VEVENT','UID:'+uid+'@meditalk.local','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+day.replaceAll('-',''),'SUMMARY:Follow-up','CLASS:PRIVATE','END:VEVENT','END:VCALENDAR',''].join('\r\n')
}

for(const kind of ['lab','rx'])$(kind+'Pdf').onclick=()=>{
 $('date').value=kind==='lab'?'2026-08-10':'2026-08-11'
 download(Uint8Array.from(atob(fictionalPDFs[kind]),c=>c.charCodeAt(0)),'application/pdf','fictional-'+kind+'.pdf')
}
function download(text,type,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function insertItem(report,type,value,day=''){
 if(report[type].length>=100)return false
 const text=value.trim()
 if(!text||report[type].some(item=>item.day===day&&item.text.toLowerCase()===text.toLowerCase()))return false
 report[type].push({text,day,done:false})
 report[type].sort((a,b)=>a.day.localeCompare(b.day))
 return true
}
function planStats(){
 if(!current)return
 const tasks=(current.tasks||[]).filter(t=>!t.done)
 const meds=current.meds||[]
 const notes=current.notes||[]
 $('nextSummary').textContent=tasks.length+' open follow-ups · '+meds.length+' reminders'+(tasks.length?' · Next date '+dayLabel(tasks[0].day):'')
 $('emptyNotes').hidden=notes.length>0
 $('emptyNotes').textContent=$('afterVisit').getAttribute?.('aria-pressed')==='true'?'Record a note above or return to Before the visit to choose questions.':'Choose a suggested question or write your own.'
 $('planHint').textContent=(notes.length?notes.length+' saved in this visit':'Keep your questions here')+(tasks.length?' · Next date '+dayLabel(tasks[0].day):'.')
}
function visitStage(after){
 $('afterVisit').setAttribute?.('aria-pressed',String(after))
 $('beforeVisit').setAttribute?.('aria-pressed',String(!after))
 for(const id of ['followPanel','medicinePanel','sharePanel','nextPanel'])$(id).hidden=!after
 $('prepPanel').hidden=after
 $('noteTitle').textContent=after?'Answers and notes':'Visit notebook'
 $('note').placeholder=after?'What did the doctor tell you?':'What would I like to ask?'
 planStats()
}
$('afterVisit').onclick=()=>visitStage(true)
$('beforeVisit').onclick=()=>visitStage(false)
$('afterOpen').onclick=()=>{visitStage(true);page('plan')}
$('planOpen').onclick=()=>{visitStage(false);page('plan')}
$('openRx').onclick=()=>{page('upload');uploadMode('local');$('status').textContent='Choose a printed prescription PDF or try the sample. Check each printed field against the original.'}
for(const [id,target] of [['jumpFollow','task'],['jumpMed','medName'],['jumpShare','includeTasks']]){
 $(id).onclick=()=>{$(target).scrollIntoView({block:'center'});$(target).focus({preventScroll:true})}
}
function refreshPlan(){
 $('correctionNote').hidden=!current.corrected||!current.notes.length
 $('answerCaution').hidden=$('correctionNote').hidden
 planStats()
 updateChoices()
 const all=[...current.notes,...current.tasks]
 $('progress').textContent=all.filter(x=>x.done).length+' / '+all.length+' done'
 $('scope').textContent=(current.sample?'Sample':'Imported')+' · '+current.date+' · Edits stay in this tab until you save or download.'
 for(const type of ['notes','tasks']){
 $(type).replaceChildren()
 for(const item of current[type]){
 const line=add(type,'div','','line')
 const label=document.createElement('label'),check=document.createElement('input')
 check.type='checkbox';check.checked=item.done
 check.onchange=()=>{item.done=check.checked;dirty();refreshPlan()}
 label.append(check,' '+(item.day?item.day+' · ':'')+item.text)
 line.append(label)
 const controls=document.createElement('div')
 function action(title,fn){
 const button=document.createElement('button');button.className='secondary'
 button.textContent=title;button.onclick=fn;controls.append(button)
 }
 if(item.day&&!item.done)action('Calendar (.ics)',()=>{
 item.uid??=crypto.randomUUID()
 download(calendar(item.day,item.uid,new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'),'text/calendar','follow-up.ics')
 })
 action('Remove',()=>{current[type]=current[type].filter(x=>x!==item);dirty();refreshPlan()})
 if(type==='notes'){
  if(item.answer){
   const reply=document.createElement('p');reply.className='reply'
   reply.textContent='Your record of the answer · '+item.answer
   line.append(reply)
  }
  action(item.answer?'Edit answer':'Record answer',()=>{
   if(line.querySelector('textarea'))return
   const input=document.createElement('textarea')
   input.maxLength=500;input.value=item.answer||''
   input.setAttribute('aria-label','Answer from your clinician')
   input.placeholder='After the visit, write what the clinician told you.'
   line.append(input)
   action('Keep answer',()=>{
    if(input.value.trim())item.answer=input.value.trim()
    else delete item.answer
    dirty();refreshPlan()
   })
   action('Cancel',refreshPlan)
   input.focus()
  })
 }
 line.append(controls)
 }
 }
}
function openPlan(){
 current.meds??=[]
 $('reminderLang').value=language
 $('medForm').reset?.();$('medDate').min=current.date;$('medStatus').textContent='';$('shareStatus').textContent=''
 for(const id of ['includeResults','includeTasks','includeMeds'])$(id).checked=false
 $('includeResults').disabled=!!current.rx
 renderMeds()
 dirty(false)
 current.notes??=[];current.tasks??=[]
 for(const id of ['note','task','due','feedback']){$(id).value=''}
 $('feedback').textContent='';$('taskFeedback').textContent='';$('due').min=current.date
 visitStage(false)
 refreshPlan()
}
for(const [form,field,type] of [['noteForm','note','notes'],['taskForm','task','tasks']]){
 $(form).onsubmit=e=>{
 e.preventDefault()
 if(recording)return
 const feedback=type==='tasks'?$('taskFeedback'):$('feedback')
 const day=type==='tasks'?$('due').value:''
 if(type==='tasks'&&(!day||day<current.date))return
 if(!insertItem(current,type,$(field).value,day)){feedback.textContent='Enter a new, non-empty item.';return}
 $(field).value='';if(day)$('due').value=''
 feedback.textContent='Added to this visit.';dirty();refreshPlan()
 }
}
$('downloadNotes').onclick=()=>{
 const lines=['MediTalk | Fictional demo | '+current.date,current.sample?'Sample':'Manually checked import','Educational summary only. Refer to the original document.','',...(planOnly(current)?[]:current.rows).map(r=>current.rx?'Fictional example: '+r.join(' / '):describe(r)[language]+' '+comparison(r,matchesFor(r)[0],language)),'','Questions',...questionList(current)]
 if(!current.rx){
 lines.push('','Report references')
 for(const r of current.rows){
  const e=labOrigins.get(r)?.evidence
  const {other}=relatedResult(r)
  lines.push([r[0],e?'Page '+e.page+' · Extracted line '+e.line:'',labReference(r[0])||briefWords[language].missing,other?other.date+' · '+other.unit+' · '+briefWords[language].unit:''].filter(Boolean).join(' · '))
 }
 }
 if(current.corrected)lines.splice(3,0,'Corrected values. Saved questions may refer to an earlier reading.')
 if(current.partial)lines.splice(3,0,words[language][4])
 for(const type of ['notes','tasks']){
 lines.push('',type==='tasks'?'Follow-ups':'Personal notes')
 for(const item of current[type])lines.push((item.done?'[x] ':'[ ] ')+item.day+' '+item.text+(item.answer?'\nYour record of the answer · '+item.answer:''))
 }
 if(current.meds.length)lines.push('','Manual reminders',...current.meds.map(medLabel))
 download(lines.join('\n'),'text/plain;charset=utf-8','visit-'+current.date+'.txt')
}
$('unclear').onclick=()=>review({kind:'rx',rows:[['Demo A','?','Morning','?'],['?','?','?','?']]},examples[2].date)
function checkedMeds(items,date){
 if(!Array.isArray(items)||items.length>24)throw Error('Use up to 24 reminders.')
 return items.map(({name,day,time,days,id,completed=[]})=>{
 if(typeof name!=='string'||!name.trim()||name.length>64||typeof day!=='string'||!/^\d{4}-\d\d-\d\d$/.test(day)||day<date||new Date(day).toISOString().slice(0,10)!==day||
 typeof time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||!Number.isInteger(days)||days<1||days>90||typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id))throw Error('Check the reminder date, time and duration.')
 if(!Array.isArray(completed)||completed.length>days||new Set(completed).size!==completed.length||completed.some(i=>!Number.isInteger(i)||i<0||i>=days)||reminderDay(day,days-1).startsWith('+'))throw Error('Check the daily reminder log.')
 return {name:name.trim(),day,time,days,id,completed:completed.slice().sort((a,b)=>a-b)}
 })
}
function medCalendar(m,now=new Date()){
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MediTalk//Reminder//EN','BEGIN:VEVENT','UID:'+m.id+'@meditalk.local','DTSTAMP:'+now.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART:'+m.day.replaceAll('-','')+'T'+m.time.replace(':','')+'00','DURATION:PT5M','RRULE:FREQ=DAILY;COUNT='+m.days,'SUMMARY:Private reminder','CLASS:PRIVATE','BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:Private reminder','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')
}
function medLabel(m){return m.name+' · '+m.day+' · '+m.time+' daily for '+m.days+' day'+(m.days===1?'':'s')}
function reminderDay(day,offset){
 const d=new Date(day+'T00:00:00Z')
 d.setUTCDate(d.getUTCDate()+offset)
 return d.toISOString().slice(0,10)
}
function reminderLog(m){
 const log=document.createElement('details'),label=document.createElement('summary')
 log.className='reminderLog'
 log.append(label)
 m.completed??=[]
 function update(){label.textContent=m.completed.length+' / '+m.days+' days checked · Ends '+reminderDay(m.day,m.days-1)}
 update()
 log.ontoggle=()=>{
  if(!log.open||log.childElementCount>1)return
  for(let i=0;i<m.days;i++){
   const line=document.createElement('label'),input=document.createElement('input')
   input.type='checkbox';input.checked=m.completed.includes(i)
   input.onchange=()=>{
    if(input.checked)m.completed.push(i)
    else m.completed=m.completed.filter(n=>n!==i)
    update();dirty()
   }
   line.append(input,' '+reminderDay(m.day,i)+' · '+m.time)
   log.append(line)
  }
 }
 return log
}
function renderMeds(){
 planStats()
 $('reminderTools').hidden=!current.meds.length
 $('medList').replaceChildren()
 for(const m of current.meds){
 const box=add('medList','div',medLabel(m),'line')
 const controls=document.createElement('div')
 for(const title of ['Calendar (.ics)','Remove']){
 const btn=document.createElement('button');btn.className='secondary';btn.textContent=title
 btn.onclick=()=>{if(title==='Remove'){current.meds=current.meds.filter(x=>x!==m);renderMeds();dirty()}else download(medCalendar(m),'text/calendar','private-reminder.ics')}
 controls.append(btn)
 }
 box.append(reminderLog(m),controls)
 }
}
$('medForm').onsubmit=e=>{
 e.preventDefault()
 try{
 if(!$('verified').checked)throw Error('Check the timing first.')
 const m={name:$('medName').value.trim(),day:$('medDate').value,time:$('medTime').value,days:Number($('medDays').value),id:crypto.randomUUID()}
 if(current.meds.some(x=>medLabel(x)===medLabel(m)))throw Error('That reminder already exists.')
 current.meds=checkedMeds([...current.meds,m],current.date)
 $('medForm').reset();renderMeds();dirty();$('medStatus').textContent='Reminder added. Export it to your calendar to get alerts.'
 }catch(err){$('medStatus').textContent=err.message}
}
function handoutText(report,options){
 const lines=[]
 if(options.results&&!report.rx&&report.partial)lines.push(words[language][4])
 if(options.results&&!report.rx)lines.push(...report.rows.map(r=>describe(r)[language]))
 if(options.tasks)lines.push(...report.tasks.filter(t=>!t.done).map(t=>'Follow-up · '+t.day+' · '+t.text))
 if(options.meds)lines.push(...report.meds.map(m=>'Manual reminder · '+medLabel(m)))
 if(!lines.length)return ''
 return ['MediTalk · fictional visit · '+report.date,'Selected details only. Check original instructions with your clinician.','',...lines].join('\n')
}
$('handout').onclick=()=>{
 const text=handoutText(current,{results:$('includeResults').checked,tasks:$('includeTasks').checked,meds:$('includeMeds').checked})
 if(text)download(text,'text/plain;charset=utf-8','selected-details.txt')
 $('shareStatus').textContent=text?'Selected details exported.':'Select at least one category that contains details.'
}
function dirty(mark=true){
 if(mark&&!current.sample)current.dirty=true
 $('saveState').textContent=current.sample?'Sample · changes last until reload':current.dirty?'Unsaved changes · back up or save this visit':current.revision?'Visit saved':'Local visit'
 $('saveNow').hidden=current.sample
}
$('saveNow').onclick=()=>page('accountPage')
$('language').onchange=()=>{language=$('language').value;$('startLang').value=language;page('home');results(outsideOnly)}
$('rxNotes').onclick=()=>{
 if(!draft?.rx)return
 const lines=rxQuestions(draft)
 download(['Prescription review · '+draft.date,'Fictional example. Not medication instructions.','Ask a pharmacist or prescriber to verify every line against the original.',...lines].join('\n'),'text/plain','review-questions.txt')
}
function editRow(r){
 const line=add('fields','div','','edit')
 r.forEach((v,i)=>{
 const label=document.createElement('label');label.textContent=['Test','Result','Unit','Low or sign','High or limit'][i]
 const inp=document.createElement('input');inp.value=v;if(!v){inp.placeholder='Check original';inp.style.borderColor='#ae6200';inp.setAttribute?.('aria-required','true')};inp.oninput=()=>{r[i]=inp.value.trim();inp.style.borderColor=r[i]?'':'#ae6200';reviewCounts()}
 label.append(inp);line.append(label)
 })
 const remove=document.createElement('button');remove.textContent='Remove';remove.className='flat'
 remove.onclick=()=>{draft.rows=draft.rows.filter(x=>x!==r);line.remove();reviewCounts()}
 line.append(remove)
}
$('appendRow').onclick=()=>{
 if(!draft||draft.rx||draft.rows.length>=30){$('error').textContent='Maximum 30 rows.';return}
 const r=['','','','',''];rememberLabRow(r,'Manual entry');draft.rows.push(r);editRow(r);reviewCounts();$('accept').hidden=false;$('fields').lastElementChild?.querySelector('input')?.focus()
}
$('manual').onclick=()=>{
 try{review({kind:'lab',rows:[['','','','','']]},visit())}catch(err){$('status').textContent=err.message}
}
