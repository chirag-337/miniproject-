'use strict'
const startWords={
 en:['Understand your medical report','Read lab results in everyday language or check a printed hospital prescription.','Upload document','See a sample report','Student demo · Use fictional documents only','Choose a PDF or photo','Check the details','Read your explanation'],
 kn:['ನಿಮ್ಮ ವರದಿಯನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ','ಪರೀಕ್ಷೆಯ ಫಲಿತಾಂಶಗಳನ್ನು ಸರಳ ಭಾಷೆಯಲ್ಲಿ ಓದಿ ಅಥವಾ ಆಸ್ಪತ್ರೆಯ ಮುದ್ರಿತ ಔಷಧ ಚೀಟಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.','ದಾಖಲೆ ಸೇರಿಸಿ','ಮಾದರಿ ವರದಿ ನೋಡಿ','ವಿದ್ಯಾರ್ಥಿ ಯೋಜನೆ · ಕಾಲ್ಪನಿಕ ದಾಖಲೆಗಳನ್ನು ಮಾತ್ರ ಬಳಸಿ','PDF ಅಥವಾ ಫೋಟೋ ಆಯ್ಕೆ ಮಾಡಿ','ವಿವರ ಪರಿಶೀಲಿಸಿ','ವಿವರಣೆ ಓದಿ'],
 hi:['अपनी मेडिकल रिपोर्ट समझें','आसान भाषा में जाँच के नतीजे पढ़ें या अस्पताल की छपी हुई पर्ची जाँचें।','दस्तावेज़ चुनें','नमूना रिपोर्ट देखें','छात्र परियोजना · केवल काल्पनिक दस्तावेज़ इस्तेमाल करें','PDF या फोटो चुनें','विवरण जाँचें','अपनी रिपोर्ट समझें']
}
function welcomeLanguage(){
 const lang=$('startLang').value,labels=startWords[lang]
 localNavigation(lang)
 $('welcome').lang=lang
 for(const [i,id] of ['welcomeTitle','welcomeText','startLabel','sampleStart','welcomeHint'].entries())$(id).textContent=labels[i]
 Array.from($('steps').children).forEach((li,i)=>li.textContent=labels[5+i])
}
$('startHome').onclick=()=>{$('startLang').value=language;welcomeLanguage();page('welcome')}
$('startLang').onchange=()=>{applyStartLanguage();welcomeLanguage()}
function applyStartLanguage(){
 language=$('language').value=$('startLang').value
 results(false)
}
$('beginUpload').onclick=()=>{applyStartLanguage();page('upload');uploadMode('local')}
$('sampleStart').onclick=()=>{applyStartLanguage();show(examples[0])}
$('back').onclick=()=>page(current.sample&&!imported.length&&$('welcome').dataset.explored!=='yes'?'welcome':'home')
$('sampleStart').addEventListener?.('click',()=>{$('welcome').dataset.explored='yes'})
const uploadWords={
 en:['Add a document','Fictional documents only. Check the details before adding anything.','Date on the document','Choose a printed English lab report or hospital prescription. This reader works on your device.','Choose a file or drop it here','Read on device','Cancel'],
 kn:['ದಾಖಲೆ ಸೇರಿಸಿ','ಕಾಲ್ಪನಿಕ ದಾಖಲೆಗಳು ಮಾತ್ರ. ಸೇರಿಸುವ ಮೊದಲು ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.','ದಾಖಲೆಯ ಮೇಲಿನ ದಿನಾಂಕ','ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮುದ್ರಿಸಿದ ಪರೀಕ್ಷಾ ವರದಿ ಅಥವಾ ಆಸ್ಪತ್ರೆಯ ಔಷಧ ಚೀಟಿ ಆಯ್ಕೆ ಮಾಡಿ. ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ ಓದಲಾಗುತ್ತದೆ.','ಫೈಲ್ ಆಯ್ಕೆ ಮಾಡಿ','ಸಾಧನದಲ್ಲೇ ಓದಿ','ರದ್ದುಮಾಡಿ'],
 hi:['दस्तावेज़ जोड़ें','केवल काल्पनिक दस्तावेज़। जोड़ने से पहले विवरण जाँचें।','दस्तावेज़ की तारीख','अंग्रेज़ी में छपी लैब रिपोर्ट या अस्पताल की पर्ची चुनें। इसे आपके डिवाइस पर पढ़ा जाएगा।','फ़ाइल चुनें','डिवाइस पर पढ़ें','रद्द करें']
}
function uploadLanguage(){
 for(const [i,id] of ['uploadTitle','uploadHint','dateLabel','localHint','fileName','localRead','back'].entries()){
  if(id==='fileName'&&$('localFile').files?.length)continue
  $(id).lang=language;$(id).textContent=uploadWords[language][i]
 }
}
function calendarAllowed(d){
 return !!d?.rx&&!d.paper&&!d.partial&&!d.flags?.size&&d.rows.length>0&&d.rows.every(r=>r.length===4&&!r.some(unclearField))
}
$('rxCalendarForm').onsubmit=e=>{
 e.preventDefault()
 if(!calendarAllowed(draft)||!$('rxConfirmed').checked)return
 try{
  const [event]=checkedMeds([{id:crypto.randomUUID(),name:'Private reminder',day:$('rxFirst').value,time:$('rxTime').value,days:Number($('rxDays').value)}],draft.date)
  download(medCalendar(event),'text/calendar','private-reminder.ics')
  $('rxCalendarStatus').textContent='Import the file into your calendar. Check the time and end date there. No visit was saved.'
  $('rxConfirmed').checked=false
 }catch{$('rxCalendarStatus').textContent='Check the first day, time and number of days.'}
}

