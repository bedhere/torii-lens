import {seeded} from './sky.js'
export const {sin,cos,PI,min,max,abs}=Math
export const tau=2*PI
export function tools(c,line,width=3){
  function paint(path,color,size=width,edge=line){
    if(color){c.fillStyle=color;c.fill(path)}
    if(size&&edge){c.lineWidth=size;c.strokeStyle=edge;c.stroke(path)}
  }
  function poly(color,...points){
    const path=new Path2D()
    for(let i=0;i<points.length;i+=2)path.lineTo(points[i],points[i+1])
    path.closePath();paint(path,color)
  }
  function disc(x,y,r,color,size=width,edge=line){
    const p=new Path2D()
    p.arc(x,y,r,0,tau);paint(p,color,size,edge)
  }
  function curve(d,...args){paint(new Path2D(d),...args)}
  function arc(x,y,r,a,v,col,weight){
    const p=new Path2D();p.arc(x,y,r,a,v)
    paint(p,null,weight,col)
  }
  function grad(x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
  }
  function shine(x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
    disc(x,y,r,g,0)
  }
  return {paint,poly,disc,curve,arc,grad,shine}
}
let grain
export function texture(c,w,k){
  if(!grain){
    grain=document.createElement('canvas')
    grain.width=grain.height=384
    const rand=seeded(127),g=grain.getContext('2d'),image=g.createImageData(384,384)
    for(let i=0;i<image.data.length;i+=4){
      const v=rand()*255
      image.data.set([v,v,v,255],i)
    }
    g.putImageData(image,0,0)
  }
  c.save()
  c.globalCompositeOperation='soft-light';c.globalAlpha=k
  c.fillStyle=c.createPattern(grain,'repeat')
  c.fillRect(-w/2,0,w,1000)
  c.restore()
}