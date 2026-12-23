import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {handler} from './proxy.mjs'
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8')
createServer(async(req,res)=>{
try{
if(req.headers.host!=='127.0.0.1:8787'){res.writeHead(403).end();return}
const r=await handler(new Request('http://127.0.0.1:8787'+req.url,{method:req.method,headers:req.headers,body:req.method==='POST'?req:undefined,duplex:'half'}),html)
res.writeHead(r.status,Object.fromEntries(r.headers));res.end(await r.text())
}catch{res.writeHead(400).end()}
}).listen(8787,'127.0.0.1',()=>console.log('Open http://127.0.0.1:8787'))
