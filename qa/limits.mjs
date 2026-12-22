// Deterministic generated inputs. Includes text-layout and boundary checks.
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import {parsePages,linesOf} from '../reader.mjs'
const rules=vm.runInNewContext(readFileSync('app/reports.js','utf8')+'\n;({statusFor,validate,sameReference})')
const samples=['0','0.001','7.120','500','12.00','-4','-1.5','10','100.5']
const units=['mg/dL','g/L','mmol/L','10^9/L','%']
const headings=['Test Result Unit Reference range','Parameter Value Normal range Units','Investigation Observed value Unit Biological Reference interval']
let count=0
for(const h of headings){
 const reversed=h===headings[1]
 for(const op of ['<','>','<=','>=','≤','≥']){
  for(const value of samples){
   for(const limit of samples){
    const u=units[count%units.length]
    const ref=op+(count%2?' ':'')+limit
    const text='Marker '+value+' '+(reversed?ref+' '+u:u+' '+ref)
    const result=parsePages([[[h],[text]]])
    const row=['Marker',value,u,op,limit]
    assert.deepEqual(result.rows,[row])
    rules.validate(result.rows)
    const a=Number(value),b=Number(limit)
    const accepted={'<':a<b,'>':a>b,'<=':a<=b,'>=':a>=b,'≤':a<=b,'≥':a>=b}[op]
    const label=accepted?'Within':a<b?'Below':a>b?'Above':'Outside'
    assert.equal(rules.statusFor(row),label)
    count++
   }
  }
 }
 for(const splitter of [' - ','-',' — ',' to ',' – ']){
  for(const value of samples){
   const range='-1.5'+splitter+'10'
   const text='Marker '+value+' '+(reversed?range+' U':'U '+range)
   const result=parsePages([[[h],[text]]])
   assert.deepEqual(result.rows,[['Marker',value,'U','-1.5','10']])
   assert.equal(rules.statusFor(result.rows[0]),+value < -1.5?'Below':+value>10?'Above':'Within')
   count++
  }
 }
}
const lines=linesOf([
 {str:'mg/dL',transform:[1,0,0,1,200,450]},
 {str:'Test',transform:[1,0,0,1,10,500]},
 {str:'Test result unit reference range',transform:[1,0,0,1,10,470]},
 {str:'1.1',transform:[1,0,0,1,100,451]},
 {str:'Creatinine',transform:[1,0,0,1,10,450]},
 {str:'0.7 - 1.3',transform:[1,0,0,1,400,450]},
 {str:'rotated watermark',transform:[1,0.35,0,1,10,448]}
])
assert.deepEqual(parsePages([lines]).rows,[['Creatinine','1.1','mg/dL','0.7','1.3']])
for(const bad of ['Test A 2 U 5','Marker < 2 U 1-4','Marker 2? U 1-4','Marker 2 U >','Marker 2 U 1 or 2','Marker 1 2 U 1-2','Marker 0,4 U 1-2','Marker 0.4 U 1-2 previous 1.4','Marker 2 U 1-4 LOW HIGH']){
 assert.throws(()=>parsePages([[[headings[0]],[bad]]]),/No supported table/)
}
console.log(count+' generated lab rows, shuffled coordinates, and malformed row checks passed')
