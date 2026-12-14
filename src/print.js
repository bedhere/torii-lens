// Two sets of printing plates, projected in the same space as the night scene.
// The screens repeat in artwork coordinates, including inside a moving crop.
const black='#141416', blue='#1243ab', red='#e53c22', gold='#ffb813', stock='#f4e8ce'
const ivory='#fffcf3', ink='#100f11', scarlet='#dc2524'
const {sin,cos,PI}=Math, tau=2*PI
function random(seed) {
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function fill(c,color,x,y,w,h){
  c.fillStyle=color
  c.fillRect(x,y,w,h)
}
function polygon(c,color,...pts){
  c.beginPath()
  c.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.fillStyle=color
  c.fill()
}
function round(c,color,x,y,r,ry=r,rotation=0){
  c.beginPath()
  c.ellipse(x,y,r,ry,rotation,0,tau)
  c.fillStyle=color
  c.fill()
}
function path(c,color,d,w=0){
  const p=new Path2D(d)
  if(w){c.lineWidth=w;c.strokeStyle=color;c.stroke(p)}
  else{c.fillStyle=color;c.fill(p)}
}
function arc(c,color,r,width,a,b){
  c.strokeStyle=color
  c.lineWidth=width
  c.beginPath()
  c.arc(0,0,r,a,b)
  c.stroke()
}
const papers=new WeakMap()
function screens(c){
  if(papers.has(c))return papers.get(c)
  function pattern(size,paint){
    const tile=document.createElement('canvas')
    tile.width=tile.height=size
    paint(tile.getContext('2d'))
    return c.createPattern(tile,'repeat')
  }
  const dots=radius=>pattern(10,ctx=>{
    round(ctx,ink,2.5,2.5,radius)
    round(ctx,ink,7.5,7.5,radius)
  })
  const plate={
    dot:dots(1.25), shade:dots(2.53),
    hatch:pattern(9,ctx=>path(ctx,ink,'M-2 2L2 -2 M-2 11 L11 -2 M7 11L11 7',2.2)),
    fiber:pattern(320,ctx=>{
      const rand=random(49),image=ctx.createImageData(320,320)
      for(let i=0;i<image.data.length;i+=4){
        const shade=rand()>.65?255:0
        image.data[i]=image.data[i+1]=image.data[i+2]=shade
        image.data[i+3]=Math.pow(rand(),2.8)*32
      }
      ctx.putImageData(image,0,0)
    })
  }
  papers.set(c,plate)
  return plate
}

function shore(c,s,m,P){
  const h=s.horizon,rand=random(465)
  if(h>1510)return
  const width=s.w/2+5
  const narrow=Math.min(1,s.w/900)
  c.save()
  c.translate(0,h)
  if(m){
    round(c,scarlet,-94*narrow,-239*narrow,189*narrow)
    // Stepped banks of ink, cut into tiny serrated rock formations.
    for(let j=0;j<3;j++){
      const mountain=new Path2D()
      mountain.moveTo(-width,0)
      for(let x=-width;x<width+10;x+=5){
        const y=-(1-Math.abs(.22*sin(x*.008+2*j)+.23*cos(.018*x)))*(1+Math.abs(x)*.0024)*
          (111-j*35)-rand()*9
        mountain.lineTo(x,y)
        mountain.lineTo(x+2,y-3-rand()*5)
      }
      mountain.lineTo(width,0)
      mountain.closePath()
      c.fillStyle=ivory;c.fill(mountain)
      c.fillStyle=[P.dot,P.shade,ink][j];c.fill(mountain)
      c.strokeStyle=ink;c.lineWidth=j+1;c.stroke(mountain)
    }
    for(let i=0;i<25;i++){
      const x=rand()*520-360,y=-135-rand()*205
      polygon(c,ivory,x,y,x+40,y-4,x+130*rand()+64,y)
    }
  }else{
    round(c,gold,-64*narrow,-230*narrow,205*narrow)
    polygon(c,red,-width,0,-width,-295,0,0)
    polygon(c,blue,-width,0,-540,-218,-310,-105,-210,-152,77,0)
    polygon(c,blue,-170,0,171,-212,480,0)
    polygon(c,black,44,0,447,-194,893,0)
    polygon(c,blue,368,0,width,-216,width,0)
    polygon(c,P.hatch,-520,0,-183,-208,120,0)
    fill(c,stock,-width,-5,width*2,5)
  }
  // Pagoda and its inverted, broken reflection.
  c.save()
  c.translate(.379*s.w,0)
  c.scale(narrow,narrow)
  round(c,m?ivory:stock,0,-76,88)
  for(let j=0;j<4;j++){
    const y=-33-j*26,a=55-7*j
    fill(c,black,-a*.54,y,a*1.08,31)
    for(let k=-2;k<3;k++)fill(c,m?ivory:gold,k*9-2,y+10,4,9)
    polygon(c,black,-a,y-5,-a*.6,y-4,0,y-23,a*.6,y-4,a,y-5,a-9,y+4,-a+9,y+4)
    fill(c,m?ivory:red,-a+13,y+4,2*a-26,2)
  }
  fill(c,black,-2,-152,4,41)
  c.restore()
  fill(c,black,-width,-1,width*2,6)
  fill(c,m?ivory:blue,-width,5,width*2,510)
  if(!m){
    fill(c,stock,-width,11,width*2,9)
    fill(c,black,-width,28,width*2,15)
    fill(c,gold,-180,6,200,10)
    fill(c,gold,-151,28,235,14)
  }
  for(let i=0;i<(m?440:112)*narrow;i++){
    const y=rand()*Math.max(276,1000-h)+9,x=(rand()*2-1)*width+sin(s.t*.8+i)*8
    const tone=m?(Math.abs(x+87)<95?scarlet:ink):
      (Math.abs(x+63)<148?gold:i%4?stock:black)
    const l=24+rand()*132,dy=(m?1:1.8)+rand()*(m?6:7)
    if(m)polygon(c,tone,x-l/2,y,x+l/2,y-dy,x+l*.22,y+1)
    else fill(c,tone,x-l/2,y,l,dy)
  }
  for(let i=0;i<14;i++){
    const x=(rand()-.51)*s.w+4*sin(s.t*.36+i),y=20+rand()*166+sin(s.t+i)*3,r=5+y*.051
    fill(c,black,x-r,y-r,2*r,2*r)
    fill(c,m?scarlet:gold,x-r*.78,y-r*.84,1.57*r,r*1.42)
    for(let j=0;j<4;j++)fill(c,m?ink:gold,x-r+j%2*4,y+r+4+j*5,r*(2-j*.24),2)
  }
  c.restore()
}

function branch(c,s,m,P){
  const dy=s.gateY-136
  if(dy>1050)return
  c.save()
  c.translate(-s.w*.5,dy)
  const scale=Math.min(1.24,s.w/1650)
  c.scale(scale,Math.min(1,scale*1.39))
  if(!m){
    polygon(c,black,-5,225,226,53,254,53,-5,282)
    polygon(c,black,70,193,281,220,268,238,38,223)
    for(const [x,y,r,color] of [[22,178,116,blue],[146,123,63,black],[204,244,52,gold],[271,84,80,red]]){
      round(c,color,x,y,r)
      c.save();c.translate(x,y)
      arc(c,P.hatch,r*.73,r*.53,0,PI)
      c.restore()
    }
    fill(c,stock,5,124,267,4)
    fill(c,black,176,226,146,8)
  }else{
    path(c,ink,'M-5 450 Q74 234 148 207 L232 180 302 83 388 71 307 101 252 194 158 236 Q32 330 5 548Z')
    path(c,ink,'M102 268 L193 287 276 237 369 269 275 257 197 307 97 294Z')
    path(c,ivory,'M-6 424 Q83 224 180 222 61 272 -6 457 M216 187L279 139 242 185Z')
    const rand=random(1208)
    for(const [x,y,r] of [[46,179,123],[113,156,72],[154,107,61],[242,87,67],[333,65,71],[388,83,47],[273,241,49],[345,263,77],[170,310,39],[21,351,47]]){
      round(c,ink,x,y,r,r*.46)
      for(let j=0;j<76;j++){
        const a=rand()*tau,d=r*(.9+.42*rand())
        const X=x+d*cos(a),Y=y+d*sin(a)*.53
        polygon(c,j%12?ink:ivory,X,Y,x+r*.59*cos(a)-6,y+r*.26*sin(a),x+r*.52*cos(a)+8,y+r*.31*sin(a)+7)
      }
      round(c,P.hatch,x,y+15,r*.79,r*.32)
    }
  }
  c.restore()
}

function gate(c,s,m,P){
  if(s.gateY-60*s.gateScale>1000)return
  c.save()
  c.translate(0,s.gateY)
  c.scale(s.gateScale,s.gateScale)
  const solid=m?ink:black,paper=m?ivory:stock
  fill(c,solid,-438,120,876,45)
  fill(c,m?P.dot:red,-422,124,844,29)
  if(m)fill(c,ivory,-424,123,848,4)
  else fill(c,gold,-431,165,864,5)
  for(const side of [-1,1]){
    c.save();c.scale(side,1)
    c.transform(1,0,.0601,1,272,0)
    fill(c,solid,-42,54,84,666)
    fill(c,m?ivory:red,-36,66,63,568)
    fill(c,m?P.hatch:blue,8,75,22,554)
    fill(c,m?P.dot:solid,-27,83,m?27:4,542)
    polygon(c,solid,-41,54,42,54,39,161,7,135,-41,119)
    if(m){
      const rand=random(243)
      for(let i=0;i<64;i++){
        const x=rand()*76-38,y=135+rand()*411
        polygon(c,i%5?ink:ivory,x,y,x+1+rand()*2.8,y+4,x,y+rand()*99)
      }
    }
    for(const y of [77,620,698]){
      fill(c,solid,-48,y,96,27)
      fill(c,paper,-48,y+4,96,2)
      fill(c,m?ivory:gold,-48,y+21,96,3)
      for(let i=-2;i<=2;i++)round(c,m?ivory:gold,17*i,y+13,3)
    }
    for(let i=0;i<3;i++)fill(c,m?ivory:gold,-43,164+i*6,87,4)
    c.restore()
  }
  path(c,solid,'M-505-40Q-260 0 0 0Q260 0 505-40L451 43Q0 105 -451 43Z')
  path(c,m?ivory:red,'M-485-19Q0 53 485-19L466 13Q0 86 -466 13Z')
  path(c,m?P.hatch:blue,'M-465 20Q0 93 465 20L451 38Q0 98 -451 38Z')
  if(m)path(c,ink,'M-482 -12Q-290 16 -33 20Q-260 25 -467 3Z M107 26Q314 23 476-5L467 8Z')
  else path(c,gold,'M-489 -26Q0 46 489 -26',4)
  const rope='M-275 168Q0 312 275 168'
  path(c,solid,rope,16)
  c.setLineDash([4,5]);path(c,m?ivory:gold,rope,10);c.setLineDash([])
  for(let i=-2;i<=2;i++){
    c.save();c.translate(i*105,240-72*(i*105/275)**2)
    c.rotate(-i*.086+.12*sin(s.t*1.41+i))
    const paperPath='M-9 3H7L12 18 5 18 11 34 4 34 9 51 -5 51 -13 31 -7 31 -13 15 -6 15Z'
    path(c,solid,paperPath,5);path(c,m?ivory:stock,paperPath)
    c.restore()
  }
  c.restore()
}

function geomDisc(c,s,P){
  const a=s.angle,R=s.orbit
  c.save()
  c.rotate(a-5.73)
  arc(c,black,R,R*.064,-.36,2.4)
  arc(c,blue,R,R*.157,2.49,4.66)
  arc(c,red,R,R*.064,4.8,5.51)
  arc(c,P.hatch,R*.78,R*.134,3.17,4.8)
  round(c,gold,R*cos(5.73),R*sin(5.73),R*.125)
  c.rotate(2.46);fill(c,red,R*.80,-11,R*.42,21)
  c.restore()
  c.save()
  c.scale(s.r/100,s.r/100)
  round(c,black,14,9,100,84)
  round(c,red,0,0,100,84)
  c.save()
  c.scale(1,.84)
  c.rotate(-.56+a*.55)
  arc(c,gold,50,100,-2.68,-.90)
  arc(c,blue,50,100,.83,1.49)
  arc(c,P.dot,50,100,-.8,.8)
  fill(c,black,-2,-100,4,200)
  round(c,stock,0,0,26)
  round(c,black,0,0,10)
  c.restore()
  path(c,black,'M-6-78L-14-110 -6-112 1-80ZM-1-85 Q22-147 87-131Q60-75 -1-85Z')
  path(c,blue,'M9-95 Q22-142 78-127Z')
  c.restore()
}

function mangaOrb(c,s,P){
  const rand=random(925),r=s.r
  // A dry brush, with two or three bristles that run out of ink early.
  c.save()
  c.rotate(s.angle+.55)
  for(let j=0;j<2;j++){
    c.rotate(j?3.33:0)
    const R=s.orbit*(1-j*.092)
    for(let i=0;i<48;i++){
      const q=(rand()-.5)*R*.22
      const start=.24*rand()+Math.abs(q)*.008,end=2.99-rand()*.79
      const pen= j?scarlet:ink
      arc(c,pen,R+q,2+rand()*3,start,end)
      const x=(R+q)*cos(end+.12),y=(R+q)*sin(end+.12)
      round(c,pen,x,y,1+rand()*5,rand()*2+.4,end+PI/2)
    }
  }
  c.restore()
  c.save()
  c.scale(r/100,r/100)
  c.rotate(-.075+sin(s.t*.71)*.04)
  const fruit='M-4-78C-49-101 -106-57 -100 1Q-100 57 -42 79Q-16 87 2 80Q41 91 78 58Q112 22 97-26C82-79 32-95 -4-78Z'
  path(c,ink,fruit,7);path(c,scarlet,fruit)
  c.save();c.clip(new Path2D(fruit))
  path(c,P.shade,'M-102 35Q14 130 65-78L116-60V90H-111Z')
  path(c,ink,'M-77 60Q-2 101 43 53 69 30 75 3L72 31Q92-1 80-68L112-37V96H-87Z')
  path(c,ivory,'M-86-15Q-71-76 -30-71Q-67-62 -86-15M-45-57Q-71-42 -73-19L-54-38ZM-33-39L-25-33 -34-29Z')
  for(let i=0;i<78;i++){
    const x=rand()*180-90,y=rand()*143-63
    round(c,x<0&&y<0?ivory:ink,x,y,rand()*1.5+.6,.48+rand()*.8)
  }
  c.restore()
  path(c,ink,'M-26-74L-5-79 -12-106 -3-111 3-84 27-80 10-77 21-68 1-73 -14-67 -8-74Z')
  const leaf='M0-87Q17-146 87-132Q59-72 0-87Z'
  path(c,ink,leaf,5);path(c,ink,leaf)
  path(c,ivory,'M3-87Q43-119 78-128Q39-111 3-87M24-102L21-110 22-103M36-109L47-123 40-107Z')
  for(let j=0;j<14;j++)path(c,ivory,'M'+(14+3*j)+' '+(-94-j*1.7)+'l9 -2',1.3)
  c.restore()
}

function sky(c,s,m,P){
  const h=s.horizon,half=s.w*.5
  fill(c,m?ivory:stock,-half,0,s.w,1000)
  const rand=random(365)
  if(m){
    const focus=s.orbY*s.reveal+(1-s.reveal)*433
    c.save();c.translate(0,focus)
    // Rapid hatching in clusters along the edge of the frame.
    for(let i=0;i<76;i++){
      const a=rand()*tau
      const x=cos(a),y=sin(a)
      const R=Math.min(half/Math.abs(x),(y>0?1000-focus:focus)/Math.abs(y))
      const l=R*(.41+rand()*.55)
      c.save();c.rotate(a)
      for(let j=0;j<7;j++){
        const u=j*.007,d=l+(R-l)*rand()
        polygon(c,ink,d,d*u,R+4,R*u-2,R+4,R*u+rand()*6)
      }
      c.restore()
    }
    c.restore()
    for(let i=0;i<12;i++){
      const x=(.48+rand()*.73)*half*(i%2?1:-1),y=rand()*840-30
      const r=85+rand()*153
      c.save();c.translate(x,y);c.rotate(-.36)
      const p=new Path2D()
      p.moveTo(-r*1.38,0)
      // Flecks of broken screentone, like ink dragged from a broad flat pen.
      for(let j=0;j<=28;j++){
        const q=j/28
        p.lineTo(r*(q*2-1),-.32*r*sin(PI*q)*(.51+rand()*.5))
      }
      p.lineTo(r*1.48,-24)
      p.lineTo(-r*.2,12)
      c.fillStyle=P.dot;c.fill(p)
      polygon(c,ink,-r*.53,9,r*1.45,-14,-r*.23,11)
      c.restore()
    }
  }else{
    c.save()
    const narrow=Math.min(1,s.w/1100)
    c.translate(half-130*narrow,175*narrow)
    c.scale(narrow,narrow)
    c.rotate(-.73)
    for(let j=0;j<16;j++)fill(c,black,-155,-138+16*j,390,4)
    c.restore()
    const y=narrow*(167+.15*Math.min(400,h-760))
    round(c,red,.70*half,y,66*narrow)
    round(c,black,.70*half,y,34*narrow)
    fill(c,blue,half*.65,y+104*narrow,half*.36,19*narrow)
    const a=s.reveal
    c.save();c.globalAlpha*=a
    c.translate(-half*.74-(1-Math.min(1,s.w/1350))*187,650)
    c.rotate(-.47)
    fill(c,black,-58,-600,44,1185)
    fill(c,gold,8,-570,38,1108)
    fill(c,blue,-120,-175,290,273)
    for(let i=0;i<10;i++)fill(c,stock,-120,-157+25*i,290,4)
    round(c,red,-64,60,123)
    round(c,P.hatch,-11,43,96)
    c.restore()
    c.save();c.globalAlpha*=a
    c.translate(half*.88+(1-Math.min(1,s.w/1350))*143,809)
    c.rotate(-.98)
    fill(c,red,-510,-31,1041,63)
    round(c,blue,0,0,100);round(c,stock,0,0,62)
    fill(c,black,-460,-9,840,18)
    c.restore()
  }
  for(let i=0;i<s.specks.length;i++){
    const v=s.specks[i]
    const color=m?(i%3?ink:scarlet):[black,blue,red,gold][i%4]
    const L=27+78*v.k
    c.save();c.translate(v.x,v.y);c.rotate(-.51)
    if(m){
      polygon(c,color,0,-4,L*1.45,0,0,4,-15,0)
      polygon(c,color,0,-12,2,0,0,12,-2,0)
    }else{
      fill(c,color,0,-2,L,4)
      round(c,color,0,0,5+8*v.k)
    }
    c.restore()
  }
}

export function print(ctx,scene,style){
  const manga=style==='manga',P=screens(ctx)
  ctx.save()
  ctx.lineJoin='round'
  sky(ctx,scene,manga,P)
  if(scene.reveal>0&&scene.r>0&&scene.orbit>0){
    ctx.save()
    ctx.translate(0,scene.orbY)
    ctx.globalAlpha*=scene.reveal
    if(manga)mangaOrb(ctx,scene,P)
    else geomDisc(ctx,scene,P)
    ctx.restore()
  }
  shore(ctx,scene,manga,P)
  branch(ctx,scene,manga,P)
  gate(ctx,scene,manga,P)
  fill(ctx,P.fiber,-scene.w*.5,0,scene.w,1000)
  ctx.restore()
}