// Preserve icons and step numbers while switching the visible navigation.
const navigationWords={
 en:['Reports','History','Visit plan','Before the visit','After the visit','Prescription','Blood test results','Lab results','Your history','Account & backups','Sample report','Imported report','Fictional data only','All visits','Visit storage','Explain in','Read on device'],
 kn:['ವರದಿಗಳು','ಇತಿಹಾಸ','ಭೇಟಿ ಯೋಜನೆ','ಭೇಟಿಯ ಮೊದಲು','ಭೇಟಿಯ ನಂತರ','ಔಷಧ ಚೀಟಿ','ರಕ್ತ ಪರೀಕ್ಷೆಯ ಫಲಿತಾಂಶ','ಪರೀಕ್ಷಾ ಫಲಿತಾಂಶ','ನಿಮ್ಮ ಇತಿಹಾಸ','ಖಾತೆ ಮತ್ತು ಬ್ಯಾಕಪ್','ಮಾದರಿ ವರದಿ','ಸೇರಿಸಿದ ವರದಿ','ಕಾಲ್ಪನಿಕ ಮಾಹಿತಿ ಮಾತ್ರ','ಎಲ್ಲಾ ಭೇಟಿಗಳು','ಭೇಟಿಯ ದಾಖಲೆ','ವಿವರಣೆಯ ಭಾಷೆ','ಸಾಧನದಲ್ಲೇ ಓದಿ'],
 hi:['रिपोर्ट','इतिहास','मुलाकात','मुलाकात से पहले','मुलाकात के बाद','दवा की पर्ची','खून की जाँच के नतीजे','जाँच के नतीजे','आपका इतिहास','खाता और बैकअप','नमूना रिपोर्ट','जोड़ी गई रिपोर्ट','केवल काल्पनिक डेटा','सभी मुलाकातें','मुलाकात का रिकॉर्ड','भाषा','डिवाइस पर पढ़ें']
}
function localNavigation(lang){
 const t=navigationWords[lang]
 for(const [i,id] of ['lab','timelineBtn','planBtn','beforeVisit','afterVisit','new'].entries()){
  const btn=$(id)
  if(btn.lastChild?.nodeType===3)btn.lastChild.textContent=' '+(i===5?startWords[lang][2]:t[i])
  btn.lang=lang
 }
 $('languageLabel').textContent=t[15]
}
