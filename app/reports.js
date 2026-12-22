'use strict'
// Numeric results, aliases, comparison rules and CSV validation.
const aliases=new Map([['hb','haemoglobin'],['hgb','haemoglobin'],['hemoglobin','haemoglobin'],['wbc','white blood cells'],['plt','platelets'],['sodium (na)','sodium']])
function canonical(n){const name=n.trim().toLowerCase().replace(/\s+/g,' ');return aliases.get(name)||name}
const key=r=>canonical(r[0])+'|'+r[2]
// Keep five strings per row for compatibility with saved visits.
// A numeric fourth field is a lower endpoint. A comparison sign there
// applies to the single limit in the fifth field.
const operators=['<','<=','>','>=','≤','≥']
function singleLimit(r){return operators.includes(r[3])}
function sign(op){return op==='≤'?'<=':op==='≥'?'>=':op}
function printedRange(r){
 return singleLimit(r)?r[3]+' '+r[4]:r[3]+' – '+r[4]
}
function sameReference(a,b){
 if(singleLimit(a)!==singleLimit(b))return false
 return +a[4]===+b[4]&&(singleLimit(a)?sign(a[3])===sign(b[3]):+a[3]===+b[3])
}
function statusFor(r){
 const [,value,,low,high]=r
 const v=+value,h=+high
 if(!singleLimit(r))return v<+low?'Below':v>h?'Above':'Within'
 const op=sign(low)
 if(v===h)return op.length===1?'Outside':'Within'
 if(op.startsWith('<'))return v<h?'Within':'Above'
 return v>h?'Within':'Below'
}
const limitLabels={
 en:['less than','at most','greater than','at least'],
 kn:['ಕ್ಕಿಂತ ಕಡಿಮೆ','ಅಥವಾ ಕಡಿಮೆ','ಕ್ಕಿಂತ ಹೆಚ್ಚು','ಅಥವಾ ಹೆಚ್ಚು'],
 hi:['से कम','या कम','से अधिक','या अधिक']
}
function limitPhrase(r,lang){
 const [, ,u,op,threshold]=r
 const label=limitLabels[lang][operators.indexOf(sign(op))]
 return lang==='en'?label+' '+threshold+' '+u:threshold+' '+u+' '+label
}
function singleDescription(r,lang){
 const [name,value,unit]=r
 const result=value+' '+unit
 const limit=limitPhrase(r,lang)
 const state=statusFor(r)
 const statement=state==='Outside'?
 {en:'Your result equals the limit. The printed rule excludes that exact value.',kn:'ಫಲಿತಾಂಶವು ಮಿತಿಗೆ ಸಮನಾಗಿದೆ. ವರದಿಯ ನಿಯಮವು ಆ ಮೌಲ್ಯವನ್ನು ಒಳಗೊಂಡಿಲ್ಲ.',hi:'आपका नतीजा ठीक सीमा पर है। रिपोर्ट के नियम में यह मान शामिल नहीं है।'}:
 state==='Within'?
 {en:'This meets the printed limit.',kn:'ಇದು ವರದಿಯ ಮಿತಿಗೆ ಹೊಂದಿದೆ.',hi:'यह रिपोर्ट की सीमा के भीतर है।'}:
 {en:'This falls outside the printed limit.',kn:'ಇದು ವರದಿಯ ಮಿತಿಯಿಂದ ಹೊರಗಿದೆ.',hi:'यह रिपोर्ट की सीमा से बाहर है।'}
 return name+' · '+gloss(name,lang)+' '+({
  en:'Your result is '+result+'. The report specifies '+limit+'. ',
  kn:'ನಿಮ್ಮ ಫಲಿತಾಂಶ '+result+'. ವರದಿಯ ಮಿತಿ '+limit+'. ',
  hi:'आपका नतीजा '+result+' है। रिपोर्ट की सीमा '+limit+' है। '
 })[lang]+statement[lang]
}
const excludedText={en:'At excluded limit',kn:'ಮಿತಿಗೆ ಸಮ, ಹೊರಗೆ',hi:'सीमा पर, बाहर'}
function validate(rows){
 if(!rows.length||rows.length>30)throw Error('Use 1–30 results.')
 const seen=new Set()
 rows.forEach((r,i)=>{
 const [n,v,u,l,h]=r
 if(r.length!==5||!n||!u||n.length>40||u.length>16||r.some(x=>!x.trim()||/[?"|]/.test(x))||!(singleLimit(r)?[v,h]:[v,l,h]).every(x=>/^-?\d{1,9}(\.\d{1,6})?$/.test(x))||(!singleLimit(r)&&+l>=+h)||seen.has(key(r)))throw Error('Check row '+(i+1)+' for missing fields, duplicates or invalid limits.')
 seen.add(key(r))
 })
}
function parseCSV(text){
 const [header,...lines]=text.trim().split(/\r?\n/)
 if(header.toLowerCase()!=='test,value,unit,low,high')throw Error('Check the CSV header.')
 const rows=lines.map(l=>l.split(',').map(x=>x.trim()))
 validate(rows);return rows
}

// Give an explicit reason for rejecting an overlapping same-day reading.
// Numeric equality does not permit automatic unit conversion or replacement.
function visitConflicts(existing,incoming){
 const messages=[]
 for(const r of incoming){
  const matches=existing.filter(x=>canonical(x[0])===canonical(r[0]))
  if(!matches.length)continue
  const old=matches.find(x=>key(x)===key(r))||matches[0]
  const why=old[2]!==r[2]?'Different units':+old[1]!==+r[1]?'Different results':!sameReference(old,r)?'Different reference limits':'Repeated result'
  const label=x=>x[0]+' '+x[1]+' '+x[2]+' ('+printedRange(x)+')'
  messages.push(why+' · Saved '+label(old)+' · Incoming '+label(r))
 }
 return messages
}
