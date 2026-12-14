import {readFileSync,writeFileSync} from 'node:fs'
import {build} from 'esbuild'
const js=(await build({entryPoints:['src/album.js'],bundle:true,write:false,format:'iife',charset:'utf8'})).outputFiles[0].text
const read=f=>readFileSync(f,'utf8')
writeFileSync('gallery.html',read('src/album.html').replace('/*CSS*/',()=>read('src/album.css')).replace('/*JS*/',()=>js))