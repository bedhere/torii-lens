// Two treatments of the same composition. Static woodcuts are made once in
// logical pixels. Water, sparks, weather and the central motifs keep moving.
const {sin,cos,PI,min,max,pow}=Math, TAU=2*PI
const cache=new Map()
function seed(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
function canvas(w,h){const e=document.createElement('canvas');e.width=w;e.height=h;return e}
function stops(g,a){a.forEach((s,i)=>g.addColorStop(i/(a.length-1),s));return g}
function grad(c,x,y,a,b,...colors){return stops(c.createLinearGradient(x,y,a,b),colors)}
function halo(c,x,y,r,...colors){return stops(c.createRadialGradient(x,y,0,x,y,r),colors)}
function fill(c,color){c.fillStyle=color;c.fill()}
function stroke(c,color,weight=1){c.strokeStyle=color;c.lineWidth=weight;c.stroke()}
function shape(c,d,color,line,width){
  const p=new Path2D(d)
  if(color){c.fillStyle=color;c.fill(p)}
  if(line){c.strokeStyle=line;c.lineWidth=width||1;c.stroke(p)}
}
function path(c,d,line,width){shape(c,d,null,line,width)}
function rect(c,x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function oval(c,x,y,rx,ry,f,a=0){
  c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);fill(c,f)
}
function dot(c,x,y,r,f){oval(c,x,y,r,r,f)}
function round(c,x,y,w,h,r,f){
  c.beginPath();c.roundRect(x,y,w,h,r);fill(c,f)
}
function plane(c,key,w,h,x,y,paint){
  const id=key+':'+w+':'+h
  let item=cache.get(key)
  if(!item||item.id!==id){
    const el=canvas(w,h),g=el.getContext('2d')
    g.lineJoin=g.lineCap='round'
    paint(g)
    item={id,el};cache.set(key,item)
  }
  c.drawImage(item.el,x,y)
}
function texture(c,w,snow){
  if(!cache.has('paper')){
    const rand=seed(913),el=canvas(384,384),g=el.getContext('2d')
    const d=g.createImageData(384,384)
    for(let i=0;i<d.data.length;i+=4){
      const k=rand()>.48?5:255
      d.data.set([k,k,k,rand()*27],i)
    }
    g.putImageData(d,0,0)
    for(let i=0;i<270;i++){
      const x=rand()*384,y=rand()*384
      rect(g,x,y,1+rand()*24,rand()*1.1,rand()>.4?'#ffffff24':'#43231014')
    }
    cache.set('paper',el)
  }
  c.save();c.globalAlpha*=snow?.25:.76
  rect(c,-w/2,0,w,1000,c.createPattern(cache.get('paper'),'repeat'));c.restore()
}
function sky(g,w,snow){
  const rand=seed(328)
  if(snow){
    rect(g,0,0,w,1000,grad(g,0,-70,0,930,'#1d255a','#324c90','#7298cc','#f5cbd6','#95bada'))
    rect(g,0,0,w,1000,halo(g,w/2,490,600,'#8eeeff36','#72e4ff10','#72e4ff00'))
    // Thin ribbons of aurora are brighter along their lower edge.
    for(let i=0;i<2;i++){
      g.save();g.translate(i*w,i*100);if(i)g.scale(-1,1)
      g.beginPath();g.moveTo(0,-150);g.lineTo(w,-150);g.lineTo(w,82)
      g.bezierCurveTo(.68*w,-53,.45*w,400,.16*w,270)
      g.quadraticCurveTo(.04*w,231,0,323)
      g.clip()
      const rgb=i?'205,149,255':'75,239,237'
      for(let x=0;x<w;x+=5){
        const a=.16+sin(x*.023)*.06+rand()*.061
        rect(g,x,-200,5,680,grad(g,0,-130,0,295,'rgba('+rgb+',0)','rgba('+rgb+','+(a*.4)+')','rgba('+rgb+','+a+')'))
      }
      g.restore()
    }
    for(let i=0;i<.22*w;i++){
      const x=rand()*w,y=rand()*680
      dot(g,x,y,.55+1.7*rand(),'#fff9f17d')
      if(i%12===0)dot(g,x,y,11,halo(g,x,y,11,'#e6faffb5','#e6faff00'))
    }
  }else{
    rect(g,0,0,w,1000,grad(g,0,0,0,1030,'#ded0aa','#faf1d8','#f0dcb3'))
    for(let i=0;i<52;i++){
      const x=rand()*w,y=rand()*830
      oval(g,x,y,40+rand()*254,5+rand()*40,'#94764309',rand()*.07-.035)
    }
    for(let i=0;i<26;i++){
      const x=rand()*w,y=rand()*900
      if(Math.abs(x-w*.5)<w*.20)continue
      const length=32+rand()*w*.16
      for(let j=0;j<5;j++)round(g,x+rand()*90,y+j*7,length*rand()+30,5+rand()*5,3,'#b88c3e36')
    }
    for(let i=0;i<w*.14;i++){
      const x=rand()*w,y=rand()*900,s=1+pow(rand(),5)*14
      rect(g,x,y,s,s*(.25+.72*rand()),'#b2823280')
    }
  }
}
function pine(c,x,y,h,snow){
  c.save();c.translate(x,y);c.scale(h*.01,h*.01)
  rect(c,-3,-69,6,69,snow?'#1e3161':'#282a2d')
  for(let i=0;i<3;i++){
    const a=31-6*i,b=-11-23*i
    c.beginPath();c.moveTo(-a,b)
    c.quadraticCurveTo(-a*.5,b-15,0,b-44)
    c.quadraticCurveTo(a*.38,b-17,a,b-1)
    c.quadraticCurveTo(8,b+7,-a,b)
    fill(c,snow?'#304875':'#262626')
    if(snow){
      c.beginPath();c.moveTo(0,b-43)
      c.quadraticCurveTo(-a*.48,b-18,-a*.93,b-6)
      c.quadraticCurveTo(-a,b+2,-a*.43,b-3)
      c.quadraticCurveTo(-1,b-10,a*.32,b-7)
      c.quadraticCurveTo(a,b-3,a*.73,b-11)
      c.quadraticCurveTo(a*.36,b-21,0,b-43);fill(c,'#cbeafe')
    }
  }
  c.restore()
}
function pagoda(c,snow){
  const dark=snow?'#253c67':'#302629',rim=snow?'#e3f6ff':'#ba9753'
  rect(c,-1.6,-146,3,80,dark)
  for(let i=0;i<4;i++)dot(c,0,-139+i*5,i+1,dark)
  for(let i=0;i<4;i++){
    c.save();c.translate(0,-126+i*30);c.scale(.67+i*.11,1)
    rect(c,-26,14,52,22,dark)
    for(let k=-2;k<=2;k++)rect(c,k*9-2,21,5,9,snow?'#ffd893':'#ffb54d')
    shape(c,'M-48 8 Q-21 16 -3 -1 L3 -1 Q16 14 48 8 L40 16 Q0 22 -40 16Z',dark)
    path(c,'M-47 8 Q-21 16 -3 -1 L3 -1 Q16 14 47 8',rim,snow?6:1.6)
    rect(c,-34,31,68,3,dark)
    if(snow)dot(c,0,25,32,halo(c,0,25,32,'#ffe7897d','#ffb35700'))
    c.restore()
  }
}
function range(c,w,snow){
  const rand=seed(988)
  // Coordinates here are relative to the water line.
  c.translate(w/2,520)
  const palette=snow?['#bacce8','#8cadd8','#5a7caf','#384f82']:['#c8b58b','#988d77','#61625d','#282c2a']
  for(let l=0;l<4;l++){
    c.save()
    c.beginPath();c.moveTo(-w/2,0)
    for(let i=0;i<=440;i++){
      const u=i/440, x=u*w-w/2
      const wave=sin(11*u+l*2.1)*65+sin(20*u+l)*48+sin(41*u+2*l)*22+sin(117*u)*7
      const h=-19-(3-l)*51-(.35+.65*Math.abs(u-.5)*2)*((.99-l*.2)*(wave+54)) -rand()*(snow?2:11)
      c.lineTo(x,h)
    }
    c.lineTo(w/2,0);c.closePath()
    fill(c,grad(c,0,-220,0,0,palette[l],palette[l],snow?'#b6c7e3':'#f3e3be'))
    c.clip()
    for(let i=0;i<w*.18;i++){
      const x=(rand()-.5)*w, y=-rand()*280
      c.beginPath();c.moveTo(x,y);c.lineTo(x-48*rand(),y+130);c.lineTo(x+11*rand(),y+148)
      fill(c,snow?'#dceef914':'#1d1c2412')
    }
    c.restore()
  }
  c.save();c.translate(.379*w,-12);pagoda(c,snow);c.restore()
  for(const side of [-1,1]){
    c.save();c.scale(side,1)
    for(let i=0;i<68;i++){
      const x=(.21+rand()*.29)*w
      if(side>0&&Math.abs(x-w*.379)<41)continue
      const tip=x/w>.427?1:.46
      pine(c,x,6,(42+rand()*145)*tip,snow)
    }
    shape(c,'M'+w*.22+' 0 Q'+w*.29+' -35 '+w*.38+' -16 Q'+w*.42+' -14 '+w*.5+' -78 V0Z',snow?'#d2eafd':'#32332d')
    c.restore()
  }
  rect(c,-w/2,0,w,500,grad(c,0,0,0,400,...(snow?['#a9c4e3','#5b82ae','#1b3265']:['#e3cb96','#af9972','#303632'])))
  rect(c,-w/2,-1,w,3,snow?'#edfbff':'#fff6d7')
  for(let i=0;i<w*.66;i++){
    const x=(rand()-.5)*w,y=rand()*370
    rect(c,x,y,rand()*112,rand()*3,rand()>.55?'#fff7df52':'#11193324')
  }
  for(let i=0;i<58;i++){
    const y=rand()*159
    rect(c,w*.379-33+rand()*55,y,1+rand()*38,2,rand()>.49?'#de842798':'#181c2b66')
  }
}
function flower(c,x,y,r,a,snow){
  c.save();c.translate(x,y);c.rotate(a)
  for(let i=0;i<5;i++){
    c.rotate(TAU/5)
    oval(c,0,r*.56,r*.36,r*.52,snow?'#fdedec':'#c8391f')
  }
  dot(c,0,0,r*.22,'#ffda78');c.restore()
}
function branch(c,snow){
  const rand=seed(817)
  const dark=snow?'#172c52':'#222120'
  shape(c,'M0 178 C38 166 75 119 123 119 Q190 119 244 87 Q277 74 378 94 L448 80 L399 100 Q371 106 338 99 Q276 87 245 109 Q180 143 150 138 C122 130 63 164 0 268Z',dark)
  shape(c,'M0 300 Q51 220 92 210 L178 210 Q215 210 251 182 L284 177 L252 187 Q216 220 179 218 Q82 213 38 278 L0 350Z',dark)
  shape(c,'M 155 132 Q188 110 196 70 L237 27 L246 0 L262 0 L245 30 L207 72 L178 132Z',dark)
  shape(c,'M 0 30 Q44 95 64 174 L8 214 L0 114Z',dark)
  if(snow){
    path(c,'M-7 170Q36 168 83 126Q109 110 149 112Q218 104 240 86Q278 62 367 88Q402 84 411 83','#d0e7fb',19)
    path(c,'M-8 287Q36 221 79 209Q116 198 162 202Q225 204 249 183','#d0e7fb',11)
  }
  for(const [x,y] of [[420,74],[287,93],[194,64],[270,176],[172,214],[95,119],[103,37],[43,288]]){
    for(let i=0;i<7;i++){
      const dx=x+rand()*110-48,dy=y-rand()*66
      c.beginPath();c.moveTo(x-33,y+9);c.lineTo(dx-18,dy+8);c.lineTo(dx+17,dy-14);stroke(c,dark,rand()*2+1)
      if(snow){
        for(let j=0;j<14;j++){
          c.beginPath();c.moveTo(dx,dy);c.lineTo(dx+rand()*85-45,dy+13+rand()*25);stroke(c,j%2?'#10475c':'#193956',4)
        }
        oval(c,dx,dy-5,rand()*14+24,rand()*6+12,'#8dbddf')
        oval(c,dx,dy-11,rand()*12+24,rand()*6+10,'#edfbff')
      }else{
        for(let k=0;k<3;k++){
          const a=dx+rand()*42-21,b=dy+rand()*41-21
          if(k===0)flower(c,a,b,rand()*9+3,rand()*3,false)
          else dot(c,a,b,rand()*4,'#a52116')
        }
      }
    }
  }
}
function lantern(c,x,y,r){
  c.save();c.translate(x,y);c.scale(r/16,r/16)
  dot(c,0,0,74,halo(c,0,0,74,'#fff6b9f3','#fd99395d','#fc863600'))
  round(c,-16,-22,32,44,9,grad(c,0,-22,0,22,'#ed6c1c','#fffab4','#ef8c25'))
  for(let i=-3;i<=3;i++)rect(c,-15,i*5,30,1,'#ad451b65')
  rect(c,-10,-24,20,3,'#712926');rect(c,-10,21,20,3,'#712926')
  c.restore()
}
function gate(c,snow){
  c.translate(556,90)
  const dark=snow?'#1e3256':'#251f1b', mid=snow?'#38527a':'#a72b17'
  const metal=snow?'#a7cbdc':'#d3a453'
  const rand=seed(3612)
  rect(c,-439,120,878,45,mid)
  rect(c,-438,151,876,14,dark)
  rect(c,-436,122,872,2,metal)
  if(snow)round(c,-441,110,882,21,11,'#cde5f4')
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    rect(c,420,119,18,44,dark);rect(c,414,118,3,46,metal)
    c.save();c.translate(275,54);c.rotate(-.060)
    rect(c,-42,0,84,669,grad(c,-42,0,42,0,...(snow?['#97c6dc','#557ba0','#284066','#1b2b52']:['#6c1615','#ac2816','#cd381e','#dc5725'])))
    rect(c,-42,4,84,39,'#180f2347')
    if(snow){
      rect(c,-42,0,7,659,'#b7dcea');rect(c,34,0,3,659,'#ffd48657')
    }else{
      for(let i=0;i<165;i++)rect(c,rand()*80-40,rand()*537,rand()*1.8+1,9+rand()*100,rand()>.6?'#2e14132b':'#ffd38235')
    }
    rect(c,-46,551,92,117,dark)
    for(const y of [547,564,650,660,23,10])rect(c,-47,y,94,y===547?6:2,metal)
    for(let k=-2;k<=2;k++)dot(c,k*17,579,3.3,metal)
    c.restore()
    if(snow){
      rect(c,366,148,3,102,dark)
      lantern(c,368,246,24)
      rect(c,366,281,4,32,'#af3935')
      for(let i=0;i<6;i++){
        const x=318+i*16
        const y=171+rand()*31
        shape(c,'M'+x+' 126L'+(x+4)+' '+y+' L'+(x+8)+' 126Z','#bce0f7a6')
      }
    }
    c.restore()
  }
  const arc='M-505 -40 Q-395 3 0 0 Q398 2 505 -40'
  shape(c,arc+'L453 39Q279 75 0 72Q-323 74 -453 39Z',dark)
  shape(c,'M-483 -6Q-282 30 0 26Q349 25 483 -6L468 21Q298 57 0 52Q-300 55 -468 21Z',mid)
  path(c,arc,metal,4)
  path(c,'M-454 25Q-275 59 0 56Q329 57 454 25',metal,2)
  if(snow){
    path(c,arc,'#81adce',23)
    path(c,'M-505 -48Q-396 -6 0 -10Q387 -5 505 -48','#edfcff',22)
    for(let i=0;i<72;i++){
      const x=rand()*982-491, y=-37*pow(Math.abs(x)/491,3)
      round(c,x-12,y-30,28+rand()*10,31+rand()*16,14,'#ecfaff')
    }
  }else{
    for(let i=0;i<154;i++){
      const x=rand()*901-450,y=-30*pow(Math.abs(x)/450,2.5)+rand()*42+14
      rect(c,x,y,rand()*85-42,rand()*2,rand()>.78?'#f9c56570':'#21061333')
    }
  }
  const rope='M-281 168Q0 312 281 168'
  path(c,rope,dark,13);path(c,rope,metal,9)
  c.setLineDash([2,6]);path(c,rope,'#473523ac',10);c.setLineDash([])
  for(const x of [-189,-95,0,95,189]){
    c.save();c.translate(x,240-72*(x/281)**2);c.rotate(x*.001+.07)
    shape(c,'M-7 2h14l5 15h-9l5 14h-9l4 16h-12l-5-20h9l-4-13h7Z',snow?'#ffeaaf':'#fbefd8',dark,1.4);c.restore()
  }
}
function flake(c,x,y,size,a,col){
  c.save();c.translate(x,y);c.rotate(a);c.scale(size/12,size/12)
  c.beginPath()
  for(let i=0;i<6;i++){
    c.rotate(PI/3);c.moveTo(0,0);c.lineTo(0,12)
    c.moveTo(-3,9);c.lineTo(0,6);c.lineTo(3,9)
  }
  stroke(c,col,1.35);c.restore()
}
function flames(c,x,y,r,t){
  c.save();c.translate(x,y);c.scale(r/100,r/100)
  const d=18*sin(t)
  shape(c,'M-50 40Q-80 2 -17 -47 Q-30 3 1 -10 Q40 -44 '+d+' -126 Q70 -73 50 -20 Q91 12 45 49 Q0 92 -50 40Z',
    grad(c,0,75,0,-96,'#ab1a0f','#e9380b','#f7a21f','#d19520'))
  shape(c,'M-24 52Q-59 19 -11 -13Q-15 15 -4 11Q28 -18 23 -63Q69 32 9 57Z','#ffce49')
  path(c,'M-14 51Q-28 25 16 7Q8 29 14 44','#fff3aa',4);c.restore()
}
function comet(c,snow,angle,R,t){
  c.save();c.rotate(angle-(snow?.29:0));c.scale(R/320,R/320)
  if(snow){
    for(let j=0;j<2;j++){
      c.beginPath();c.arc(0,0,320+j*11,-2.31,.27);stroke(c,j?'#ebfaff73':'#ffffffcb',j?1.8:3)
    }
    for(let i=0;i<33;i++){
      const u=i/33,a=.29-2.71*u,r=321+19*sin(i*7.63+t)
      const x=r*cos(a),y=r*sin(a)
      const s=1-u*.78
      if(i%4===0){
        dot(c,x,y,46*s,halo(c,x,y,46*s,'#efffff87','#85cfff00'))
        flake(c,x,y,(i?21:47)*s,t+.44*i,'#e7feff')
      }else dot(c,x,y,(2+i%3)*s,'#e0faff')
    }
  }else{
    // Individual strands of flame follow slightly different wave profiles.
    const colors=['#ab250e','#d05310','#b97d1a','#ffc044','#ffefa6']
    for(let j=0;j<5;j++){
      c.beginPath();const len=2.59-j*.21
      for(let i=0;i<=75;i++){
        const u=i/75, a=-len*(1-u)
        const r=320+(3-j)*5+(1-u)*sin(t*2+u*13+j)*17+sin(u*5)*7
        c.lineTo(r*cos(a),r*sin(a))
      }
      for(let i=75;i>=0;i--){
        const u=i/75,a=-len*(1-u)
        const r=320+(3-j)*5+(1-u)*sin(t*2+u*13+j)*17+sin(u*5)*7-(42-j*7)*u
        c.lineTo(r*cos(a),r*sin(a))
      }
      fill(c,colors[j])
    }
    for(let i=0;i<24;i++){
      const a=-i*.098,r=339+sin(i*43.9+t)*43
      oval(c,r*cos(a),r*sin(a),2+(i%2),4+(i%7),i%4?'#b58727':'#c9511a',a+.2)
    }
    c.translate(314,0);c.rotate(-PI/2);flames(c,0,0,47,t);c.restore();return
  }
  c.restore()
}
function fruit(c,snow,r,t){
  c.save();c.scale(r/154,r/154)
  const rand=seed(596)
  if(snow){
    dot(c,0,0,255,halo(c,0,0,255,'#ffd7a4a1','#ffd2984d','#ffaf4300'))
    c.beginPath();c.ellipse(0,1,154,130,0,0,TAU)
    fill(c,halo(c,8,45,187,'#fff3b8','#ffbb43','#f67418','#d23d18','#ffda80'))
    stroke(c,'#ffede3',5)
    c.save();c.clip()
    for(let i=0;i<240;i++){
      const x=rand()*315-158+7*cos(t+i),y=rand()*260-130
      dot(c,x,y,rand()*2.6,i%2?'#fffbc971':'#ff6c0f68')
    }
    for(let i=-2;i<=2;i++){
      const x=i*74+12*sin(t*.7)
      c.beginPath();c.moveTo(0,-116);c.bezierCurveTo(x,-116,x,89,0,127);stroke(c,'#fff0b763',3)
    }
    oval(c,-67,-70,55,26,'#fffcdbcd',-.43)
    oval(c,-109,-23,11,9,'#fff8ebde')
    oval(c,111,46,21,10,'#fee995',-.9)
    path(c,'M-135 -41 C-206 87 -3 175 95 87','#fff5c9a3',6)
    c.restore()
    path(c,'M-83 -100Q-38 -136 14 -122Q51 -122 87 -101Q103 -76 70 -79Q56 -80 42 -91Q30 -99 9 -85Q-25 -68 -35 -89Q-43 -99 -83 -100','#c1ddef',19)
    shape(c,'M-95 -103Q-50 -143 9 -132Q56 -133 87 -107Q103 -87 70 -89Q56 -90 42 -101Q29 -107 10 -94Q-23 -75 -36 -99Q-44 -105 -95 -103','#effeff')
  }else{
    // Uneven rim, gold flecks and cinnabar washes.
    for(let k=0;k<4;k++){
      c.beginPath()
      for(let i=0;i<=180;i++){
        const a=TAU*i/180, q=.96+.034*rand()+.025*cos(a*8+sin(t*.4))
        c.lineTo(154*q*cos(a),130*q*sin(a))
      }
      fill(c,k===0?'#653123':k===1?'#e34c13':k===2?'#cf2c0eb0':halo(c,-65,-35,172,'#ffac1ab3','#f06a0f95','#b71908b6'))
    }
    for(let i=0;i<120;i++){
      const a=TAU*rand()+t*.07,r=Math.sqrt(rand())
      const x=145*r*cos(a),y=119*r*sin(a)
      rect(c,x,y,1+rand()*7,rand()*5,rand()>.22?'#ffd65b99':'#6f1d0a66')
    }
    path(c,'M-129 -44Q-88 -118 -14 -114 M-125 48Q-76 135 29 114Q118 106 140 33','#5a211e',4)
    path(c,'M-52 -83Q-90 -74 -117 -29 M79 90Q96 82 112 60','#f6c157',8)
    path(c,'M-61 -84Q-88 -75 -108 -51','#f8e0a5',3)
    for(let j=0;j<7;j++){
      c.beginPath();c.arc(0,0,162+rand()*14,.36+j*.2,.93+j*.33)
      stroke(c,j%2?'#7c240f':'#d9b15d',rand()*5)
    }
  }
  path(c,'M2 -121 Q-10 -140 5 -164',snow?'#165159':'#292822',10)
  c.save();c.translate(0,-137);c.rotate(.05*sin(t*1.5))
  shape(c,'M0 0Q22 -78 126 -66 Q103 9 0 0Z',snow?'#4eb7a2':'#2c3b31',snow?'#214965':'#242323',4)
  path(c,'M0 0Q55 -51 116 -62',snow?'#c1faf0':'#d6a540',3)
  if(snow)path(c,'M34 -40Q71 -68 121 -62','#ecfafe',12)
  else for(let i=1;i<7;i++)path(c,'M'+i*13+' '+(-7-i*7)+'l12 -16','#e0c08188',2)
  c.restore();c.restore()
}
export function nature(c,scene,style){
  const {w,t,p,gateY,gateScale,orbY,r,orbit,horizon,specks=[],angle=0,reveal=0,pointer}=scene
  const snow=style==='snow',W=Math.ceil(w)
  c.save()
  c.lineCap=c.lineJoin='round'
  plane(c,style+'sky',W,1000,-W/2,0,g=>sky(g,W,snow))
  if(horizon<1500){
    const sx=w*(w<930?.26:.308),sy=horizon-479
    if(!snow){
      const sr=min(110,w*.158)
      dot(c,sx,sy,sr,'#ca4123')
      for(let i=0;i<7;i++)rect(c,sx-145+sin(i*17)*50,sy+sr*.36+i*7,155+80*cos(i*18),i+1,'#e8c48296')
    }else{
      dot(c,sx,sy,171,halo(c,sx,sy,171,'#fffbc5b8','#f1eef744','#ffffff00'))
      dot(c,sx,sy,51,'#fff9df')
      dot(c,sx-17,sy-17,9,'#f9e8ce');dot(c,sx+14,sy+12,13,'#f9ebd5')
    }
    plane(c,style+'range',W,1020,-W/2,horizon-520,g=>range(g,W,snow))
  }
  const bottom=gateY+720*gateScale
  if(gateY<1090){
    c.save();c.translate(0,gateY);c.scale(gateScale,gateScale)
    plane(c,style+'gate',1112,847,-556,-90,g=>gate(g,snow));c.restore()
    for(const side of [-1,1]){
      const x=side*gateScale*315
      for(let i=0;i<14;i++){
        const y=bottom+i*9
        rect(c,x+sin(i*41+t)*16-43,y,85+13*sin(i*31),6,snow?'#25344b68':'#68221b7a')
      }
      for(let i=0;i<3;i++){
        c.beginPath();c.ellipse(x,bottom,gateScale*(58+14*i+sin(t)*4),gateScale*(6+4*i),0,0,TAU);stroke(c,'#fff0d8a8',1.8)
      }
    }
  }
  if(horizon<1000){
    const rand=seed(415)
    for(let i=0;i<min(26,max(9,w/63));i++){
      const a=rand()*TAU
      const q=rand()**2
      const x=(rand()-.5)*w+5*sin(a+t*.4),y=horizon+22+q*193+2*sin(a+t*.8)
      const k=3+11*q
      if(Math.abs(Math.abs(x)-gateScale*315)<50&&y<bottom)continue
      lantern(c,x,y,k)
      for(let j=0;j<6;j++)rect(c,x-k+sin(a+j+t)*4,y+k*2+j*k*.5,k*1.65,1.7,'#ffd58ebd')
    }
  }
  c.save()
  c.translate(-w/2,min(99,p*150)-24);const scale=min(1,w/1380)
  c.scale(scale,scale)
  plane(c,style+'branch',567,438,0,-60,g=>{g.translate(0,60);branch(g,snow)});c.restore()
  const rand=seed(376)
  for(let i=0;i<(snow?113:38);i++){
    let x=(rand()-.5)*w+23*cos(i*9+t*.5),y=(rand()*1120+t*(14+rand()*17))%1120-60
    const size=rand()**2
    if(snow){
      if(i%8===0)flake(c,x,y,5+size*13,i+t*.53,'#f3ffffc3')
      else dot(c,x,y,1+size*4,i%4?'#fff9ffff':'#c5eafbc5')
    }else oval(c,x,y,2+2*size,5+6*size,i%3?'#bc2517a7':'#ad8024ab',i+t)
  }
  for(const u of specks){
    if(snow)flake(c,u.x,u.y,10+18*u.k,t+u.x,'#fffef0')
    else flames(c,u.x,u.y,15+12*u.k,t+u.x)
  }
  if(reveal>.001&&orbit>1&&r>1){
    c.save();c.translate(0,orbY);c.globalAlpha*=reveal
    comet(c,snow,angle,orbit,t)
    comet(c,snow,angle+PI,orbit,t+1)
    if(pointer&&pointer.power){
      const d=Math.hypot(pointer.x,pointer.y-orbY)
      if(d<r*2)c.rotate(.13*pointer.power*(1-d/(2*r))*sin(t*2))
    }
    fruit(c,snow,r,t)
    c.restore()
  }
  texture(c,w,snow)
  c.restore()
}