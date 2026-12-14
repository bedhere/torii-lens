import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('../',import.meta.url)))

const read=f=>readFileSync(f,'utf8')
const b64=f=>readFileSync(f).toString('base64')
const {outputFiles}=await build({
  entryPoints:['src/main.js'],bundle:true,write:false,outdir:'.checks',charset:'utf8',
  loader:{'.glsl':'text','.webp':'dataurl'},minify:true,target:'es2020',legalComments:'none',format:'iife'
})
const js=outputFiles.find(f=>f.path.endsWith('.js')).text
let css=outputFiles.find(f=>f.path.endsWith('.css')).text
const modules='node_modules'
const face=modules+'/@fontsource/ma-shan-zheng'
for (const [code,list] of Object.entries(JSON.parse(read(face+'/unicode.json')))) {
  const includes=point=>list.split(',').some(item=>{
    const [from,to]=item.replace('U+','').split('-').map(hex=>parseInt(hex,16))
    return point>=from && point<=(to||from)
  })
  const glyphs=Array.from('橘子',c=>c.codePointAt(0)).filter(includes)
  if (!glyphs.length) continue
  const file='ma-shan-zheng-'+code.slice(1,-1)+'-400-normal.woff2'
  css+='@font-face{font-family:"Ma Shan Zheng";font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,'+b64(face+'/files/'+file)+') format("woff2");unicode-range:'+glyphs.map(v=>'U+'+v.toString(16)).join(',')+'}'
}
const html=read('src/play.html').replace('/*CSS*/',()=>css).replace('/*JS*/',()=>js.replace(/<\/script/gi,'<\\/script'))
const licenses='<!--\n'+read(modules+'/three/LICENSE')+'\n'+read(face+'/LICENSE')+'\n-->'
writeFileSync('index.html',html+'\n'+licenses)
console.log('index.html',html.length)