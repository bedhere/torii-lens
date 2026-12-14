import {chromium} from 'playwright-core'
import {strict as assert} from 'node:assert'
import {keys} from '../src/styles.js'
import sharp from 'sharp'
import {mkdirSync} from 'node:fs'
mkdirSync('.checks',{recursive:true})
const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'})
const errors=[]
try{
 const pg=await b.newPage({viewport:{width:1440,height:900}})
 pg.on('pageerror',e=>errors.push(e.message))
 for(const url of [new URL('../gallery.html',import.meta.url).href,...process.argv.slice(2)]){
  await pg.goto(url)
  await pg.waitForSelector('#cards button')
  const snap=async (file,w)=>sharp(await pg.screenshot({fullPage:true})).resize(w).toFile('.checks/'+file+'.png')
  await pg.setViewportSize({width:1440,height:900})
  await snap('album',1050)
  await pg.click('#fruit')
  await pg.selectOption('#topic','friends')
  const track=await pg.locator('#split').boundingBox()
  await pg.mouse.move(track.x+track.width*.44,track.y+65);await pg.mouse.down();await pg.mouse.move(track.x+track.width*.82,track.y+65,{steps:6});await pg.mouse.up()
  assert.ok(Number(await pg.inputValue('#split'))>75)
  for(const [i,key] of keys.entries()){
   await pg.click('#cards button:nth-child('+(i+1)+')')
   await pg.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
   assert.equal(await pg.getAttribute('#try','href'),'index.html?style='+key+'&p=1&topic=friends')
  }
  await pg.click('#single')
  assert.equal(await pg.isVisible('#split'),false)
  await pg.click('#single')
  await pg.keyboard.press('3')
  await pg.setViewportSize({width:390,height:844})
  await snap('album-mobile',390)
  for(const w of [320,375,540,770,850,1150,1366,1920]){
    await pg.setViewportSize({width:w,height:768})
    assert.ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow at '+w)
  }
  await pg.click('#full')
  await pg.waitForSelector('html[data-ready=yes]')
  assert.ok(await pg.isVisible('.lens.full[data-topic=friends]'))
  await pg.click('.lens.active [data-act=close]')
  await pg.click('#album')
  await pg.waitForSelector('#cards button')
  console.log('gallery PASS',url)
 }
 assert.deepEqual(errors,[])
} finally {await b.close()}