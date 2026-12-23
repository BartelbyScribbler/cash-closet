import {handler} from './proxy.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8')
const script=html.split('<script>')[1].split('</script>')[0]
new vm.Script(script)
assert(!/crossly/i.test(html))
let helpers=vm.runInNewContext(script.slice(script.indexOf('const sku='),script.indexOf('function item('))+script.slice(script.indexOf('function csvText'),script.indexOf('function posh(rows)'))+';({parseCSV,csvText,poshData,state})')
const v={id:'a'.repeat(32),description:'Blue shirt',title:'Shirt "satin", blue',size:'M',condition:'Good',price:18}
let p=helpers.poshData(v)
assert.equal(p.availability,'Draft')
assert.equal(p.sku,'CC'+'a'.repeat(24))
let csv=helpers.csvText([[p.title,p.description,'=CMD()']])
assert.deepEqual([...helpers.parseCSV(csv)[0]],[p.title,p.description,"'=CMD()"])
assert.equal(helpers.state({...v,posts:{ebay:true}}),'Listed')
assert.equal(helpers.state({...v,sold:true}),'Sold')
const data={mode:'sandbox',action:'publish',sku:p.sku,price:18,title:v.title,description:p.description,url:'https://res.cloudinary.com/example/example.jpg',categoryId:'123',payment:'1',shipping:'2',returns:'3',location:'home',aspects:{Size:'M'},condition:'USED_EXCELLENT'}
let calls=[],offers=[]
globalThis.fetch=async(url,o)=>{
 assert.equal(o.headers.Authorization,'Bearer mock')
 assert(url.startsWith('https://api.sandbox.ebay.com/sell/inventory/v1/'))
 calls.push([o.method,url.split('/v1/')[1].split('?')[0],o.body&&JSON.parse(o.body)])
 if(o.method==='GET')return Response.json({offers})
 if(url.endsWith('/publish'))return Response.json({listingId:'42'})
 if(url.endsWith('/offer'))return Response.json({offerId:'9'})
 return new Response(null,{status:204})
}
const call=(more={},headers={'X-Ebay-User':'mock'})=>handler(new Request('https://example.org/api/ebay',{method:'POST',headers,body:JSON.stringify({...data,...more})}),'')
assert.equal((await call({},{})).status,403)
assert.equal((await call({mode:'invalid'})).status,400)
assert.equal((await (await call()).json()).listingId,'42')
assert.deepEqual(calls.map(c=>c[1]),['offer','inventory_item/'+p.sku,'offer','offer/9/publish'])
assert.deepEqual(calls[1][2].product.aspects.Size,['M'])
assert.equal(calls[2][2].pricingSummary.price.value,'18.00')
offers=[{status:'PUBLISHED',listing:{listingId:'42'},offerId:'9'}]
assert.equal((await (await call()).json()).existing,true)
assert.equal(calls.length,5)
assert.equal((await call({action:'end',listingId:'different'})).status,400)
assert.equal((await (await call({action:'end',listingId:'42'})).json()).ended,true)
assert.equal(calls.at(-1)[1],'offer/9/withdraw')
console.log('CSV, status, simulated eBay listing, duplicate check and withdrawal passed')
