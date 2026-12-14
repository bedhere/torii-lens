import {seeded} from './sky.js'
import {smooth,clamp,fruitRadius} from './scene.js'
const {sin,cos,tan,PI,abs,max,min}=Math
const L=2*tan(21*PI/180)
export function sample(w,p,t,pointer,wakes,meteors,dt){
  const aspect=w/1000
  const slim=clamp((1.24-aspect)/.82),near=clamp(p/.48)
  const pitch=(11.38-4.08*slim+41*smooth(.02,.605,p))*PI/180
  const high=1.17+3.32*near*near
  const z=max(17.7,14.23/(.768*aspect*1.055))-3.8*near
  const project=(h,d=z)=>500-1000*((h-high)*cos(pitch)-d*sin(pitch))/((d*cos(pitch)+(h-high)*sin(pitch))*L)
  const horizon=500+1000*tan(pitch)/L,gateY=project(9.81,z-.65)
  const gateScale=clamp((project(0)-gateY)/720,.22,1.65)
  const r=1000*fruitRadius(aspect),orbY=422-519*(1-smooth(.2,.774,p))
  const reveal=smooth(.395,.928,p),angle=t*.117-.55
  const orbit=min(320,.416*w)
  const specks=meteors.map((star,i)=>{
    const {k}=star
    const drift=smooth(0,.74,p)
    const x=w*(star.s-.5)*1.38
    const y=star.height-(.23+.11*k)*x+62*sin(star.s*PI)+350*drift
    const gap=Math.hypot(pointer.x-x,pointer.y-y)
    const close=pointer.power*(1-smooth(35,196,gap))
    star.accel+=(close-star.accel)*(1-Math.exp(-dt*(close>star.accel?15:3)))
    const speed=(102+131*k)*(1+2.65*star.accel)
    star.s+=dt*speed/(w*1.38)
    if(star.s>1)star.s-=1
    return {x,y,k,accel:star.accel,speed,dy:-.23-.11*k+62*PI*cos(star.s*PI)/(w*1.38)}
  })
  return {w,p,t,pointer,wakes,gateY,gateScale,horizon,orbY,r,reveal,angle,orbit,specks}
}
export function comets(){
  const random=seeded(1475)
  return Array.from({length:6},(_,i)=>({height:48+i*68,k:.23+.77*random(),accel:0,s:((i+.27)*.369+.073)%1}))
}
function glow(c,x,y,size,fill){
  const g=c.createRadialGradient(x,y,0,x,y,size)
  g.addColorStop(0,fill);g.addColorStop(1,'transparent')
  c.fillStyle=g;c.fillRect(x-size,y-size,size*2,size*2)
}
function line(c,x1,y1,x2,y2,stroke,width=1){
  c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2)
  c.strokeStyle=stroke;c.lineWidth=width;c.stroke()
}
function sparkle(c,x,y,r,hue){
  glow(c,x,y,11*r,hue)
  c.save();c.translate(x,y);c.fillStyle='#fffde8'
  c.beginPath()
  for(let i=0;i<8;i++){
    const a=i*PI/4,s=i%2?.33*r:2.6*r
    c.lineTo(cos(a)*s,sin(a)*s)
  }
  c.closePath();c.fill()
  c.restore()
}
let pine
function needles(){
  const a=document.createElement('canvas')
  a.width=1360;a.height=1650
  const c=a.getContext('2d')
  c.scale(2,2);c.translate(0,352)
  const rnd=seeded(1721)
  c.lineCap='round'
  const paintBranch=(x,y,q,n,hue)=>{
    const d=n*(.86+rnd()*.36)
    let xx=x,yy=y
    for(let i=1;i<=5;i++){
      const nx=xx+cos(q)*d*.2,ny=yy+sin(q)*d*.2
      const wd=(1-.075*i)*n**1.37*.028
      line(c,xx,yy,nx,ny,'#030716',wd)
      line(c,xx,yy-wd*.36,nx,ny-wd*.36,hue,max(wd*.07,.7))
      q+=rnd()*.54-.23
      if(n>39&&i===3)paintBranch(nx,ny,q-1.11+rnd()*.42,d*.44,hue)
      xx=nx;yy=ny
    }
    if(n>48){
      paintBranch(xx,yy,q+.28+rnd()*.36,n*.71,hue)
      paintBranch(xx,yy,q-.53-rnd()*.4,n*.58,hue)
    }else{
      for(let j=0;j<12;j++){
        const dx=xx+(rnd()-.5)*83,dy=yy-7-24*rnd()
        line(c,xx,yy,dx,dy,'#030716',2)
        const len=9+19*rnd()
        for(let i=0;i<54;i++){
          const ang=rnd()*3.94-.44
          const l=len*(.4+rnd()*.69)
          const color=rnd()>.89?(dy<yy-21?'#27516a':'#112639'):(i%3?'#02101d':'#071828')
          line(c,dx,dy,dx+cos(ang)*l,dy-sin(ang)*l,color,.72+rnd())
        }
      }
    }
  }
  paintBranch(-40,170,-.3,210,'#20334c')
  paintBranch(-105,233,.38,126,'#243346')
  paintBranch(-57,-87,.24,222,'#203850')
  return a
}
let tower
function pagoda(){
  const a=document.createElement('canvas')
  a.width=610;a.height=402
  const c=a.getContext('2d'),rnd=seeded(25)
  c.scale(2,2);c.translate(151,195)
  c.fillStyle='#080e20'
  c.beginPath();c.moveTo(-150,1)
  for(let x=-150;x<155;x+=3)c.lineTo(x,-(3+22*rnd())*Math.exp(-Math.abs(x)*.011))
  c.lineTo(150,4);c.closePath();c.fill()
  for(const x of [-65,0,71]){
    c.save();c.translate(x,0)
    const levels=x===0?4:1
    if(x!==0)c.scale(.73,.72)
    for(let i=0;i<levels;i++){
      const y=-12-i*25,w=45-4*i
      c.fillStyle='#0b101d';c.fillRect(-w*.57,y-23,w*1.14,27)
      for(let j=-3;j<4;j++){
        const cell=w*.145
        c.fillStyle=j%2===0?'#f8be72':'#d57b44'
        c.fillRect(j*cell-cell*.36,y-18,cell*.63,10)
        line(c,j*cell,y-19,j*cell,y-9,'#552c27',.6)
        glow(c,j*cell,y-13,14,'#ff8d3160')
      }
      line(c,-w*.73,y-4,w*.73,y-4,'#874729',2)
      for(let j=-4;j<=4;j++)line(c,j*w*.166,y-3,j*w*.166,y-10,'#734127',1)
      c.beginPath();c.moveTo(-w,y-27);c.quadraticCurveTo(-w*.43,y-23,0,y-46)
      c.quadraticCurveTo(w*.45,y-23,w,y-27);c.lineTo(w*.74,y-21);c.lineTo(0,y-18);c.lineTo(-w*.74,y-21)
      c.closePath();c.fillStyle='#070e23';c.fill();c.strokeStyle='#3d5671';c.stroke()
      line(c,-w*.75,y-20,w*.75,y-20,'#eb9750',1.1)
    }
    c.restore()
  }
  line(c,0,-130,0,-163,'#090e22',2)
  for(let i=0;i<6;i++)line(c,-4+.46*i,-132-i*4,4-.46*i,-132-i*4,'#080c21',2)
  return a
}
function orbitLines(c,s){
  c.save();c.translate(0,s.orbY);c.globalCompositeOperation='lighter'
  for(let j=0;j<2;j++){
    const a=s.angle+j*PI
    const r=s.orbit
    const length=j?2.04:2.47
    for(let i=0;i<8;i++){
      c.beginPath()
      const rr=r+3.8*sin(2.32*i)
      const end=a-i*.095
      const gradient=c.createLinearGradient(cos(end-length)*rr,sin(end-length)*rr,cos(end)*rr,sin(end)*rr)
      gradient.addColorStop(0,'#658eef00')
      gradient.addColorStop(.73,j?'#ddb87544':'#83baff44')
      gradient.addColorStop(1,i===0?'#ffe3b1ef':'#a5cdff66')
      c.arc(0,0,rr,end-length+i*.093,end)
      c.lineWidth=i===0?2.1:.9
      c.strokeStyle=gradient;c.stroke()
    }
    for(let i=0;i<165;i++){
      const theta=a-length*i/165,rho=r+sin(i*67.1)*sin(i*4.2)*12
      c.fillStyle=i%3?'#c8deff98':'#ffce92ab'
      c.fillRect(cos(theta)*rho,sin(theta)*rho,1+(i%3),1.7)
    }
    sparkle(c,r*cos(a),r*sin(a),6,j?'#e8893caa':'#75acffbc')
  }
  c.restore()
}
export function ornaments(c,s){
  const {w,t,p,gateY,gateScale,horizon}=s
  if(horizon<1166){
    tower??=pagoda()
    const x=w*.379
    const scale=min(1,w/1470)
    c.save()
    c.translate(x,horizon-1);c.scale(scale,scale)
    c.drawImage(tower,-151,-195,305,201)
    c.globalCompositeOperation='lighter'
    glow(c,0,-45,94,'#ff80272c')
    for(let i=0;i<32;i++){
      const d=36+14*sin(i*25)
      line(c,-d+sin(t*1.2+i)*16,i*3,d+cos(i)*8,i*3,'rgba(244,149,64,'+(.32*(1-i/32)**2)+')',1.2)
    }
    c.restore()
  }
  if(gateY<1100){
    pine??=needles()
    const k=min(1.08,w/1630)
    c.save();c.translate(-w*.5,gateY-142-132*(1-k));c.scale(k,k)
    c.rotate(.008*sin(.8*t))
    c.drawImage(pine,0,-360,680,825)
    c.restore()
    c.save();c.globalCompositeOperation='lighter'
    for(let i=0;i<46;i++){
      const x=w*(.43*cos(i*20.2))+.5*gateScale*(71*sin(i+t*.4)),y=gateY+507+192*sin(12.4*i+t*.14)
      c.globalAlpha=.55+.38*sin(i*7+t)
      glow(c,x,y,10+(i%6),'#ff9f486a')
      c.fillStyle='#ffd27a';c.beginPath();c.arc(x,y,1.1+.31*(i%5),0,PI*2);c.fill()
    }
    c.restore()
  }
  if(s.reveal>.01){c.save();c.globalAlpha=s.reveal;orbitLines(c,s);c.restore()}
}