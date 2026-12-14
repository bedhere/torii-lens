import {chromium} from 'playwright-core'
import sharp from 'sharp'
import {keys} from '../src/styles.js'
import {mkdirSync} from 'node:fs'
mkdirSync('plates',{recursive:true})
mkdirSync('.checks',{recursive:true})
const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'})
try{
 const pg=await b.newPage({viewport:{width:1440,height:810}})
 pg.on('pageerror',e=>console.log(e))
 pg.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,800))})
 await pg.goto(new URL('../index.html?check',import.meta.url).href)
 await pg.waitForFunction(()=>window.probe,null,{timeout:8000})
 await pg.evaluate(()=>document.fonts.ready)
 console.log('WebGL',await pg.evaluate(()=>probe.read().webGL))
 const images=[]
 for(const [i,k] of ['base',...keys,'demo'].entries())for(let p=0;p<=1;p++){
   await pg.evaluate(([k,p])=>probe.show(k,p),[k,p])
   await pg.waitForTimeout(110)
   const pic=await pg.screenshot()
   await sharp(pic).webp({quality:90}).toFile('plates/'+k+p+'.webp')
   images.push({input:await sharp(pic).resize(390,219).toBuffer(),left:(i%2*2+p)*392,top:Math.floor(i/2)*221})
   console.log(k,p)
 }
 await sharp({create:{width:1568,height:1326,channels:3,background:'#EEE6DB'}}).composite(images).png().toFile('.checks/contact.png')
}finally{await b.close()}