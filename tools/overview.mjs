import {chromium} from 'playwright-core'
import {styles} from '../src/styles.js'
import {mkdirSync} from 'node:fs'
mkdirSync('.checks',{recursive:true})
const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'})
try{
 const pg=await b.newPage({viewport:{width:1736,height:1254}})
 await pg.goto(new URL('../gallery.html',import.meta.url).href)
 await pg.setContent(`<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8">
 <style>*{box-sizing:border-box}body{background:#f7f5ef;color:#282620;margin:0;padding:26px 48px 36px;font:20px/1.2 "Microsoft YaHei",sans-serif}
 header,article>div{display:flex;align-items:center}
 header{padding-bottom:18px;border-bottom:1px solid #aaa59a;gap:22px;margin-bottom:16px}
 header b{font:bold 35px SimSun,serif;letter-spacing:.1em}
 header span{margin-left:auto;letter-spacing:.15em;color:#6d665b;font-size:18px}
 main{display:grid;grid-template-columns:1fr 1fr;gap:18px 40px}
 section{display:flex}
 img{display:block;width:400px;height:225px}
 article>div{height:42px;gap:18px;padding-bottom:7px}
 article>div em{font:22px Georgia;color:#c94718}
 article>div b{font:bold 24px SimSun,serif;letter-spacing:.14em}
 article>div span{margin-left:auto;font-size:17px;letter-spacing:.14em;color:#625e54}
 </style><header><svg width="39" height="40" viewBox="0 0 46 48"><ellipse cx="21" cy="28" rx="20" ry="18" fill="#ef5c24"/><path d="M19 10Q22 0 39 1Q34 11 19 10" fill="#232522"/><path d="M22 10Q29 26 19 46" fill="none" stroke="#f7f5ef" stroke-width="1.4"/></svg><b>借景　Torii Lens</b><span>每组左图为鸟居　/　右图为星云</span></header>
 <main>${[['base','湖上星夜','原景'],...styles,['demo','一景多窗','同屏拼接']].map(([k,n,s],i)=>'<article><div><em>'+(i===11?'✳':String(i).padStart(2,'0'))+'</em><b>'+n+'</b><span>'+s+'</span></div><section><img src="plates/'+k+'0.webp"><img src="plates/'+k+'1.webp"></section></article>').join('')}</main></html>`)
 await pg.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
 await pg.screenshot({path:'overview.jpg',quality:95,fullPage:true})
}finally{await b.close()}