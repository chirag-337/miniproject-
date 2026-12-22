import {extract} from '../lib/extract.mjs'

export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 const fail=(status,error)=>res.status(status).json({error})
 if(req.method!=='POST')return fail(405,'POST required')
 const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:apikey,GEMINI_API_KEY:key,GEMINI_MODEL:model}=process.env
 const authorization=req.headers.authorization
 if(typeof authorization!=='string'||!/^Bearer [A-Za-z0-9._-]{12,8192}$/.test(authorization))return fail(401,'Sign in to use the cloud reader.')
 if(!key?.trim()||!model||!/^[a-z0-9.-]+$/.test(model)||!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url)||!apikey?.startsWith('sb_publishable_'))return fail(503,'Cloud reader unavailable. Use the on-device reader.')
 const {mime,data}=req.body||{}
 const formats={'application/pdf':'JVBERi0','image/png':'iVBORw0KGgo','image/jpeg':'/9j/'}
 if(!Object.hasOwn(formats,mime)||typeof data!=='string'||data.length>4000000||!data.startsWith(formats[mime])||!/^[A-Za-z0-9+/]+={0,2}$/.test(data))return fail(400,'Use a PDF, PNG or JPEG under 3 MB.')
 try{
  const options={headers:{apikey,authorization,'Content-Type':'application/json'},redirect:'error',signal:AbortSignal.timeout(10000)}
  const check=await fetch(url+'/auth/v1/user',options)
  if([401,403].includes(check.status))return fail(401,'Your session expired. Please sign in again.')
  if(!check.ok)throw Error()
  const user=await check.json()
  if(!user.id||user.is_anonymous||!user.email_confirmed_at)return fail(403,'Confirm your email before using the cloud reader.')
  const quota=await fetch(url+'/rest/v1/rpc/reserve_meditalk_read',{...options,method:'POST',body:'{}'})
  if(!quota.ok)throw Error()
  if(await quota.json()!==true)return fail(429,'Daily limit reached. Use the on-device reader or try after midnight IST.')
 }catch{return fail(503,'Could not verify access. Try the on-device reader.')}
 return extract(mime,data,res)
}
