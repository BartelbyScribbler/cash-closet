const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const el={},get=id=>el[id]??={close(){},showModal(){}}
const ctx={location:{hash:''},localStorage:{getItem(){},setItem(){}},document:{getElementById:get},setTimeout(){},clearTimeout(){},scrollTo(){},assert}
const script=['angles','app','closet'].map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n')
new vm.Script(script+`
const row={id:'abc-123',photo:'data:image/jpeg;base64,test',title:'Blue dress',price:'45',posts:{ebay:true}}
assert.equal(asDraft(row).sku,'CCabc123')
assert.equal(asDraft(row).channels[0],'eBay')
assert.equal(asDraft({...row,sold:true}),null)
assert.equal(asDraft({...row,price:0}),null)
db.items.push(asDraft(row));assert.equal(asDraft(row),null);db.items.pop()
const csv='SKU,title,price,Photo URL,Status,Listed on\\nABC,"Blue, vintage",47,https://res.cloudinary.com/test/sample.jpg,Draft,Poshmark\\nDFG,Hat,9,,Sold,'
assert.deepEqual([...importRows(csv)].join(','),'1,1')
assert.equal(importRows(csv)[0],0)
assert.equal(available().length,9)
styleItem(9); $('idea').value='Cold morning';$('prefs').value='warm colors';generate()
assert.equal(db.looks[0].live,false)
$('storyTitle').value='Cold morning';$('caption').value='Test';$('critique').value='shorter';revise(3);finish(3,true)
assert.equal(available().length,10);assert.equal(db.queue.length,1)
add(0);add(0);add(1);checkout();assert.equal(db.sales.length,2);assert(prod(0).sold);assert(!prod(1).sold)
affiliate(2);assert.equal(db.clicks,1)
`).runInNewContext(ctx)
console.log('CSV, deduplication, draft approval, queue, cart, checkout and referral checks passed.')
