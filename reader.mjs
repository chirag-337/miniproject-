// Preserve printed numbers. Only accept a narrow set of column layouts.
export function linesOf(items){
 const lines=[]
 for(const item of items){
  if(!item.str?.trim())continue
  const [,b,c,,x,y]=item.transform
  if(Math.abs(b)>0.01||Math.abs(c)>0.01)continue
  let line=lines.find(l=>Math.abs(y-l.y)<2)
  if(!line){line={y,cells:[]};lines.push(line)}
  line.cells.push({x,s:item.str.trim()})
 }
 return lines.sort((a,b)=>b.y-a.y).map(l=>l.cells.sort((a,b)=>a.x-b.x).map(c=>c.s))
}
// A lab may print the name above an ICD code and wrap the remaining columns.
// Never search past a different name, method, page boundary or missing value.
// Identify column order from the header. Never sort numeric fields by value.
function labHeader(text){
 const header=text.toLowerCase().replace(/[|:]/g,' ').replace(/\s+/g,' ').trim()
 const rest=header.replace(/^(?:test|parameter|investigation|analyte|examination|description)(?: name)? (?:observed value|observed result|test result|results?|value|reading) /,'')
 if(header===rest)return ''
 const unit='units?'
 const ref='(?:(?:bio\\.?|biological|normal) )?(?:ref\\.?|reference|normal|biological)(?: (?:interval|range|limits?|values?))?'
 if(new RegExp('^'+unit+' '+ref+'(?: |$)').test(rest))return 'forward'
 if(new RegExp('^'+ref+' '+unit+'(?: |$)').test(rest))return 'reverse'
 return ''
}
const number=('-?\\d+(?:\\.\\d+)?')
const unit=('[a-zA-Zµμ%/][a-zA-Z0-9µμ/%^.*⁹³-]{0,15}|10(?:\\^?\\d{1,2}|[⁹³])/[a-zA-Zµμ]{1,3}')
const ref='(?:('+number+')\\s*(?:-|–|—|−|to)\\s*('+number+')|(<=|>=|<|>|≤|≥)\\s*('+number+'))'
const start='^('+number+')\\s+(?:(?:HIGH|LOW|H|L|↑|↓)\\s+)?'
const end='(?:\\s+(?:NORMAL|HIGH|LOW|H|L|↑|↓))?$'
const forward=new RegExp(start+'('+unit+')\\s+'+ref+end,'i')
const reverse=new RegExp(start+ref+'\\s+('+unit+')'+end,'i')
function readFields(data,order){
 const opposite=order==='reverse'
 const m=data.match(opposite?reverse:forward)
 if(!m)return
 const i=opposite?2:3
 return [m[1],opposite?m[6]:m[2],m[i]??m[i+2],m[i+1]??m[i+3]]
}
function readLabLine(text,order){
 const line=text.replace(/\s*\|\s*/g,' ').trim()
 // A new result starts with a separate numeric token. Do not remove a
 // comparator or a question mark from an uncertain measurement.
 const match=line.match(/^([^<>≤≥?|]{1,40}?)\s+(-?\d+(?:\.\d+)?\s+.+)$/)
 if(!match||!/[a-z]/i.test(match[1])||/^(?:method|date|page|icd[- ]?10)[: ]/i.test(match[1]))return
 const fields=readFields(match[2],order)
 if(fields)return [match[1],...fields]
}
const code=/^ICD[- ]?10\s*:\s*[A-Z]\d[A-Z0-9](?:\.[A-Z0-9]{1,4})?(?:\s+|$)/i
function codedRow(lines,i,order){
 const name=lines[i]
 if(!/^[a-z][a-z0-9 ()/.,+%-]{0,39}$/i.test(name)||!code.test(lines[i+1]||''))return
 let data=lines[i+1].replace(code,'')
 for(let j=i+1;j<lines.length&&j<=i+4;j++){
  if(j>i+1)data=(data+' '+lines[j]).trim()
  if(data.length>110)break
  const match=readFields(data,order)
  if(match)return {row:[name,...match],end:j}
 }
}
// Positional mapping only when the heading names identify a complete schema.
function rxCells(cells){
 const raw=cells.join(' ')
 if(raw.includes('|')&&raw.includes('\t'))return []
 return (raw.includes('|')?raw.split('|'):raw.includes('\t')?raw.split('\t'):cells).map(v=>v.trim())
}
function rxColumns(cells,line){
 const columns=rxCells(cells).map(value=>value.toLowerCase().replace(/\s+/g,' ')
  .replace(/^(medicine|drug|medication)( name)?$/,'medicine')
  .replace(/^instructions$/,'directions').replace(/^frequency of use$/,'frequency')
  .replace(/^time of day$/,'timing').replace(/^duration of treatment$/,'duration'))
 const layout=columns.slice().sort().join(' ')
 if(['directions duration medicine strength','dose duration frequency medicine strength','dose duration frequency medicine strength timing'].includes(layout))return columns
 if(/[|\t]/.test(cells.join(' ')))return null
 const match=line.match(/^(?:medicine|medication|drug)(?: name)? strength (directions|instructions|dose frequency(?: timing)?) duration$/i)
 return match?['medicine','strength',...match[1].toLowerCase().replace('instructions','directions').split(' '),'duration']:null
}
function rxRecord(cells,columns){
 const values=rxCells(cells).map(v=>v||'?')
 if(values.length!==columns.length||values.some(v=>v.length>100))return null
 const fields=Object.fromEntries(columns.map((name,i)=>[name,values[i]]))
 if(fields.medicine==='?'||/^(medicine|medication|drug)( name)?$/i.test(fields.medicine))return null
 const directions=fields.directions||['dose','frequency','timing'].filter(k=>fields[k]).map(k=>k[0].toUpperCase()+k.slice(1)+' · '+fields[k]).join(' / ')
 return [fields.medicine,fields.strength,directions,fields.duration]
}
export function parsePages(pages){
 let kind='',rows=[],partial=false
 const evidence=[],skipped=[]
 for(const [pageIndex,page] of pages.entries()){
  let schema='',found=0,order='forward',columns=null
  const lines=page.map(cells=>cells.join(' ').trim().replace(/\s+/g,' '))
  for(let i=0;i<lines.length;i++){
   const cells=page[i],line=lines[i]
   const record=(row,end=i)=>{
    rows.push(row);found++
    evidence.push({page:pageIndex+1,line:i+1,excerpt:lines.slice(i,end+1).join(' ').slice(0,400)})
   }
   let type=''
   const heading=labHeader(line)
   if(heading){type='lab';order=heading}
   const layout=rxColumns(cells,line)
   if(layout){type='rx';columns=layout}
   else if(schema==='rx'&&rxCells(cells).some(v=>/^strength$/i.test(v))&&rxCells(cells).some(v=>/^(?:(?:medicine|medication|drug)(?: name)?|duration|frequency)$/i.test(v))){
    columns=null;partial=true;skipped.push({page:pageIndex+1,line:i+1});continue
   }
   if(type){
    if(kind&&type!==kind)throw Error('Separate lab reports and prescriptions before importing.')
    schema=kind=type;continue
   }
   const coded=codedRow(lines,i,order)
   if(coded){
    if(kind==='rx')throw Error('Separate lab reports and prescriptions before importing.')
    kind=schema='lab'
    record(coded.row,coded.end);i=coded.end
    partial=true
    continue
   }
   if(!schema||/^Fictional document for software testing/.test(line))continue
   if(schema==='rx'){
    const row=columns&&rxRecord(cells,columns)
    if(!row){partial=true;skipped.push({page:pageIndex+1,line:i+1});continue}
    record(row)
   }else if(schema==='lab'){
    const row=readLabLine(line,order)
    if(row){record(row)}else partial=true
   }else partial=true
  }
  if(!found)partial=true
 }
 if(!rows.length)throw Error('No supported table found. Use cloud extraction or enter values manually.')
 if(rows.length>30)throw Error('Split reports over 30 rows before review.')
 return {kind,rows,partial,evidence,skipped}
}
// These are accepted spellings for OCR, not medical ranges or conversions.
// Require the reviewer to retype other units, even if two OCR reads agree.
const printedUnits=new Set((
 '% g/dL g/dl g/L mg/dL mg/dl mg/L mg/l ng/mL ng/ml pg/mL pg/ml pg fL '+
 'mmol/L mmol/l mmol/dL mEq/L mEq/l U/L IU/L U/mL mIU/L mIU/mL μIU/mL µIU/mL '+
 'µmol/L μmol/L umol/L µg/dL μg/dL ug/dL µg/L μg/L ng/dL nmol/L pmol/L '+
 '10^9/L 10^12/L 10^3/µL 10^6/µL /µL /μL /mm3 cells/mm3 cells/µL mm/hr sec s'
).trim().split(/\s+/))
// Agreement is a check for inconsistent OCR, never proof of accuracy.
export function compareReads(first,second){
 if(first.kind==='rx'){
  const same=second?.kind==='rx'&&second.rows.length===first.rows.length
  const rows=first.rows.map((r,i)=>same&&r[0]===second.rows[i][0]?r.map((x,j)=>second.rows[i][j]===x?x:'?'):['?','?','?','?'])
  return {...first,rows,partial:true,conflict:rows.some(r=>r.includes('?'))}
 }
 if(first.kind!=='lab')return first
 const rows=first.rows.map(row=>{
  const matches=second?.kind==='lab'?second.rows.filter(other=>other[0]===row[0]):[]
  const other=matches.length===1?matches[0]:[]
  const checked=row.map((cell,i)=>i===0||cell===other[i]?cell:'')
  if(!printedUnits.has(checked[2]))checked[2]=''
  // A reading such as 04 may have lost a decimal. Treat its paired
  // interval as uncertain too. Never insert an inferred decimal.
  if(/^-?0\d/.test(checked[1]))checked[1]=''
  if(!checked[3]||!checked[4]||checked.slice(3).some(x=>/^-?0\d/.test(x)))checked[3]=checked[4]=''
  return checked
 })
 return {...first,rows,conflict:rows.some(r=>r.includes(''))}
}
export async function readFile(file,lib,update=()=>{},signal){
 let ocr
 const task=lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,stopAtErrors:true})
 try{
  const pdf=await task.promise
  if(pdf.numPages>8)throw Error('Choose a PDF with up to eight pages.')
  const pages=[],checks=[],scans=[]
  for(let i=1;i<=pdf.numPages;i++){
   signal?.throwIfAborted()
   update('Reading PDF page '+i+' of '+pdf.numPages)
   const page=await pdf.getPage(i)
   try{
    const lines=linesOf((await page.getTextContent()).items)
    if(lines.length){pages.push(lines);checks.push(lines);continue}
    const progress=text=>update('Page '+i+' of '+pdf.numPages+' · '+text)
    progress('Reading scanned page on this device…')
    ocr??=(await import('./photo.mjs')).ocrSession(signal)
    const base=page.getViewport({scale:1})
    for(const size of [2200,2600]){
     const viewport=page.getViewport({scale:size/Math.max(base.width,base.height)})
     const canvas=document.createElement('canvas')
     canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height)
     await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise
     const raw=(await ocr.read(canvas,t=>progress((size===2200?'1/2 · ':'2/2 · ')+t))).trim()
     canvas.width=0
     if(size===2200)scans.push('Page '+i+'\n'+raw)
     const target=size===2200?pages:checks
     target.push(raw.split(/\r?\n/).map(t=>t.trim()).filter(Boolean).map(t=>[t]))
    }
   }finally{page.cleanup()}
  }
  if(!scans.length){
   try{return parsePages(pages)}
   catch(err){
    if(!err.message.startsWith('No supported table'))throw err
    const raw=pages.map((lines,i)=>'Page '+(i+1)+'\n'+lines.map(c=>c.join(' ')).join('\n')).join('\n\n')
    return {kind:'text',rows:[],raw:raw.length>16000?raw.slice(0,16000)+'\n[Excerpt only. Check the original.]':raw}
   }
  }
  const meta={ocr:true,partial:true,raw:scans.join('\n\n').slice(0,16000)}
  try{
   const first=parsePages(pages)
   let second
   try{second=parsePages(checks)}catch(error){
    if(!error.message.startsWith('No supported table'))throw error
   }
   if(second&&first.kind!==second.kind)throw Error('Separate lab reports and prescriptions before importing.')
   return {...compareReads(first,second),...meta}
  }
  catch(err){
   if(!err.message.startsWith('No supported table'))throw err
   return {kind:'text',rows:[],...meta}
  }
 }finally{ocr?.close();await task.destroy()}
}
