'use strict'
// Keep pending files separate from all visit objects. Only an accepted lab
// draft automatically leaves the queue. Review-only files are removed by hand.
const batchQueue=[]
const batchDrafts=new WeakMap()
function acceptedBatch(d){
 const entry=batchDrafts.get(d)
 if(entry){
  batchDrafts.delete(d)
  const index=batchQueue.indexOf(entry)
  if(index>=0)batchQueue.splice(index,1)
  renderBatch()
 }
}
function renderBatch(){
 $('batchRows').replaceChildren()
 $('pendingText').textContent=batchQueue.length+' pending document(s) in this tab'
 $('clearBatch').hidden=!batchQueue.length
 for(const entry of batchQueue){
  const line=add('batchRows','div','','batchRow')
  const title=document.createElement('strong')
  title.textContent=entry.file.name
  const label=document.createElement('label'),date=document.createElement('input')
  date.type='date';date.required=true;date.max='9999-12-31';date.value=entry.date
  date.oninput=()=>{entry.date=date.value}
  label.append('Document date',date)
  const read=document.createElement('button'),remove=document.createElement('button')
  read.textContent='Read file';remove.textContent='Remove';remove.className='flat'
  read.onclick=async()=>{
   if(!date.reportValidity()||activeRead||$('review').open)return
   $('date').value=date.value
   $('batchMessage').textContent=''
   await localRead(null,entry.file)
   if($('review').open&&draft){
    batchDrafts.set(draft,entry)
    $('reviewTitle').textContent+=' · '+entry.file.name+' · '+date.value
    $('batchMessage').textContent='Accepted lab files leave this list. Remove other documents after review.'
   }else $('batchMessage').textContent=$('status').textContent
  }
  remove.onclick=()=>{batchQueue.splice(batchQueue.indexOf(entry),1);renderBatch();$('batchMessage').textContent='Removed from queue.'}
  line.append(title,label,read,remove)
 }
}
$('batchFiles').onchange=()=>{
 const files=[...$('batchFiles').files]
 $('batchFiles').value=''
 let added=0,duplicate=0,invalid=0
 for(const file of files){
  if(!file.size||file.size>3000000||!['application/pdf','image/jpeg','image/png'].includes(file.type)){invalid++;continue}
  if(batchQueue.some(e=>e.file.name===file.name&&e.file.size===file.size&&e.file.lastModified===file.lastModified)){duplicate++;continue}
  if(batchQueue.length===6)continue
  batchQueue.push({file,date:''});added++
 }
 renderBatch()
 $('batchMessage').textContent=added+' added · '+duplicate+' matching file(s) skipped · '+invalid+' invalid (PDF, JPG or PNG up to 3 MB each)'+(files.length>added+duplicate+invalid?' · Six-file limit reached. Add remaining files later.':'')
}
$('clearBatch').onclick=()=>{batchQueue.length=0;renderBatch();$('batchMessage').textContent='Pending files cleared.'}
$('resumeBatch').onclick=()=>{page('upload');uploadMode('local');$('batchPanel').open=true;$('batchPanel').scrollIntoView()}

function localToday(){
 const d=new Date()
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
function agendaFor(visits,date){
 const rows=[]
 let next=''
 function offer(day){if(day>date&&(!next||day<next))next=day}
 for(const visit of visits){
  if(visit.sample||visit.rx&&!planOnly(visit))continue
  for(const task of visit.tasks||[]){
   if(!task.done)offer(task.day)
   if(task.day===date)rows.push({visit,label:task.text,time:'Follow-up',done:task.done})
  }
  for(const m of visit.meds||[]){
   const index=(Date.parse(date)-Date.parse(m.day))/86400000
   const done=new Set(m.completed||[])
   if(index>=0&&index<m.days)rows.push({visit,label:m.name,time:m.time,done:done.has(index)})
   for(let i=Math.max(0,index+1);i<m.days;i++)if(!done.has(i)){offer(reminderDay(m.day,i));break}
  }
 }
 rows.sort((a,b)=>a.time.localeCompare(b.time))
 return {rows,next}
}
function renderAgenda(){
 const input=$('agendaDay')
 if(!input.value)input.value=localToday()
 const date=input.value
 const {rows,next}=agendaFor(imported,date)
 $('agendaRows').replaceChildren()
 $('agendaStatus').textContent=(rows.length?rows.filter(r=>r.done).length+' / '+rows.length+' checked':'No items for this day')+(next?' · Next open date '+next:'')
 $('agendaDue').disabled=!next
 $('agendaDue').onclick=()=>{input.value=next;renderAgenda()}
 for(const r of rows){
  const box=add('agendaRows','div',(r.done?'✓ Checked · ':'')+r.time+' · '+r.label,'line')
  const open=document.createElement('button')
  open.textContent='Open visit · '+r.visit.date;open.className='flat'
  open.onclick=()=>{show(r.visit);page('plan');visitStage(true)}
  box.append(document.createElement('br'),open)
 }
}
$('agendaDay').onchange=renderAgenda
$('agendaToday').onclick=()=>{$('agendaDay').value=localToday();renderAgenda()}
for(const [id,offset] of [['agendaPrev',-1],['agendaNext',1]])$(id).onclick=()=>{
 const input=$('agendaDay')
 const day=reminderDay(input.value||localToday(),offset)
 if(/^[0-9]{4}-/.test(day)&&day>='0001-01-01')input.value=day
 renderAgenda()
}
