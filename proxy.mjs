// Only these eBay US Inventory API operations are exposed. No stored seller tokens.
export async function handler(req,html){
 const path=new URL(req.url).pathname
 if(['/','/index.html','/cash-closet.html'].includes(path))return new Response(html,{headers:{'Content-Type':'text/html;charset=utf-8','Referrer-Policy':'no-referrer','Cache-Control':'no-store','X-Frame-Options':'SAMEORIGIN'}})
 const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}})
 if(req.method!=='POST'||path!=='/api/ebay')return reply({},404)
 const token=req.headers.get('X-Ebay-User')
 if(!token||req.headers.get('sec-fetch-site')==='cross-site')return reply({},403)
 try{
  const v=await req.json()
  if(!['sandbox','live'].includes(v.mode)||!/^CC[a-f0-9]{24}$/.test(v.sku))return reply({error:'Invalid environment or SKU.'},400)
  const base='https://api.'+(v.mode==='sandbox'?'sandbox.':'')+'ebay.com/sell/inventory/v1/'
  async function call(route,method='GET',body){
   const res=await fetch(base+route,{method,redirect:'error',headers:{Authorization:'Bearer '+token,'Content-Language':'en-US','Content-Type':'application/json','Accept-Language':'en-US'},body:body?JSON.stringify(body):undefined})
   const result=await res.json().catch(()=>({}))
   if(!res.ok){
    if(res.status===404&&route.startsWith('offer?')&&result.errors?.some(e=>Number(e.errorId)===25713))return {offers:[]}
    throw Error(result.errors?.map(e=>e.longMessage||e.message).join(' ')||'eBay returned '+res.status)
   }
   return result
  }
  const offers=(await call('offer?sku='+v.sku+'&marketplace_id=EBAY_US&format=FIXED_PRICE')).offers||[]
  if(offers.length>1)throw Error('Multiple offers found. Check eBay before continuing.')
  const old=offers[0]
  if(v.action==='check')return reply({status:old?.status||'No offer',listingId:old?.listing?.listingId})
  if(v.action==='end'){
   if(!old||old.status!=='PUBLISHED'||!v.listingId||String(old.listing?.listingId)!==v.listingId)throw Error('No matching published offer. Check the seller account.')
   await call('offer/'+encodeURIComponent(old.offerId)+'/withdraw','POST')
   return reply({ended:true})
  }
  if(v.action!=='publish'||!v.title||v.title.length>80||!(Number(v.price)>0)||!/^https:\/\/res\.cloudinary\.com\//.test(v.url)||!v.location||![v.categoryId,v.shipping,v.payment,v.returns].every(x=>/^\d+$/.test(x)))return reply({error:'Check title, photo URL, price, category and policy IDs.'},400)
  if(old?.status==='PUBLISHED')return reply({listingId:old.listing?.listingId,existing:true})
  if(old&&old.status!=='UNPUBLISHED')throw Error('Review the existing offer in eBay.')
  const aspects=Object.fromEntries(Object.entries(v.aspects).map(([k,val])=>[k,Array.isArray(val)?val:[String(val)]]))
  await call('inventory_item/'+v.sku,'PUT',{availability:{shipToLocationAvailability:{quantity:1}},condition:v.condition,conditionDescription:v.wear||undefined,product:{title:v.title,description:v.description,imageUrls:[v.url],aspects}})
  const offer={sku:v.sku,marketplaceId:'EBAY_US',format:'FIXED_PRICE',listingDuration:'GTC',availableQuantity:1,categoryId:v.categoryId,merchantLocationKey:v.location,listingDescription:v.description.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\n','<br>'),listingPolicies:{fulfillmentPolicyId:v.shipping,paymentPolicyId:v.payment,returnPolicyId:v.returns},pricingSummary:{price:{currency:'USD',value:Number(v.price).toFixed(2)}}}
  let offerId=old?.offerId
  if(offerId)await call('offer/'+encodeURIComponent(offerId),'PUT',offer)
  else offerId=(await call('offer','POST',offer)).offerId
  if(!offerId)throw Error('Missing offer ID. Check eBay before retrying.')
  const out=await call('offer/'+encodeURIComponent(offerId)+'/publish','POST')
  if(!out.listingId)throw Error('No listing ID returned. Check eBay before retrying.')
  return reply({listingId:out.listingId})
 }catch(e){return reply({error:String(e.message).slice(0,700)},400)}
}
