// Render a short seamless loop through both scenes, using the live drawing code.
import {chromium} from 'playwright-core'
import sharp from 'sharp'
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'})
try {
  const page=await browser.newPage({viewport:{width:832,height:468}})
  await page.goto(new URL('../index.html?check',import.meta.url).href)
  await page.waitForSelector('html[data-ready=yes]')
  await page.evaluate(()=>document.fonts.ready)
  const frames=[],length=84
  for(let i=0;i<length;i++){
    const u=i/length*2*Math.PI,phase=.5-.5*Math.cos(u),p=Math.max(0,Math.min(1,(phase-.24)*1.92))
    const layout=[
      ['pixel',94+87*Math.sin(u),91+18*Math.cos(u),196,236],
      ['glass',411+55*Math.sin(2*u),42+28*phase,251,262],
      ['paper',253+132*Math.cos(u),252-24*Math.cos(u),217,155]
    ]
    await page.evaluate(([p,t,layout])=>probe.show('base',p,t,layout),[p,1.65+3.4*phase,layout])
    frames.push(await page.screenshot())
  }
  const out=await sharp(frames,{join:{animated:true}}).webp({quality:78,effort:3,loop:0,delay:85}).toFile('preview.webp')
  console.log('Preview',out.pages,'frames',out.size,'bytes')
} finally{await browser.close()}