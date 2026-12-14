import {styles,keys} from './styles.js'
import {letter,topics} from './captions.js'
import {smooth} from './scene.js'

const $=id=>document.getElementById(id)
const bound=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
const pos=e=>({x:e.clientX,y:e.clientY})
const now=()=>performance.now()
const axes=['x','y','w','h']
const span=(x,y,w,h)=>({x,y,w,h})

// Back to front. The last expanded window acts as the background for new lenses.
// Element identity stays stable when raising a lens, preserving pointer capture.
export function workbench({floating,host,reduced,moveMouse,toggle,progress}){
  const world=$('world'),stack=$('stack'),palette=$('palette'),guide=$('guide')
  const items=[]
  let width=1,height=1,cursor=-1,id=0,hold,drag,blockClick=false,base=null
  const front=()=>items.at(-1)
  const viewport=()=>span(0,0,width,height)
  const fit=b=>{
    const w=bound(b.w,Math.min(185,width),width),h=bound(b.h,Math.min(110,height),height)
    return span(bound(b.x,0,width-w),bound(b.y,0,height-h),w,h)
  }
  const next=()=>((front()?.index??cursor)+1)%keys.length
  const setBox=(a,b)=>{
    a.box=b
    // Leave space for the global controls at the top of the viewport.
    a.el.classList.toggle('nearTop',b.y<50&&(b.x+b.w>width-335||b.x+b.w<310))
    a.el.style.cssText='left:'+b.x+'px;top:'+b.y+'px;width:'+b.w+'px;height:'+b.h+'px;z-index:'+items.indexOf(a)
  }
  function initial(){
    const W=Math.min(width*.63,height*.58),H=Math.min(height*.62,W*1.21)
    const offset=items.length-(base?1:0)
    const i=offset%6
    if(width<650)return fit(span(width*(i%2?.06:.31),height*(.17+(i%3)*.12),W,H))
    const left=[.5*width-W*.028,.5*width-W*1.08,.5*width-W*.47,.085*width,.915*width-W,.5*width-W*.88][i]
    return fit(span(left,height*[.178,.248,.11,.14,.285,.19][i],W,H))
  }
  function sync(){
    const top=front(),count=items.length-(base?1:0)
    items.forEach((a,i)=>{
      a.el.style.zIndex=i
      a.el.classList.toggle('active',a===top)
      a.el.classList.toggle('full',a.full)
      a.el.classList.toggle('pinned',a===base)
      a.el.dataset.style=keys[a.index]
      a.el.dataset.topic=a.topic
      a.el.setAttribute('aria-label',styles[a.index][1]+' · '+topics[a.topic][0])
    })
    $('clear').hidden=count===0
    $('count').textContent=count
    guide.textContent=top?'长按再开一窗　·　拖动移窗　·　双击展开':'长按拖出窗口　·　滚轮抬头'
    Array.from(palette.children).forEach((b,i)=>{
      b.classList.toggle('active',top?.index===i)
      b.setAttribute('aria-pressed',top?.index===i)
    })
  }
  function raise(a){
    if(!a||front()===a||a===base||a.full)return
    items.splice(items.indexOf(a),1);items.push(a)
    sync()
  }
  function topic(a,name){
    a.topic=Object.hasOwn(topics,name)?name:'none'
    if(a.topic!=='none')a.lastTopic=a.topic
    a.select.value=a.topic
    a.el.querySelector('.sectionPick span').textContent=a.topic==='none'?'栏目':topics[a.topic][0]
    letter(a.print,keys[a.index],a.topic)
    sync()
  }
  function style(a,i){
    if(!a)return open(i)
    a.index=cursor=(i+keys.length)%keys.length
    a.changed=now()
    topic(a,a.topic)
    return a
  }
  function expand(a,instant=false){
    if(!a)return
    if(a===base){host.postMessage({kind:'maximize'});return}
    raise(a)
    if(!a.full)a.pose={...a.box}
    a.full=!a.full
    const to=a.full?viewport():fit(a.pose)
    a.travel=null
    if(instant||reduced.matches)setBox(a,to)
    else a.travel={start:now(),source:a.box,to}
    sync()
  }
  function close(a){
    if(!a)return
    if(a===base){host.postMessage({kind:'close'});return}
    const i=items.indexOf(a)
    if(i<0)return
    if(drag?.lens===a)drag=null
    items.splice(i,1)
    a.view.width=a.view.height=1
    a.el.remove()
    sync()
  }
  const clear=()=>{for(const a of items.slice().reverse())if(a!==base)close(a)}
  function detach(a){
    const b=a.full?a.pose:a.box
    host.postMessage({kind:'detach',style:keys[a.index],topic:a.topic,
      region:[b.x/width,b.y/height,b.w/width,b.h/height]})
    close(a)
  }
  function open(i=next(),name='none',box=initial(),pin=false){
    const el=$('lens').content.firstElementChild.cloneNode(true)
    const view=el.querySelector('canvas'),select=el.querySelector('select')
    const a={el,view,select,ctx:view.getContext('2d'),print:el.querySelector('.imprint'),
      index:i,topic:'none',lastTopic:'about',full:false,changed:-1,travel:null,shift:false}
    if(pin)base=a
    el.dataset.id=++id
    for(const [key,[title]] of Object.entries(topics))select.add(new Option(title,key))
    select.onchange=()=>{topic(a,select.value);select.blur()}
    for(const btn of el.querySelectorAll('[data-act]')){
      const action=btn.dataset.act
      if(action==='detach')btn.hidden=!host||pin
      btn.onclick=()=>{
        if(action==='more')style(a,a.index+1)
        else if(action==='expand')expand(a)
        else if(action==='close')close(a)
        else if(action==='detach')detach(a)
      }
    }
    el.ondblclick=e=>{if(!e.target.closest('.tools,.handle'))expand(a)}
    el.onfocusin=()=>raise(a)
    items.push(a);stack.append(el)
    setBox(a,pin?viewport():fit(box))
    a.changed=now()
    cursor=i
    topic(a,name)
    return a
  }
  for(const [i,data] of styles.entries()){
    const b=document.createElement('button')
    b.style.setProperty('--tone',data[5]);b.textContent=data[1]
    b.title=((i+1)%10)+' · '+data[2]+'　Shift 点击另开'
    b.onclick=e=>e.shiftKey?open(i):style(front(),i)
    palette.append(b)
  }
  $('add').onclick=()=>open()
  $('swap').onclick=toggle
  $('clear').onclick=clear
  $('album').onclick=()=>{
    $('album').href='gallery.html?style='+keys[front()?.index??Math.max(0,cursor)]+'&p='+(progress()>.5?1:0)
  }
  if(host)$('album').style.display='none'
  for(const b of $('stars').querySelectorAll('button')){
    b.onclick=e=>{if(!(blockClick&&e.detail))open(next(),b.dataset.topic)}
  }
  function cancel(){
    if(hold)clearTimeout(hold.timer)
    hold=null
    $('focusRing').classList.remove('on')
  }
  function begin(start){
    cancel();blockClick=true
    const a=open(start.lens?(start.lens.index+1)%keys.length:next())
    a.el.classList.add('marking')
    setBox(a,span(start.x,start.y,1,1))
    drag={type:'draw',start,lens:a,id:start.id}
    world.setPointerCapture(start.id)
    guide.textContent='松开保留这扇窗'
  }
  world.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||e.target.closest('#hud'))return
    const el=e.target.closest('.lens')
    const lens=el&&items.find(a=>a.el===el)
    blockClick=false
    raise(lens)
    if(e.target.closest('.tools'))return
    moveMouse(e)
    const start={...pos(e),id:e.pointerId,lens}
    if(e.shiftKey){e.preventDefault();begin(start);return}
    if(e.target.closest('.handle')){
      drag={type:'resize',start,lens,id:start.id,box:lens.box}
      world.setPointerCapture(start.id);return
    }
    const ring=$('focusRing')
    ring.style.left=start.x+'px';ring.style.top=start.y+'px';ring.classList.add('on')
    hold={...start,timer:setTimeout(()=>begin(start),350)}
  })
  addEventListener('pointermove',e=>{
    if(!e.isPrimary)return
    moveMouse(e)
    if(hold&&hold.id===e.pointerId&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>7){
      const start=hold,lens=start.lens
      cancel()
      blockClick=true
      if(lens&&lens===base&&!base.el.classList.contains('max')){
        host.postMessage({kind:'drag'});return
      }
      if(lens&&!lens.full&&lens!==base){
        lens.travel=null
        drag={type:'move',start,lens,id:start.id,box:lens.box}
      }else if(e.pointerType==='touch')drag={type:'scroll',start,id:start.id,scroll:scrollY}
      if(drag)world.setPointerCapture(start.id)
    }
    if(!drag||e.pointerId!==drag.id)return
    const {lens,start,box}=drag
    const x=bound(e.clientX,0,width),y=bound(e.clientY,0,height)
    const dx=x-start.x,dy=y-start.y
    if(drag.type==='scroll'){scrollTo(0,drag.scroll-dy);return}
    if(drag.type==='resize'){
      const w=bound(box.w+dx,Math.min(185,width-box.x),width-box.x)
      const h=bound(box.h+dy,Math.min(110,height-box.y),height-box.y)
      setBox(lens,{...box,w,h})
    }else if(drag.type==='move'){
      setBox(lens,fit({...box,x:box.x+dx,y:box.y+dy}))
    }else setBox(lens,span(Math.min(x,start.x),Math.min(y,start.y),Math.abs(dx),Math.abs(dy)))
    lens.shift=true
  })
  function finish(cancelled=false){
    cancel()
    if(drag?.type==='draw'){
      const a=drag.lens,b=a.box
      a.el.classList.remove('marking')
      if(cancelled)close(a)
      else{
        setBox(a,fit(b.w<16&&b.h<16?span(b.x-146,b.y-110,292,220):b))
        a.changed=now();sync()
      }
    }
    drag=null
  }
  addEventListener('pointerup',()=>finish())
  addEventListener('pointercancel',()=>finish(true))
  addEventListener('blur',()=>finish(true))
  addEventListener('scroll',cancel,{passive:true})
  document.addEventListener('pointerleave',()=>{if(!drag)cancel()})
  world.oncontextmenu=e=>e.preventDefault()
  addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.repeat||e.target.closest('select'))return
    const key=e.key.toLowerCase(),a=front()
    if(key==='escape'){
      if(hold||drag){finish(true);return}
      if(world.classList.contains('clean'))world.classList.remove('clean')
      else if(a?.full||(a&&a===base&&a.el.classList.contains('max')))expand(a)
      else close(a)
    }
    if(key==='h')world.classList.toggle('clean')
    if(key==='f')expand(a)
    if(key==='c'&&a)topic(a,a.topic==='none'?a.lastTopic:'none')
    if(key==='n')open()
    if(/^[0-9]$/.test(key))style(a,(Number(key)+9)%10)
    if(key==='arrowleft'||key==='arrowright')style(a,(a?.index??0)+(key==='arrowleft'?-1:1))
    if(key===' '&&!e.target.closest('button')&&!floating){e.preventDefault();toggle()}
  })
  function resize(w,h){
    const scale=b=>fit(span(b.x*rx,b.y*ry,b.w*rx,b.h*ry))
    const rx=w/width,ry=h/height
    width=w;height=h
    for(const a of items){
      if(a.pose)a.pose=scale(a.pose)
      const old=a.travel?.to??a.box
      a.travel=null
      setBox(a,a.full||a===base?viewport():scale(old))
    }
  }
  function frame(time,crop){
    if(base)base.el.classList.toggle('max',!!crop?.full)
    let first=0
    for(const [i,a] of items.entries()){
      if(a.travel){
        const source=a.travel.source,to=a.travel.to,k=smooth(0,400,time-a.travel.start)
        setBox(a,Object.fromEntries(axes.map(axis=>[axis,source[axis]*(1-k)+to[axis]*k])))
        if(k===1)a.travel=null
      }
      if(a.full&&!a.travel)first=i
    }
    const list=items.slice(first)
    items.forEach((a,i)=>{
      if(a.el.hidden!==(i<first))a.el.inert=a.el.hidden=i<first
    })
    world.classList.toggle('crossed',list.some(({box:b})=>b.x<width*.5+height*.113&&b.x+b.w>width*.5-height*.113&&b.y+b.h>height*.571&&b.y<height*.76))
    return {list,back:!floating&&(!list[0]?.full||!!list[0]?.travel)}
  }
  return {items,clear,open,expand,frame,resize}
}