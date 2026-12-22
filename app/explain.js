'use strict'
// Row identity keeps excerpts out of visit objects, backups and cloud writes.
const labOrigins=new WeakMap()
function rememberLabRow(r,source,evidence){
 labOrigins.set(r,{source,evidence,draft:r.slice()})
}
function copyLabRow(r){
 const copy=r.slice()
 if(labOrigins.has(r))labOrigins.set(copy,labOrigins.get(r))
 return copy
}
const briefWords={
 en:{report:'Explain my report',script:'Video script',source:'Check source',missing:'No definition available. Only the printed limits were compared.',intro:'This guide covers the listed results only. A range comparison cannot tell you the cause.',close:'Discuss these results with your clinician.',total:'Results',out:'Outside printed limits',save:'Save summary',prior:'Can we compare these two reports?',unit:'Different units. No change calculated.',check:'Compare with the original. Extracted text can contain errors.'},
 kn:{report:'ನನ್ನ ವರದಿ ವಿವರಿಸಿ',script:'ವೀಡಿಯೊ ಪಠ್ಯ',source:'ಮೂಲ ಪರಿಶೀಲಿಸಿ',missing:'ವಿವರಣೆ ಲಭ್ಯವಿಲ್ಲ. ವರದಿಯ ಮಿತಿಯನ್ನು ಮಾತ್ರ ಹೋಲಿಸಲಾಗಿದೆ.',intro:'ಇಲ್ಲಿ ಪಟ್ಟಿ ಮಾಡಿದ ಫಲಿತಾಂಶಗಳನ್ನು ಮಾತ್ರ ವಿವರಿಸಲಾಗಿದೆ. ಮಿತಿಯ ಹೋಲಿಕೆಯಿಂದ ಕಾರಣ ತಿಳಿಯುವುದಿಲ್ಲ.',close:'ಈ ಫಲಿತಾಂಶಗಳ ಬಗ್ಗೆ ವೈದ್ಯರೊಂದಿಗೆ ಚರ್ಚಿಸಿ.',total:'ಫಲಿತಾಂಶಗಳು',out:'ಮಿತಿಯ ಹೊರಗೆ',save:'ಸಾರಾಂಶ ಉಳಿಸಿ',prior:'ಈ ಎರಡು ವರದಿಗಳನ್ನು ಹೋಲಿಸಬಹುದೇ?',unit:'ಘಟಕಗಳು ಬೇರೆ. ಬದಲಾವಣೆಯನ್ನು ಲೆಕ್ಕ ಹಾಕಿಲ್ಲ.',check:'ಮೂಲ ವರದಿಯೊಂದಿಗೆ ಹೋಲಿಸಿ. ಓದಿದ ಪಠ್ಯದಲ್ಲಿ ತಪ್ಪುಗಳಿರಬಹುದು.'},
 hi:{report:'मेरी रिपोर्ट समझाएँ',script:'वीडियो की स्क्रिप्ट',source:'स्रोत जाँचें',missing:'परिभाषा उपलब्ध नहीं है। केवल दी गई सीमा से तुलना की गई है।',intro:'यहाँ केवल सूची में दिए नतीजे समझाए गए हैं। सीमा से तुलना करने पर कारण पता नहीं चलता।',close:'इन नतीजों पर अपने डॉक्टर से बात करें।',total:'नतीजे',out:'सीमा से बाहर',save:'सारांश सहेजें',prior:'क्या इन दोनों रिपोर्टों की तुलना की जा सकती है?',unit:'इकाइयाँ अलग हैं। बदलाव की गणना नहीं की गई है।',check:'मूल रिपोर्ट से मिलाएँ। निकाले गए पाठ में गलतियाँ हो सकती हैं।'}
}
function labReference(name){
 const group=dictionary.get(canonical(name))?.group
 const path=group==='cbc'?'complete-blood-count-cbc':group==='cmp'?'comprehensive-metabolic-panel-cmp':group
 return path?'https://medlineplus.gov/lab-tests/'+path+'/':''
}
function briefNode(tag,text,cls=''){return add('briefBody',tag,text,cls)}
function briefButton(text,click){
 const btn=briefNode('button',text,'secondary')
 btn.type='button';btn.onclick=click
 return btn
}
function briefStart(title){
 stopReading()
 $('briefTitle').textContent=title
 $('briefBody').replaceChildren()
 $('briefBody').lang=language
 if(!$('briefDialog').open)$('briefDialog').showModal()
 $('briefDialog').scrollTop=0
 $('closeBrief').focus()
}
$('closeBrief').onclick=()=>$('briefDialog').close()
$('briefDialog').onclose=()=>$('briefBody').replaceChildren()
function referenceLink(url){
 if(!url)return
 const a=briefNode('a','MedlinePlus ↗')
 a.href=url;a.target='_blank';a.rel='noreferrer'
}
function openEvidence(r){
 const w=briefWords[language],info=labOrigins.get(r),e=info?.evidence
 briefStart(w.source+' · '+r[0])
 briefNode('p',current.date+' · '+(info?.source||(current.sample?'Sample':'Saved visit')))
 if(e){
  briefNode('b','Page '+e.page+' · Extracted line '+e.line)
  briefNode('blockquote',e.excerpt)
  briefNode('small',w.check+' Excerpts stay in this tab only.')
 }else briefNode('small','No source excerpt available. Only local document reads retain excerpts for this session.')
 const labels=['Test','Result','Unit','Low or sign','High or limit']
 for(const [i,v] of r.entries()){
  const old=info?.draft[i]
  const changed=old!==undefined&&old!==v&&info.source!=='Manual entry'
  briefNode('div',labels[i]+' · '+(changed?(old||'Blank')+' → ':'')+v,changed?'revision':'fact')
 }
 briefNode('p',describe(r)[language])
 if(!gloss(r[0]))briefNode('p',w.missing)
 referenceLink(labReference(r[0]))
}
// The latest comparable observation is the only numeric baseline. Surface
// a more recent unit mismatch even if an older baseline exists.
function relatedResult(r){
 const prior=matchesFor(r)[0]
 const newer=(current.sample?examples:imported).filter(v=>!v.rx&&v.date<current.date&&(!prior||v.date>prior.date))
 .sort((a,b)=>b.date.localeCompare(a.date)).find(v=>v.rows.some(x=>canonical(x[0])===canonical(r[0])))
 const other=newer?.rows.find(x=>canonical(x[0])===canonical(r[0]))
 return {prior,other:other?{date:newer.date,unit:other[2]}:null}
}
function reportPlan(){
 if(current.rx)throw Error('Lab results only')
 validate(current.rows)
 const w=briefWords[language],rows=current.rows,scenes=[]
 let seconds=0
 function scene(visual,narration,ids){
  const duration=Math.max(5,Math.ceil(narration.trim().split(/\s+/).length/(language==='en'?2.2:1.8))+2)
  scenes.push({visual,start:seconds,duration,narration,ids})
  seconds+=duration
 }
 const facts=rows.map((r,i)=>{
  const {prior,other}=relatedResult(r),previousRow=prior?.rows[0]
  const question=prior||other?r[0]+' · '+w.prior:askAbout(r)
  return {id:'R'+(i+1),row:r.slice(),status:statusFor(r),reference:labReference(r[0]),question,
   baseline:prior?{date:prior.date,row:previousRow.slice(),sameLimits:sameReference(r,previousRow)}:null,
   skipped:other,history:[comparison(r,prior,language),other?other.date+' · '+other.unit+' · '+w.unit:''].filter(Boolean).join(' ')}
 })
 const ordered=facts.slice().sort((a,b)=>Number(a.status==='Within')-Number(b.status==='Within'))
 const outside=facts.filter(f=>f.status!=='Within').length
 const headline=w.total+' · '+facts.length+'     '+w.out+' · '+outside
 scene('overview',headline+'. '+w.intro+(current.partial?' '+words[language][4]:''),facts.map(f=>f.id))
 for(const f of ordered){
  const r=f.row
  scene(singleLimit(r)?'limit':'range',describe(r)[language]+(f.reference?'':' '+w.missing),[f.id])
  if(f.history)scene(f.baseline?'comparison':'unit-warning',f.history,[f.id])
 }
 const topics=sharedTopics(facts,language)
 for(const topic of topics)scene('related',topic.names+'. '+topic.text,topic.ids)
 const focus=ordered[0]
 scene('question',focus.question,[focus.id])
 scene('recap',headline+'. '+w.close,facts.map(f=>f.id))
 return {version:1,fictional:true,date:current.date,language,partial:!!current.partial,seconds,facts,topics,scenes}
}
function checkPlan(plan){
 if(JSON.stringify(plan)!==JSON.stringify(reportPlan()))throw Error('Report changed. Reopen the guide to refresh it.')
}
function clock(seconds){
 return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
}
function subtitles(plan){
 const cues=[]
 for(const s of plan.scenes){
  const tokens=s.narration.trim().split(/\s+/)
  const count=Math.ceil(tokens.length/10)
  for(let i=0;i<count;i++){
   const at=n=>clock(s.start+Math.round(s.duration*n/count))+',000'
   const part=n=>Math.round(tokens.length*n/count)
   cues.push([cues.length+1,at(i)+' --> '+at(i+1),tokens.slice(part(i),part(i+1)).join(' ').replaceAll('<','‹').replaceAll('>','›')].join('\n'))
  }
 }
 return cues.join('\n\n')+'\n'
}
function briefText(plan){
 return ['MediTalk · Fictional demo · '+plan.date,plan.scenes[0].narration,...plan.facts.map(f=>[
  f.id+' · '+plan.scenes.find(s=>s.ids.length===1&&s.ids[0]===f.id&&['limit','range'].includes(s.visual)).narration,
  f.history,f.question,f.reference].filter(Boolean).join('\n')), ...plan.topics.map(t=>[t.names,t.text,t.question,t.reference].join('\n')),briefWords[plan.language].close].join('\n\n')
}
function openReport(script){
 const plan=reportPlan(),w=briefWords[language]
 briefStart(script?w.script:w.report)
 briefNode('p','Fictional demo · '+plan.date+(script?' · ~'+clock(plan.seconds):''))
 const warning=briefNode('div','')
 warning.setAttribute('role','alert')
 function save(label,format,type,serialize){
  briefButton(label,()=>{
   try{checkPlan(plan);download(serialize(plan),type,'meditalk-'+plan.date+'-'+language+'.'+format)}
   catch(error){warning.textContent=error.message}
  })
 }
 if(script){
  save('Storyboard JSON','json','application/json',p=>JSON.stringify(p,null,2))
  save('Subtitles SRT','srt','text/plain;charset=utf-8',subtitles)
  briefNode('p','Estimated timing. Review captions against the recorded narration.')
  for(const s of plan.scenes){
   briefNode('b',clock(s.start)+' · '+s.visual+' · '+s.duration+' s','sceneTitle')
   briefNode('p',s.narration)
  }
 }else{
  save(w.save,'txt','text/plain;charset=utf-8',briefText)
  briefButton(w.script,()=>openReport(true))
  briefNode('p',plan.scenes[0].narration,'notice')
  for(const t of plan.topics){
   briefNode('h3',t.names,'sceneTitle')
   briefNode('p',t.text)
   briefNode('p',t.question)
   referenceLink(t.reference)
  }
  for(const s of plan.scenes.filter(s=>s.visual==='range'||s.visual==='limit')){
   const f=plan.facts.find(f=>f.id===s.ids[0])
   briefNode('h3',f.row[0]+' · '+f.row[1]+' '+f.row[2],'sceneTitle')
   briefNode('p',s.narration)
   if(f.history)briefNode('p',f.history,'historyFact')
   briefNode('p',f.question)
   referenceLink(f.reference)
  }
  briefNode('p',w.close)
 }
}
$('explainReport').onclick=()=>openReport(false)
$('planScenes').onclick=()=>openReport(true)

