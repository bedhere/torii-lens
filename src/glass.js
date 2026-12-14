import {tools,sin,cos,PI,tau,min,abs,texture} from './craft.js'
import {seeded} from './sky.js'

// Opaque leading separates panes of coloured, back-lit glass.
export function glass(c,s){
  const {w,t,gateY,gateScale,horizon:h,orbit:R,orbY:y,r,reveal,angle}=s
  const D=w/2,lead='#101e30',brass='#e4af5f',cream='#fff1ab',blue='#0e5277',mint='#62d2bc'
  const {disc,grad,poly,curve,arc,shine}=tools(c,lead,4)
  const rand=seeded(824)
  c.lineJoin='round'
  const cy=h<1140?Math.min(h-219,642):y
  c.fillStyle=grad(0,0,0,1000,'#0d345a','#17968d','#efd181');c.fillRect(-D,0,w,1000)
  const panes=['#175687','#285179','#166b82','#2c7397','#0b526c','#226677']
  c.save();c.translate(0,cy)
  const reach=D+1500
  for(let i=0;i<36;i++){
    c.rotate(tau/36)
    const J=tau/36
    const g=grad(100,0,762,0,i%2?'#ffda7e':'#ffeaa8',i%3?'#39baa6':'#5ac4b2',panes[i%6])
    poly(g,0,0,reach,0,reach*cos(J),reach*sin(J))
    for(let j=0;j<3;j++){
      const a=282+189*j+i%2*52
      arc(0,0,a,-.001,J+.001,lead,3)
      if(j===1||i%3===0)disc(a*cos(J*.5),a*sin(J*.5),9,j===1?brass:mint,2)
    }
    if(!s.reveal)poly(i%3?'#ffd783':'#fff5bf',41,4,155,1,219,19,148,25)
  }
  c.restore()
  if(h<1200){
    disc(0,cy,94,brass,6);disc(0,cy,81,grad(0,cy-80,0,cy+80,cream,'#fb9b36'))
    for(let row=0;row<3;row++){
      let x=-D-30,prev=h-180
      while(x<D){
        const dx=68+128*rand(),v=h-92+row*49-abs(x)*.11-136*rand()
        const tone=row===0?['#477e91','#59c3b7','#287d86']:['#15546a','#136c6b','#144563']
        poly(grad(x,v,x+dx,h,tone[Math.floor(rand()*3)],row===2?lead:mint),x,prev,x+dx,v,x+dx,h,x,h)
        x+=dx;prev=v
      }
    }
    for(let j=0;j<6;j++){
      const yy=h+43*j
      for(let i=-D-160;i<D;i+=190){
        const a=i+24*sin(j*217)
        poly(grad(a,yy,a+190,yy,j%2?blue:'#1d827d',abs(a)<125?brass:'#55b7b9',blue),a,yy,a+190,yy,a+224,yy+43,a+34,yy+43)
        if(rand()>.28)arc(a+94,yy-74,103,1.14,2,cream,1.8)
      }
    }
    c.save();c.translate(w*.379,h-5)
    poly(lead,-28,0,-23,-106,0,-164,23,-106,28,0)
    for(let j=0;j<4;j++){
      const Y=-23-27*j,q=47-j*4
      poly('#267f76',-q,Y,0,Y-22,q,Y,q*.55,Y+6,-q*.55,Y+6)
      for(let k=-1;k<=1;k++)disc(12*k,Y+13,5,cream,1)
    }
    c.restore()
  }
  if(gateY<1080){
    c.save();c.translate(0,gateY);c.scale(gateScale,gateScale)
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.translate(273,0);c.transform(1,0,.061,1,0,0)
      poly(grad(-44,0,44,0,'#44213a','#ba4343','#632546'),-37,32,37,32,46,720,-46,720)
      for(let i=0;i<7;i++){
        const Y=118+77*i
        poly(i%2?'#ea6942':'#ae3934',0,Y-42,29,Y,0,Y+42,-29,Y)
        disc(0,Y,9,brass,2)
      }
      for(const v of [65,620,700]){
        poly(lead,-50,v-12,50,v-12,50,v+18,-50,v+18)
        poly(brass,-50,v-5,50,v-5,50,v+6,-50,v+6)
      }
      c.restore()
    }
    curve('M-445 117H445V158H-445Z','#913134',6)
    for(let i=-10;i<=10;i++){
      const x=i*41
      poly(i%2?brass:'#e77044',x-20,137,x,117,x+20,137,x,158)
    }
    curve('M-505 -38C-270 22 270 22 505 -38L448 32Q0 116 -448 32Z',grad(0,0,0,83,lead,'#224966','#26776f'),9)
    curve('M-491 -24C-245 33 245 33 491 -24',null,6,brass)
    for(let i=-10;i<=10;i++){
      const x=i*42
      disc(x,51-x*x*.000193,10,i%2?mint:brass,3)
    }
    curve('M-279 172Q0 302 279 172',null,10,lead)
    curve('M-279 172Q0 302 279 172',null,3,brass)
    for(let i=-3;i<=3;i++){
      const x=i*69,z=237-x*x*.00083
      poly(cream,x,z,x-11,z+21,x,z+48,x+11,z+21)
    }
    c.restore()
  }
  // Art-nouveau leaves curl in from the frame.
  for(const sign of [-1,1]){
    c.save();c.translate(sign*D,0);c.scale(-sign*min(1,w/1440),min(1,w/1440))
    curve('M0 540 Q9 79 533 0 L0 0Z','#12324e',6)
    for(let j=0;j<9;j++){
      c.save();c.rotate(.028+j*.19)
      curve('M0 0 Q148 -49 344 0 Q149 52 0 0Z',grad(0,0,323,0,lead,j%2?mint:'#197681'),4)
      curve('M6 0H326',null,2,brass)
      disc(374,0,14,brass)
      c.restore()
    }
    c.restore()
  }
  for(const a of s.specks){
    const q=9+7*a.k
    poly(cream,a.x-q,a.y,a.x,a.y-2*q,a.x+q,a.y,a.x,a.y+2*q)
    shine(a.x,a.y,4*q,'#fff8aa88')
  }
  if(reveal>.001){
    c.save();c.translate(0,y);c.globalAlpha*=reveal
    disc(0,0,R*1.12,grad(-R,-R,R,R,'#093553','#388e94','#102949'),9)
    c.save();c.rotate(angle)
    for(let j=0;j<24;j++){
      c.rotate(tau/24)
      c.save();c.scale(R/320,R/320)
      curve('M170 0 Q225 -79 320 0 Q225 79 170 0Z',grad(160,0,320,0,lead,j%2?'#299c9f':'#4279ab',j%3?mint:cream),5)
      curve('M188 0Q232 -32 281 0Q232 32 188 0Z',j%3?'#138586':brass,3)
      disc(335,0,11,j%2?brass:mint,3)
      c.restore()
    }
    for(const X of [-R,R]){
      disc(X,0,21,cream);shine(X,0,89,'#ffec89da')
    }
    c.restore()
    disc(0,0,R*.537,'#0a3949',6);disc(0,0,R*.508,'#19516b',4,brass)
    c.save();c.scale(r/100,r/100)
    c.save();c.scale(1,.87)
    for(let i=0;i<12;i++){
      c.rotate(PI/6)
      curve('M0 0L97 -26Q106 0 97 26Z',grad(0,0,100,0,'#ffcf64',i%2?'#ff942e':'#f47725','#cb4021'),2.4)
    }
    disc(0,0,15,'#ffd475',3)
    disc(0,0,100,null,5)
    c.restore()
    curve('M0 -86 Q14 -150 89 -135 Q66 -78 0 -86Z',mint)
    curve('M-8 -81L79 -132',null,3)
    c.restore()
    shine(sin(t*.8)*r*.57,-r*.46,r*.79,'#ffeaa961')
    c.restore()
  }
  texture(c,w,.31)
}