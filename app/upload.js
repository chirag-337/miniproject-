'use strict'
// File selection, paragraph glossary, on-device reading and example files.
function uploadMode(mode){
 $('localRetry').hidden=true
 for(const [panel,btn,name] of [['localPanel','localTab','local'],['cloudBox','cloudTab','cloud'],['csvBox','csvTab','csv'],['pasteBox','pasteTab','paste']]){
 $(panel).hidden=mode!==name
 $(btn).classList.toggle('active',name===mode)
 $(btn).setAttribute?.('aria-pressed',String(mode===name))
 }
 $('status').textContent=''
}
$('csvTab').onclick=()=>uploadMode('csv')
$('localTab').onclick=()=>uploadMode('local')
$('cloudTab').onclick=()=>uploadMode('cloud')
// This glossary identifies words, never a disease or a recommended action.
// The original paragraph is displayed separately, without changing its wording.
const guideSources={
 imaging:['RadiologyInfo','https://www.radiologyinfo.org/en/info/article-read-radiology-report'],
 tests:['MedlinePlus','https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/'],
 tissue:['National Cancer Institute','https://www.cancer.gov/about-cancer/diagnosis-staging/diagnosis/pathology-reports-fact-sheet']
}
const reportWords=[
 ['Comparison','imaging','Earlier scans used to check for changes.','ಬದಲಾವಣೆಗಳನ್ನು ನೋಡಲು ಬಳಸಿದ ಹಿಂದಿನ ಸ್ಕ್ಯಾನ್‌ಗಳು.','बदलाव देखने के लिए इस्तेमाल किए गए पुराने स्कैन।'],
 ['Technique','imaging','How the scan was performed.','ಸ್ಕ್ಯಾನ್ ಮಾಡಿದ ವಿಧಾನ.','स्कैन कैसे किया गया।'],
 ['Findings','imaging','What the person reading the scan saw.','ಸ್ಕ್ಯಾನ್ ಪರಿಶೀಲಿಸಿದವರು ಗಮನಿಸಿದ ಅಂಶಗಳು.','स्कैन की जाँच में क्या दिखा।'],
 ['Impression','imaging','The main observations and possible explanations, summarized by the radiologist.','ವಿಕಿರಣ ತಜ್ಞರು ನೀಡಿದ ಪ್ರಮುಖ ಅಂಶಗಳು ಮತ್ತು ಸಂಭವನೀಯ ಕಾರಣಗಳ ಸಾರಾಂಶ.','रेडियोलॉजिस्ट के मुख्य अवलोकन और संभावित कारणों का सार।'],
 ['Biopsy','tissue','A procedure to collect tissue or cells for examination.','ಪರೀಕ್ಷೆಗಾಗಿ ಅಂಗಾಂಶ ಅಥವಾ ಕೋಶಗಳನ್ನು ಸಂಗ್ರಹಿಸುವ ವಿಧಾನ.','जाँच के लिए ऊतक या कोशिकाएँ लेने की प्रक्रिया।'],
 ['Specimen','tissue','The sample that went to the laboratory.','ಪ್ರಯೋಗಾಲಯಕ್ಕೆ ಕಳುಹಿಸಿದ ಮಾದರಿ.','प्रयोगशाला में भेजा गया नमूना।'],
 ['Gross description','tissue','What the sample looked like without a microscope.','ಸೂಕ್ಷ್ಮದರ್ಶಕವಿಲ್ಲದೆ ಮಾದರಿ ಹೇಗೆ ಕಾಣಿಸಿತು ಎಂಬ ವಿವರ.','नमूना बिना माइक्रोस्कोप के कैसा दिखा।'],
 ['Microscopic description','tissue','What the specialist saw under a microscope.','ತಜ್ಞರು ಸೂಕ್ಷ್ಮದರ್ಶಕದಲ್ಲಿ ಗಮನಿಸಿದ ಅಂಶಗಳು.','विशेषज्ञ ने माइक्रोस्कोप से क्या देखा।'],
 ['Positive','tests','For a yes-or-no lab test, this usually means the test detected what it looked for. Check the full sentence and test name.','ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎನ್ನುವ ಪರೀಕ್ಷೆಯಲ್ಲಿ ಸಾಮಾನ್ಯವಾಗಿ ಹುಡುಕಿದ ಅಂಶ ಕಂಡುಬಂದಿದೆ ಎಂದರ್ಥ. ಸಂಪೂರ್ಣ ವಾಕ್ಯ ಓದಿ.','हाँ या नहीं वाली जाँच में आम तौर पर वह चीज़ मिली जिसे जाँचा गया। पूरा वाक्य पढ़ें।'],
 ['Negative','tests','For a yes-or-no lab test, this usually means the test did not detect what it looked for. Check the full sentence and test name.','ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎನ್ನುವ ಪರೀಕ್ಷೆಯಲ್ಲಿ ಸಾಮಾನ್ಯವಾಗಿ ಹುಡುಕಿದ ಅಂಶ ಕಂಡುಬಂದಿಲ್ಲ ಎಂದರ್ಥ. ಸಂಪೂರ್ಣ ವಾಕ್ಯ ಓದಿ.','हाँ या नहीं वाली जाँच में आम तौर पर वह चीज़ नहीं मिली जिसे जाँचा गया। पूरा वाक्य पढ़ें।'],
 ['Inconclusive','tests','The test did not give a clear answer. Ask what should happen next.','ಪರೀಕ್ಷೆ ಸ್ಪಷ್ಟ ಉತ್ತರ ನೀಡಿಲ್ಲ. ಮುಂದೇನು ಮಾಡಬೇಕು ಎಂದು ಕೇಳಿ.','जाँच से स्पष्ट जवाब नहीं मिला। अगला कदम पूछें।']
]
function glossaryFor(text,lang){
 const normalized=' '+text.toLowerCase().replace(/[^a-z0-9]+/g,' ')+' '
 const hits=[]
 for(const entry of reportWords){
  const label=entry[0]
  if(!normalized.includes(' '+label.toLowerCase()+' '))continue
  // Avoid interpreting words such as "positive" in unrelated contexts.
  if(['Positive','Negative','Inconclusive'].includes(label)&&!text.split(/\r?\n/).some(line=>new RegExp('^.{1,75}[:\\t]\\s*'+label+'[.\\s]*$','i').test(line)))continue
  hits.push([label,entry[{en:2,kn:3,hi:4}[lang]],entry[1]])
 }
 const seen=new Set()
 for(const term of [...dictionary.keys(),...aliases.keys()]){
  if(term.length<3||!normalized.includes(' '+term.replace(/[^a-z0-9]+/g,' ').trim()+' '))continue
  const name=canonical(term)
  if(!dictionary.has(name)||seen.has(name))continue
  hits.push([name,gloss(name,lang),'tests']);seen.add(name)
 }
 return hits
}
function explainTerms(text){
 const lang=$('guideLang').value||'en'
 const hits=glossaryFor(text,lang)
 $('definitions').replaceChildren()
 $('definitions').lang=lang
 if(!hits.length)add('definitions','p','No supported terms found. Read the complete original with the clinician who ordered the test.')
 const sources=new Set()
 for(const [word,meaning,source] of hits){
  const block=add('definitions','div','','termRow')
  const title=document.createElement('b');title.textContent=word;title.lang='en'
  const body=document.createElement('p');body.textContent=meaning
  block.append(title,body);sources.add(source)
 }
 $('wordSources').replaceChildren()
 for(const id of sources){
  const [name,url]=guideSources[id]
  const a=add('wordSources','a',name+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer'
 }
}
$('guideLang').onchange=()=>explainTerms($('raw').textContent)
$('guideQuestions').onclick=()=>{
 const questions=['Which sentence is the main conclusion?','What does the wording mean in my situation?','Which findings need follow-up, and when?','Which earlier tests should I bring for comparison?']
 download(['Questions for my clinician',...questions].join('\n'),'text/plain','report-questions.txt')
}
$('sampleWording').onclick=()=>{
 $('date').value='2026-09-20'
 $('pasted').value='Fictional imaging report\nComparison: No previous scan available.\nTechnique: Ultrasound.\nFindings: No focal lesion seen in the area examined.\nImpression: No change can be assessed without prior images.'
 $('pasted').focus()
}
$('pasteTab').onclick=()=>uploadMode('paste')
$('fillText').onclick=()=>{
 $('date').value='2026-09-14'
 $('pasted').value=[
  'Test Name | Result | Reference Range | Units',
  'Sodium (Na) | 148 | 136 - 145 | mmol/L',
  'Creatinine | 0.9 | 0.6 - 1.2 | mg/dL',
  'Total cholesterol | 200 | < 200 | mg/dL',
  'Ferritin | 31 | 12 - 150 | ng/mL'
 ].join('\n')
 $('pasted').focus()
}
$('parseText').onclick=async()=>{
 try{
  const date=visit()
  const text=$('pasted').value.trim()
  if(!text||text.length>16000)throw Error('Paste 1–16,000 characters from a fictional lab report.')
  const {parsePages}=await import('./reader.mjs')
  const rows=text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean).map(line=>[line])
  let data
  try{data=parsePages([rows])}catch(e){
   if(!e.message.startsWith('No supported table'))throw e
   data={kind:'text',rows:[]}
  }
  if(data.kind==='rx')throw Error('For prescriptions use the PDF reader and verify with the prescriber.')
  $('status').textContent=''
  review({...data,raw:text,pasted:true},date)
 }catch(err){$('status').textContent=err.message}
}
function fileCaption(){
 const file=$('localFile').files[0]
 $('fileName').textContent=file?file.name+' · '+Math.ceil(file.size/1024)+' KB':'Choose a file or drop it here'
 $('status').textContent=''
}
$('localFile').onchange=fileCaption
$('dropArea').ondragover=e=>{e.preventDefault();$('dropArea').classList.add('hover')}
$('dropArea').ondragleave=()=>$('dropArea').classList.remove('hover')
$('dropArea').ondrop=e=>{
 e.preventDefault();$('dropArea').classList.remove('hover')
 if($('localFile').disabled)return
 if(e.dataTransfer.files.length!==1){
  $('localFile').value='';fileCaption();$('status').textContent='Choose one document at a time.';return
 }
 $('localFile').files=e.dataTransfer.files;fileCaption()
}
function reviewCounts(){
 if(!draft||draft.rx)return
 const blanks=draft.rows.flat().filter(x=>!x.trim()||x.includes('?')).length
 $('reviewCount').textContent=dayLabel(draft.date)+' · '+draft.rows.length+' lab rows'+(blanks?' · '+blanks+' fields to check':' · Check values before using')
}
// Keep one read in flight. The modal prevents navigating to a different
// report while the reader is still working on this file.
let activeRead=null
function startRead(cloud){
 if(activeRead)throw Error('A document is already being read.')
 const controller=new AbortController()
 $('readTitle').textContent=cloud?'Waiting for Cloud AI':'Reading on this device'
 $('readDetail').textContent=cloud?'Stopping closes this request. A file already sent cannot be recalled.':'The first scan may need to download language files. Nothing is saved until you check the result.'
 $('readProgress').textContent='Opening file…'
 $('readDialog').showModal()
 activeRead=controller
 return controller.signal
}
function finishRead(){
 if($('readDialog').open)$('readDialog').close()
 activeRead=null
}
function cancelRead(){
 activeRead?.abort()
 $('readProgress').textContent='Stopping…'
}
$('stopRead').onclick=cancelRead
$('readDialog').oncancel=e=>{e.preventDefault();cancelRead()}
function reading(text){
 if(activeRead&&!activeRead.signal.aborted)$('readProgress').textContent=text
}
async function localRead(kind,retryFile){
 if($('localRead').disabled||activeRead)return
 const buttons=['localRead','exampleLab','examplePhoto','exampleRx','localFile','date','cloudTab','csvTab','pasteTab','manual']
 try{
 let file
 if(kind){
 $('date').value=kind==='lab'?'2026-08-10':'2026-08-11'
 file=new File([Uint8Array.from(atob(fictionalPDFs[kind]),c=>c.charCodeAt(0))],kind+'.pdf',{type:'application/pdf'})
 }else file=retryFile||$('localFile').files[0]
 const date=visit()
 if(!file||file.size>3000000||!['application/pdf','image/png','image/jpeg'].includes(file.type))throw Error('Select a PDF, JPG or PNG under 3 MB.')
 for(const b of buttons)$(b).disabled=true
 $('status').textContent=''
 const signal=startRead(false)
 if(file.type!=='application/pdf'){
  reading('Loading printed-text reader…')
  const {photo}=await import('./photo.mjs')
  signal.throwIfAborted()
  const result=await photo(file,reading,signal)
  signal.throwIfAborted();finishRead()
  if(!result.raw)throw Error('No text found. Try a clear, upright image in good light.')
  $('status').textContent='';review(result,date,file);return
 }
 const [reader,pdf]=await Promise.all([import('./reader.mjs'),import('./pdf.mjs')])
 pdf.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.mjs',location.href).href
 signal.throwIfAborted()
 const result=await reader.readFile(file,pdf,reading,signal)
 signal.throwIfAborted();finishRead()
 $('status').textContent=''
 review(result,date,file)
 }catch(e){$('status').textContent=activeRead?.signal.aborted?'Reading stopped. Nothing added.':/^Select |^Choose |^Photo processing|^No text|^No supported|^Separate |^Split /.test(e.message)?e.message:'Cannot read this document locally. Try the hosted app, cloud reader or manual entry.'}
 finally{finishRead();for(const b of buttons)$(b).disabled=false}
}
$('localRead').onclick=()=>localRead()
$('exampleLab').onclick=()=>localRead('lab')
$('exampleRx').onclick=()=>localRead('rx')
$('walk').onclick=()=>{stopReading();$('viewer').showModal()}
$('dismiss').onclick=()=>$('viewer').close()
$('viewer').oncancel=e=>{if(recording)e.preventDefault()}
$('viewer').onclose=()=>stop()
$('template').onclick=()=>download('test,value,unit,low,high\n'+examples[0].rows.map(r=>r.join(',')).join('\n'),'text/csv','sample.csv')
// Generate pixels only. Read through the same OCR path as an uploaded PNG.
// The reference values are never passed to the draft or comparison code.
async function fictionalPhoto(){
 const sheet=document.createElement('canvas')
 sheet.width=1600;sheet.height=770
 const g=sheet.getContext('2d')
 g.fillStyle='#fff';g.fillRect(0,0,1600,770)
 g.fillStyle='#105d56';g.font='bold 43px sans-serif'
 g.fillText('FICTIONAL LAB REPORT',70,90)
 g.fillStyle='#253640';g.font='34px sans-serif'
 g.fillText('05 Oct 2026',1240,90)
 g.fillStyle='#e9f5f2';g.fillRect(60,154,1480,94)
 const data=[
  ['Test','Result','Unit','Reference range'],
  ['Sodium','141','mmol/L','135 - 145'],
  ['Calcium','9.4','mg/dL','8.6 - 10.2'],
  ['Ferritin','31','ng/mL','12 - 150']
 ]
 g.fillStyle='#0c222b'
 g.font='42px sans-serif'
 data.forEach((row,i)=>row.forEach((text,j)=>g.fillText(text,[86,540,820,1130][j],216+i*116)))
 g.fillStyle='#435366';g.font='30px sans-serif'
 g.fillText('For software testing only',85,706)
 const blob=await new Promise(resolve=>sheet.toBlob(resolve,'image/png'))
 if(!blob)throw Error('Cannot generate a sample image in this browser.')
 return new File([blob],'fictional-lab-05-oct-2026.png',{type:'image/png'})
}
$('examplePhoto').onclick=async()=>{
 if(activeRead)return
 try{
  const photo=await fictionalPhoto()
  $('date').value='2026-10-05'
  await localRead(undefined,photo)
 }catch(err){$('status').textContent=err.message}
}
$('samplePhotoDownload').onclick=async()=>{
 try{
  const photo=await fictionalPhoto()
  download(photo,'image/png',photo.name)
 }catch(err){$('status').textContent=err.message}
}
