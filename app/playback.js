'use strict'
// Read a finished local file. Only keep a File reference for the current
// browser session. Never put binary data or a filename in the visit record.
const visitFilms=new WeakMap()
let filmURL=null
function detachPlayer(){
 const player=$('filmPlayer')
 $('filmInput').value='';$('filmConfirm').checked=false
 if(!filmURL)return
 player.pause()
 player.removeAttribute('src')
 player.load()
 URL.revokeObjectURL(filmURL);filmURL=null
}
function refreshFilm(){
 detachPlayer()
 const panel=$('teamFilm')
 panel.hidden=!!current.rx
 if(current.rx)return
 const saved=visitFilms.get(current)?.[language]
 const matches=!!saved&&saved.snapshot===JSON.stringify(reportPlan())
 panel.open=!!saved
 $('filmTitle').textContent={en:'Watch a finished video',kn:'ಸಿದ್ಧವಾದ ವೀಡಿಯೊ ವೀಕ್ಷಿಸಿ',hi:'तैयार वीडियो देखें'}[language]
 $('filmHelp').textContent=current.date+' · '+language.toUpperCase()+' · Use a video made from this report’s script. Stays in this tab only. MediTalk cannot verify video content.'
 $('filmView').hidden=!matches;$('filmSetup').hidden=matches
 $('filmStatus').textContent=saved&&!matches?'The report or its history changed. Check a new video before attaching it.':''
 if(!matches){if(saved)delete visitFilms.get(current)[language];return}
 const old=$('filmPlayer')
 const player=old.cloneNode(false)
 old.replaceWith(player)
 filmURL=URL.createObjectURL(saved.file)
 player.src=filmURL
 const plan=JSON.parse(saved.snapshot)
 const cc=$('filmCC')
 cc.checked=false;cc.disabled=true
 player.onerror=()=>{
  if(player!==$('filmPlayer')||!filmURL)return
  $('filmStatus').textContent='Cannot play this file. Remove it and choose a supported MP4 or WebM.'
 }
 player.onloadedmetadata=()=>{
  if(player!==$('filmPlayer')||!filmURL)return
  if(!player.videoWidth){$('filmStatus').textContent='No video track found. Choose a different file.';return}
  if(!window.VTTCue||!Number.isFinite(player.duration)||Math.abs(player.duration-plan.seconds)>1){
   $('filmStatus').textContent='Script captions unavailable. The video needs the planned duration of '+clock(plan.seconds)+'.'
   return
  }
  const track=player.addTextTrack('captions','MediTalk',plan.language)
  track.mode='hidden'
  for(const scene of plan.scenes){
   const words=scene.narration.trim().split(/\s+/)
   const n=Math.ceil(words.length/10)
   for(let i=0;i<n;i++){
    const start=scene.start+i*scene.duration/n
    const text=words.slice(Math.round(i*words.length/n),Math.round((i+1)*words.length/n)).join(' ')
    track.addCue(new VTTCue(start,start+scene.duration/n,text.replaceAll('&','&amp;').replaceAll('<','&lt;')))
   }
  }
  cc.disabled=false
  cc.onchange=()=>{track.mode=cc.checked?'showing':'hidden'}
  $('filmStatus').textContent='Captions use planned timings. Check them against the finished narration.'
 }
}
$('filmAttach').onclick=()=>{
 const file=$('filmInput').files[0]
 if(!file||!file.size||!['video/mp4','video/webm'].includes(file.type)||!$('filmConfirm').checked){
  $('filmStatus').textContent='Select an MP4 or WebM and confirm you checked the visit.';return
 }
 const byLanguage=visitFilms.get(current)||{}
 byLanguage[language]={file,snapshot:JSON.stringify(reportPlan())}
 visitFilms.set(current,byLanguage);refreshFilm()
}
$('filmRemove').onclick=()=>{
 const files=visitFilms.get(current)
 if(files)delete files[language]
 refreshFilm();$('teamFilm').open=true
 $('filmStatus').textContent='Removed from this tab. The original file is unchanged.'
}
$('teamFilm').ontoggle=()=>{if(!$('teamFilm').open)$('filmPlayer').pause()}
