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
const labFields=/^(-?\d+(?:\.\d+)?)\s+(?:[HL]\s+)?([a-zµμ%][a-z0-9µμ/%^.*-]{0,15})\s+(-?\d+(?:\.\d+)?)\s*(?:-|–|—|to)\s*(-?\d+(?:\.\d+)?)(?:\s+(NORMAL|HIGH|LOW|H|L))?$/i
const code=/^ICD[- ]?10\s*:\s*[A-Z]\d[A-Z0-9](?:\.[A-Z0-9]{1,4})?(?:\s+|$)/i
function codedRow(lines,i){
 const name=lines[i]
 if(!/^[a-z][a-z0-9 ()/.,+%-]{0,39}$/i.test(name)||!code.test(lines[i+1]||''))return
 let data=lines[i+1].replace(code,'')
 for(let j=i+1;j<lines.length&&j<=i+4;j++){
  if(j>i+1)data=(data+' '+lines[j]).trim()
  if(data.length>110)break
  const match=data.match(labFields)
  if(match)return {row:[name,...match.slice(1,5)],end:j}
 }
}
export function parsePages(pages){
 let kind='',rows=[],partial=false
 for(const page of pages){
  let schema='',found=0
  const lines=page.map(cells=>cells.join(' ').trim().replace(/\s+/g,' '))
  for(let i=0;i<lines.length;i++){
   const cells=page[i],line=lines[i]
   let type=''
   if(/^(test|parameter|investigation)( name)? (result|value) units? (reference|normal|biological)/i.test(line))type='lab'
   if(/^(medicine|drug)( name)? strength (directions|instructions) duration$/i.test(line))type='rx'
   if(type){
    if(kind&&type!==kind)throw Error('Separate lab reports and prescriptions before importing.')
    schema=kind=type;continue
   }
   const coded=codedRow(lines,i)
   if(coded){
    if(kind==='rx')throw Error('Separate lab reports and prescriptions before importing.')
    kind=schema='lab'
    rows.push(coded.row);found++;i=coded.end
    partial=true
    continue
   }
   if(!schema||/^Fictional document for software testing/.test(line))continue
   if(schema==='rx'&&cells.length===4&&cells.every(c=>c.length<=100)){
    rows.push(cells);found++
   }else if(schema==='lab'){
    const match=line.match(/^([^<>?]{1,40}?)\s+(-?\d+(?:\.\d+)?)\s+(?:[HL]\s+)?([^\s]{1,16})\s+(-?\d+(?:\.\d+)?)\s*(?:-|–|—|to)\s*(-?\d+(?:\.\d+)?)(?:\s+(?:NORMAL|HIGH|LOW|H|L))?$/i)
    if(match){rows.push(match.slice(1));found++}else partial=true
   }else partial=true
  }
  if(!found)partial=true
 }
 if(!rows.length)throw Error('No supported table found. Use cloud extraction or enter values manually.')
 if(rows.length>30)throw Error('Split reports over 30 rows before review.')
 return {kind,rows,partial}
}
export async function readFile(file,lib){
 const task=lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,stopAtErrors:true})
 try{
  const pdf=await task.promise
  if(pdf.numPages>8)throw Error('Choose a PDF with up to eight pages.')
  const pages=[]
  for(let i=1;i<=pdf.numPages;i++){
   const page=await pdf.getPage(i)
   pages.push(linesOf((await page.getTextContent()).items))
   page.cleanup()
  }
  return parsePages(pages)
 }finally{await task.destroy()}
}
