'use strict'
// Speech, report summary, doctor questions and navigation.
let language='en',outsideOnly=false,speaking=null
function stopReading(){
 if(!speaking)return
 const button=speaking;speaking=null
 window.speechSynthesis.cancel()
 button.textContent=button.dataset.label
}
function speakResult(r,button){
 if(playing||recording)return
 const active=speaking===button
 stopReading()
 if(active)return
 const synth=window.speechSynthesis
 const voice=synth.getVoices().find(v=>v.localService&&v.lang.toLowerCase().split(/[-_]/)[0]===language)
 if(!voice){button.textContent=uiText[language].noVoice;return}
 const utterance=new SpeechSynthesisUtterance(describe(r)[language]+(singleLimit(r)?'':' '+rangeSentence(r)))
 utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=.9
 button.dataset.label=button.textContent;speaking=button;button.textContent=uiText[language].stop
 utterance.onend=utterance.onerror=e=>{if(speaking===button){speaking=null;button.textContent=e.type==='error'?'Audio unavailable · retry':button.dataset.label}}
 synth.speak(utterance)
}
function matchesFor(r){
 return (current.sample?examples:imported).filter(p=>!p.rx&&p.date<current.date)
 .sort((a,b)=>b.date.localeCompare(a.date)).flatMap(p=>{
 const match=p.rows.find(x=>key(x)===key(r))
 return match?[{date:p.date,rows:[match]}]:[]
 })
}
const words={
 en:['Your results at a glance','Below range','Above range','Within range','Only the results shown here were checked. Other rows or pages may be missing.','Ask your doctor','Add to visit','In visit plan ✓','What does this result mean for me?','Can you explain what this test measures?','All listed results are within their printed ranges.'],
 kn:['ನಿಮ್ಮ ಫಲಿತಾಂಶಗಳ ಸಾರಾಂಶ','ಮಿತಿಗಿಂತ ಕಡಿಮೆ','ಮಿತಿಗಿಂತ ಹೆಚ್ಚು','ಮಿತಿಯೊಳಗೆ','ಇಲ್ಲಿ ತೋರಿಸಿರುವ ಫಲಿತಾಂಶಗಳನ್ನು ಮಾತ್ರ ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ಕೆಲವು ಸಾಲುಗಳು ಅಥವಾ ಪುಟಗಳು ತಪ್ಪಿರಬಹುದು.','ವೈದ್ಯರನ್ನು ಕೇಳಿ','ಪಟ್ಟಿಗೆ ಸೇರಿಸಿ','ಪಟ್ಟಿಯಲ್ಲಿದೆ ✓','ಈ ಫಲಿತಾಂಶ ನನಗೆ ಏನನ್ನು ಸೂಚಿಸುತ್ತದೆ?','ಈ ಪರೀಕ್ಷೆ ಏನನ್ನು ಅಳೆಯುತ್ತದೆ ಎಂದು ವಿವರಿಸುವಿರಾ?','ಪಟ್ಟಿಯಲ್ಲಿನ ಎಲ್ಲಾ ಫಲಿತಾಂಶಗಳು ವರದಿಯ ಮಿತಿಯೊಳಗಿವೆ.'],
 hi:['आपके नतीजे एक नज़र में','सीमा से कम','सीमा से अधिक','सीमा के भीतर','सिर्फ़ यहाँ दिखाए गए नतीजों की जाँच हुई है। कुछ पंक्तियाँ या पन्ने छूट सकते हैं।','डॉक्टर से पूछें','सूची में जोड़ें','सूची में है ✓','मेरे लिए इस नतीजे का क्या मतलब है?','क्या आप समझा सकते हैं कि यह जाँच क्या मापती है?','सूची के सभी नतीजे रिपोर्ट में दी गई सीमाओं के भीतर हैं।']
}
function askAbout(r){
 const w=words[language],state=describe(r).label
 return r[0]+' ('+r[1]+' '+r[2]+', '+(state==='Outside'?excludedText[language]:w[{Below:1,Above:2,Within:3}[state]])+') — '+w[gloss(r[0],language)?8:9]
}
function addChoice(parent,q){
 const box=document.createElement('div')
 box.className='choice'
 const label=document.createElement('p')
 label.textContent=q
 const btn=document.createElement('button')
 btn.className='secondary noPrint'
 btn.type='button'
 btn.dataset.question=q
 btn.onclick=()=>{
  if(insertItem(current,'notes',q)){dirty();refreshPlan()}
  else if(!current.notes.some(n=>n.text.toLowerCase()===q.toLowerCase()))btn.textContent='Notebook full'
 }
 box.append(label,btn);parent.append(box)
}
function updateChoices(){
 for(const btn of document.querySelectorAll?.('button[data-question]')||[]){
  const saved=current.notes?.some(n=>n.text.toLowerCase()===btn.dataset.question.toLowerCase())
  btn.disabled=!!saved
  btn.textContent=words[language][saved?7:6]
 }
}
function overview(){
 const box=$('overview'),w=words[language]
 box.hidden=!!current.rx
 box.replaceChildren()
 if(current.rx)return
 box.lang=language
 const groups=['Below','Above','Within','Outside'].map(state=>current.rows.filter(r=>describe(r).label===state))
 add('overview','h2',w[0])
 if(current.partial)add('overview','p',w[4],'notice')
 for(const [i,rows] of groups.entries()){
  if(!rows.length)continue
  const line=add('overview','div','','group')
  const title=document.createElement('strong')
  title.textContent=(i===3?excludedText[language]:w[i+1])+' · '+rows.length
  const names=document.createElement('span')
  names.textContent=rows.slice(0,3).map(r=>r[0]).join(', ')+(rows.length>3?' +'+(rows.length-3):'')
  line.append(title,names)
 }
 if(groups[2].length===current.rows.length)add('overview','p',w[10])
 const first= current.rows.find(r=>describe(r).label!=='Within')||current.rows.find(r=>!gloss(r[0]))||current.rows[0]
 const suggestion=add('overview','details','','askFold')
 const title=document.createElement('summary');title.textContent=w[5]
 suggestion.append(title)
 addChoice(suggestion,askAbout(first))
}
function questionList(report){
 if(report.rx)return ['Can you confirm each medicine and strength?','What timing and duration did you prescribe?','When should I return?']
 const questions=sharedTopics(report.rows.map((row,i)=>({row,id:i})),language).map(t=>t.question)
 for(const r of report.rows){
 const state=describe(r).label
 if(state!=='Within'||!gloss(r[0]))questions.push(askAbout(r))
 const prior=matchesFor(r)[0]
 if(prior&&(!sameReference(r,prior.rows[0])))questions.push(r[0]+' · '+uiText[language].different)
 }
 if(!questions.length)questions.push(askAbout(report.rows[0]))
 return [...questions.slice(0,5),uiText[language].follow]
}
function add(id,tag,text,cls=''){
 const e=document.createElement(tag);e.textContent=text;e.className=cls;$(id).append(e);return e
}
function clearLink(){if(!$('link').hidden)URL.revokeObjectURL($('link').href);$('link').hidden=true}
const dayLabel=d=>new Date(d+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
function page(id){
 stopReading()
 if(recording)return
 $('welcome').hidden=id!=='welcome'
 $('topTools').hidden=id==='welcome'
 const pages=['home','timeline','plan','accountPage','upload']
 for(const p of pages)$(p).hidden=p!==id
 $('pendingFiles').hidden=!batchQueue.length||id==='upload'
 if(id!=='home')detachPlayer()
 else refreshFilm()
 if(id==='timeline')renderAgenda()
 if(id==='upload')uploadLanguage()
 if(id==='accountPage')$('storageHint').textContent=current.sample?'Sample visits cannot be saved. Start a visit first.':'Selected visit · '+dayLabel(current.date)
 for(const [j,btn] of ['lab','timelineBtn','planBtn','profile'].entries())$(btn).classList.toggle('active',id===pages[j])
 const labels=navigationWords[language]
 localNavigation(language)
 const title=labels[current.rx?5:current.sample?6:7]
 $('heading').textContent=({welcome:'MediTalk',home:title,timeline:labels[8],plan:labels[2],accountPage:labels[9],upload:startWords[language][2]})[id]
 $('stamp').textContent=id==='welcome'?'':id==='timeline'?labels[13]:id==='upload'?'Lab report or printed prescription':id==='accountPage'?labels[14]:dayLabel(current.date)
 $('badge').textContent=['home','plan'].includes(id)?labels[current.sample?10:11]:labels[12]
 $('new').hidden=id==='upload'
 window.scrollTo?.(0,0)
}
for(const [btn,p] of Object.entries({lab:'home',timelineBtn:'timeline',more:'timeline',planBtn:'plan',planOpen:'plan',profile:'accountPage',toAccount:'accountPage',new:'upload',back:'home'}))$(btn).onclick=()=>page(p)
