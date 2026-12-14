// Night ferry. The entire waterfront is cached together, so the same marks
// that outline the buildings reappear in the moving strips on the water.
const {sin,cos,PI,abs,min}=Math,all=PI*2
const cyan='#48fffa',pulse='#ff298d',lilac='#8855ff',night='#090822'
const panels=new Map()
function rand(seed){return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)}
function grad(c,a,b,...stops){
  const g=c.createLinearGradient(0,a,0,b)
  stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s))
  return g
}
function box(c,f,x,y,w,h){c.fillStyle=f;c.fillRect(x,y,w,h)}
function glow(c,x,y,r,color,intensity='83'){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color+intensity);g.addColorStop(.36,color+'2e');g.addColorStop(1,color+'00')
  box(c,g,x-r,y-r,r*2,r*2)
}
function dot(c,x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,all);c.fillStyle=color;c.fill()
}
function draw(c,d,color,w){
  const p=typeof d==='string'?new Path2D(d):d
  if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke(p)}
  else {c.fillStyle=color;c.fill(p)}
}
function neon(c,d,color,w=2){
  const p=typeof d==='string'?new Path2D(d):d
  draw(c,p,color+'16',w*11)
  draw(c,p,color+'42',w*4.2)
  draw(c,p,color,w)
  draw(c,p,'#ffffffb7',w*.35)
}
function texture(name,w,h,fn){
  const width=Math.ceil(w),height=Math.ceil(h)
  let cv=panels.get(name)
  if(!cv||cv.width!==width||cv.height!==height){
    cv=document.createElement('canvas')
    cv.width=width;cv.height=height
    const c=cv.getContext('2d')
    c.translate(width*.5,0);fn(c)
    panels.set(name,cv)
  }
  return cv
}
function skyline(c,w){
  const rng=rand(1913),nightfall=grad(c,0,795,'#080725','#211358','#a12597','#ff756e')
  box(c,nightfall,-w/2,0,w,800)
  glow(c,-76,480,371,'#ff347e','db')
  c.save()
  c.beginPath();c.arc(-76,488,155,0,all);c.clip()
  box(c,grad(c,327,635,'#fffed0','#ff887d','#ff346d'),-243,330,323,324)
  for(let i=0;i<15;i++)box(c,nightfall,-249,447+i*14,339,1+i*.82)
  c.restore()
  for(let j=0;j<3;j++){
    for(let x=-w*.55;x<w*.52;){
      const d=14+(19+j*18)*rng(),left=x
      const height=18+(2-j)*16+(65+(132+j*96)*min(1,(abs(x)/w*2)**1.8))*rng()
      const y=800-height,fg=['#512068','#251146','#090c29'][j]
      const light=rng()>.49?cyan:rng()>.6?pulse:'#ffcb89'
      box(c,fg,left,y,d,height)
      box(c,fg,left+d*.24,y-12,d*.63,14)
      box(c,fg,left+d*.45,y-47,2,52)
      dot(c,left+d*.45,y-47,1.7,light)
      box(c,'#fe7fd817',x+d*.56,y,d*.44,height)
      for(let k=y+5;k<797;k+=7){
        if(k>y+16&&rng()<.3)continue
        for(let u=left+4;u<left+d-2;u+=7){
          if(rng()>.58)box(c,light+(rng()>.82?'b8':'54'),u,k,2+rng()*4,2.4)
        }
      }
      if(j===2&&d>29&&height>60){
        const offset=x+d*.68
        box(c,light+'66',x,y,d,1.7)
        box(c,light+'42',offset-4,y+8,10,height*.67)
        box(c,light,offset,y+8,2.3,height*.67)
        if(rng()<.28){
          box(c,night,x-6,y+7,21,59)
          box(c,light,x-5,y+8,15,56)
          for(let i=0;i<11;i++)box(c,night,x-4,y+10+i*5,rng()*12,2)
        }
      }
      x+=d*(.6+rng()*.58)
    }
    box(c,grad(c,414,800,'#52229200',j===2?'#0c0c2600':'#ee44a28c'),-w/2,414,w,386)
  }
  for(const x of w<850?[-.52*w,.504*w]:[-.45*w,.291*w,.474*w]){
    const color=x>0?pulse:cyan,y=156+rng()*214
    box(c,night,x-34,y,68,800-y)
    box(c,night,x-11,y-47,24,63)
    box(c,night,x-6,y-136,3,147)
    glow(c,x-5,y-137,22,color)
    dot(c,x-5,y-137,2,color)
    box(c,'#491450',x+12,y,20,800-y)
    for(let i=0;i<17;i++){
      const yy=y+6+i*25
      box(c,rng()>.52?color+'aa':lilac+'55',x-30,yy,39,2)
      for(let k=0;k<4;k++)box(c,color+'66',x-29+k*8,yy+6,2,11)
    }
    const p=new Path2D()
    p.moveTo(x-33,y+60);p.lineTo(x-33,y+2);p.lineTo(x+11,y+2);p.lineTo(x+11,y+302)
    neon(c,p,color,2.5)
  }
  // A lit pagoda keeps the right bank recognizable in a small crop.
  c.save();c.translate(.379*w,796)
  const narrow=min(1,w/810)
  c.scale(narrow,narrow)
  glow(c,0,-120,154,pulse)
  box(c,night,-3,-217,6,217)
  neon(c,'M0-217V-140',pulse,2.6)
  for(let j=0;j<4;j++){
    const a=69-j*8,y=-12-j*34
    box(c,night,-a*.58,y-30,a*1.16,46)
    for(let i=-2;i<=2;i++)box(c,'#ff9997',10*i-2,y-16,4,14)
    c.save();c.translate(0,y-30);c.scale(a/68,1)
    draw(c,'M-69 -4L-42 -6 0 -27 42 -6 69 -4 50 7 -50 7Z',night)
    neon(c,'M-69 -4Q0 10 69 -4',pulse,3)
    draw(c,'M-48 6H48',cyan,1.6)
    c.restore()
  }
  c.restore()
  box(c,night,-w/2,794,w,6)
  for(let i=0;i<w/7;i++)box(c,i%2?cyan:pulse,(rng()-.5)*w,795,2+rng()*14,rng()*3)
  c.globalCompositeOperation='destination-out'
  box(c,grad(c,0,159,'#000','#0000'),-w/2,0,w,159)
  c.globalCompositeOperation='source-over'
}
function timber(c){
  c.translate(0,90)
  box(c,night,-439,120,878,45)
  box(c,'#731259',-432,129,864,10)
  neon(c,'M-432 127H432 M-413 157H413',pulse,3)
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1);c.transform(1,0,.06,1,272,0)
    const g=c.createLinearGradient(-42,0,42,0)
    ;['#e73e96','#5a124d','#110a30','#030921','#0c2e53','#160c31'].forEach((v,i)=>g.addColorStop(i/5,v))
    box(c,g,-42,60,84,660)
    for(let j=0;j<25;j++)box(c,'#001d3c87',-39,275+j*10,78,2)
    draw(c,'M-23 168L-21 425 -3 449 -3 630 M15 251V405L0 421',pulse+'81',2.2)
    neon(c,'M-39 90V641M-24 92V213',pulse,4)
    neon(c,'M32 76V327L15 346V608',cyan,2.6)
    for(const y of [71,153,606,688]){
      box(c,night,-47,y,94,28)
      box(c,'#40135a',-45,y+5,90,8)
      neon(c,'M-45 '+(y+7)+'h90',y>600?cyan:pulse,2.5)
      box(c,cyan,-42,y+20,67,1)
    }
    c.restore()
  }
  draw(c,'M-509-42Q0 33 509-42L452 50Q0 100 -452 50Z',night)
  draw(c,'M-493-26Q0 43 493-26L471 4Q0 66 -471 4Z','#59114e')
  neon(c,'M-507-39Q0 36 507-39',cyan,4.5)
  neon(c,'M-474 6Q0 69 474 6M-466 18Q0 81 466 18',pulse,4.1)
  draw(c,'M-454 43Q0 96 454 43',lilac,5)
  for(let i=-36;i<=36;i++)box(c,i%4?pulse:cyan,13*i,14-33*(i/36)**2,3,9)
  draw(c,'M-275 168Q0 312 275 168',night,10)
  neon(c,'M-275 166Q0 310 275 166',cyan,2)
  draw(c,'M-275 161Q0 347 275 162',night,2.3)
}
function port(c,s){
  const {w,horizon:h,gateY,gateScale:g,t}=s
  const surface=texture('city',w,800,ctx=>skyline(ctx,w))
  c.save();c.translate(0,h)
  c.drawImage(surface,-w*.5,-800,w,800)
  if(h<1000){
    c.save();c.beginPath();c.rect(-w/2,0,w,1001-h);c.clip()
    c.scale(1,-1);c.drawImage(surface,-w/2,-500,w,500)
    c.restore()
    const rng=rand(315)
    for(let i=0;i<1002-h;i+=3){
      const x=(sin(i*1.1+t)+rng()*2-1)*i*.086
      c.drawImage(surface,0,782-i*1.52,surface.width,7,x-w/2-11,i,w+22,3)
    }
    box(c,grad(c,0,250,'#09103231','#160d48a3','#01071beb'),-w*.5,0,w,500)
    for(let i=0;i<346;i++){
      const x=(rng()-.5)*w+8*sin(i*.89+t*.68),y=rng()*242
      const light=i%3?pulse:cyan
      box(c,light+'5d',x,y,6+43*rng(),rng()*1.9)
      if(i<23){
        glow(c,x,y,31,light)
        box(c,light,x-3,y-10,8,10)
        box(c,'#fff',x-1,y-8,4,6)
      }
    }
  }
  c.restore()
  c.save();c.translate(-w/2,gateY-136)
  c.scale(min(1,w/1250),min(1,w/950))
  for(let i=0;i<6;i++){
    const sag=190+43*i
    draw(c,'M-7 '+(66+i*11)+'Q128 '+sag+' 565 -6',night,i%3?2:9)
  }
  c.rotate(-.92)
  box(c,night,-380,133,640,39)
  box(c,cyan,-387,141,596,3)
  for(let i=0;i<32;i++)box(c,pulse,-300+i*15,160,8,6)
  c.restore()
  if(gateY-96*g>1000)return
  c.save()
  c.translate(0,gateY);c.scale(g,g)
  const frame=texture('torii',1120,865,timber)
  c.drawImage(frame,-560,-90)
  for(let i=-2;i<=2;i++){
    c.save();c.translate(i*106,240-i*i*10.73)
    c.rotate(-.086*i+.14*sin(t*1.4+i))
    const color=i%2?cyan:pulse
    glow(c,0,22,49,color)
    box(c,night,-9,0,18,45)
    box(c,color,-7,2,14,41)
    for(let j=0;j<6;j++)box(c,night,-4,5+j*5,j%3?7:4,2)
    c.restore()
  }
  c.restore()
}

