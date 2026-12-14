import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {keys} from '../src/styles.js'
const allowed=new Set(['index.html','gallery.html','preview.webp','overview.jpg','README.md','REFERENCES.md',...['base','demo',...keys].flatMap(k=>[k+'0',k+'1'].map(f=>'plates/'+f+'.webp'))])
const mime={html:'text/html; charset=utf-8',md:'text/plain; charset=utf-8',jpg:'image/jpeg',webp:'image/webp'}
const port=Number(process.env.TORII_PORT||4177)
createServer(async (req,res)=>{
 const file=req.url.slice(1).split('?')[0]||'index.html'
 if(!['GET','HEAD'].includes(req.method)||!allowed.has(file)){res.writeHead(404).end();return}
 try{
  const data=await readFile(new URL('../'+file,import.meta.url))
  res.writeHead(200,{'Content-Type':mime[file.split('.').at(-1)],'Content-Length':data.length,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'})
  res.end(req.method==='HEAD'?undefined:data)
 }catch{res.writeHead(404).end()}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'))