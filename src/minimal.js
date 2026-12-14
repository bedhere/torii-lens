// Still water. Silhouette and penumbra are the only darks in this scene.
const { PI, cos, sin, min, max, abs, exp } = Math
const TAU=PI*2
let grain
function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function box(c,x,y,w,h,color){
  c.fillStyle=color;c.fillRect(x,y,w,h)
}
function wash(g,list){list.forEach((color,i)=>g.addColorStop(i/(list.length-1),color));return g}
function grad(c,y,a,...colors){return wash(c.createLinearGradient(0,y,0,a),colors)}
function glow(c,x,y,r,...colors){
  const g=wash(c.createRadialGradient(x,y,0,x,y,r),colors)
  box(c,x-r,y-r,2*r,2*r,g)
}
function line(c,d,color,width=1){
  c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d))
}
function plane(c,d,color){
  c.fillStyle=color;c.fill(new Path2D(d))
}
function ellipse(c,x,y,r,ry,color){
  c.beginPath();c.ellipse(x,y,r,ry,0,0,TAU);c.fillStyle=color;c.fill()
}
function arc(c,r,a,b,color,width=1){
  c.beginPath();c.arc(0,0,r,a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function patina(c,w){
  if(!grain){
    const tile=document.createElement('canvas')
    tile.width=tile.height=320
    const p=tile.getContext('2d'),d=p.createImageData(320,320),u=random(311)
    for(let i=0;i<d.data.length;i+=4){
      const k=u()<.51?255:0
      d.data.set([k,k,k,14*u()],i)
    }
    p.putImageData(d,0,0)
    grain=tile
  }
  box(c,-w/2,0,w,1000,c.createPattern(grain,'repeat'))
}
function bird(c,x,y,r,angle,t,ink){
  c.save();c.translate(x,y);c.scale(r/25,r/25);c.rotate(angle)
  const flap=sin(t)*7+3
  c.beginPath()
  c.moveTo(-1,3)
  for(let s=-1;s<=1;s+=2){
    c.quadraticCurveTo(s*12,-13,s*27,-flap)
    c.quadraticCurveTo(s*11,-7,s*1,6)
  }
  c.closePath();c.fillStyle=ink;c.fill();c.restore()
}
function shore(c,w,y,s){
  // Layered outlines, fainter towards the far edge of the water.
  const u=random(94+s),shades=['#847b7073','#665f5558','#4a4a4351','#373f3b8e']
  c.save();c.translate(0,y);c.scale(s,1)
  for(let i=0;i<4;i++){
    const h=228-i*44+32*s,x0=w*(i*.089-.043*s-.12)
    c.beginPath();c.moveTo(x0,2)
    let n=0
    for(let j=0;j<=260;j++){
      const k=j/260,x=x0+k*(w/2-x0)
      n=n*.82+(u()-.5)*h*.035
      const height=h*k*(.73+.14*cos(k*17+i*1.6)+.125*sin(k*8-s*i)+.069*sin(k*30+2*i*s))
      c.lineTo(x, -height+n)
    }
    c.lineTo(w/2,3);c.closePath()
    c.fillStyle=grad(c,-h,2,shades[i],shades[i],'#eee6d800');c.fill()
  }
  c.restore()
}
function farTower(c,x,y){
  c.save();c.translate(x,y)
  c.fillStyle=grad(c,-142,4,'#46473c93','#69574f84','#735c4c45','#bca68e00')
  c.fillRect(-1,-134,2,47)
  for(let i=0;i<5;i++){
    const b=-117+23*i,l=18+i*4
    c.fillRect(-l*.51,b+6,l*1.02,18)
    c.beginPath();c.moveTo(-l,b+7);c.lineTo(0,b-8);c.lineTo(l,b+7)
    c.lineTo(l-3,b+9);c.lineTo(-l+3,b+9);c.fill()
  }
  c.restore()
}
function water(c,w,y,t,gateY,k){
  if(y>1000)return
  box(c,-w/2,y,w,1000-y,grad(c,y,y+373,'#eee4cf','#c3b7a7','#948f82','#797b71'))
  c.save()
  c.beginPath();c.rect(-w/2,y+1,w,1000-y);c.clip()
  c.save();c.translate(0,y+35);c.scale(.57,1.32)
  glow(c,0,0,274,'#ff923ea3','#f9955146','#f8995d00')
  c.restore()
  const u=random(726)
  for(let i=0;i<580;i++){
    const left=(u()-.5)*w,dy=u()**1.88*320,q=.26+dy*.002
    const x=left+9*sin(left+t)
    const shine=abs(x)<106
    const alpha=sin(t*1.2+left)*.3+.7
    c.globalAlpha=q*alpha
    box(c,x,y+dy,(u()*145+8)*(.28+dy*.004),1.5+u(),shine?'#ffebbf':i%3?'#685d5566':'#ffffe8bd')
  }
  for(let i=0;i<95;i++){
    const d=u()*268,dw=u()*(26+d*.25),xh=sin(i*68+d*.05)+sin(i*56.7+t*1.2)*.47
    c.globalAlpha=.35+.28*sin(t*1.6+i)
    box(c,xh*(37+d*.11)-dw*.5,y+d,dw,1+u()*3,i%2?'#fa5617':'#fff2bf')
  }
  const feet=gateY+720*k
  for(const s of [-1,1]){
    const x=s*315*k
    c.globalAlpha=.63
    box(c,x-24*k,feet,48*k,209*k,grad(c,feet,feet+209*k,'#27281e','#49372a00'))
    for(let i=0;i<79;i++){
      const dy=i*3,wiggle=sin(43*i+t*.7)
      c.globalAlpha=.41*max(.07,1-i/41)
      box(c,x-22*k+wiggle*dy*.11,feet+dy,44*k+4*sin(i*82+t),2.8,i%3?'#292b25':'#d6cbb5')
    }
    c.globalAlpha=.7
    for(let i=0;i<4;i++){
      const w=(28+i*17+2*sin(t+i))*k
      box(c,x-w,feet+3*i,w*2,1,i%2?'#ede1ca':'#534b40')
    }
  }
  c.restore()
}
function arch(c){
  const metal='#272722'
  // A reduced profile: one eave, one lintel, no sign or plaque.
  plane(c,'M-505 -40 Q-403 0 0 -1 Q403 0 505 -40 L470 3 Q348 37 0 35 Q-345 37 -470 3Z',metal)
  plane(c,'M-464 4 Q0 61 464 4 L456 17 Q0 77 -456 17Z','#433d35')
  line(c,'M-486 -20 Q-352 10 0 8 Q352 10 486 -20','#d5af7442',1.8)
  box(c,-438,126,876,25,metal)
  box(c,-438,149,876,4,'#56483b')
  for(const s of [1,-1]){
    c.save();c.scale(s,1)
    const shaft=grad(c,39,720,'#21211c','#363329','#23221c','#353126','#1f211c')
    plane(c,'M256 23 L295 23 L340 720 L290 720Z',shaft)
    line(c,'M256 48 L290 720','#926b49',2)
    line(c,'M295 46 L340 720','#121717',2)
    box(c,248,31,57,24,metal)
    box(c,244,29,62,7,'#393732')
    box(c,429,125,11,29,'#272821')
    c.restore()
  }
  line(c,'M-277 168 Q0 312 277 168','#292b21',3)
  for(const x of [-188,-94,0,94,188]){
    c.save();c.translate(x,240-72*(x/277)**2);c.rotate(x*.0005)
    plane(c,'M-4 1L2 1L6 13L2 13L5 23L0 23L4 34H-1L-5 20L0 20L-4 10L1 10Z','#463e32')
    c.restore()
  }
}
function eclipse(c,scene){
  const {reveal,r,orbit,orbY,angle,t,pointer}=scene
  c.save();c.translate(0,orbY);c.globalAlpha*=reveal
  const rad=orbit
  glow(c,0,0,rad*1.22,'#ec5b2799','#fb926d75','#ffd7983d','#ffdda000')
  // The ring is an interval in the mist, marked by migrating birds.
  c.save();c.rotate(angle-.18)
  arc(c,rad,.18,2.37,'#61483381',1.4)
  arc(c,rad,2.44,PI,'#f0a271b3',1.7)
  arc(c,rad,3.62,5.96,'#6d554089',1)
  arc(c,rad,3.62,4.35,'#ed5d25d8',2.8)
  const x=rad*cos(.18),y=rad*sin(.18)
  ellipse(c,x,y,8,8,'#d44d1a')
  ellipse(c,-x,-y,5,5,'#272925')
  c.restore()
  const sway=pointer?.power?pointer.power*.11*sin(t*.82):0
  const sx=(r*.93)*(.03+.19*cos(t*.45)+sway),sy=r*(-.05+.047*sin(t*.51))
  glow(c,0,0,r*1.34,'#ff7912','#ffb761e9','#ffe09400')
  ellipse(c,0,0,r,r*.86,grad(c,-r,r,'#ffeeaa','#ff9532','#e13d13'))
  ellipse(c,sx,sy,.941*r,.805*r,grad(c,-r,.84*r,'#1b1e20','#282828','#3a3630'))
  c.save();c.scale(r/140,r/140);c.rotate(.02*sin(t*.52))
  plane(c,'M2 -123 Q28 -186 114 -184 Q87 -126 2 -123Z','#272621')
  line(c,'M7 -124 Q47 -151 103 -178','#e9c5969d',1.2)
  line(c,'M1 -110 L-5 -141','#252520',4);c.restore()
  for(let i=0;i<10;i++){
    const a=3.63+i*.078+angle
    const b=rad+(i<4?-.1:.1)*min(1,abs(i-4)*.26)*rad+sin(i*218)*23
    bird(c,b*cos(a),b*sin(a),9+5*sin(i*76),sin(a)*.27,t*2.72+i,'#3d3227')
  }
  c.restore()
}
export function minimal(c,scene){
  const {w,t,gateY,gateScale:k,horizon:y,reveal,r,orbit,specks=[]}=scene
  c.save()
  box(c,-w/2,0,w,1000,grad(c,0,1000,'#bab6aa','#ded6c8','#f3e7d4','#e9dece'))
  if(y<1600){
    const sy=y-min(193,177*k),sr=116*min(1,k)
    glow(c,0,sy,sr*3.4,'#ffc271ad','#ffd29d6b','#ffeace00')
    ellipse(c,0,sy,sr,sr,grad(c,sy-sr,sy+sr,'#e94b13','#f35f14','#ff9356'))
    for(const s of [-1,1])shore(c,w,y,s)
    farTower(c,w*.379,y)
    const u=random(597)
    for(let i=0;i<21;i++){
      const x=w*(u()-.5)+sin(i+t*.12)*59,d=y-u()*201
      c.save();c.translate(x,d);c.scale(1,u()*.09+.028)
      glow(c,0,0,132+u()*315,'#fff3df77','#fbeed600')
      c.restore()
    }
    box(c,-w/2,y-96,w,96,grad(c,y-96,y,'#fae5c700','#f9e5c580'))
    for(let i=0;i<9;i++){
      const x=-w*.383+sin(t*.07)*66+(i-4)*32
      const h=sy-205+abs(i-4)*11+sin(i*314)*18
      bird(c,x,h,13+6*cos(i*53),sin(i)*.12,t*1.86+i,'#302f29c7')
    }
    water(c,w,y,t,gateY,k)
  }
  if(gateY<1090){
    c.save();c.translate(0,gateY);c.scale(k,k);arch(c);c.restore()
  }
  for(const s of specks)bird(c,s.x,s.y,6+s.k*11,.15,t*2.6+s.x,'#3c382eae')
  if(reveal>.001&&r>1&&orbit>1)eclipse(c,scene)
  patina(c,w);c.restore()
}