'use strict'
// A tagged, nonclinical record fits the existing visit envelope. It never
// enters numeric comparisons and contains no extracted prescription fields.
function newPrescriptionVisit(date){
 return {date,kind:'prescription-plan',rx:true,rows:[['prescription-plan']],notes:[],tasks:[],meds:[]}
}
function planOnly(v){return v?.kind==='prescription-plan'}
$('createRxPlan').onclick=()=>{
 if(!draft?.rx||busy||recording)return
 const existing=imported.find(v=>v.date===draft.date)
 if(existing&&!confirm('Add the questions to the existing visit on '+draft.date+'? Only combine documents for one fictional person.'))return
 const target=existing||newPrescriptionVisit(draft.date)
 attachQuestions(target,!existing)
}
function showAftercare(){
 add('entries','p','The original prescription stays separate. Open your visit plan to review questions or record answers.')
 const button=add('entries','button','View reminders and follow-ups','secondary')
 button.onclick=()=>{page('plan');visitStage(true)}
}
const reminderWords={
 en:['Reminder script','These are your manually entered daily reminders. Check the original printed instructions.','Local time','First day','Last day','Check any questions with your prescriber or pharmacist.'],
 hi:['रिमाइंडर की स्क्रिप्ट','ये आपके दर्ज किए गए रोज़ के रिमाइंडर हैं। मूल पर्ची के निर्देश जाँचें।','स्थानीय समय','पहला दिन','अंतिम दिन','अपने सवाल डॉक्टर या फ़ार्मासिस्ट से पूछें।'],
 kn:['ಜ್ಞಾಪನೆಯ ಪಠ್ಯ','ಇವು ನೀವು ದಾಖಲಿಸಿದ ದೈನಂದಿನ ಜ್ಞಾಪನೆಗಳು. ಮೂಲ ಔಷಧ ಚೀಟಿಯ ಸೂಚನೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.','ಸ್ಥಳೀಯ ಸಮಯ','ಮೊದಲ ದಿನ','ಕೊನೆಯ ದಿನ','ಸಂದೇಹಗಳನ್ನು ವೈದ್ಯರು ಅಥವಾ ಔಷಧ ತಜ್ಞರೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ.']
}
function reminderPlan(v,lang){
 const w=reminderWords[lang]
 const reminders=checkedMeds(v.meds,v.date)
 if(!reminders.length)throw Error('Add a confirmed reminder first.')
 const facts=reminders.sort((a,b)=>a.time.localeCompare(b.time)).map((m,i)=>({
  id:'M'+(i+1),label:m.name,time:m.time,start:m.day,end:reminderDay(m.day,m.days-1),days:m.days
 }))
 const scenes=[]
 let seconds=0
 function push(visual,narration,ids){
  const duration=Math.max(6,Math.ceil(narration.split(/\s+/).length/1.8)+3)
  scenes.push({visual,narration,start:seconds,duration,ids});seconds+=duration
 }
 push('intro',w[1],[])
 for(const f of facts)push('daily-reminder',[f.label,w[2]+' '+f.time,w[3]+' '+f.start,w[4]+' '+f.end].join(' · '),[f.id])
 push('closing',w[5],[])
 return {version:1,kind:'manual-reminders',fictional:true,date:v.date,language:lang,seconds,facts,scenes}
}
$('reminderScript').onclick=()=>{
 const lang=$('reminderLang').value
 const plan=reminderPlan(current,lang)
 briefStart(reminderWords[lang][0])
 $('briefBody').lang=lang
 briefNode('p','Fictional demo · Includes reminder labels and dates. Check all entries before export. Timing is approximate.')
 const status=briefNode('p','')
 status.setAttribute('role','alert')
 function exportFile(ext,serialize){
  try{
   if(JSON.stringify(plan)!==JSON.stringify(reminderPlan(current,lang)))throw Error('Reopen the script to refresh the reminders.')
   download(serialize(plan),ext==='json'?'application/json':'text/plain;charset=utf-8','reminders-'+plan.date+'-'+lang+'.'+ext)
  }catch(e){status.textContent=e.message}
 }
 briefButton('Storyboard JSON',()=>exportFile('json',p=>JSON.stringify(p,null,2)))
 briefButton('Subtitles SRT',()=>exportFile('srt',subtitles))
 for(const scene of plan.scenes){
  briefNode('b',clock(scene.start),'sceneTitle')
  briefNode('p',scene.narration)
 }
}
