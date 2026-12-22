'use strict'
// Account state, validated recovery, offline mode and explicit saves.
let account=null,settings=null,busy=false,fromUpload=false,owner=null
function expire(){
 $('sharedList').replaceChildren();$('myCode').value='';account=null;$('identity').textContent='Guest'
 $('signed').hidden=true;$('login').hidden=false
 $('authHint').hidden=false;$('read').hidden=true
 message('Session expired. Sign in again with the same account.')
}
$('cloudLogin').onclick=()=>{fromUpload=true;page('accountPage');$('email').focus()}
function checkedVisit({date,rows,kind,partial,corrected,notes=[],tasks=[],meds=[]}){
 const iso=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&new Date(d).toISOString().slice(0,10)===d
 if(!iso(date)||!Array.isArray(rows)||!rows.every(r=>Array.isArray(r)&&r.every(v=>typeof v==='string')))throw Error('Invalid lab data.')
 const standalone=kind==='prescription-plan'
 if(standalone){
  if(JSON.stringify(rows)!=='[["prescription-plan"]]')throw Error('Invalid prescription plan.')
 }else validate(rows)
 function items(list,task){
 if(!Array.isArray(list)||list.length>100)throw Error('Invalid list.')
 return list.map(({text,day,done,answer})=>{
 if(typeof text!=='string'||!text.trim()||text.length>(task?100:240)||typeof done!=='boolean'||(task?(!iso(day)||day<date):day!==''))throw Error('Invalid notebook entry.')
 if(answer!==undefined&&(task||typeof answer!=='string'||answer.length>500))throw Error('Invalid answer.')
 return {text,day,done,...(answer?{answer}:{})}
 })
 }
 return {date,rows,...(standalone?{kind,rx:true}:{}),...(corrected===true?{corrected:true}:{}),...(partial===true?{partial:true}:{}),notes:items(notes,false),tasks:items(tasks,true),meds:checkedMeds(meds,date)}
}
function snapshot(){
 if(!imported.includes(current)||current.rx&&!planOnly(current))throw Error('Open an imported visit first. Samples cannot be saved.')
 return checkedVisit(current)
}
function message(text){$('cloudMessage').textContent=text;if(account)$('identity').textContent='Account'}
$('backup').onclick=()=>{
 try{const v=snapshot();download(JSON.stringify(v),'application/json','visit-'+v.date+'.json')}
 catch(e){message(e.message)}
}
function networkState(){
 $('offlineNotice').hidden=window.navigator?.onLine!==false
}
window.addEventListener?.('online',networkState)
window.addEventListener?.('offline',networkState)
networkState()
const workers=window.navigator?.serviceWorker
const offlinePrefix='meditalk-static-'
function offlineMessage(text,installed){
 $('offlineStatus').textContent=text
 $('removeOffline').hidden=!installed
 $('installOffline').textContent=installed?'Update offline files':'Enable offline mode'
}
async function offlineReady(){
 if(!workers||!window.caches)return false
 const reg=await workers.getRegistration('/')
 if(!reg?.active?.scriptURL.endsWith('/offline-worker.js'))return false
 const keys=await caches.keys()
 return keys.some(k=>k.startsWith(offlinePrefix))&&!!await caches.match('/')
}
if(!workers||!window.caches){
 $('installOffline').disabled=true
 offlineMessage('Offline mode needs a supported browser and a secure connection.',false)
}else offlineReady().then(ready=>{
 if(ready)offlineMessage('Offline files are available. Open this site in this browser to use them.',true)
}).catch(()=>offlineMessage('Could not check browser storage.',false))
$('installOffline').onclick=async()=>{
 $('installOffline').disabled=true;$('removeOffline').disabled=true
 $('offlineStatus').textContent='Downloading the app, PDF tools and English reader…'
 try{
  if(window.navigator.onLine===false)throw Error()
  const reg=await workers.register('/offline-worker.js',{scope:'/',updateViaCache:'none'})
  if(reg.active&&!reg.installing)await reg.update()
  const pending=reg.installing||reg.waiting
  if(pending)await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>finish(false),90000)
   function finish(ok){clearTimeout(timer);pending.removeEventListener('statechange',check);ok?resolve():reject(Error())}
   function check(){
    if(pending.state==='activated')finish(true)
    if(pending.state==='redundant')finish(false)
   }
   pending.addEventListener('statechange',check)
   check()
  })
  if(!await offlineReady())throw Error()
  offlineMessage('Offline files are available. Back up your visits before closing this tab.',true)
 }catch{
  const prior=await offlineReady().catch(()=>false)
  offlineMessage(prior?'Update failed. Earlier offline files are still available.':'Could not download offline files. Check your connection and browser storage.',prior)
 }finally{$('installOffline').disabled=false;$('removeOffline').disabled=false}
}
$('removeOffline').onclick=async()=>{
 try{
  const reg=await workers.getRegistration('/')
  if(reg?.active?.scriptURL.endsWith('/offline-worker.js'))await reg.unregister()
  const keys=await caches.keys()
  await Promise.all(keys.filter(k=>k.startsWith(offlinePrefix)).map(k=>caches.delete(k)))
  offlineMessage('Offline files removed. Your open visit is unchanged.',false)
 }catch{offlineMessage('Could not remove all offline files. Check browser storage.',true)}
}
const maxBackupBytes=10*1024*1024
function restoredVisits(data,existing){
 const items=data?.format==='meditalk-visits-v1'?data.visits:[data]
 if(!Array.isArray(items)||!items.length||items.length>200)throw Error('Invalid backup')
 const dates=new Set(existing.map(v=>v.date))
 const visits=items.map(item=>{
  const visit=checkedVisit(item)
  if(dates.has(visit.date))throw Error('Duplicate date')
  dates.add(visit.date)
  return {...visit,dirty:true}
 })
 return visits.sort((a,b)=>b.date.localeCompare(a.date))
}
$('backupAll').onclick=()=>{
 try{
  if(!imported.length)throw Error('Start a visit first. Samples are excluded.')
  const text=JSON.stringify({format:'meditalk-visits-v1',visits:imported.map(checkedVisit)})
  if(imported.length>200||new Blob([text]).size>maxBackupBytes)throw Error('Full backup exceeds 200 visits or 10 MB. Download individual visits.')
  download(text,'application/json','meditalk-history.json')
  message('Backup requested for '+imported.length+' visits. Check your downloads before leaving.')
 }catch(e){message(e.message)}
}
$('restore').onchange=async()=>{
 try{
  const file=$('restore').files[0];if(!file)return
  if(file.size>maxBackupBytes)throw Error()
  const data=JSON.parse(await file.text())
  if(recording||busy){message('Stop recording or wait for sync.');return}
  const visits=restoredVisits(data,imported)
  imported.push(...visits);show(visits[0]);page('accountPage')
  message('Restored locally · '+visits.length+' visits. All original files stay separate.')
 }catch(e){message(e.message==='Duplicate date'?'A report date is repeated. Nothing imported. Restore in an empty session.':'Invalid backup or file over 10 MB. Nothing imported.')}
 finally{$('restore').value=''}
}
async function request(path,method='GET',payload,token){
 const headers={apikey:settings.key,'Content-Type':'application/json'}
 if(token)headers.Authorization='Bearer '+token
 if(method==='PATCH'||path.startsWith('/rest/')&&method==='POST')headers.Prefer='return=representation'
 const response=await fetch(settings.url+path,{method,headers,body:JSON.stringify(payload),cache:'no-store',signal:AbortSignal.timeout(18000)})
 if(response.status===401&&token)expire()
 if(response.status===429)throw Error('Too many requests. Wait a few minutes before trying again.')
 if(!response.ok&&path.includes('/signup'))throw Error('Registration failed. Check your email format and use a stronger password. If registered, try signing in.')
 if(!response.ok)throw Error(response.status===400&&path.includes('token?')?'Check your email, password and email confirmation.':response.status===409?'A visit already exists on that date. Back up and reload.':response.status===401?'Session expired. Back up unsaved visits and sign in again.':'Request failed. Check credentials, verification and project settings.')
 return response.status===204?null:response.json()
}
function mergeVisits(saved,local){
 const dates=new Set(local.map(v=>v.date))
 const clean=saved.map(({report,visit_date,revision})=>{
 const v=checkedVisit({...report,date:visit_date})
 if(dates.has(v.date))throw Error('A local and a saved visit share a date. Download a local backup, then reload and sign in.')
 if(typeof revision!=='string'||!/^([a-f0-9-]{36})$/i.test(revision))throw Error('Missing visit version.')
 dates.add(v.date);return {...v,revision}
 })
 return clean
}
async function sync(fn){
 if(busy||recording)return
 busy=true;message('Connecting…')
 try{await fn()}catch(e){message(e.message)}finally{busy=false}
}
$('login').onsubmit=e=>{
 e.preventDefault()
 const signup=e.submitter===$('join')
 const credentials={email:$('email').value.trim(),password:$('password').value}
 $('password').value=''
 sync(async()=>{
 if(!settings){
 const conf=await fetch('/api/config',{cache:'no-store'}).catch(()=>null)
 if(!conf?.ok||!conf.headers.get('content-type')?.includes('application/json'))throw Error('Cloud not configured on this host. Offline backup is available.')
 settings=await conf.json()
 }
 const session=await request(signup?'/auth/v1/signup?redirect_to='+encodeURIComponent(location.origin):'/auth/v1/token?grant_type=password','POST',credentials)
 if(!session.access_token){message('Check your email for confirmation. After confirming, return here and sign in.');return}
 if(owner&&owner!==session.user?.id)throw Error('Clear this session before switching accounts.')
 const saved=await request('/rest/v1/meditalk_visits?select=visit_date,report,revision&order=visit_date.desc','GET',undefined,session.access_token)
 const visits=mergeVisits(owner?saved.filter(v=>!imported.some(x=>x.date===v.visit_date)):saved,imported)
 if(recording)throw Error('Stop recording and sign in again.')
 account=session.access_token;owner=session.user?.id;imported.push(...visits)
 $('read').hidden=false;$('authHint').hidden=true
 $('myCode').value=owner||''; $('signed').hidden=false;$('login').hidden=true
 show(current.sample?(visits[0]||current):current);page(fromUpload?'upload':'accountPage');if(fromUpload){uploadMode('cloud');fromUpload=false;$('status').textContent='Signed in. Check the report date and selected file before sending.'}message('Signed in · '+visits.length+' saved visits loaded. Save each visit after changes.')
 })
}
$('saveVisit').onclick=()=>sync(async()=>{
 const v=snapshot(),target=current
 const savedJSON=JSON.stringify(v)
 const {date,...report}=v
 const base='/rest/v1/meditalk_visits'
 const result=target.revision?
 await request(base+'?visit_date=eq.'+date+'&revision=eq.'+target.revision,'PATCH',{report,revision:crypto.randomUUID()},account):
 await request(base,'POST',{visit_date:date,report},account)
 if(result.length!==1)throw Error('Version conflict. Back up local changes before reloading.')
 target.revision=result[0].revision
 target.dirty=JSON.stringify(checkedVisit(target))!==savedJSON
 if(current===target)dirty(false)
 message('Saved snapshot for '+date+'. Save again after edits.')
})
$('exit').onclick=async()=>{
 if(busy||!confirm('Sign out and discard unsaved session changes?'))return
 busy=true
 try{await request('/auth/v1/logout?scope=local','POST',undefined,account)}
 catch{alert('Server sign-out failed. Clearing this tab only.')}
 finally{account=null;leaving=true;location.reload()}
}
