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
export function parsePages(pages){
 let kind='',rows=[],partial=false
 for(const page of pages){
  let schema='',found=0
  for(const cells of page){
   const line=cells.join(' ').trim().replace(/\s+/g,' ')
   let type=''
   if(/^(test|parameter|investigation)( name)? (result|value) units? (reference|normal|biological)/i.test(line))type='lab'
   if(/^(medicine|drug)( name)? strength (directions|instructions) duration$/i.test(line))type='rx'
   if(type){
    if(kind&&type!==kind)throw Error('Separate lab reports and prescriptions before importing.')
    schema=kind=type;continue
   }
   if(!schema||/^Fictional document for software testing/.test(line))continue
   if(schema==='rx'&&cells.length===4&&cells.every(c=>c.length<=100)){
    rows.push(cells);found++
   }else if(schema==='lab'){
    const match=line.match(/^([^<>?]{1,40}?)\s+(-?\d+(?:\.\d+)?)\s+(?:[HL]\s+)?([^\s]{1,16})\s+(-?\d+(?:\.\d+)?)\s*(?:-|–|—|to)\s*(-?\d+(?:\.\d+)?)$/i)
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
