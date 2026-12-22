'use strict'
const sharePath='/rest/v1/meditalk_shares'
$('previewShare').onclick=()=>{
 const body=handoutText(current,{results:$('includeResults').checked,tasks:$('includeTasks').checked,meds:$('includeMeds').checked})
 if(!body){$('shareStatus').textContent='Choose at least one category containing details.';return}
 briefStart('Caregiver preview')
 briefNode('p',body,'handoutBody')
 if(!account||current.sample){
  briefNode('p','For account sharing, sign in and open an imported visit. You can still download your selection.')
  return
 }
 briefNode('p','Share this exact snapshot for seven days. The recipient can copy it. You can revoke future access from Account. Changes to this visit will not update the snapshot.')
 const label=briefNode('label','Recipient account ID')
 const input=document.createElement('input')
 input.id='recipientCode';input.autocomplete='off';label.append(input)
 const status=briefNode('p','')
 status.setAttribute('role','status')
 const send=briefButton('Share for 7 days',async()=>{
  const recipient=input.value.trim().toLowerCase()
  if(!account||recipient===owner||!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(recipient)){
   status.textContent='Enter another signed-in user’s account ID.';return
  }
  if(!confirm('Share the displayed fictional details with '+recipient+' for seven days?'))return
  send.disabled=true;input.disabled=true
  try{
   await request(sharePath,'POST',{recipient,body},account)
   status.textContent='Shared. Use Account → Refresh handouts to manage access.'
   $('shareStatus').textContent=status.textContent
  }catch{
   status.textContent='Sharing could not be confirmed. Refresh handouts before retrying. Check the recipient ID and sign-in.'
  }
 })
}
async function loadShares(){
 $('sharedList').replaceChildren()
 const rows=await request(sharePath+'?select=id,sender,recipient,body,expires&order=expires.desc','GET',undefined,account)
 for(const row of rows){
  const mine=row.sender===owner
  const box=add('sharedList','details','','shareItem')
  const header=document.createElement('summary')
  header.textContent=(mine?'To '+row.recipient:'From '+row.sender)+' · '+(Date.parse(row.expires)<=Date.now()?'Expired ':'Expires ')+new Date(row.expires).toLocaleString()
  const body=document.createElement('p')
  body.className='handoutBody';body.textContent=row.body
  box.append(header,body)
  if(mine){
   const revoke=document.createElement('button')
   revoke.textContent='Revoke and delete'
   revoke.onclick=()=>sync(async()=>{
    if(!confirm('Delete this shared copy? This cannot remove copies already viewed or saved.')){message('No changes made.');return}
    await request(sharePath+'?id=eq.'+encodeURIComponent(row.id),'DELETE',undefined,account)
    box.remove();message('Shared copy removed.')
   })
   box.append(revoke)
  }
 }
 message(rows.length?'Fictional handouts · Shared text is unverified. Refresh to check access.':'No handouts found.')
}
$('refreshShares').onclick=()=>sync(loadShares)
