import './play.css'
import './captions.css'
import {workbench} from './lenses.js'
import {ferry} from './ferry.js'
import {studio,clamp,smooth} from './scene.js'
import {sample,comets,ornaments} from './world.js'
import {styles,keys} from './styles.js'
import {print as graphic} from './print.js'
import {nature} from './nature.js'
import {minimal} from './minimal.js'
import {cyber} from './cyber.js'
import {clay} from './clay.js'
import {pixel} from './pixel.js'
import {glass} from './glass.js'
import {paper} from './paper.js'
const $=id=>document.getElementById(id)
const world=$('world'),stars=$('stars'),top=$('top')
const args=new URLSearchParams(location.search)
const host=window.chrome?.webview
const floating=!!host&&keys.includes(args.get('floating'))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const sheet=document.createElement('canvas')
const ctx=sheet.getContext('2d',{alpha:false})
const overlay=top.getContext('2d')
const pointer={x:0,y:0,power:0},wakes={wakeA:{x:0,y:0,k:0},wakeB:{x:0,y:0,k:0},wakeC:{x:0,y:0,k:0}}
const meteors=comets(),stillClay=[]
let width,height,density,night,seq=0,state,crop,override=false,last
let end=Number(args.get('p')==='1'),p=end,t=0,mouse=false,seedTime=0
const liveArt={ink:nature,snow:nature,clay,cyber,minimal,bauhaus:graphic,manga:graphic,pixel,glass,paper}
const bench=workbench({floating,host,reduced,moveMouse,toggle,progress:()=>p})
history.scrollRestoration='manual'
function multiple(){
  const frames=width>height?
    [['pixel',.096,.202,.265,.49],['glass',.517,.137,.305,.494],['paper',.338,.552,.25,.293]]:
    [['pixel',.06,.13,.52,.34],['glass',.46,.32,.51,.31],['paper',.17,.58,.51,.23]]
  for(const [art,x,y,w,h] of frames)bench.open(keys.indexOf(art),'none',{x:x*width,y:y*height,w:w*width,h:h*height})
}
const range=()=>Math.max(1,document.documentElement.scrollHeight-innerHeight)
function toggle(){end=end<.5?1:0;scrollTo(0,range()*end)}
function size(el,w,h,scale){
  const W=Math.max(1,Math.round(w*scale)),H=Math.max(1,Math.round(h*scale))
  if(el.width!==W)el.width=W
  if(el.height!==H)el.height=H
}
function resize(){
  width=Math.max(1,world.clientWidth);height=Math.max(1,world.clientHeight)
  density=Math.min(devicePixelRatio,1.65,Math.sqrt(2190000/(width*height)))
  if(!floating){
    size(top,width,height,density)
    night?.resize(width,height)
    scrollTo(0,end*range())
  }
  bench.resize(width,height)
}
function moveMouse(e){
  if(floating&&crop&&!crop.full){
    pointer.x=(crop.x+e.clientX*(crop.zoom||1)-crop.w*.5)*1000/crop.h
    pointer.y=(crop.y+e.clientY*(crop.zoom||1))*1000/crop.h
  }else{
    pointer.x=(e.clientX-width*.5)*1000/height;pointer.y=e.clientY*1000/height
  }
  mouse=true
  if(!reduced.matches&&p>.55){
    const now=performance.now()
    if(!seq||now-seedTime>88){seq++;seedTime=now}
    const entry=Object.values(wakes)[(seq-1)%3]
    entry.k=.84;entry.x=pointer.x;entry.y=pointer.y
  }
}

