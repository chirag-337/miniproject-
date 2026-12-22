// Voluntary report-reading practice. No health scores and no stored answers.
const copy={
 en:{
  title:'Check your understanding',step:'Question',next:'Next question',finish:'See recap',again:'Try another result',close:'Close',
  value:'Which number is the reported result?',range:'How does this result compare with the printed limit?',
  inside:'It meets the printed limit',outside:'It is outside the printed limit',unknown:'The report gives no limit',
  meaning:'What can you learn from this number alone?',correct:'How it compares with the printed limit',wrong:'The exact reason for the result',other:'Which treatment to choose',
  lesson:'The number shows a comparison. Your clinician can explain it in the context of the rest of your report and your history.',
  match:'That’s right.',review:'Look again.',measured:'The result is',limit:'Printed limit',recap:'Answers correct',note:'This checks how you read the report. It does not grade your health.',headers:['Result','Printed limit','Meaning']
 },
 kn:{
  title:'ನಿಮಗೆ ಅರ್ಥವಾಗಿದೆಯೇ?',step:'ಪ್ರಶ್ನೆ',next:'ಮುಂದಿನ ಪ್ರಶ್ನೆ',finish:'ಸಾರಾಂಶ ನೋಡಿ',again:'ಇನ್ನೊಂದು ಫಲಿತಾಂಶ',close:'ಮುಚ್ಚಿ',
  value:'ವರದಿಯ ಫಲಿತಾಂಶ ಯಾವ ಸಂಖ್ಯೆ?',range:'ಈ ಫಲಿತಾಂಶವು ವರದಿಯ ಮಿತಿಗೆ ಹೇಗೆ ಹೋಲುತ್ತದೆ?',
  inside:'ಇದು ವರದಿಯ ಮಿತಿಯೊಳಗಿದೆ',outside:'ಇದು ವರದಿಯ ಮಿತಿಯಿಂದ ಹೊರಗಿದೆ',unknown:'ವರದಿಯಲ್ಲಿ ಮಿತಿ ಇಲ್ಲ',
  meaning:'ಈ ಸಂಖ್ಯೆಯಿಂದ ಮಾತ್ರ ಏನು ತಿಳಿಯಬಹುದು?',correct:'ಇದು ಮಿತಿಗೆ ಹೇಗೆ ಹೋಲುತ್ತದೆ',wrong:'ಈ ಫಲಿತಾಂಶದ ನಿಖರ ಕಾರಣ',other:'ಯಾವ ಚಿಕಿತ್ಸೆ ಪಡೆಯಬೇಕು',
  lesson:'ಸಂಖ್ಯೆ ಮಿತಿಯೊಂದಿಗೆ ಹೋಲಿಕೆ ತೋರಿಸುತ್ತದೆ. ವೈದ್ಯರು ಉಳಿದ ವರದಿ ಮತ್ತು ನಿಮ್ಮ ಆರೋಗ್ಯ ಇತಿಹಾಸದೊಂದಿಗೆ ವಿವರಿಸಬಹುದು.',
  match:'ಸರಿಯಾಗಿದೆ.',review:'ಮತ್ತೊಮ್ಮೆ ನೋಡಿ.',measured:'ಫಲಿತಾಂಶ',limit:'ಮಿತಿ',recap:'ಸರಿಯಾದ ಉತ್ತರಗಳು',note:'ಇದು ವರದಿ ಓದುವ ಅಭ್ಯಾಸ. ಆರೋಗ್ಯದ ಅಂಕವಲ್ಲ.',headers:['ಫಲಿತಾಂಶ','ಮಿತಿ','ಅರ್ಥ']
 },
 hi:{
  title:'अपनी समझ जाँचें',step:'सवाल',next:'अगला सवाल',finish:'सारांश देखें',again:'फिर से अभ्यास करें',close:'बंद करें',
  value:'रिपोर्ट में जाँच का नतीजा कौन सी संख्या है?',range:'यह नतीजा दी गई सीमा से कैसे जुड़ा है?',
  inside:'यह दी गई सीमा के भीतर है',outside:'यह दी गई सीमा से बाहर है',unknown:'रिपोर्ट में सीमा नहीं है',
  meaning:'सिर्फ़ इस संख्या से क्या पता चलता है?',correct:'दी गई सीमा से इसकी तुलना',wrong:'नतीजे का सटीक कारण',other:'कौन सा इलाज लेना है',
  lesson:'संख्या सिर्फ़ तुलना दिखाती है। आपके डॉक्टर बाकी नतीजों और आपके स्वास्थ्य के इतिहास के साथ इसका अर्थ समझा सकते हैं।',
  match:'सही है।',review:'फिर से देखें।',measured:'नतीजा है',limit:'दी गई सीमा',recap:'सही उत्तर',note:'यह रिपोर्ट पढ़ने का अभ्यास है। इससे आपकी सेहत को अंक नहीं दिए जाते।',headers:['नतीजा','सीमा','अर्थ']
 }
}
export function lesson(row,lang,limit,inside,explanation){
 const t=copy[lang]||copy.en
 const [,value,unit,lo,hi]=row
 // Only show numbers from the report, never invented distractor results.
 const values=[value]
 for(const n of [lo,hi])if(Number.isFinite(+n)&&values.every(x=>+x!==+n))values.push(n)
 const questions=[]
 if(values.length>1)questions.push({title:t.value,options:values.map(v=>v+' '+unit),answer:0,why:t.measured+' '+value+' '+unit+'.',topic:t.headers[0]})
 questions.push({title:t.range,options:[t.inside,t.outside,t.unknown],answer:inside?0:1,why:explanation,topic:t.headers[1]})
 questions.push({title:t.meaning,options:[t.other,t.correct,t.wrong],answer:1,why:t.lesson,topic:t.headers[2]})
 return {reference:row[0]+' · '+t.measured+' '+value+' '+unit+' · '+t.limit+' '+limit+' '+unit,questions,t}
}
export function practice(dialog,items,lang){
 let index=0
 const body=dialog.querySelector('.practiceBody')
 dialog.lang=lang
 const add=(tag,text,cls='')=>{
  const el=document.createElement(tag);el.textContent=text;el.className=cls
  body.append(el);return el
 }
 function start(){
  const {reference,questions,t}=items[index]
  let step=0
  const answers=[]
  dialog.querySelector('h2').textContent=t.title
  dialog.querySelector('.close').setAttribute('aria-label',t.close)
  function show(){
   body.replaceChildren()
   const q=questions[step]
   if(!q){
    add('h3',t.recap+' · '+answers.filter(Boolean).length+' / '+questions.length)
    add('p',t.note)
    questions.forEach((item,i)=>add('p',item.topic+' · '+(answers[i]?t.match:t.review)+' '+item.why,'recapLine'))
    const again=add('button',t.again,'secondary')
    again.onclick=()=>{index=(index+1)%items.length;start()}
    const done=add('button',t.close)
    done.onclick=()=>dialog.close();done.focus();return
   }
   add('small',t.step+' '+(step+1)+' / '+questions.length)
   add('p',reference,'practiceSource')
   const heading=add('h3',q.title)
   heading.tabIndex=-1
   const order=q.options.map((v,i)=>i)
   for(let i=order.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[order[i],order[j]]=[order[j],order[i]]
   }
   const buttons=order.map(i=>{
    const option=add('button',q.options[i],'practiceOption secondary')
    option.onclick=()=>{
     const right=i===q.answer
     answers.push(right)
     buttons.forEach((b,k)=>{
      b.disabled=true
      if(order[k]===q.answer)b.classList.add('correctOption')
      else if(b===option)b.classList.add('selectedOption')
     })
     const msg=add('p',(right?t.match:t.review)+' '+q.why,'practiceFeedback')
     msg.setAttribute('role','status')
     const next=add('button',step<questions.length-1?t.next:t.finish,'practiceNext')
     next.onclick=()=>{step++;show()}
     next.focus()
    }
    return option
   })
   heading.focus()
  }
  show()
 }
 dialog.onclose=()=>body.replaceChildren()
 dialog.querySelector('.close').onclick=()=>dialog.close()
 if(!dialog.open)dialog.showModal()
 start()
}
