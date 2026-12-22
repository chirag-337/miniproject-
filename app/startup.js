'use strict'
// Start only after the state, handlers and display functions are available.
window.addEventListener?.('beforeunload',e=>{if(imported.some(v=>v.dirty)&&!leaving){e.preventDefault();e.returnValue=true}})
show(examples[0])
page('welcome')
if(window.location?.hash?.includes('error=')){
 history.replaceState(null,'',location.pathname)
 page('accountPage');message('The confirmation link failed or expired. Try signing in if you already confirmed.')
}else if(window.location?.hash?.includes('access_token=')){
 history.replaceState(null,'',location.pathname)
 page('accountPage');message('Email link received. Sign in with your password.')
}