addEventListener('pointerup',e=>{if(e.pointerType==='touch')mouse=false})
document.addEventListener('pointerleave',()=>{mouse=false})
addEventListener('blur',()=>{mouse=false})
addEventListener('scroll',()=>{if(!floating)end=clamp(scrollY/range())},{passive:true})
addEventListener('resize',resize)
const camera=(c,h,w)=>c.setTransform(h/1000,0,0,h/1000,w/2,0)
function render(now,dt){
  const whole=floating&&crop&&!crop.full
  const W=whole?crop.w:width,H=whole?crop.h:height,w=W/H*1000
  if(whole&&crop.speedSeeds?.length===6)meteors.forEach((o,i)=>o.s=crop.speedSeeds[i])
  state=sample(w,p,t,pointer,wakes,meteors,dt)
  const {back,list}=bench.frame(now,crop)
  if(back){
    night?.draw(state)
    overlay.resetTransform();overlay.clearRect(0,0,top.width,top.height)
    camera(overlay,top.height,top.width)
    if(!night)minimal(overlay,state)
    else {ornaments(overlay,state);ferry(overlay,state)}
  }
  const alpha=smooth(.82,.97,p)
  const hide=alpha<.64||!back
  if(stars.inert!==hide)stars.inert=hide
  if(stars.style.opacity!==String(alpha))stars.style.opacity=alpha
  const text=end<.5?'星云 ↓':'鸟居 ↑'
  if($('swap').textContent!==text)$('swap').textContent=text
  if(!list.length)return
  // One scratch surface for the entire stack. Duplicate styles share the same pass.
  // Every window then copies its own world-space rectangle and keeps its own DOM.
  const groups=new Map()
  for(const a of list){
    const key=keys[a.index]
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(a)
  }
  const detail=Math.min(density,Math.sqrt(2160000/(W*H*Math.max(1,groups.size*.56))))
  size(sheet,W,H,detail)
  const zoom=whole?crop.zoom||1:1,ox=whole?crop.x:0,oy=whole?crop.y:0
  for(const [key,windows] of groups){
    camera(ctx,sheet.height,sheet.width)
    ctx.save()
    if(!night&&!floating&&key==='clay'){
      const img=stillClay[Number(p>.5)]
      if(img?.naturalWidth)ctx.drawImage(img,-w/2,0,w,1000)
      else minimal(ctx,state)
    }else{
      liveArt[key](ctx,state,key)
      if(key!=='pixel')ferry(ctx,state,key)
    }
    ctx.restore()
    for(const a of windows){
      const b=a.box,c=a.ctx
      if(b.w<1||b.h<1)continue
      size(a.view,b.w,b.h,Math.min(density,detail*zoom))
      const x=-b.x-ox/zoom,y=-b.y-oy/zoom
      c.setTransform(a.view.width/b.w,0,0,a.view.height/b.h,0,0)
      c.imageSmoothingEnabled=key!=='pixel'
      c.clearRect(0,0,b.w,b.h)
      c.drawImage(sheet,x,y,W/zoom,H/zoom)
      const rush=a.changed>=0?1-smooth(0,300,now-a.changed):0
      if(!reduced.matches&&(rush>0||a.shift)){
        const force=Math.max(rush,.16)
        for(let i=0;i<6;i++){
          const fringe=b.h*((.119*i+now*.0015)%1)
          c.save();c.beginPath();c.rect(0,fringe,b.w,2+i*2);c.clip()
          c.drawImage(sheet,x+(i%2?1:-1)*force*(14+i*8),y,W/zoom,H/zoom);c.restore()
        }
      }
      a.shift=false
    }
  }
}
function frame(now){
  if(override)return
  const dt=last?Math.min(.08,(now-last)*.001):.016;last=now
  const still=reduced.matches
  if(!floating){
    p+=clamp((end-p)*(1-Math.exp(-8.7*dt)),-dt*.67,dt*.67)
    if(Math.abs(end-p)<.00004||still)p=end
    t+=still?0:Math.min(.045,dt)
  }else if(!crop)t+=dt
  pointer.power+=((mouse&&!still?1:0)-pointer.power)*(1-Math.exp(-dt*(mouse?11:3.3)))
  for(const e of Object.values(wakes))e.k*=Math.exp(-dt*2.9)
  render(now,still?0:dt)
  if(host&&!floating)host.postMessage({kind:'frame',p,t,speedSeeds:meteors.map(a=>a.s)})
  requestAnimationFrame(frame)
}
async function init(){
  if(floating){
    addEventListener('wheel',e=>host.postMessage({kind:'scroll',dy:e.deltaY*(e.deltaMode===1?16:1)}),{passive:true})
    document.documentElement.className='float'
    host.addEventListener('message',e=>{
      if(e.data?.kind==='crop'){crop=e.data;p=crop.p;t=crop.t}
    })
  }else{
    host?.addEventListener('message',e=>{
      if(e.data?.kind==='scroll')scrollBy(0,e.data.dy)
    })
    try{night=await studio($('night'))}catch(e){
      console.warn(e);$('error').hidden=false
      for(let i=0;i<2;i++){
        const img=new Image();img.src='plates/clay'+i+'.webp';stillClay.push(img)
      }
    }
  }

  resize()
  if(floating||args.has('style')){
    const i=Math.max(0,keys.indexOf(args.get(floating?'floating':'style')))
    const a=bench.open(i,args.get('topic')??'none',undefined,floating)
    if(args.has('full')&&!floating)bench.expand(a,true)
  }
  if(!floating&&args.has('demo'))multiple()
  if(args.has('clean'))world.classList.add('clean')
  if(args.has('check')){
    window.probe={
      show(key,progress,seconds=1.65,layout=[]){
        override=true;p=end=progress;t=seconds
        bench.clear();Object.assign(meteors,comets())
        world.classList.add('clean')
        if(key==='demo')multiple()
        else if(key!=='base')bench.expand(bench.open(keys.indexOf(key)),true)
        for(const [art,x,y,w,h] of layout)bench.open(keys.indexOf(art),'none',{x,y,w,h})
        for(const a of bench.items)a.changed=-1
        render(performance.now(),0)
      },
      read:()=>({p,t,power:pointer.power,wakes,webGL:!!night,gate:state.gateY,specks:state.specks,
        windows:bench.items.map(a=>({id:a.el.dataset.id,key:keys[a.index],topic:a.topic,box:a.box,full:a.full}))})
    }
  }
  frame(performance.now());document.documentElement.dataset.ready='yes'
}
init()