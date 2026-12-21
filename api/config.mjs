// Only publish the client key. Never return server credentials.
export default function config(req,res){
 res.setHeader('Cache-Control','no-store')
 const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:key}=process.env
 if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url)||!/^sb_publishable_[\w-]+$/.test(key))
  return res.status(503).json({error:'Cloud visits are not configured.'})
 return res.status(200).json({url,key})
}
