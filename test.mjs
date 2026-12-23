import {handler} from './proxy.mjs'
import assert from 'node:assert/strict'
const headers={'X-Seller-Token':'crossly_pat_test_mock','Idempotency-Key':'test'}
const call=(route,data,auth=headers)=>handler(new Request('https://example.org/api/'+route,{method:data?'POST':'GET',headers:auth,body:JSON.stringify(data)}),'')
globalThis.fetch=async(url,o)=>{
 assert.equal(o.headers.Authorization,'Bearer crossly_pat_test_mock')
 if(url.endsWith('/ai/magic-listing'))return Response.json({title:'Sweater'})
 if(url.endsWith('/listings')){
  assert.equal(o.headers['Idempotency-Key'],'test')
  assert.deepEqual(JSON.parse(o.body).platforms,['ebay','depop'])
  return Response.json({listing:{id:'abc'},jobs:[]},{status:201})
 }
 assert.equal(url,'https://crossly.net/api/v1/listings/abc')
 return Response.json({platformListings:[{platform:'ebay',status:'active'},{platform:'depop',status:'failed'}]})
}
assert.equal((await call('listings',{},{})).status,403)
assert.equal((await call('other',{})).status,404)
assert.equal((await (await call('ai/magic-listing',{imagesBase64:['mock']})).json()).title,'Sweater')
assert.equal((await call('listings',{platforms:['ebay','depop']})).status,201)
assert.equal((await (await call('listings/abc')).json()).platformListings[1].status,'failed')
console.log('Mock API checks passed')
