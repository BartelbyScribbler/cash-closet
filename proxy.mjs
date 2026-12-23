export async function handler(req,html){
const u=new URL(req.url),p=u.pathname.slice(5)
if(['/', '/index.html','/cash-closet.html'].includes(u.pathname))return new Response(html,{headers:{'Content-Type':'text/html;charset=utf-8','Referrer-Policy':'no-referrer','Cache-Control':'no-store'}})
if(!u.pathname.startsWith('/api/')||!(req.method==='POST'&&['ai/magic-listing','listings'].includes(p)||req.method==='GET'&&/^listings\/[a-zA-Z0-9_-]+$/.test(p)))return new Response(null,{status:404})
let key=req.headers.get('X-Seller-Token')
if(!/^crossly_pat_[\w-]+$/.test(key)||req.headers.get('sec-fetch-site')==='cross-site')return new Response(null,{status:403})
const headers={'Authorization':'Bearer '+key,'Content-Type':'application/json'}
if(p==='listings')headers['Idempotency-Key']=req.headers.get('Idempotency-Key')||crypto.randomUUID()
try{
let r=await fetch('https://crossly.net/api/v1/'+p,{method:req.method,headers,body:req.method==='POST'?await req.text():undefined,redirect:'error'})
return new Response(await r.text(),{status:r.status,headers:{'content-type':'application/json','cache-control':'no-store'}})
}catch{return Response.json({message:'Crossly unavailable. Check dashboard before retrying.'},{status:502})}
}
