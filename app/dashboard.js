'use strict'
// Result cards, visit history, comparison charts and practice.
function escapeHTML(x){return String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')}
function position(r){
 const [,v,,l,h]=r
 return Math.max(3,Math.min(97,25+50*(v-l)/(h-l)))
}
$('practice').onclick=async()=>{
 const active=current
 stopReading()
 try{
  const {lesson,practice}=await import('./learn.mjs')
  if(active!==current||current.rx||$('home').hidden)return
  const ordered=current.rows.slice().sort((a,b)=>Number(statusFor(a)==='Within')-Number(statusFor(b)==='Within'))
  practice($('practiceModal'),ordered.map(r=>lesson(r,language,printedRange(r),statusFor(r)==='Within',rangeSentence(r))),language)
  $('practiceStatus').textContent=''
 }catch{$('practiceStatus').textContent='Practice is unavailable. Please reload after backing up this visit.'}
}
function results(onlyOutside){
 refreshFilm()
 const t=uiText[language]
 $('practiceHeading').textContent=t.practice
 $('practiceHelp').textContent=t.practiceHelp
 if(!current.rx)$('intro').textContent=t.help
 $('practiceCard').hidden=!!current.rx
 $('practice').textContent={en:'Check my understanding',hi:'अपनी समझ जाँचें',kn:'ನನ್ನ ತಿಳುವಳಿಕೆ ಪರಿಶೀಲಿಸಿ'}[language]
 stopReading()
 outsideOnly=onlyOutside
 overview()
 $('questions').replaceChildren()
 for(const q of questionList(current))addChoice($('questions'),q)
 $('briefBar').hidden=!!current.rx
 $('explainReport').textContent=briefWords[language].report
 $('planScenes').textContent=briefWords[language].script
 $('langBox').hidden=!!current.rx
 const covered=current.rows.filter(r=>gloss(r[0])).length
 $('coverage').textContent=covered+' / '+current.rows.length+' '+t.coverage+'. '+(covered<current.rows.length?t.unknown:'')
 const rx=current.rx,rows=current.rows
 $('entries').replaceChildren()
 $('filters').hidden=!!rx
 $('planScenes').hidden=!!rx
 $('walk').hidden=planOnly(current)
 if(planOnly(current)){
  $('title').textContent='Your prescription plan'
  $('intro').textContent='Only questions, personal notes and manually entered plans are kept. Refer to the original printed prescription.'
  showAftercare();updateChoices();return
 }
 $('title').textContent=rx?'Fictional schedule':t.title
 const out=rx?0:rows.filter(r=>describe(r).label!=='Within').length
 $('all').textContent=t.all+' ('+rows.length+')';$('outside').textContent=t.out+' ('+out+')'
 $('all').setAttribute?.('aria-pressed',String(!onlyOutside));$('outside').setAttribute?.('aria-pressed',String(onlyOutside));$('all').classList.toggle('active',!onlyOutside);$('outside').classList.toggle('active',onlyOutside)
 if(onlyOutside&&!out)add('entries','p',t.none)
 for(const r of rows){
 if(rx){
 const line=add('entries','div',r.join(' · '),'line')
 const label=document.createElement('label'),box=document.createElement('input');box.type='checkbox'
 label.append(box,' Reviewed this example');line.append(document.createElement('br'),label);continue
 }
 const status=describe(r).label
 if(onlyOutside&&status==='Within')continue
 const [n,v,u,l,h]=r.map(escapeHTML)
 const icon=({'haemoglobin':'<span class="ico pink"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12zM9 14q0 3 3 3"/></svg></span>',platelets:'<span class="ico purple"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M3 8a4 4 0 1 0 8 0 4 4 0 0 0-8 0M14 7a3 3 0 1 0 6 0 3 3 0 0 0-6 0M9 17a5 4 0 1 0 10 0 5 4 0 1 0-10 0"/></svg></span>','white blood cells':'<span class="ico blue"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M12 2l8 4v6q0 6-8 10-8-4-8-10V6zM9 12l2 2 4-5"/></svg></span>'})[canonical(r[0])]
 const line=add('entries','details','','result')
 const historyRows=matchesFor(r)
 const prev=comparison(r,historyRows[0],language)
 const def=dictionary.get(canonical(r[0]))
 const source=def?'<a target="_blank" rel="noreferrer" href="'+labReference(r[0])+'">'+t.reference+' · MedlinePlus ↗</a>':''
 const trend=historyRows.length?'<table class="trend"><caption>'+t.history+' · '+u+'</caption><tr><th>'+t.day+'</th><th>'+t.value+'</th><th>'+t.range+'</th></tr>'+[{date:current.date,rows:[r]},...historyRows].map(p=>'<tr><td>'+escapeHTML(dayLabel(p.date))+'</td><td>'+escapeHTML(p.rows[0][1])+'</td><td>'+escapeHTML(printedRange(p.rows[0]))+'</td></tr>').join('')+'</table>':'' 
 line.innerHTML='<summary><div class="row">'+(typeof icon==='string'?icon:'<span class="ico"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M5 3h9l5 5v13H5zM14 3v6h5M9 13h6M9 17h4"/></svg></span>')+'<div><div class="test">'+n+'</div><strong class="number">'+v+' <small>'+u+'</small></strong></div></div><div class="range">'+(singleLimit(r)?'<b>'+t.limit+'</b>':'<div class="gauge" aria-hidden="true"><i style="left:'+position(r)+'%"></i></div>')+'<small>'+(singleLimit(r)?'':t.range+' ')+escapeHTML(printedRange(r))+'</small></div><span class="pill '+status+'">'+t.labels[status]+'</span><span class="chev"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg></span></summary><div class="answer"><p>'+escapeHTML(describe(r)[language])+'</p><p>'+escapeHTML(prev||(previous?t.noUnit:t.noPrior))+'</p>'+trend+source+'</div>'
 const tip=gloss(r[0],language)
 if(!tip)line.querySelector?.('.answer')?.append({en:'Only the range was compared. No definition is available.',kn:'ಮಿತಿಯನ್ನು ಮಾತ್ರ ಹೋಲಿಸಲಾಗಿದೆ. ವಿವರಣೆ ಲಭ್ಯವಿಲ್ಲ.',hi:'केवल सीमा से तुलना की गई है। परिभाषा उपलब्ध नहीं है।'}[language])
 const answer=line.querySelector?.('.answer')
 if(answer){
  const inspect=document.createElement('button')
  inspect.className='secondary noPrint';inspect.textContent=briefWords[language].source
  inspect.onclick=()=>openEvidence(r);answer.append(inspect)
  addChoice(answer,askAbout(r))
  const listen=document.createElement('button')
  listen.className='flat noPrint listen'
  listen.textContent={en:'Listen to this result',kn:'ಫಲಿತಾಂಶ ಕೇಳಿ',hi:'नतीजा सुनें'}[language]
  listen.hidden=!window.speechSynthesis
  listen.onclick=()=>speakResult(r,listen)
  answer.append(listen)
  line.ontoggle=()=>{if(!line.open&&speaking===listen)stopReading()}
 }
 line.lang=language
 const el=document.createElement('p')
 el.className='insight';el.lang=language
 el.textContent=(tip?tip+' ':'')+rangeSentence(r)
 line.after?.(el)
 }
 updateChoices()
}
$('outside').onclick=()=>results(true);$('all').onclick=()=>results(false)
function seriesFor(rows){
 const groups=new Map()
 for(const report of rows){
  if(report.rx)continue
  for(const row of report.rows){
   const k=key(row)
   if(!groups.has(k))groups.set(k,[])
   groups.get(k).push({row,date:report.date})
  }
 }
 return [...groups.values()].filter(series=>series.length>=2)
  .map(series=>series.sort((a,b)=>a.date.localeCompare(b.date)))
  .sort((a,b)=>b.length-a.length||a.at(-1).row[0].localeCompare(b.at(-1).row[0]))
}
function chartMarkup(points){
 const values=points.map(p=>+p.row[1])
 const times=points.map(p=>Date.parse(p.date))
 const low=Math.min(...values),high=Math.max(...values)
 const coords=values.map((value,i)=>({
  x:16+488*(times[i]-times[0])/(times.at(-1)-times[0]||1),
  y:high===low?73:124-100*(value-low)/(high-low)
 }))
 // Only validated numeric coordinates enter the SVG. The adjacent table
 // contains the full, accessible values and the source ranges.
 return '<svg class="seriesPlot" aria-hidden="true" viewBox="0 0 520 146"><path d="M16 24H504 M16 74H504 M16 124H504" fill="none" stroke="#cededb" stroke-dasharray="4 6"/><polyline points="'+coords.map(p=>p.x+','+p.y).join(' ')+'" fill="none" stroke="#00796e" stroke-width="3" stroke-linejoin="round"/>'+coords.map(p=>'<circle cx="'+p.x+'" cy="'+p.y+'" r="5" fill="#fff" stroke="#00796e" stroke-width="3"/>').join('')+'</svg>'
}
function drawSeries(points){
 $('seriesView').replaceChildren()
 if(!points?.length)return
 const first=points[0],last=points.at(-1)
 add('seriesView','b',first.row[1]+' → '+last.row[1]+' '+last.row[2],'seriesMetric')
 add('seriesView','small',points.length+' visits · '+dayLabel(first.date)+' to '+dayLabel(last.date))
 if(points.some(p=>!sameReference(p.row,last.row))){
  add('seriesView','p','The printed limits changed. Ask whether these tests can be compared. Values are listed by date without a connecting line.','notice')
 }else{
  if(points.length>=3){
   const chart=add('seriesView','div','')
   chart.innerHTML=chartMarkup(points)
   add('seriesView','small','Observed values only · Vertical scale '+Math.min(...points.map(p=>+p.row[1]))+' to '+Math.max(...points.map(p=>+p.row[1]))+' '+last.row[2])
  }
  add('seriesView','p','Same test and unit. Labs may use different methods. A change alone does not explain your health.')
 }
 const table=add('seriesView','table','','trend')
 table.innerHTML='<caption>Results by date</caption><thead><tr><th>Date</th><th>Value</th><th>Printed limit</th></tr></thead><tbody>'+points.slice().reverse().map(p=>'<tr><td>'+escapeHTML(dayLabel(p.date))+'</td><td>'+escapeHTML(p.row[1])+'</td><td>'+escapeHTML(printedRange(p.row))+'</td></tr>').join('')+'</tbody>'
}
function historyTools(){
 const histories=current.sample?examples:imported
 $('seriesScope').textContent=current.sample?'Sample reports only':'Your imported reports only'
 const series=seriesFor(histories)
 const select=$('seriesChoice')
 select.replaceChildren()
 $('seriesForm').hidden=!series.length
 $('noSeries').hidden=!!series.length
 series.forEach((points,i)=>{
  const r=points.at(-1).row
  add('seriesChoice','option',r[0]+' · '+r[2]).value=String(i)
 })
 select.onchange=()=>drawSeries(series[+select.value])
 drawSeries(series[0])
 $('findReport').value=''
 $('findReport').oninput=()=>{
  const q=$('findReport').value.trim().toLowerCase()
  let shown=0
  for(const b of $('fullHistory').children){
   b.hidden=!b.dataset.search.includes(q)
   if(!b.hidden)shown++
  }
  $('nothingFound').hidden=!!shown
 }
 $('nothingFound').hidden=true
}
function show(report){
 if(recording)return
 stop();clearLink();current=report
 $('toAccount').hidden=!!report.sample
 $('editTools').hidden=!!report.sample||!!report.rx
 $('correctionNote').hidden=!report.corrected||!report.notes?.length
 $('undo').hidden=!rowUndo.has(report)
 const rx=!!report.rx
 previous=(report.sample?examples:imported).filter(p=>!p.rx&&p.date<report.date).sort((a,b)=>b.date.localeCompare(a.date))[0]
 page('home')
 $('intro').textContent=rx?'These are made-up examples. Uploaded prescriptions stay in review.':'Select a test for its history. Check with a clinician before comparing results from different labs. The green band shows the range printed by the lab. A result outside that range does not explain the cause.'
 $('summary').textContent=(report.sample?'Sample · ':'Checked import · ')+dayLabel(report.date)
 for(const id of ['history','fullHistory','questions'])$(id).replaceChildren()
 results(false)

  const all=[...imported,...examples].sort((a,b)=>b.date.localeCompare(a.date))
 for(const id of ['history','fullHistory']){
 for(const p of (id==='history'?[current,...all.filter(x=>x!==current&&x.sample===current.sample)].slice(0,3):all)){
 const button=add(id,'button','','history'+(p===current?' sel':''))
 button.innerHTML='<span class="ico"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M5 3h9l5 5v13H5zM14 3v6h5M9 13h6M9 17h4"/></svg></span><span>'+(p.rx?'Prescription':p.sample?'Blood test':'Lab report')+'<small>'+escapeHTML(dayLabel(p.date))+(p.sample?' · Sample':' · Imported')+'</small></span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>'
 button.dataset.search=[p.date,dayLabel(p.date),p.rx?'prescription':p.sample?'blood test sample':'lab report',...p.rows.flatMap(row=>[row[0],canonical(row[0])])].join(' ').toLowerCase()
 button.onclick=()=>show(p)
 }}
 historyTools()
 $('msg').textContent=report.rows.length+' scenes · '+report.rows.length*8+' seconds'
 $('voice').disabled=rx;if(rx)$('voice').value=''
 openPlan();if(!planOnly(report))draw(1800)
}
