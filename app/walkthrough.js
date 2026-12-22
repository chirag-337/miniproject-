'use strict'
// Existing canvas walkthrough and narration controls.
function draw(t){
 const i=Math.min(current.rows.length-1,Math.floor(t/8000)),r=current.rows[i],p=Math.min(1,(t-i*8000)/1600)
 const [n,v,u,l,h]=r
 const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 const txt=(str,x,y,size,color='#fff',width=1110)=>{ctx.fillStyle=color;ctx.font='600 '+size+'px sans-serif';ctx.fillText(str,x,y,width)}
 rect(0,0,1280,720,'#113e38')
 txt('✳  MediTalk',72,78,36,'#91ebc9');txt((current.sample?'SAMPLE   ':'')+current.date+'    /    '+(i+1)+' of '+current.rows.length,760,76,26,'#c8e4dc',450)
 txt(n,72,196,63)
 if(current.rx){
 txt(u,72,320,58,'#9aeacb');txt(l,72,415,48);rect(72,470,1100*p,12,'#9aeacb');txt('Fictional example only · Do not use as instructions',72,595,35)
 }else{
 if(singleLimit(r)){
 txt(gloss(n),72,245,30,'#c8e4dc');txt(v+' '+u,72,326,68,'#a4efce')
 txt('Printed limit     '+limitPhrase(r,'en'),72,450,39,'#a4efce')
 txt(statusFor(r)==='Outside'?'Equal to the excluded limit':statusFor(r)+' the printed range',72,555,44)
 }else{
 const range=h-l,min=Math.min(+v,+l)-range*.3,max=Math.max(+v,+h)+range*.3,x=num=>96+1088*(num-min)/(max-min)
 txt(gloss(n),72,245,30,'#c8e4dc');txt(v+' '+u,72,326,68,'#a4efce')
 rect(96,380,1088,24,'#507771');rect(x(l),380,x(h)-x(l),24,'#9aeacb')
 rect(x(v)-2,333,4,55*p,'#ffda90');ctx.beginPath();ctx.arc(x(v),392,20+12*(1-p),0,Math.PI*2);ctx.fillStyle='#ffda90';ctx.fill()
 txt('Lab interval     '+l+' – '+h+' '+u,72,490,37,'#a4efce')
 txt(describe(r).label+' the interval on this report',72,568,46)
 }
 txt(comparison(r,matchesFor(r)[0])||'Discuss this result with your clinician.',72,645,30,'#c8e4dc')
 if(playing&&voice&&i!==active){active=i;const speech=new SpeechSynthesisUtterance(describe(r)[$('voice').value]);speech.voice=voice;speech.lang=voice.lang;speechSynthesis.speak(speech)}
 }
 rect(0,708,1280*t/(8000*current.rows.length),12,'#ffda90')
}
function stop(){
 playing=false;active=-1;voice=null;cancelAnimationFrame(frame);window.speechSynthesis?.cancel()
 $('play').textContent='▶ Play';$('save').disabled=!canExport;$('voice').disabled=!!current?.rx
}
function start(exporting){
 if(busy)return; if(playing){stop();draw(1800);return}
 let rec,stream
 const lang=$('voice').value
 if(!exporting&&lang){
 voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&v.lang.startsWith(lang))
 if(!voice){$('msg').textContent='No matching local voice. Choose silent playback or install a voice.';return}
 }
 if(exporting){
 clearLink()
 try{
 stream=$('screen').captureStream(24);rec=new MediaRecorder(stream,{mimeType:'video/webm'})
 const parts=[]
 rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
 rec.onstop=()=>{
 stream.getTracks().forEach(x=>x.stop());recording=false
 document.querySelectorAll('button,input,select').forEach(b=>b.disabled=false);stop()
 if(parts.length){$('link').href=URL.createObjectURL(new Blob(parts,{type:'video/webm'}));$('link').hidden=false;$('msg').textContent='Silent video ready.'}
 else $('msg').textContent='Recording failed.'
 }
 rec.start();recording=true;document.querySelectorAll('button,input,select').forEach(b=>b.disabled=true)
 $('msg').textContent='Recording… keep this tab visible.'
 }catch{stream?.getTracks().forEach(x=>x.stop());$('msg').textContent='Export unavailable in this browser.';return}
 }else{$('play').textContent='Stop';$('msg').textContent='Playing walkthrough'}
 playing=true;$('voice').disabled=$('save').disabled=true
 const begin=performance.now(),duration=current.rows.length*8000
 function tick(now){const t=Math.max(0,Math.min(duration,now-begin));draw(t);if(t<duration)frame=requestAnimationFrame(tick);else if(rec)rec.stop();else{stop();$('msg').textContent='Walkthrough complete.'}}
 frame=requestAnimationFrame(tick)
}