// Only group measurements present in the selected visit. Never infer missing results.
const topicRules=[
 {names:['haemoglobin','red blood cells','haematocrit','mean corpuscular volume'],slug:'complete-blood-count-cbc',
 en:'These tests look at different features of red blood cells, which carry oxygen. Each test has its own scale.',
 hi:'ये जाँचें ऑक्सीजन ले जाने वाली लाल रक्त कोशिकाओं की अलग-अलग विशेषताएँ बताती हैं। हर जाँच का पैमाना अलग है।',
 kn:'ಈ ಪರೀಕ್ಷೆಗಳು ಆಮ್ಲಜನಕ ಸಾಗಿಸುವ ಕೆಂಪು ರಕ್ತಕಣಗಳ ಬೇರೆ ಬೇರೆ ಲಕ್ಷಣಗಳನ್ನು ತೋರಿಸುತ್ತವೆ. ಪ್ರತಿ ಪರೀಕ್ಷೆಯ ಅಳತೆ ಬೇರೆ.'},
 {names:['sodium','potassium','chloride','bicarbonate'],slug:'electrolyte-panel',
 en:'These are electrolytes. They help balance fluids in the body. Compare each value with its own printed limits.',
 hi:'ये इलेक्ट्रोलाइट हैं। ये शरीर में तरल का संतुलन बनाए रखने में मदद करते हैं। हर नतीजे को उसकी अपनी सीमा से मिलाएँ।',
 kn:'ಇವು ಎಲೆಕ್ಟ್ರೋಲೈಟ್‌ಗಳು. ಇವು ದೇಹದ ದ್ರವದ ಸಮತೋಲನ ಕಾಪಾಡಲು ನೆರವಾಗುತ್ತವೆ. ಪ್ರತಿ ಫಲಿತಾಂಶವನ್ನು ಅದರದೇ ಮಿತಿಯೊಂದಿಗೆ ಹೋಲಿಸಿ.'},
 {names:['ldl cholesterol','hdl cholesterol','total cholesterol'],slug:'cholesterol-levels',
 en:'Total cholesterol includes cholesterol carried by both LDL and HDL. These measurements describe different parts of the same picture.',
 hi:'कुल कोलेस्ट्रॉल में LDL और HDL दोनों का कोलेस्ट्रॉल शामिल होता है। ये जाँचें इसके अलग-अलग पहलू दिखाती हैं।',
 kn:'ಒಟ್ಟು ಕೊಲೆಸ್ಟ್ರಾಲ್‌ನಲ್ಲಿ LDL ಮತ್ತು HDL ಎರಡೂ ಸಾಗಿಸುವ ಕೊಲೆಸ್ಟ್ರಾಲ್ ಸೇರಿದೆ. ಈ ಪರೀಕ್ಷೆಗಳು ಅದರ ಬೇರೆ ಬೇರೆ ಅಂಶಗಳನ್ನು ತೋರಿಸುತ್ತವೆ.'},
 {names:['glucose','fasting blood glucose','hba1c'],required:'hba1c',slug:'hemoglobin-a1c-hba1c-test',
 en:'Glucose shows blood sugar at the time of the test. HbA1c estimates the average over roughly two to three months. The numbers cover different periods.',
 hi:'ग्लूकोज़ जाँच उस समय की ब्लड शुगर दिखाती है। HbA1c लगभग दो से तीन महीनों का औसत बताता है। दोनों की अवधि अलग है।',
 kn:'ಗ್ಲೂಕೋಸ್ ಪರೀಕ್ಷೆ ಆ ಕ್ಷಣದ ರಕ್ತದ ಸಕ್ಕರೆಯನ್ನು ತೋರಿಸುತ್ತದೆ. HbA1c ಸುಮಾರು ಎರಡು ಮೂರು ತಿಂಗಳ ಸರಾಸರಿಯನ್ನು ಅಂದಾಜಿಸುತ್ತದೆ. ಇವು ಬೇರೆ ಬೇರೆ ಅವಧಿಗಳ ಅಳತೆಗಳು.'}
]
function sharedTopics(facts,lang){
 const groups=[]
 for(const rule of topicRules){
  const matches=rule.names.map(name=>facts.find(f=>canonical(f.row[0])===name)).filter(Boolean)
  if(matches.length<2||rule.required&&!matches.some(f=>canonical(f.row[0])===rule.required))continue
  const names=matches.map(f=>f.row[0]).join(' · ')
  const ask={en:'How should I understand these results together?',hi:'इन नतीजों को एक साथ कैसे समझूँ?',kn:'ಈ ಫಲಿತಾಂಶಗಳನ್ನು ಒಟ್ಟಿಗೆ ಹೇಗೆ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಲಿ?'}[lang]
  groups.push({ids:matches.map(f=>f.id),names,text:rule[lang],question:names+' · '+ask,reference:'https://medlineplus.gov/lab-tests/'+rule.slug+'/'})
 }
 return groups
}
