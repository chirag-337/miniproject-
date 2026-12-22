'use strict'
// Draft review, prescription flags, corrections and accepted imports.
const rxLabels=['Medicine','Strength','Directions','Duration']
function unclearField(value){
 return /\b(?:uncertain|unreadable|illegible|unclear|unknown|ambiguous|obscured|partially visible|cannot read|not legible)\b/i.test(value)||!value.trim()||/[?�]/.test(value)||/^(?:-|—|n\/?a|none|unknown|unclear|unreadable|illegible|missing|not (?:specified|visible|stated|provided))$/i.test(value.trim())
}
function rxQuestions(d){
 if(d.paper)return paperQuestions(d)
 return d.rows.map((row,i)=>{
  const fields=rxLabels.filter((field,j)=>unclearField(row[j])||d.flags.has(i+'-'+j))
  const intro='Prescription '+d.date+' · Item '+(i+1)+' · '
  return intro+(fields.length?'Please clarify the '+fields.join(', ').toLowerCase()+' and check the full instructions.':'Please verify the name, strength, directions and duration, and explain what this medicine is for.')
 })
}
function rxSummary(){
 const checks=rxQuestions(draft)
 $('rxCalendar').hidden=!calendarAllowed(draft)
 $('rxCalendar').open=false
 $('rxCalendarForm').reset?.()
 $('rxFirst').min=draft.date
 $('rxCalendarStatus').textContent=''
 const count=checks.filter(q=>q.includes('Please clarify')).length
 $('rxCount').textContent=count+' of '+checks.length+' items have unclear or flagged details. Verify every item with the prescriber or pharmacist.'
 $('rxList').replaceChildren()
 for(const q of checks)add('rxList','li',q)
 if(draft.paper)$('rxCount').textContent=paperText[draft.lang][0]
 $('rxFeedback').textContent=''
}
function attachQuestions(target,isNew=false){
 if(!draft?.rx)return
 const report=target||imported.find(v=>v.date===$('rxTarget').value&&!v.rx)
 if(!report){$('rxFeedback').textContent='Select a checked lab visit first.';return}
 const notes=[...(report.notes||[])]
 let added=0
 for(const text of rxQuestions(draft)){
  if(notes.some(n=>n.text.toLowerCase()===text.toLowerCase()))continue
  if(notes.length>=100){$('rxFeedback').textContent='Notebook full. Download the questions instead.';return}
  notes.push({text,day:'',done:false});added++
 }
 report.notes=notes;report.dirty=true
 if(isNew)imported.push(report)
 acceptedBatch(draft)
 $('review').close();show(report);page('plan')
 $('feedback').textContent=added?added+' verification questions added. Save or back up this visit.':'These questions are already in this visit.'
}
$('rxAttach').onclick=()=>attachQuestions()
function reviewImage(url){
 const wrap=add('source','details','')
 const label=document.createElement('summary')
 label.textContent='Inspect photo · zoom and adjust contrast'
 wrap.append(label)
 const area=document.createElement('div')
 area.className='photoArea'
 const img=document.createElement('img')
 img.alt='Original upload for visual comparison';img.src=url
 area.append(img)
 for(const [text,min,max,initial,apply] of [
  ['Zoom',100,400,100,x=>img.style.width=x+'%'],
  ['Contrast',75,220,100,x=>img.style.filter='contrast('+x+'%)']
 ]){
  const control=document.createElement('label'),slider=document.createElement('input')
  slider.type='range';slider.min=min;slider.max=max;slider.value=initial
  slider.oninput=()=>apply(slider.value)
  control.append(text,slider);wrap.append(control)
 }
 wrap.append(area)
}
// Only the accepted original rows are replaced. Answers and plans are
// independent records. The undo buffer stays in this tab and is never synced.
const rowUndo=new WeakMap()
function correctVisit(){
 if(!imported.includes(current)||current.rx||recording||busy)return
 review({kind:'lab',rows:current.rows.map(copyLabRow),editing:current},current.date)
}
function applyEdits(target,rows){
 if(!imported.includes(target)||target!==current||target.rx)throw Error('Reopen this visit before editing.')
 validate(rows)
 if(JSON.stringify(rows)===JSON.stringify(target.rows))return
 rowUndo.set(target,{rows:target.rows,corrected:!!target.corrected})
 target.rows=rows.map(copyLabRow)
 target.corrected=true;target.dirty=true
}
$('correct').onclick=correctVisit
$('undo').onclick=()=>{
 if(recording||busy||!rowUndo.has(current))return
 const earlier=rowUndo.get(current)
 current.rows=earlier.rows;current.corrected=earlier.corrected
 current.dirty=true;rowUndo.delete(current)
 show(current)
}
function review(result,date,file){
 if(result.kind==='lab'&&!result.editing)result.rows.forEach((r,i)=>{
  const source=result.pasted?'Pasted text':result.csv?'CSV':result.cloud?'Cloud AI':result.ocr?'Local reader with OCR':file?'PDF':'Manual entry'
  rememberLabRow(r,source,result.evidence?.[i])
 })
 if(recording||$('review').open)return
 stop();$('fields').replaceChildren();$('error').textContent=''
 if(file){
 const source=add('source','a','Open original for comparison')
 source.href=URL.createObjectURL(file);source.target='_blank';source.rel='noopener noreferrer'
 if(['image/jpeg','image/png'].includes(file.type))reviewImage(source.href)
 }
 $('raw').textContent=result.raw||''
 const guide=result.kind==='text'
 $('transcript').hidden=!result.ocr&&!result.pasted&&!guide
 $('wordGuide').hidden=!guide
 if(guide){
  $('guideLang').value=language
  explainTerms(result.raw||'')
 }
 $('transcriptTitle').textContent=result.pasted?'Original pasted text':result.ocr?'Unverified text from scanned images':'Text extracted from the PDF'
 $('scanWarning').hidden=!result.ocr
 $('partial').hidden=!result.conflict&&!result.partial&&result.kind!=='text'
 $('partial').textContent=result.kind==='rx'?'Some printed fields may be missing or unclear. Confirm every line with the prescriber or pharmacist.':result.conflict?'Readings disagreed or a field needs verification. Fill the blank fields from the original document. The transcript below shows only the first reading.':result.kind==='text'?'No complete lab table found. This guide cannot interpret a diagnosis or medicine instructions. No visit has been added.':'Some lines or pages may be missing. Compare every row with the original.'
 if(result.kind==='rx'&&result.skipped?.length){
  const missed=result.skipped.map(loc=>'page '+loc.page+', line '+loc.line)
  $('partial').textContent='Skipped '+missed.length+' line(s) in the prescription table. Check '+missed.slice(0,5).join(' · ')+(missed.length>5?' and the rest of the original.':'.')+' Line numbers refer to extracted text.'
 }
 draft={date,partial:!!(result.partial||result.ocr),rows:result.rows,rx:result.kind==='rx'}
 if(result.editing)draft.editing=result.editing
 $('reviewTitle').textContent=draft.rx?'Check printed prescription':guide?'Report word guide':result.editing?'Correct checked results':'Check against your original'
 $('accept').textContent=result.editing?'Apply corrections':'Use checked lab values'
 $('reviewCount').hidden=draft.rx||guide;reviewCounts()
 $('limitGuide').hidden=draft.rx||guide
 $('paperTools').hidden=true;$('guideRx').hidden=!guide
 $('rxTools').hidden=!draft.rx
 if(draft.rx){
  draft.flags=new Set()
  visitOptions()
  $('rxList').lang='en'
  rxSummary()
 }
 $('rxNotes').hidden=!draft.rx;$('appendRow').hidden=draft.rx
 $('accept').hidden=draft.rx||result.kind==='text'
 for(const r of draft.rows){
 if(draft.rx){
 const card=add('fields','div','','rxBlock')
 const heading=document.createElement('b')
 heading.textContent='Item '+(draft.rows.indexOf(r)+1)+' · Needs verification'
 card.append(heading)
 const loc=result.evidence?.[draft.rows.indexOf(r)]
 if(loc){
  const source=document.createElement('details'),title=document.createElement('summary'),text=document.createElement('p')
  title.textContent='Check extracted text · Page '+loc.page+', line '+loc.line
  text.textContent=loc.excerpt
  source.className='rxSource';source.append(title,text);card.append(source)
 }
 r.forEach((v,i)=>{
 const uncertain=unclearField(v)
 const detail=document.createElement('div')
 detail.textContent=rxLabels[i]+' · '+(uncertain?'Unclear — ask the prescriber':v)
 detail.className=uncertain?'notice':'line';card.append(detail)
 if(!uncertain){
  const label=document.createElement('label');label.className='rxFlag';card.append(label)
  const check=document.createElement('input')
  check.type='checkbox'
  const id=draft.rows.indexOf(r)+'-'+i
  check.onchange=()=>{if(check.checked)draft.flags.add(id);else draft.flags.delete(id);rxSummary()}
  label.append(check,' Flag '+rxLabels[i].toLowerCase()+' for clarification')
 }
 })
 continue
 }
 editRow(r)
 }
 if(result.paper)startPaper()
 $('review').showModal()
}
$('accept').onclick=()=>{
 if(!draft||draft.rx)return
 try{
 const blank=Array.from($('fields').querySelectorAll?.('input')||[]).find(i=>!i.value.trim())
 if(blank){blank.focus();throw Error('Check all highlighted fields against the original or remove the incomplete row.')}
 validate(draft.rows)
 if(draft.editing){
  applyEdits(draft.editing,draft.rows)
  show(draft.editing);$('review').close();return
 }
 const existing=imported.find(p=>p.date===draft.date)
 if(planOnly(existing)){
 if(!confirm('Add checked results to the prescription plan for '+draft.date+'? Only combine documents for one fictional person.'))return
 delete existing.kind;delete existing.rx;existing.rows=draft.rows;existing.partial=draft.partial;existing.dirty=true
 acceptedBatch(draft);show(existing);$('review').close();return
 }
 if(existing){
 const conflicts=visitConflicts(existing.rows,draft.rows)
 if(conflicts.length)throw Error('Nothing added for '+draft.date+'. Check the date or remove overlapping rows from this draft. Use Correct values on the saved visit for corrections.\n'+conflicts.join('\n'))
 if(existing.rows.length+draft.rows.length>30)throw Error('The combined visit would exceed 30 results.')
 if(!confirm('Add these results to the existing visit for '+draft.date+'? Only combine reports from the same fictional person.'))return
 rowUndo.delete(existing);existing.partial||=draft.partial;existing.rows.push(...draft.rows);existing.dirty=true;acceptedBatch(draft);show(existing);$('review').close();return
 }
 draft.dirty=true;imported.push(draft);acceptedBatch(draft);show(draft);$('review').close()
 }catch(e){$('error').textContent=e.message}
}
$('review').onclose=()=>{draft=null;$('rxCalendarForm').reset?.();$('definitions').replaceChildren();$('wordSources').replaceChildren();$('rxTarget').replaceChildren();$('rxList').replaceChildren();$('raw').textContent='';const src=$('source').firstChild;if(src)URL.revokeObjectURL(src.href);$('source').replaceChildren();$('fields').replaceChildren()}
$('cancel').onclick=()=>$('review').close()
function visit(){if(!$('date').value||!$('date').validity.valid)throw Error('Choose the visit date first.');return $('date').value}
$('csv').onchange=async()=>{
 $('status').textContent=''
 try{
 const file=$('csv').files[0];if(!file)return
 if(file.size>32768)throw Error('CSV exceeds 32 KB.')
 const date=visit();review({kind:'lab',csv:true,rows:parseCSV(await file.text())},date)
 }catch(e){$('status').textContent=e.message}
 finally{$('csv').value=''}
}
$('localRetry').onclick=()=>{
 const file=$('doc').files[0]
 if(!file)return
 $('consent').checked=false
 uploadMode('local')
 $('localFile').files=$('doc').files;fileCaption()
 localRead(undefined,file)
}
$('doc').onchange=()=>{$('consent').checked=false;$('localRetry').hidden=true;$('status').textContent=''}
$('read').onclick=async()=>{
 if(activeRead)return
 $('localRetry').hidden=true
 let sent=false
 $('status').textContent=''
 try{
 const file=$('doc').files[0],date=visit()
 if(!file||!['application/pdf','image/jpeg','image/png'].includes(file.type)||file.size>3000000)throw Error('Choose a PDF, PNG or JPEG under 3 MB.')
 if(!account)throw Error('Sign in to send the file to Cloud AI.')
 if(!$('consent').checked)throw Error('Confirm the document is fictional before sending it.')
 const token=account;$('doc').disabled=true;$('read').disabled=true;$('read').textContent='Reading document…';$('save').disabled=true
 const signal=startRead(true)
 reading('Preparing the fictional document…')
 const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=()=>reject(Error('File unavailable'));reader.readAsDataURL(file)})
 signal.throwIfAborted()
 sent=true;reading('Waiting for an unverified draft…')
 const response=await fetch('/api/read',{signal:AbortSignal.any([signal,AbortSignal.timeout(75000)]),method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+token},body:JSON.stringify({mime:file.type,data})})
 if(!response.headers.get('content-type')?.includes('application/json'))throw Error('Cloud reader unavailable on this host.')
 const result=await response.json()
 if(response.status===401){expire();throw Error('Session expired. Sign in again to continue.')}
 if(!response.ok)throw Error(result.error||'Could not extract a draft. Please retry.')
 signal.throwIfAborted();finishRead()
 $('status').textContent='';review({...result,cloud:true,partial:true},date,file)
 }catch(e){
 $('status').textContent=activeRead?.signal.aborted?'Request stopped. Nothing added.':e.name==='TimeoutError'?'The cloud reader timed out. Please check the original.':e.message
 $('localRetry').hidden=!sent||$('cloudBox').hidden
 }
 finally{finishRead();$('doc').disabled=false;$('read').textContent='Extract draft';$('read').disabled=false;$('save').disabled=playing||!canExport;if($('review').open){$('doc').value='';$('consent').checked=false}}
}
$('play').onclick=()=>start(false);$('save').onclick=()=>start(true)
let leaving=false
$('clear').onclick=()=>{if(!confirm('Discard all unsaved changes and clear this tab?'))return;document.querySelectorAll('input').forEach(i=>{i.value='';i.checked=false});leaving=true;location.reload()}
window.speechSynthesis?.getVoices()
