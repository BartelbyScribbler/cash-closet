// Read only on request. The two deployments have separate listing databases.
const closetDatabase = 'cash-closet-pages'
if(location.hash === '#studio') go('Studio','Inventory')

function readCloset(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open(closetDatabase)
    req.onupgradeneeded=()=>req.transaction.abort()
    req.onerror=()=>req.error?.name==='AbortError'?resolve([]):reject(req.error)
    req.onsuccess=()=>{
      const conn=req.result
      try{
        const rows=conn.transaction('items').objectStore('items').getAll()
        rows.onsuccess=()=>resolve(rows.result)
        rows.onerror=()=>reject(rows.error)
      }catch(error){reject(error)}
      finally{conn.close()}
    }
  })
}

function asDraft(row){
  const sku='CC'+row.id.replaceAll('-','').slice(0,24)
  if(row.sold || !row.title?.trim() || !Number.isFinite(+row.price) || +row.price<=0 ||
    !row.photo?.startsWith('data:image/jpeg;base64,') || db.items.some(p=>p.sku===sku)) return null
  return {sku,name:row.title.trim().slice(0,80),price:+row.price,photo:row.photo,type:0,
    desc:row.desc||'',size:[row.size,row.condition].filter(Boolean).join(' · '),
    channels:mkt.filter(name=>row.posts?.[name.toLowerCase()])}
}

async function openCloset(){
  let drafts
  try{drafts=(await readCloset()).map(asDraft).filter(Boolean)}
  catch{return notice('Cannot read Cash Closet. Try Inventory CSV instead.')}
  pop(inside(`<h3>From this device</h3>
    <p>Choose unsold listings with a photo, title and price. Each SKU imports once. Copies stay in this browser. Sales and edits don’t sync.</p>
    ${drafts.map((p,i)=>`<label class=picker><input type=checkbox value="${i}"><img loading=lazy alt="" src="${p.photo}"><span>${esc(p.name)} · ${money(p.price)}<br><small>${esc(p.size)}</small></span></label>`).join('') || '<p>No new eligible listings. Save a piece in Cash Closet using this browser first.</p>'}
    <p class=links><a href="../">Open Cash Closet</a>
    ${drafts.length?'<button class=solid id=bring disabled>Import selected</button>':''}</p>`))
  if(!drafts.length)return
  const button=$('bring')
  const selected=()=>Array.from(modal.querySelectorAll('.picker input:checked'),el=>drafts[+el.value])
  modal.querySelectorAll('.picker input').forEach(el=>el.onchange=()=>button.disabled=!selected().length)
  button.onclick=async()=>{
    const rows=selected()
    button.disabled=true
    try{
      for(const p of rows){
        const img=new Image()
        img.src=p.photo
        await img.decode()
        const c=document.createElement('canvas'),scale=Math.min(1,720/Math.max(img.width,img.height))
        c.width=Math.max(1,Math.round(img.width*scale))
        c.height=Math.max(1,Math.round(img.height*scale))
        c.getContext('2d').drawImage(img,0,0,c.width,c.height)
        p.photo=c.toDataURL('image/jpeg',.78)
      }
      if(!modal.open || !button.isConnected)return
      const added=rows.map((p,i)=>({...p,id:db.items.length+i}))
      db.items.unshift(...added)
      if(!save()){db.items.splice(0,added.length);return}
      modal.close()
      render()
      notice('Imported '+added.length+' into Studio')
    }catch{notice('Could not copy photos. Try a smaller selection.')}
    finally{button.disabled=false}
  }
}
