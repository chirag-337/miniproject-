'use strict'
// Shared tab state and fictional data. UI functions are called only after startup.
const $=id=>document.getElementById(id),ctx=$('screen').getContext('2d')
const examples=[
 {date:'2026-05-10',sample:true,rows:[['Haemoglobin','11.2','g/dL','12','16'],['Platelets','245','10^9/L','150','450'],['White blood cells','12','10^9/L','4','11']]},
 {date:'2026-02-10',sample:true,rows:[['Haemoglobin','12.1','g/dL','12','16'],['Platelets','230','10^9/L','150','450'],['White blood cells','8','10^9/L','4','11']]},
 {date:'2026-05-11',sample:true,rx:true,rows:[['Demo A','Example only','Morning reminder','3 days'],['Demo B','Example only','Evening reminder','2 days']]}]
const imported=[]
let current,previous,draft,frame,playing=false,recording=false,voice,active=-1
const canExport=!!$('screen').captureStream&&window.MediaRecorder?.isTypeSupported('video/webm')
