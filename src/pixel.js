// Pixel sprites are snapped to a shared grid before nearest-neighbour magnification.
import {seeded} from './sky.js'
const {sin,cos,round,abs,min,max,sqrt,PI}=Math
let buf
const unit=.272,TAU=2*PI
export function pixel(c,s){
  buf??=document.createElement('canvas')
  const W=round(s.w*unit),H=272,mid=round(W*.5)
  if(buf.width!==W||buf.height!==H){buf.width=W;buf.height=H}
  const b=buf.getContext('2d'),rnd=seeded(82461)
  const t=s.t,sky=s.horizon*unit,g=s.gateScale*unit,gy=round(s.gateY*unit)
  const plum='#251a47',black='#150f31',pink='#fe8299',light='#fff1b0',bright='#fff5de',rose='#bf4664'
  function box(x,y,w,h,color){b.fillStyle=color;b.fillRect(round(x),round(y),round(w),round(h))}
  function line(x,y,u,v,color,n=1){
    const count=max(1,round(max(abs(u-x),abs(v-y))))
    for(let i=0;i<=count;i++)box(x+(u-x)*i/count,y+(v-y)*i/count,n,n,color)
  }
  function ball(x,y,rx,ry,color){
    rx=round(rx);ry=round(ry)
    for(let j=-ry;j<=ry;j++){
      const h=round(rx*sqrt(max(0,1-j*j/(ry*ry||1))))
      box(x-h,y+j,h*2+1,1,color)
    }
  }
  function star(x,y,size,shade=bright){
    const z=round(size)
    box(x-z,y,2*z+1,1,shade);box(x,y-z,1,2*z+1,shade);box(x,y,1,1,bright)
  }
  const colors=['#30205d','#602e86','#aa4f98','#f8788b','#ffac76','#ffda8e']
  const y0=round(70*s.p)
  for(let i=0;i<H;i++){
    const d=min(4.99,max(0,(i-y0+12)*.022))
    const n=Math.floor(d)
    const mix=k=>parseInt(colors[n].slice(k,k+2),16)*(1-d+n)+parseInt(colors[n+1].slice(k,k+2),16)*(d-n)
    box(0,i,W,1,'rgb('+round(mix(1))+','+round(mix(3))+','+round(mix(5))+')')
  }
  for(let i=0;i<190;i++){
    const x=W*rnd(),y=rnd()*145+y0
    star(x,y,rnd()>.94?1+(sin(i+t*2)>0?1:0):0,i%2?light:'#bc8cd4')
  }
  for(let i=0;i<35;i++){
    const x=(rnd()*(W+110)+t*(.6+rnd()))%(W+110)-55,y=22+rnd()*150+y0
    const q=3+rnd()*9
    for(let j=0;j<8;j++){
      const dx=j*q*.91,h=(j>0&&j<7?1:.3)*rnd()*q
      box(x+dx,y-h,q*1.5,h+2,y<y0+90?'#894080':'#fa8b8a')
      box(x+dx,y-h,q*1.5,1,y<y0+90?'#ce66ab':'#ffd385')
    }
    box(x-14,y+4,q*7,1,pink)
  }
  if(sky<342){
    const sun=sky-60
    ball(mid,sun,32,32,'#ffb17c');ball(mid,sun,30,30,light)
    for(let j=0;j<6;j++)box(mid-38,sun+8+4*j,75,1+j*.32,'#ffac76')
    for(let i=0;i<W;i++){
      const h=16+6*sin(i*.105)+7*sin(i*.056)+5*cos(i*.23)+.09*abs(i-mid)
      box(i,sky-h,1,h+2,'#a35588');box(i,sky-h+6,1,h+3,'#794682')
    }
    for(let i=-4;i<W;){
      const h=3+rnd()**2*(10+abs(i-mid)/W*44),d=round(5+10*rnd())
      box(i,sky-h,d,h+2,'#402859');box(i,sky-h,d,1,rose)
      box(i+2,sky-h-2,d*.58,2,plum)
      if(h>15)box(i+2,sky-h-7,1,7,plum)
      for(let y=0;y<h-4;y+=4)for(let x=1;x<d-2;x+=3)if(rnd()>.55)box(i+x,sky-h+2+y,2,2,rnd()>.35?light:pink)
      i+=d
    }
    const tx=mid+W*.379
    box(tx-1,sky-49,2,49,plum)
    for(let j=0;j<4;j++){
      const y=sky-7-j*9,a=13-j
      box(tx-a+5,y-5,2*a-9,13,plum)
      for(let k=-4;k<6;k+=3)box(tx+k,y,2,3,light)
      for(let k=-a;k<=a;k++)box(tx+k,y-8+min(5,abs(k)*.49),1,3,black)
      box(tx-a,y-3,2*a,1,pink)
    }
    box(0,sky,W,H,'#372a6d')
    for(let j=0;j<830;j++){
      const x=W*rnd(),y=sky+(H-sky)*rnd()
      const brighter=abs(x-mid)<24+34*rnd()
      box(x+3*sin(t+j),y,2+11*rnd(),1,brighter?(j%2?pink:'#ffc476'):(j%3?'#624294':'#af599c'))
    }
    const boat=mid+95*min(1,s.gateScale*1.12,s.w/1140)*unit*sin(.057*t-.48)
    const by=sky+6+sin(.142*t)*2
    box(boat-15,by-2,31,2,black);box(boat-12,by,24,1,plum)
    box(boat-9,by-7,12,5,plum)
    for(let j=0;j<3;j++)box(boat-8+3*j,by-6,2,3,light)
    box(boat+9,by-14,1,13,black);star(boat+8,by-11,2,light)
  }
  for(const a of s.specks){
    const x=mid+a.x*unit,y=a.y*unit
    for(let i=0;i<7;i++)box(x-i*4,y-i*4*a.dy,3,1,i>3?'#b371bd':light)
    star(x,y,2+2*a.accel)
  }
  if(gy<310){
    const X=x=>mid+x*g,Y=y=>gy+y*g
    for(const sign of [-1,1]){
      for(let y=43;y<721;y+=2){
        const x=X(sign*(273+.058*y)),a=44*g
        box(x-a,Y(y),2*a,2,black);box(x-a+2,Y(y),max(1,2*a-4),2,y>614?plum:'#74244d')
        box(x-sign*(a-2),Y(y),2,2,y>614?rose:'#ff9967')
        if(y<610)box(x-a+min(a,5),Y(y),2,2,rose)
      }
      for(const y of [59,608,695]){
        box(X(sign*(273+.058*y)-51),Y(y),102*g,5,black)
        box(X(sign*(273+.058*y)-51),Y(y),102*g,1,'#f4935e')
      }
    }
    for(const [y,w,h] of [[118,444,44],[5,494,66]]){
      for(let x=-w;x<=w;x++){
        const off=y===5?44*(x/w)**6:0
        box(X(x),Y(y-off),2,h*g,black)
        box(X(x),Y(y-off)+3,2,max(h*g-5,1),rose)
        box(X(x),Y(y-off)+4,2,2,'#ff8856')
        if(y===5)box(X(x),Y(y-off)-1,2,1,'#ffbf7b')
      }
    }
    for(let i=0;i<=156;i++){
      const x=550*i/156-275,y=232-60*(x/275)**2
      box(X(x),Y(y),2,2,plum)
      if(i%26===0&&i&&i<156)box(X(x),Y(y+7),2,g*28,bright)
    }
    for(const sign of [-1,1]){
      const x=X(381*sign),y=Y(250)+sin(t*1.5)
      box(x,Y(157),1,g*118,black);ball(x,y,7,10,rose)
      ball(x,y,5,8,'#ffac51');box(x-3,y-6,7,13,light)
      for(const d of [-10,10])box(x-5,y+d,11,2,plum)
    }
    const rng=seeded(509)
    for(let j=0;j<6;j++){
      const x=rng()*W*.18,y=round(gy*.42+rng()*25)
      line(0,gy*.6,x,y,black,3)
      for(let n=0;n<26;n++){
        const xx=x+28*rng()-16,yy=y+rng()*14-11
        ball(xx,yy,3+rng()*6,2+rng()*4,n%2?plum:'#4c2667')
        if(n%4===0)box(xx,yy-3,3,2,'#ce5796')
      }
    }
  }
  if(s.reveal>.001){
    b.globalAlpha=s.reveal
    const y=s.orbY*unit,r=s.r*unit,R=s.orbit*unit
    for(let side=0;side<2;side++){
      for(let j=0;j<48;j++){
        const a=s.angle+side*PI-j*.055,x=mid+cos(a)*R,v=y+sin(a)*R
        if(!j)star(x,v,5,bright)
        else if(j%9===0)star(x,v,2,light)
        else box(x,v,j<19?2:1,j<19?2:1,side?light:'#ffe0b2')
      }
    }
    for(const [a,d,x,v,col] of [[1.07,.92,0,.04,plum],[1,.86,0,0,'#ea4841'],[.9,.73,-.07,-.095,'#ff872c'],[.67,.53,-.17,-.24,'#ffb431']])ball(mid+r*x,y+r*v,r*a,r*d,col)
    const speck=seeded(250)
    for(let j=0;j<100;j++){
      const a=speck()*TAU,z=speck()*r*.8
      box(mid+cos(a)*z,y+sin(a)*z*.85,1,1,j%2?rose:light)
    }
    for(let i=0;i<7;i++)box(mid+(-.64+.06*i)*r,y+(-.21-.26*sin(i*.29))*r,4,4,bright)
    line(mid,y-.76*r,mid-.04*r,y-1.13*r,plum,3)
    for(let i=0;i<r*.86;i++){
      const h=sin(PI*i/(r*.86))*.175*r,yy=y-r*.94-i*.53
      box(mid+i,yy-h-1,1,2*h+4,plum);box(mid+i,yy-h,1,h,'#a8ed73');box(mid+i,yy,1,h,'#26b68c')
    }
    star(mid+r*.63,y-r*.56,3+sin(t*3),bright);b.globalAlpha=1
  }
  const drift=seeded(89)
  for(let i=0;i<32;i++)box(W*drift()+5*sin(i+t),H*drift()+7*sin(i*3+t),1+i%2,1+i%2,i%2?pink:light)
  c.imageSmoothingEnabled=false
  c.drawImage(buf,-s.w*.5,0,s.w,1000)
}