const $=id=>document.getElementById(id),root=$('root'),modal=$('modal'),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const paths={heart:'M20.8 4.8a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.4a5.5 5.5 0 0 0 0-7.8Z',bag:'M4 7h16l1 15H3L4 7ZM8 9V6a4 4 0 0 1 8 0v3',spark:'M10 4Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 4ZM19 1v7M15.5 4.5h7',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',x:'M5 5l14 14M5 19L19 5'}
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[n]+'"/></svg>'
const types=['My closet','Boutique','My finds'],mkt=['Poshmark','eBay','Mercari','Depop','Vinted','Grailed','Facebook','OfferUp']
const seed=()=>({items:[
 ['Leather bomber',128,0,'M · Vintage','Soft brown leather, ribbed hem and a relaxed shoulder. Light wear on the cuffs.'],
 ['Oxblood shoulder bag',68,1,'One size','A curved shoulder strap and a deep cherry finish.'],
 ['Sculpted hoops',32,2,'Gold tone','A little glint of gold against dark leather.'],
 ['The boyfriend shirt',42,0,'L · Excellent','Oversized ivory shirt with a long cuff.'],
 ['Weekend denim',58,0,'28 · Good','A mid-blue wash and loose, full-length cut.'],
 ['Pointed slingbacks',89,1,'US 8','A pointed toe and a low heel in black.'],
 ['Midnight slip dress',74,0,'S · Excellent','Black satin with a soft drape and fine straps.'],
 ['Oval tortoise frames',36,2,'One size','Slim dark frames with amber flecks.'],
 ['Tall leather boots',145,1,'US 8','A tall, clean silhouette in black leather.']
 ].map(([name,price,type,size,desc],id)=>({name,price,type,size,desc,id,asset:id,listed:true,channels:type===0?['Poshmark','Depop']:[]})),
 looks:[['After Hours','Worn-in leather, deep cherry, a flash of gold. An edit for the city after dark.',[0,1,2]],['Café Society','A roomy shirt, easy denim and a little shade for a slow morning.',[3,4,7]],['Last Call','A slip of black satin and gold hoops in the low light.',[6,2,5]]].map(([title,caption,ids],id)=>({title,caption,ids,id,scene:id,live:true})),
 bag:[],likes:[],sales:[],queue:[],prefs:'',hits:0,paused:false,clicks:0})
const KEY='cash-closet-studio-v1';let db=seed()
try{db=JSON.parse(localStorage.getItem(KEY))||db}catch{}
let page='The Edit',tab='Inventory',filter='All',slide=0,timer,photo='',chosen=[],promptText='',preview='',curAngle=0
const money=v=>'$'+(+v).toFixed(2).replace(/\.00$/,''),prod=i=>db.items.find(x=>x.id===i),getLook=i=>db.looks.find(x=>x.id===i)
function notice(s){clearTimeout(timer);$('toast').textContent=s;timer=setTimeout(()=>$('toast').textContent='',3700)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch{notice('Storage full. This change is only in memory.');return false}}
function go(p,t){modal.close();page=p;filter='All';if(t)tab=t;render();scrollTo(0,0)}
function pop(html){modal.innerHTML='<button class=x aria-label="Close" onclick="modal.close()">'+icon('x')+'</button>'+html;if(!modal.open)modal.showModal();modal.scrollTop=0}
const inside=s=>'<div class=inside>'+s+'</div>'
const tabs=(list,sel,cb)=>'<div class=tabs>'+list.map((x,i)=>'<button class="'+(sel===x?'active':'')+'" onclick="'+cb+'('+i+')">'+esc(x)+'</button>').join('')+'</div>'
function header(){
 $('head').innerHTML=`<button class=brand onclick="go('The Edit')">MARA <i>Vale</i></button><nav>${['The Edit','Shop','Lookbook','About'].map(n=>`<button class="${page===n?'active':''}" onclick="go('${n}')">${n}</button>`).join('')}</nav><div class=actions><button aria-label="Saved pieces" onclick="go('Saved')">${icon('heart')}</button><button class=bag aria-label="Shopping bag" onclick="cart()">${icon('bag')}${db.bag.length?'<span>'+db.bag.length+'</span>':''}</button><button class=studioBtn onclick="go('Studio')">${icon('spark')}Studio</button></div>`
}
function visual(p,cls=''){return `<div class="visual ${cls}">${p.photo?'<img alt="" src="'+esc(p.photo)+'">':p.asset!=null?`<div class=sheet style="background-position:${p.asset%3*50}% ${Math.floor(p.asset/3)*50}%"></div>`:'<div style="padding:20%;text-align:center">Photo needed</div>'}</div>`}
function art(l){
 if(l.scene===-1)return '<div class=art><div class=gridArt>'+l.ids.map(i=>visual(prod(i))).join('')+'</div></div>'
 return `<div class="art ${l.scene?'split':''} ${l.scene===2?'low':''}"><img src="${l.scene?'looks.jpg':'night.jpg'}" alt="${esc(['Mara in a brown leather jacket at dusk','Mara in a white shirt outside a café','Mara in a satin slip dress'][l.scene])}"></div>`
}
const liveLooks=()=>db.looks.filter(l=>l.live),available=()=>db.items.filter(p=>p.listed)
function hero(){
 const ls=liveLooks();if(!ls.length)return ''
 slide=slide%ls.length;let l=ls[slide]
 return `<section class="hero ${l.scene===-1?'custom':''}">${art(l)}<div class=heroText><span class=kicker>Shop the look &nbsp; / &nbsp; N° ${String(slide+1).padStart(2,'0')}</span><h1 class="${l.title.length>13?'long':''}">${esc(l.title)}</h1><p>${esc(l.caption.slice(0,116))}</p><button class=pill onclick="look(${l.id})">Shop this look</button></div><div class=heroFoot><div class=row><button class=circle aria-label="Previous look" onclick="changeSlide(${(slide+ls.length-1)%ls.length})">${icon('left')}</button><div class=dots>${ls.map((v,i)=>`<button aria-label="Show look ${i+1}" class="${slide===i?'on':''}" onclick="changeSlide(${i})"></button>`).join('')}</div><button class=circle aria-label="Next look" onclick="changeSlide(${(slide+1)%ls.length})">${icon('right')}</button></div><small>${l.scene<0?'Styling board':'AI styling editorial'}</small></div></section>`
}
function changeSlide(i){slide=i;render()}
function like(id){db.likes=db.likes.includes(id)?db.likes.filter(i=>i!==id):[...db.likes,id];save();render()}
function cards(items){return '<div class=products>'+items.map(p=>`<article class=product><button style="width:100%" aria-label="View ${esc(p.name)}" onclick="detail(${p.id})">${visual(p)}</button><button aria-label="Save ${esc(p.name)}" aria-pressed="${db.likes.includes(p.id)}" class="heart ${db.likes.includes(p.id)?'liked':''}" onclick="like(${p.id})">${icon('heart')}</button>${p.sold?'<span class=badge>Sold</span>':''}<button class=info onclick="detail(${p.id})"><span>${esc(p.name)}</span><span>${money(p.price)}</span></button><small>${types[p.type]} · ${esc(p.size)}</small></article>`).join('')+'</div>'}
function choose(i){filter=['All',...types][i];render()}
function shop(){
 let items=available().filter(p=>page==='Saved'?db.likes.includes(p.id):filter==='All'||filter===types[p.type])
 return `<section class=wrap><div class=spread><h2>${page==='Saved'?'Saved pieces':page==='Shop'?'Shop all':'In the edit'}</h2>${page==='Saved'?'':tabs(['All',...types],filter,'choose')}</div>${items.length?cards(items):'<p class=note>No pieces here yet. Tap a heart in the shop to save a favorite.</p>'}</section>`
}
function line(p,action=''){return `<div class=line>${visual(p)}<div class=fill>${esc(p.name)}<br><small>${money(p.price)} · ${p.sold?'Sold':types[p.type]} · ${esc(p.size)}</small></div>${action}</div>`}
function look(id){
 let l=getLook(id);db.hits++;save()
 pop(art(l)+inside(`<span class=kicker>${l.scene===-1?'Styling board':'AI styling · fictional model'}</span><h3>${esc(l.title)}</h3><p>${esc(l.caption)}</p>${l.ids.map(i=>line(prod(i),`<button class="outline mini" onclick="detail(${i},${id})">View</button>`)).join('')}<p class=muted>My finds may earn a commission. All links and purchases are simulated.</p>`))
}
function detail(id,from=-1){
 let p=prod(id)
 pop(visual(p,'big')+inside(`<span class=kicker>${types[p.type]} · ${esc(p.size)}</span><h3>${esc(p.name)} · ${money(p.price)}</h3><p>${esc(p.desc)}</p><p class=muted>${['One available. Ships from Mara’s closet.','Ships separately from a sample supplier.','Affiliate pick. A purchase could earn Mara a commission.'][p.type]} ${p.asset!=null?'AI sample image.':''}</p><div class=links>${p.sold?'Sold out':p.type===2?`<button class=solid onclick="affiliate(${id})">Preview retailer</button>`:`<button class=solid onclick="add(${id})">${db.bag.includes(id)?'View bag':'Add to bag'}</button>`}${from>=0?`<button onclick="look(${from})">Back to look</button>`:''}</div>`))
}
function affiliate(i){db.clicks++;save();pop(inside('<h3>Retailer preview</h3>'+line(prod(i))+'<p>In a live store this would open a disclosed affiliate link. This demo recorded a local click only.</p><button class=solid onclick="modal.close()">Keep browsing</button>'))}
function add(i){if(!db.bag.includes(i)&&!prod(i).sold)db.bag.push(i);save();header();cart()}
function removeItem(i){db.bag=db.bag.filter(id=>id!==i);save();header();cart()}
function cart(){
 let prices=db.bag.map(prod).reduce((s,p)=>s+p.price,0)
 pop(inside(`<h3>Shopping bag</h3>${db.bag.map(i=>line(prod(i),`<button class=listBtn onclick="removeItem(${i})">Remove</button>`)).join('')}${db.bag.length?`<p class=spread>Subtotal <b>${money(prices)}</b></p><p class=note>Demo checkout marks resale pieces sold and sends boutique items to a simulated supplier. No payment or shipping.</p><button class=solid onclick="checkout()">Simulate checkout</button>`:'<p>Your bag is empty.</p><button class=solid onclick="go(\'Shop\')">Browse pieces</button>'}`))
}
function checkout(){
 if(!db.bag.length||db.bag.some(i=>prod(i).sold))return
 let ids=db.bag.slice()
 ids.forEach(i=>{let p=prod(i);if(!p.type)p.sold=true;db.sales.unshift({id:i,price:p.price,stage:p.type?'Supplier pending':'Pack item'})})
 db.bag=[];save();render()
 pop(inside('<span class=kicker>Demo only</span><h3>Order recorded</h3><p>No charge was made. Open Orders to check inventory and fulfillment.</p><button class=solid onclick="go(\'Studio\',\'Orders\')">View in studio</button>'))
}
function lookbook(){return `<section class=page><h2>Lookbook</h2><div class=lookgrid>${liveLooks().map(l=>`<button onclick="look(${l.id})">${art(l)}<h3>${esc(l.title)}</h3><small>${l.ids.length} pieces · Shop the look</small></button>`).join('')}</div></section>`}
function render(){
 header()
 root.innerHTML=page==='Studio'?studio():page==='Lookbook'?lookbook():page==='About'?`<section class="page pair">${art({scene:1})}<div><span class=kicker>About the creator</span><h2>Mara Vale</h2><p style="margin:22px 0">I start with one piece I’d keep forever. A worn leather jacket, a roomy shirt, a dress that catches the light. Then I build the rest of the look around it.</p><p>My closet is for one-off finds. The boutique carries supplier pieces. My finds are recommendations that may earn a commission.</p><p class=note>Mara is a fictional AI model. This private preview uses sample products and simulated orders. Studio changes stay in this browser.</p><button class=solid onclick="go('Lookbook')">Explore looks</button></div></section>`: (page==='The Edit'?hero():'')+shop()
}
const sections=['Inventory','Create','Outbox','Orders']
function switchTab(i){go('Studio',sections[i])}
function studio(){
 let totals=[['Available',db.items.filter(p=>!p.sold).length],['Look views',db.hits],['Referrals',db.clicks],['Demo sales',money(db.sales.reduce((a,x)=>a+x.price,0))]]
 return `<section class=page><div class=spread><div><span class=kicker>MachInfluencer × Cash Closet</span><h2>Creator studio</h2></div><button class=outline onclick="go('The Edit')">View storefront</button></div>
 <div class=stats>${totals.map(([k,v])=>`<div class=stat><div class="serif metric">${v}</div><small>${k}</small></div>`).join('')}</div>
 ${tabs(sections,tab,'switchTab')}
 <p class=note>Local demo · Changes stay in this browser. Try Inventory → Style → Review → Approve. Nothing posts externally.</p>
 ${[inventory,createView,outbox,orders][sections.indexOf(tab)]()}
 <div class=spread style="margin-top:28px"><small>Use sample content only. Keep private likeness references out of this demo.</small><button class=listBtn onclick="resetDemo()">Reset demo</button></div></section>`
}
function resetDemo(){if(confirm('Replace all demo items, drafts and orders with the starter collection?')){db=seed();chosen=[];promptText='';slide=0;preview='';save();go('Studio','Inventory')}}
function inventory(){
 return `<div class=block><div class=spread><h3>Cash Closet</h3><a href="../">Manage listings ↗</a><div class=links><button class=outline onclick="openCloset()">From this device</button><button class=outline onclick="importPanel()">Import CSV</button><button class=solid onclick="newItem()">Add piece</button></div></div><p class=muted>Style a piece to build a look. New inventory stays hidden until approved. Marketplace statuses are manual.</p>
 ${db.items.map(p=>line(p,`<span class=tag>${p.sold?'Sold':p.listed?'In shop':'Private'}</span><button class=listBtn onclick="channels(${p.id})">Listings</button>${!p.sold?`<button class="solid mini" onclick="styleItem(${p.id})">Style</button>`:''}`)).join('')}</div>`
}
function channels(i){
 let p=prod(i)
 pop(inside(`<h3>${esc(p.name)}</h3><p>${p.sold?'Remove any remaining listings separately, then uncheck them here.':'Track where this piece is listed. No sites are contacted.'}</p><div class=stack>${mkt.map(n=>`<label><input class=channel type=checkbox value="${n}" ${p.channels.includes(n)?'checked':''}> ${n}</label>`).join('')}<button class=solid onclick="saveChannels(${i})">Save checklist</button></div>`))
}
function saveChannels(i){prod(i).channels=[...document.querySelectorAll('.channel:checked')].map(x=>x.value);save();modal.close();render()}
function newItem(){
 photo=''
 pop(inside(`<h3>Add a piece</h3><form class=stack onsubmit="storeItem(event)"><label>Product photo<input type=file accept="image/*" required onchange="readPhoto(this)"></label><small id=photoState>Use a sample product image. Stored on this device.</small>
 <label>Name<input id=name required maxlength=65 placeholder="Vintage denim jacket"></label><label>Source<select id=source>${types.map((x,i)=>`<option value=${i}>${x}</option>`).join('')}</select></label>
 <label>Price in USD<input id=price type=number min=1 max=99999 step=.01 required></label><label>Size & condition<input id=size required maxlength=60></label><label>Description<textarea id=desc maxlength=350></textarea></label><button class=solid id=addBtn disabled>Save & style</button></form>`))
}
async function readPhoto(el){
 const btn=$('addBtn'),msg=$('photoState'),f=el.files[0];btn.disabled=true;photo=''
 if(!f)return
 try{let img=await createImageBitmap(f);const c=document.createElement('canvas'),s=Math.min(1,850/Math.max(img.width,img.height));c.width=img.width*s;c.height=img.height*s;const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);img.close();if(el.files[0]!==f)return;photo=c.toDataURL('image/jpeg',.78);btn.disabled=false;msg.textContent='Photo ready.'}catch{msg.textContent='Choose a JPG, PNG or WebP image.'}
}
function storeItem(e){e.preventDefault();if(!photo||!$('name').value.trim())return;let id=db.items.length;db.items.unshift({id,photo,name:$('name').value.trim(),price:+$('price').value,size:$('size').value,type:+$('source').value,desc:$('desc').value,channels:[]});save();styleItem(id)}
function parseCSV(text){
 let rows=[],row=[],value='',q=false
 text=text.replace(/^\uFEFF/,'')
 for(let i=0;i<text.length;i++){let c=text[i];if(c==='"'){if(q&&text[i+1]==='"'){value+='"';i++}else q=!q}
 else if(!q&&c===','){row.push(value);value=''}else if(!q&&/[\n\r]/.test(c)){rows.push([...row,value]);row=[];value='';if(c==='\r'&&text[i+1]==='\n')i++}else value+=c}
 if(q)throw Error('Unmatched quotes in CSV.')
 if(row.length||value)rows.push([...row,value]);return rows
}
function importPanel(){
 pop(inside(`<h3>Import Cash Closet</h3><p>In <a href="../" target="_blank" rel="noopener noreferrer">Cash Closet</a>, open Closet and select Inventory CSV. Upload the file here.</p><p>Only unsold items with a title, price and public Cloudinary photo URL are imported. Existing SKUs are skipped. Images load from Cloudinary. This is a one-way copy.</p><input id=file type=file accept=".csv"><p id=result role=status></p><button class=solid onclick="importCSV()">Import private drafts</button>`))
}
function importRows(csv){
 const [h,...rows]=parseCSV(csv)
 if(!h||!['SKU','title','price','Photo URL','Status'].every(k=>h.includes(k)))throw Error('Please choose the Inventory CSV exported by Cash Closet.')
 let count=0
 for(let r of rows){
  const v=k=>String(r[h.indexOf(k)]||'').trim(),sku=v('SKU'),url=v('Photo URL')
  if(!sku||!v('title')||!Number.isFinite(+v('price'))||+v('price')<=0||v('Status').toLowerCase()==='sold'||db.items.some(p=>p.sku===sku)||!/^https:\/\/res\.cloudinary\.com\//.test(url))continue
  db.items.unshift({id:db.items.length,sku,photo:url,name:v('title').slice(0,80),type:0,price:+v('price'),desc:v('desc'),size:[v('size'),v('condition')].filter(Boolean).join(' · '),channels:v('Listed on').split(',').map(x=>mkt.find(m=>m.toLowerCase()===x.trim().toLowerCase())).filter(Boolean)});count++
 }
 return [count,rows.length-count]
}
async function importCSV(){
 const f=$('file').files[0];if(!f)return $('result').textContent='Choose a CSV first.'
 try{const [n,skip]=importRows(await f.text());save();render();$('result').textContent=n+' drafts imported · '+skip+' skipped.'}catch(e){$('result').textContent=e.message}
}
function styleItem(i){chosen=[i];promptText='';preview='';go('Studio','Create')}
function createView(){
 chosen=chosen.filter(i=>!prod(i).sold);if(!chosen.length)chosen=db.items.filter(p=>!p.sold).slice(0,3).map(p=>p.id)
 return `<div class=pair><div class=block><h3>Inspiration inbox</h3><p>Start with a color, a place or a thought.</p><div class=stack>
 <label>Creative note<textarea id=idea oninput="promptText=this.value" maxlength=180 placeholder="Rainy streets, warm light, a hint of red">${esc(promptText)}</textarea></label>
 <label>Ongoing direction<input maxlength=120 id=prefs value="${esc(db.prefs)}" placeholder="Keep it spare and playful" onchange="db.prefs=this.value;save()"></label>
 <label>Editorial angle<select id=angle onchange="curAngle=+this.value">${ANGLES.map(([a],i)=>`<option value=${i} ${i===curAngle?'selected':''}>${esc(a)}</option>`).join('')}</select></label>
 <b>Choose up to three pieces</b><div class=scroll>${db.items.filter(p=>!p.sold).map(p=>line(p,`<input aria-label="Include ${esc(p.name)}" type=checkbox ${chosen.includes(p.id)?'checked':''} onchange="pick(this,${p.id})">`)).join('')}</div>
 <button class=solid onclick="generate()">Generate draft</button>
 <details><summary>Use the local MachInfluencer lab</summary><p>For fictional samples only. Export the brief, run the private demo’s bridge.py with the JSON file, then open the returned concept here. Use this same browser so the pieces match.</p><button class=outline onclick="exportBrief()">Export brief</button><label>Import reviewed lab concept<input type=file accept=".json" onchange="readConcept(this)"></label></details></div></div>
 <div class=block><span class=kicker>MachInfluencer</span><h3>Styling board</h3><p class=muted>Uses the lab’s editorial prompts and a local caption template. No live likeness generation.</p><div id=board>${board()}</div><p class=muted>Approving a look adds these items to your demo shop and queues a social preview.</p></div></div>`
}
function board(){return chosen.length?art({ids:chosen,scene:-1}):'Choose a piece to begin.'}
function pick(x,i){if(x.checked&&chosen.length>=3){x.checked=false;return notice('Choose up to three pieces.')}chosen=x.checked?[...chosen,i]:chosen.filter(j=>j!==i);$('board').innerHTML=board()}
function exportBrief(){
 if(!chosen.length)return notice('Select at least one piece.')
 const data={format:'mv-brief-1',note:$('idea').value.trim(),pieces:chosen.map(i=>prod(i).name),direction:$('prefs').value.trim()}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='style-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
async function readConcept(el){
 const f=el.files[0];if(!f)return
 try{
 if(f.size>50000)throw Error()
 const x=JSON.parse(await f.text())
 if(x.format!=='mv-concept-1'||!Array.isArray(x.pieces)||x.pieces.length>3||!x.pieces.length||!['angle','brief','caption','note'].every(k=>typeof x[k]==='string'))throw Error()
 const ids=x.pieces.map(name=>{const hit=db.items.filter(p=>p.name===name&&!p.sold);if(hit.length!==1)throw Error();return hit[0].id})
 let id=Math.max(...db.looks.map(l=>l.id))+1
 db.looks.unshift({id,scene:-1,ids,live:false,title:x.angle.slice(0,34),note:x.note,angle:'Lab · '+x.angle,brief:x.brief,caption:x.caption.slice(0,250)})
 save();edit(id)
 }catch{notice('Check the concept file and ensure each product name matches one available piece.')}
 el.value=''
}
function generate(){
 if(!chosen.length)return notice('Choose a piece first.')
 let note=$('idea').value.trim(),[angle,brief]=ANGLES[curAngle],names=chosen.map(i=>prod(i).name),title=note.split(/[,.;!\n]/)[0].trim().slice(0,34)||angle
 let opening=['Build the palette around','Start with the texture of','For an evening out, try','The unexpected starting point is','Keep things simple with','Make a statement with','A fresh season for','Made to move in','Look closely at','On the dressing table today,','Play up the contrast with','Set the mood with','Strip it back to','Imagine another world with'][curAngle]
 let l={id:Math.max(...db.looks.map(l=>l.id))+1,scene:-1,title,note,angle,brief,ids:[...chosen],direction:$('prefs').value,caption:(note?note.replace(/[.!]+$/,'')+'. ':'') +opening+' '+names[0]+(names.length>1?' and add '+names.slice(1).join(' and '):'')+'.',live:false}
 db.looks.unshift(l);save();edit(l.id)
}
function edit(i){
 let l=getLook(i)
 pop(inside(`<span class=kicker>Review · ${esc(l.angle)}</span><h3>Style the story</h3>${art(l)}<p>${esc(l.brief)}</p>${l.direction?'<p>Direction · '+esc(l.direction)+'</p>':''}<div class=stack><label>Look title<input id=storyTitle value="${esc(l.title)}" maxlength=34></label><label>Caption<textarea id=caption maxlength=250>${esc(l.caption)}</textarea></label><label>Revision note (try “shorter” or “lowercase”)<input id=critique value="${esc(l.critique)}" maxlength=160></label>
 <button class=outline onclick="revise(${i})">Try another caption</button><small>Check the styling, disclosure and product details. Approval updates only this browser.</small><div class=links><button class=solid onclick="finish(${i},true)">Approve & publish demo</button><button onclick="finish(${i},false)">Save draft</button></div><small id=error></small></div>`))
}
function revise(i){
 let l=getLook(i),names=l.ids.map(j=>prod(j).name),c=$('critique').value.toLowerCase()
 l.variant=((l.variant||0)+1)%3
 const title=$('storyTitle').value.trim()
 let text=[title+'. Start with '+names.join(' and ')+'.',names.join(' + ')+'. '+title+'.',title+' begins with '+names[0]+(names.length>1?'. Finish with '+names.slice(1).join(' and '):'')+'.'][l.variant]
 if(/short|minimal|concise/.test(c))text=title+' · '+names.join(' / ')
 if(/lowercase/.test(c))text=text.toLowerCase()
 $('caption').value=text.slice(0,250)
}
function finish(i,approve){
 let l=getLook(i),title=$('storyTitle').value.trim(),caption=$('caption').value.trim()
 if(!title||!caption)return $('error').textContent='Add a title and caption.'
 if(approve&&l.ids.some(id=>prod(id).sold))return $('error').textContent='A piece sold. Create a new look with available inventory.'
 Object.assign(l,{title,caption,critique:$('critique').value.trim(),live:approve})
 if(approve){l.ids.forEach(j=>prod(j).listed=true);db.queue.unshift({id:i,status:'Queued'});slide=liveLooks().findIndex(v=>v.id===i)}
 save();go(approve?'The Edit':'Studio','Outbox');notice(approve?'Published in demo · social preview queued':'Draft saved in Outbox')
}
function outbox(){
 let drafts=db.looks.filter(l=>!l.live)
 return `<div class=pair><div class=block><h3>Awaiting approval</h3><p>Review drafts before they appear in the demo shop.</p>${drafts.map(l=>`<div class=line><span class=fill>${esc(l.title)}</span><button class=listBtn onclick="edit(${l.id})">Review</button><button onclick="reject(${l.id})">Discard</button></div>`).join('')||'<button class=outline onclick="switchTab(1)">Create a look</button>'}</div>
 <div class=block><div class=spread><h3>Instagram preview</h3><button class=listBtn onclick="db.paused=!db.paused;save();render()">${db.paused?'Resume':'Pause'}</button></div><p>Dry run only. No Instagram connection.</p>${db.queue.map((q,i)=>{let l=getLook(q.id);return `<div class=panel>${art(l)}<p><b>@maravale</b> ${esc(l.caption)}</p><small>AI-assisted styling · fictional demo. Recommendations may earn commissions.</small><div class=spread><span class=tag>${q.status}</span>${q.status==='Queued'?`<button class=listBtn ${db.paused?'disabled':''} onclick="db.queue[${i}].status='Simulated';save();render()">Simulate post</button>`:''}</div></div>`}).join('')||'<small>Approve a new look to see a post here.</small>'}</div></div>`
}
function reject(i){if(confirm('Discard this draft?')){db.looks=db.looks.filter(l=>l.id!==i);save();render()}}
function orders(){
 return `<div class=block><h3>Orders & fulfillment</h3><p>One-off pieces are marked sold automatically in this demo. Verify other marketplaces manually.</p>${db.sales.map((s,i)=>{let p=prod(s.id);return line(p,`<span class=tag>${s.stage}</span>${s.stage!=='Complete'?`<button class=listBtn onclick="db.sales[${i}].stage='Complete';save();render()">${p.type?'Simulate supplier shipment':'Mark shipped'}</button>`:''}`)+(p.sold&&p.channels.length?`<button class=note onclick="channels(${p.id})">Remove on ${p.channels.map(esc).join(', ')} · Open checklist</button>`:'')}).join('')||'<button class=outline onclick="go(\'Shop\')">Try demo checkout</button>'}</div>`
}
render()
