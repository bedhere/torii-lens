// Glazed porcelain, with a physically modelled tangerine built from ten separate wedges.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {seeded} from './sky.js'
const {PI,sin,cos}=Math, tau=PI*2
let set
function create(){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
  const {domElement}=renderer
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-900,900,500,-500,1,5000)
  cam.position.set(0,-500,2000)
  const sun=new T.DirectionalLight(0xffe8dc,2.74)
  sun.position.set(-6,10,7)
  const rim=new T.DirectionalLight(0xffe8bd,4.2)
  rim.position.set(6,5,-4)
  scene.add(new T.HemisphereLight(0xfff0ec,0x8b80df,1.68),sun,rim)
  const mats=new Map()
  const mat=(c)=>{
    if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:c===gold?.25:.34,metalness:c===gold?.5:.025}))
    return mats.get(c)
  }
  const cream=0xffead6,purple=0x63539b,pink=0xf26977,gold=0xffae48,leaf=0x27b9a0
  const group=(parent,x=0,y=0,z=0)=>{
    const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
  }
  function mesh(parent,g,c,x,y,z){
    const m=new T.Mesh(g,mat(c));parent.add(m);m.position.set(x,y,z);return m
  }
  const sphere=new T.SphereGeometry(1,30,20)
  function orb(parent,c,x,y,z,rx,ry=rx,rz=rx){
    const m=mesh(parent,sphere,c,x,y,z);m.scale.set(rx,ry,rz);return m
  }
  function round(parent,c,x,y,z,w,h,d,r=10){
    return mesh(parent,new RoundedBoxGeometry(w,h,d,3,r),c,x,y,z)
  }
  const gate=group(scene),back=group(scene),bloom=group(scene)
  for(const sign of [-1,1]){
    const pillar=group(gate,sign*295,-380,0)
    pillar.rotation.z=sign*.06
    mesh(pillar,new T.CylinderGeometry(40,46,678,44),pink,0,0,0)
    for(const [dy,r,h,c] of [[-289,48,99,purple],[-234,50,15,gold],[303,47,23,gold],[321,52,19,purple],[221,44,12,cream]])
      mesh(pillar,new T.CylinderGeometry(r,r,h,44),c,0,dy,0)
    round(gate,gold,sign*427,-120,0,29,55,64,9)
    round(gate,purple,sign*396,-120,0,24,54,62,7)
  }
  round(gate,pink,0,-120,-15,858,49,55)
  for(const [y,half,h,c] of [[-48,477,53,pink],[-27,495,17,cream],[-8,507,40,purple]]){
    const b=new RoundedBoxGeometry(half*2,h,87,12,h*.36),a=b.attributes.position
    for(let n=0;n<a.count;n++)a.setY(n,a.getY(n)+Math.pow(Math.abs(a.getX(n)/half),3.3)*47)
    b.computeVertexNormals()
    mesh(gate,b,c,0,y,0)
  }
  for(let i=-24;i<=24;i++){
    const x=11.5*i,y=237-.00092*x*x
    orb(gate,i%2?cream:gold,x,-y,52,7.7)
    if(i%8===0&&Math.abs(i)<24){
      const bead=group(gate,x,-y,55)
      round(bead,cream,0,-14,0,4,30,4,2)
      orb(bead,gold,0,-40,0,13,17,13)
      orb(bead,leaf,0,-60,0,7)
    }
  }
  const rnd=seeded(61)
  for(let i=0;i<32;i++){
    const x=(rnd()-.5)*2320,y=34+rnd()*152+(Math.abs(x)/1000)*200
    orb(back,[0x9384bf,0xffad9e,0xb2a5dc,0x7c91cf][i%4],x,-50,-800+10*i,145,y,98)
  }
  for(let i=0;i<11;i++){
    const x=(rnd()-.5)*2310,y=430+rnd()*490
    for(let j=-2;j<=2;j++)orb(back,cream,x+j*62,y-13*Math.abs(j),-890,86,65-14*Math.abs(j),72)
  }
  const tower=group(back,0,0,-20)
  for(let i=0;i<4;i++){
    round(tower,i%2?pink:cream,0,16+i*32,0,70-9*i,38,50,9)
    round(tower,purple,0,33+i*32,0,115-12*i,14,76,6)
  }
  orb(tower,gold,0,147,0,10,19,10)
  const branch=group(back,0,656,172)
  for(let i=0;i<15;i++){
    const x=rnd()*357-46
    orb(branch,i%3?pink:0xffa27f,x,75+sin(x*.01)*80,75*rnd(),83,75,85)
    if(i%2)orb(branch,leaf,x+40,22+sin(x*.01)*75,16,63,32,41).rotation.z=-.9
  }
  const citrus=group(bloom),fruit=group(citrus)
  const sectors=[]
  for(let i=0;i<10;i++){
    const theta=tau*i/10
    const g=group(fruit)
    g.rotation.y=theta
    const geo=new T.SphereGeometry(1,30,40,-.299,.598,.019,PI-.038)
    const m=mesh(g,geo,i%2?0xff8326:0xfda030,0,0,0)
    m.scale.y=.84
    for(const q of [-1,1]){
      const disk=new T.CircleGeometry(1,42,PI*.5,PI)
      const face=mesh(g,disk,0xffda79,0,0,0)
      face.rotation.y=q*.299;face.scale.y=.84;face.material.side=T.DoubleSide
    }
    sectors.push(g)
  }
  orb(citrus,0xed7234,0,0,0,.76,.72,.76)
  orb(citrus,0x785144,-.025,.927,0,.059,.182,.058).rotation.z=.24
  orb(citrus,leaf,.35,1.133,0,.5,.182,.21).rotation.z=.48
  orb(citrus,0x568f7f,-.21,1.047,-.136,.27,.104,.17).rotation.z=-.39
  const track=group(bloom)
  for(let j=0;j<2;j++){
    let path=mesh(track,new T.TorusGeometry(1,.014,12,110,2.53),j?gold:cream,0,0,-.5)
    path.rotation.z=j*PI
    for(let i=0;i<7;i++){
      const a=j*PI+2.53+i*.078
      orb(track,[leaf,pink,cream,gold][i%4],cos(a),sin(a),0,i===0?.096:.035-i*.003)
    }
  }
  for(let i=0;i<11;i++){
    const a=i*tau/11
    orb(bloom,[gold,leaf,pink,cream][i%4],cos(a)*(510+126*rnd()),sin(a)*439,-80,12+23*rnd())
  }
  return (c,s)=>{
    const {t,p,w,gateY,gateScale,orbY,r,orbit,angle,pointer,reveal,horizon}=s
    const H=Math.min(1130,c.canvas.height),W=Math.round(w*H/1000)
    if(W!==domElement.width||H!==domElement.height){
      renderer.setSize(W,H,false);cam.left=-w/2;cam.right=w/2;cam.updateProjectionMatrix()
    }
    gate.position.y=-gateY;gate.scale.setScalar(gateScale)
    back.position.y=-horizon;tower.position.x=.379*w;branch.position.x=-w/2
    const up=reveal*reveal*(3-2*reveal)
    bloom.position.y=-orbY+300*(1-up)
    bloom.visible=reveal>.01
    bloom.scale.setScalar(Math.max(.01,up))
    citrus.scale.setScalar(r*.97)
    citrus.rotation.z=-.12+.026*sin(t)
    fruit.rotation.y=.33*t
    track.scale.setScalar(orbit);track.rotation.z=-angle-2.53
    const hover=Math.max(0,1-Math.hypot(pointer.x,pointer.y-orbY)/(1.4*r))*pointer.power
    sectors.forEach((obj,i)=>{obj.position.x=-cos(obj.rotation.y)*(.037+hover*(.34+.12*sin(i+t)));obj.position.z=sin(obj.rotation.y)*(.037+hover*(.34+.12*sin(i+t)))})
    renderer.render(scene,cam)
    const bg=c.createLinearGradient(0,0,0,1000)
    bg.addColorStop(0,'#947dda');bg.addColorStop(.62,'#ffd2c2');bg.addColorStop(1,'#ffecd5')
    c.fillStyle=bg;c.fillRect(-w*.5,0,w,1000)
    c.drawImage(domElement,-w/2,0,w,1000)
    if(horizon<998){
      const lake=c.createLinearGradient(0,horizon,0,1000)
      lake.addColorStop(0,'#e2d4f9');lake.addColorStop(1,'#746abd')
      c.fillStyle=lake;c.fillRect(-w*.5,horizon,w,1000-horizon)
      c.save()
      c.translate(0,horizon*2);c.scale(1,-1);c.globalAlpha=.25;c.drawImage(domElement,-w/2,0,w,1000)
      c.restore()
      const foot=gateY+gateScale*719
      if(foot>horizon){
        // Only the submerged ends of the pillars break the surface.
        back.visible=false
        renderer.render(scene,cam)
        back.visible=true
        c.save();c.beginPath();c.rect(-w/2,horizon,w,foot-horizon);c.clip()
        c.drawImage(domElement,-w/2,0,w,1000);c.restore()
      }
      for(let i=0;i<65;i++){
        c.fillStyle=i%3?'#fff3ee66':'#838cd583'
        c.fillRect(w*sin(25*i)*.51+sin(i+t)*11,horizon+236*Math.abs(cos(71*i)),34+18*sin(i),2.7)
      }
    }
    for(const s0 of s.specks){
      c.fillStyle='#fff5bc';c.beginPath();c.arc(s0.x,s0.y,6+7*s0.k,0,tau);c.fill()
    }
  }
}
export function clay(c,s){set??=create();set(c,s)}