function electron(c,s){
  const {orbit:R,angle:a,orbY,t,r}=s
  c.save();c.translate(0,orbY);c.globalAlpha*=s.reveal
  glow(c,0,0,R*1.62,lilac,'60')
  c.save();c.rotate(a+PI*.12)
  for(let j=0;j<2;j++){
    const start=j*PI,end=start+PI*.88,color=j?pulse:cyan
    const ring=new Path2D()
    ring.arc(0,0,R,start+.16,end)
    neon(c,ring,color,2.9)
    const stream=new Path2D()
    stream.arc(0,0,R-12,start+.88,end-.18)
    draw(c,stream,color+'ae',7)
    for(let i=0;i<38;i++){
      const theta=start+.2+i*.066,x=cos(theta),y=sin(theta)
      const line=new Path2D()
      line.moveTo((R+9)*x,(R+9)*y)
      const outer=R+(i%5?15:24)
      line.lineTo(outer*x,outer*y)
      draw(c,line,color,i%5?1:2.7)
    }
    glow(c,R*cos(end),R*sin(end),49,color)
    dot(c,R*cos(end),R*sin(end),6,'#fff')
  }
  c.restore()
  const influence=Math.exp(-Math.hypot(s.pointer.x,s.pointer.y-orbY)/R)*s.pointer.power
  c.rotate(-.108+.039*sin(t)+influence*.23)
  c.scale(r/166,r/166)
  glow(c,-40,16,237,pulse,'90')
  c.beginPath();c.ellipse(0,0,166,139,0,0,all)
  c.fillStyle=grad(c,-139,139,'#ff5d32','#5b113b','#28082c','#c02057');c.fill()
  const phase=t*.36+influence*1.2
  for(let j=0;j<2;j++){
    c.save()
    const lines=new Path2D()
    for(let i=0;i<30;i++){
      const v=i*PI/15+phase,depth=sin(v)
      if((depth>=0)!==Boolean(j))continue
      for(let k=0;k<=44;k++){
        const q=PI*k/44,radius=166*sin(q)
        const x=radius*cos(v),y=139*cos(q)+depth*radius*.17
        if(k===0)lines.moveTo(x,y);else lines.lineTo(x,y)
      }
    }
    for(let k=1;k<21;k++){
      const q=k*PI/21,y=139*cos(q),h=166*sin(q)
      lines.moveTo(h,y)
      lines.ellipse(0,y,h,.17*h,0,0,PI,j===0)
    }
    draw(c,lines,j?'#ff9945':'#ff297c65',j?1.65:1.3)
    c.restore()
  }
  const contour=new Path2D()
  contour.ellipse(0,0,166,140,0,0,all)
  neon(c,contour,'#ff6333',3.2)
  const scan=sin(t*.84)*131,L=166*Math.sqrt(1-(scan/139)**2)
  box(c,cyan+'32',-L-19,scan-8,2*L+11,13)
  box(c,'#fff2a0',-L-12,scan-5,2*L+16,3)
  glow(c,-L,scan,51,'#ffb831','de')
  neon(c,'M-6-160Q7-136 0-125','#ffc461',4)
  const leaf='M0-143Q50-241 141-208Q94-130 0-143Z'
  draw(c,leaf,'#0d656a')
  neon(c,leaf,cyan,3.3)
  neon(c,'M8-147Q73-198 132-207',cyan,1.9)
  for(let i=1;i<9;i++)box(c,cyan,12+i*11,-141-i*5,6,1.5)
  c.restore()
}
export function cyber(c,s){
  c.save()
  const w=s.w
  box(c,grad(c,0,1000,'#02051a','#160d3b','#05031b'),-w/2,0,w,1000)
  const rng=rand(443)
  glow(c,-w*.45,410,599,'#003fee')
  glow(c,w*.47,600,490,pulse,'32')
  for(let i=0;i<650;i++){
    const x=(rng()-.5)*w,y=rng()*1000
    box(c,i%4?'#7a9aff6e':'#93fffe99',x,y,1+rng()*4,1+rng()*2)
  }
  c.save();c.globalAlpha*=s.reveal
  for(const side of [-1,1]){
    c.save();c.scale(side,1)
    c.translate(w*.5,0)
    c.scale(min(1,w/1300),1)
    const color=side>0?pulse:cyan
    for(let i=0;i<8;i++){
      const x=-6-i*31
      draw(c,'M'+x+' 952L'+x+' 699l160 -160 M'+(x+50)+' 0V290l-135 135v89',color+'5a',1.2)
    }
    neon(c,'M-114 0V256L-243 385V475',color,1.8)
    neon(c,'M-38 993V794L-147 685V624',color,2.3)
    c.restore()
  }
  c.restore()
  if(s.reveal>0&&s.orbit>0&&s.r>0)electron(c,s)
  if(s.horizon<1800 || s.gateY<1320)port(c,s)
  c.save()
  c.globalAlpha*=.59-.47*s.reveal
  for(let i=0;i<162;i++){
    const x=(rng()-.5)*w,y=(rng()*1300+s.t*(190+rng()*233))%1200-150
    const p=new Path2D();p.moveTo(x,y);p.lineTo(x-6,y+23)
    draw(c,p,i%2?'#bee3ff89':'#ba73f36d',1.22)
  }
  c.restore()
  for(let i=0;i<s.specks.length;i++){
    const v=s.specks[i]
    c.save();c.translate(v.x,v.y);c.rotate(-.42)
    const color=i%2?pulse:cyan
    glow(c,0,0,31,color)
    box(c,color,0,-1,37+75*v.k,2)
    box(c,color,6,3,23+46*v.k,2)
    box(c,'#fff',0,-2,17,4)
    c.restore()
  }
  c.restore()
}