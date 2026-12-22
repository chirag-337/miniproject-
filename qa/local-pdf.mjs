import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {readFile,parsePages} from '../reader.mjs'
const pdf=await import(createRequire(import.meta.url).resolve('pdfjs-dist/legacy/build/pdf.mjs'))
const data=JSON.parse(readFileSync('app/fixtures.js','utf8').match(/const fictionalPDFs=(.+)/)[1])
const parse=kind=>readFile(new Blob([Buffer.from(data[kind],'base64')]),pdf)
const lab=await parse('lab')
assert.deepEqual(lab.rows,[['Haemoglobin','11.2','g/dL','12','16'],['Platelets','245','10^9/L','150','450'],['White blood cells','12','10^9/L','4','11'],['Sodium','139','mmol/L','135','145']])
const rx=await parse('rx')
assert.equal(rx.kind,'rx')
assert.deepEqual(rx.rows,[['Fictional Alpha','?','?','3 days'],['Fictional Beta','?','?','?']])
assert.throws(()=>parsePages([[['not a table']]]))
assert.throws(()=>parsePages([[['Test Result Unit Reference range'],['Medicine Strength Directions Duration']]]))
assert.equal(parsePages([[['Test Result Unit Reference range'],['Hb 11 g/dL 12-16'],['Glucose <5 ?']]]).partial,true)
console.log('Both fictional PDFs matched exactly. Mixed and unsupported layouts rejected.')
