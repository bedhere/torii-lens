import {tools,sin,cos,PI,tau,min,abs,texture} from './craft.js'
import {seeded} from './sky.js'

export function paper(c,s){
  const {w,t,gateScale:g,gateY:Y,horizon:h,r,orbit,orbY,reveal,angle}=s
  const {poly,curve,disc,grad,arc}=tools(c,null,0)
  const D=w/2,rnd=seeded(81),card='#fff6d4',coral='#ee5541',forest='#14534e',petrol='#0e3744'
  function shadow(z){
    const k=c.canvas.height/1000
    c.shadowColor=z?'#41222668':'transparent'
    c.shadowOffsetX=z*.47*k;c.shadowOffsetY=z*k;c.shadowBlur=z*.93*k
  }
  function leaf(x,y,a,scale,color,back){
    c.save();c.translate(x,y);c.rotate(a);c.scale(scale,scale)
    curve('M0 0Q30 -56 104 0 Q40 53 0 0Z',color)
    curve('M0 0Q30 -56 104 0L56 -2Z',back)
    c.restore()
  }
  function flower(x,y,d,a,col){
    c.save();c.translate(x,y);c.rotate(a);c.scale(d,d)
    for(let j=0;j<6;j++){
      c.rotate(PI/3)
      curve('M0 2C-18 -16 -17 -41 0 -43C20 -41 17 -16 0 2Z',col)
      curve('M0 2C-18 -16 -17 -41 0 -43L-2 -18Z','#fff3dc66')
    }
    disc(0,0,9,'#ffbd45')
    for(let i=0;i<7;i++)disc(7*sin(i),7*cos(i),1.5,'#ff8223')
    c.restore()
  }
  c.fillStyle=grad(0,0,0,1000,'#fa997c','#ffdec0','#ffeecc')
  c.fillRect(-D,0,w,1000)
  if(h<1420){
    shadow(12)
    disc(0,h-227,119,'#ffedaa')
    shadow(6)
    for(let j=0;j<7;j++){
      const x=(rnd()-.5)*w+20*sin(t*.17+j),y=h-390-rnd()*321
      c.save();c.translate(x,y)
      curve('M-116 0Q-117 -25 -75 -28Q-48 -104 21 -61 Q65 -68 72 -26Q128 -29 121 0Z',j%2?'#ffe6c2':'#ffce9e')
      c.restore()
    }
    const mountains=['#ffd5a3','#ffab79','#e66c53','#b44649','#862f4c']
    for(let j=0;j<5;j++){
      shadow(21-j*2)
      const y=h-25-(4-j)*27
      let path='M'+(-D-190)+' '+(h+23)
      for(let x=-D-210;x<D+320;x+=250){
        const apex=y-18-135*rnd()-144*abs(x/D)
        const end=y-140*abs((x+250)/D)+14*sin(x)
        path+=' Q'+(x+125)+' '+apex+' '+(x+250)+' '+end
      }
      curve(path+' L'+(D+190)+' '+(h+118)+'Z',mountains[j])
    }
    shadow(0)
    c.fillStyle=grad(0,h,0,1000,'#86d6be','#397f7b','#17545e')
    c.fillRect(-D,h,w,280)
    for(let j=0;j<120;j++){
      const x=rnd()*w-D+sin(t*.8+j)*14,y=h+rnd()*250
      c.fillStyle=abs(x)<77?'#fee6a3':'#ffebcb75'
      c.fillRect(x,y,5+rnd()*60,2+rnd()*4)
    }
    const x=w*.379
    c.save();c.translate(x,h);shadow(5)
    poly(forest,-33,0,-17,-93,0,-151,17,-93,33,0)
    for(let j=0;j<4;j++){
      const z=-22-j*28
      poly(j%2?petrol:forest,-45+j*3,z,0,z-26,45-j*3,z)
      poly(card,-17,z,-17,z+11,17,z+11,17,z)
    }
    c.restore()
  }
  if(Y<1100){
    c.save();c.translate(0,Y);c.scale(g,g)
    shadow(16)
    for(const i of [-1,1]){
      c.save();c.scale(i,1);c.transform(1,0,.061,1,272,0)
      poly('#9a2c3e',-41,33,41,33,47,720,-47,720)
      shadow(0)
      poly('#e95236',-41,33,6,34,-7,720,-47,720)
      poly('#f77d48',-41,33,-22,33,-31,720,-47,720)
      poly(petrol,-48,605,47,605,49,720,-49,720)
      poly(forest,-48,605,0,605,-13,720,-49,720)
      poly(card,-51,609,51,609,51,618,-51,618)
      c.restore()
    }
    curve('M-450 118H450V166H-450Z','#9d3036');shadow(0)
    curve('M-450 118H450L427 149H-429Z',coral)
    shadow(13)
    curve('M-505 -42Q0 34 505 -42 L448 36Q0 107 -448 36Z',petrol)
    curve('M-505 -42Q0 34 505 -42L480 -6Q0 58 -480 -6Z',forest)
    curve('M-470 12Q0 73 470 12L450 43Q0 121 -450 43Z','#dd432b')
    shadow(5)
    curve('M-269 173Q0 309 269 173',null,6,card)
    for(let j=-4;j<5;j++){
      const x=j*55,y=240-x*x*.00093
      poly(j%2?card:'#ffc04c',x-18,y,x+17,y,x,y+37)
      poly('#85232d32',x+17,y,x,y+37,x,y)
    }
    c.restore()
  }
  // Folded plants at the corners frame the horizon and continue up into the sky.
  const k=min(1.12,w/1450)
  for(const sign of [-1,1]){
    c.save()
    c.translate(sign*D,sign<0?0:1000);c.scale(-sign*k,-sign*k)
    shadow(15)
    curve('M-90 624Q-7 297 86 279Q160 256 198 152Q208 36 582 -42L-100 -120Z',forest)
    curve('M-90 535Q-7 247 81 226Q135 212 165 94Q191 41 423 -49L-100 -120Z',petrol)
    const plants=seeded(sign<0?302:305)
    for(let j=0;j<15;j++){
      const u=plants(),x=22+324*u,y=334*(1-Math.pow(u,.45))
      shadow(8)
      leaf(x,y,plants()*1.39+.15+.052*sin(t+j),.74+plants()*.91,j%3?'#2a7964':'#66b19b',j%3?'#47a685':'#9bd3ac')
    }
    leaf(2,371,1.23,.94,forest,'#54a58d')
    for(const [x,y,d] of [[85,240,1.27],[208,80,1.03],[44,108,1.68],[334,58,.85],[46,420,1]]){
      shadow(8);flower(x,y,d,.1*sin(.61*t+x)+y,y%3?card:coral)
    }
    c.restore()
  }
  shadow(0)
  for(const v of s.specks)leaf(v.x,v.y,t*.8+v.x*.015,.22+.2*v.k,coral,card)
  for(let i=0;i<39;i++){
    const x=sin(82.33*i)*D+18*sin(t+i),y=(36.93*i+t*24)%1090-50
    leaf(x,y,t+i,.11,i%2?coral:card,'#ffad81')
  }
  if(reveal>.001){
    c.save();c.translate(0,orbY);c.globalAlpha*=reveal
    c.save();c.rotate(angle);c.scale(orbit/320,orbit/320)
    for(let j=0;j<2;j++){
      c.rotate(PI);shadow(9)
      arc(0,0,320,-2.44,0,forest,7)
      for(let i=1;i<14;i++){
        const a=-i*.175
        leaf(320*cos(a),320*sin(a),a-1+(i%2?1.09:-1.04),.8-i*.021,'#287a5a','#4ca87a')
      }
      for(let i=0;i<4;i++){
        const a=-i*.66
        flower(320*cos(a),320*sin(a),1.26-i*.181,a*.6,i%2?coral:card)
      }
    }
    c.restore()
    c.save();c.scale(r/100,r/100)
    const points=Array.from({length:12},(_,i)=>[100*cos(tau*i/12),86*sin(tau*i/12)])
    shadow(14);poly('#af3726',...points.flat());shadow(0)
    const panels=['#ff6b2c','#ee4f20','#de391b','#ef5a1f','#fc7c2c','#ff9c31','#ffad36','#ffbc47','#ff962a','#fc7d24','#f96320','#fc8431']
    const lean=sin(t*.5)*5+s.pointer.power*min(15,abs(s.pointer.x)*.12)
    for(let i=0;i<12;i++){
      const a=points[i],b=points[(i+1)%12]
      poly(panels[i],...a,...b,-7+lean,-24)
    }
    shadow(6);leaf(-2,-84,-.5+.05*sin(t*.73),1.04,forest,'#4ca87a')
    flower(-51,-63,.38,0,card)
    c.restore();c.restore()
  }
  shadow(0);texture(c,w,.245)
}