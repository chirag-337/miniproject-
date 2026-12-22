'use strict'
const paperText={
 en:['Verify every item with the prescriber or pharmacist.','Item','Please confirm the medicine and explain its purpose.','What is the strength?','How much should I take each time?','How often and at what times?','For how many days?','Are there special instructions?'],
 kn:['ಪ್ರತಿ ಅಂಶವನ್ನೂ ವೈದ್ಯರು ಅಥವಾ ಔಷಧ ತಜ್ಞರೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ.','ಅಂಶ','ಔಷಧದ ಹೆಸರು ಮತ್ತು ಉದ್ದೇಶವನ್ನು ತಿಳಿಸಿ.','ಔಷಧದ ಸಾಮರ್ಥ್ಯ ಎಷ್ಟು?','ಪ್ರತಿ ಬಾರಿ ಎಷ್ಟು ತೆಗೆದುಕೊಳ್ಳಬೇಕು?','ದಿನಕ್ಕೆ ಎಷ್ಟು ಬಾರಿ ಮತ್ತು ಯಾವ ಸಮಯದಲ್ಲಿ?','ಎಷ್ಟು ದಿನಗಳವರೆಗೆ?','ವಿಶೇಷ ಸೂಚನೆಗಳಿವೆಯೇ?'],
 hi:['हर दवा की पुष्टि डॉक्टर या फ़ार्मासिस्ट से करें।','दवा','दवा का नाम और उसका उपयोग समझाएँ।','इसकी ताकत कितनी है?','हर बार कितनी मात्रा लेनी है?','कितनी बार और किस समय लेनी है?','कितने दिनों तक?','क्या कोई विशेष निर्देश हैं?']
}
function paperQuestions(d){
 const t=paperText[d.lang]
 return d.paper.map((set,i)=>d.date+' · '+t[1]+' '+(i+1)+' · '+[2,...Array.from(set).sort()].map(n=>t[n]).join(' '))
}
function renderPaper(){
 const t=paperText[draft.lang]
 $('paperItems').replaceChildren()
 draft.paper.forEach((set,i)=>{
  const block=add('paperItems','fieldset','')
  const title=document.createElement('legend')
  title.textContent=t[1]+' '+(i+1);block.append(title)
  for(let n=2;n<t.length;n++){
   const label=document.createElement('label'),check=document.createElement('input')
   check.type='checkbox';check.checked=n===2||set.has(n);check.disabled=n===2
   check.onchange=()=>{if(check.checked)set.add(n);else set.delete(n);rxSummary()}
   label.append(check,' '+t[n]);block.append(label)
  }
 })
 $('morePaper').disabled=draft.paper.length>=20
 $('lessPaper').disabled=draft.paper.length===1
 $('rxList').lang=$('paperItems').lang=draft.lang
 rxSummary()
}
function startPaper(){
 const chosen=draft.rx?language:$('guideLang').value
 draft.rx=true;draft.rows=[];draft.paper=[new Set()];draft.lang=chosen
 $('paperLang').value=chosen
 $('reviewTitle').textContent='Prescription questions'
 for(const id of ['partial','wordGuide','transcript','accept','appendRow','reviewCount','limitGuide'])$(id).hidden=true
 for(const id of ['paperTools','rxTools','rxNotes'])$(id).hidden=false
 visitOptions()
 const photo=$('source').querySelector('details')
 if(photo)photo.open=true
 renderPaper()
}
$('paperLang').onchange=()=>{draft.lang=$('paperLang').value;renderPaper()}
$('morePaper').onclick=()=>{if(draft.paper.length<20)draft.paper.push(new Set());renderPaper()}
$('lessPaper').onclick=()=>{if(draft.paper.length>1)draft.paper.pop();renderPaper()}
$('guideRx').onclick=startPaper
$('paperRx').onclick=()=>{
 try{
  const file=$('localFile').files[0]
  if(file&&(file.size>3000000||!['application/pdf','image/png','image/jpeg'].includes(file.type)))throw Error('Select a PDF, JPG or PNG under 3 MB.')
  review({kind:'rx',paper:true,rows:[]},visit(),file)
 }catch(e){$('status').textContent=e.message}
}

function visitOptions(){
 $('rxTarget').replaceChildren()
 add('rxTarget','option','Choose report date').value=''
 const visits=imported.filter(v=>!v.rx)
 for(const v of visits)add('rxTarget','option',dayLabel(v.date)).value=v.date
 $('rxConnect').hidden=!visits.length
}
