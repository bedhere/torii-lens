import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import surface from './gate.glsl'

const { sin, cos, PI } = Math
const red = 0, beam = 1, lacquer = 2, bronze = 3, straw = 4, paper = 5, umber = 6
const lean = .025
const axis = y => 4.15 - lean*y
const vert = `
  attribute float kind;
  varying vec3 P, N, view;
  varying float part;
  void main(){
    P=position;
    vec4 world=modelMatrix*vec4(position,1.);
    view=cameraPosition-world.xyz;
    N=vec3(vec4(normalMatrix*normal,0.)*viewMatrix);
    part=kind;
    gl_Position=projectionMatrix*viewMatrix*world;
  }
`

export function makeGate(uniforms) {
  const scene = new T.Scene()
  const gate = new T.Group()
  scene.add(gate)
  const material = new T.ShaderMaterial({
    vertexShader: vert, fragmentShader:surface, uniforms, side:T.DoubleSide
  })

  // Build in metres. Bake all the static joins, rings and timbers together.
  const pieces=[]
  function finish(g, kind) {
    g.deleteAttribute('uv')
    const geo=g.index ? g.toNonIndexed() : g
    geo.setAttribute('kind',new T.BufferAttribute(
      new Float32Array(geo.getAttribute('position').count).fill(kind),1))
    return geo
  }
  function place(g,kind,x=0,y=0,z=0) {
    pieces.push(finish(g.translate(x,y,z),kind))
  }
  function block(kind,x,y,z,w,h,d,bevel=0) {
    const g=bevel ? new RoundedBoxGeometry(w,h,d,1,bevel) : new T.BoxGeometry(w,h,d)
    place(g,kind,x,y,z)
  }
  function stud(kind,x,y,z,r,depth) {
    place(new T.CylinderGeometry(r*.91,r,depth,16).rotateX(PI/2),kind,x,y,z)
  }

  for(const side of [-1,1]) {
    const column = (kind,y,h,bottom,top=bottom)=>{
      const g=new T.CylinderGeometry(top,bottom,h,72,1).rotateZ(side*Math.atan(lean))
      place(g,kind,side*axis(y),y)
    }
    column(red,4.64,8.50,.566,.467)
    column(lacquer,.78,1.67,.595,.58)
    column(lacquer,1.61,.10,.614,.61)
    column(bronze,1.67,.021,.595)
    column(bronze,1.54,.015,.591)
    column(umber,8.716,.11,.505,.537)
    column(lacquer,8.82,.12,.536,.59)
    column(bronze,8.855,.022,.595)
    column(lacquer,8.93,.112,.604,.623)
    column(umber,9.045,.19,.61,.652)
    // Rivets project along the normal, including at the sides of each post.
    for(let i=-3;i<=3;i++){
      const a=i*.48
      const pin=new T.SphereGeometry(1,10,6).scale(.033,.033,.022).rotateY(a)
      place(pin,bronze,side*axis(1.414)+.581*sin(a),1.414,.581*cos(a))
    }
    // Hoops and pins at the two exposed ends of the lower lintel.
    block(lacquer,side*6.105,7.85,0,.18,.72,.644,.023)
    block(bronze,side*5.977,7.85,0,.026,.70,.632,.009)
    for (const y of [7.69,8.01]) stud(bronze,side*6.1,y,.32,.039,.028)
    block(umber,side*4.61,8.247,0,.61,.11,.38,.016)
    block(umber,side*3.335,8.247,0,.40,.11,.38,.015)
  }
  block(beam,0,7.85,-.012,12.27,.69,.63,.039)
  block(umber,0,7.55,-.01,12.20,.026,.637,.009)
  block(beam,0,8.59,0,.84,.94,.48,.012)

  // Kasagi and shimaki are actual curved solids. Each profile uses a different
  // overhang, taper and depth, exposing the underside from the low viewpoint.
  function eave(kind,halfWidth,y,h,d,flare,sweep) {
    const geo=new T.BoxGeometry(2,1,1,72,1,1)
    const xyz=geo.attributes.position
    for(let i=0;i<xyz.count;i++){
      const s=xyz.getX(i), b=xyz.getY(i)
      const rise=Math.pow(Math.abs(s),3.45)*sweep
      xyz.setXYZ(i,s*(halfWidth+flare*b),y+h*b+rise,xyz.getZ(i)*d)
    }
    geo.computeVertexNormals()
    place(geo,kind)
  }
  eave(umber,6.40,9.029,.095,.808,.028,.49)
  eave(beam,6.57,9.213,.344,.9,.27,.52)
  eave(umber,6.75,9.383,.079,.966,.05,.555)
  eave(lacquer,7.015,9.528,.255,1.132,.23,.64)
  eave(bronze,7.119,9.627,.016,1.15,.005,.64)
  eave(lacquer,7.16,9.712,.175,1.29,.073,.654)
  eave(lacquer,7.19,9.799,.027,1.303,.03,.657)

  // Twisted shimenawa, made of three fibres following the same catenary.
  const cordY=x=>6.56+2.79*(Math.cosh(x*.19)-1)
  for(let i=0; i<3; i++) {
    const pts=[]
    for(let k=0;k<=384;k++){
      const x=(k/192-1)*axis(7.39), t=x*17+i*PI*2/3
      pts.push(new T.Vector3(x,cordY(x)+.044*sin(t),.524+.044*cos(t)))
    }
    place(new T.TubeGeometry(new T.CatmullRomCurve3(pts),384,.047,7,false),straw)
  }
  for(const side of [-1,1]) {
    for(let j=0;j<3;j++) {
      const g=new T.TorusGeometry(.527,.042,8,48).rotateX(PI/2).rotateZ(side*.044)
      place(g,straw,side*axis(7.39),7.311+j*.079,0)
      const loop=new T.TorusGeometry(.123,.022,7,22).rotateY(PI/2)
      place(loop,straw,side*(axis(7.39)+.041*(j-1)),7.39,.527)
    }
  }
  const streamers=[]
  for(const x of [-2.79,-1.415,0,1.415,2.79]) {
    const y=cordY(x)
    for (let j=-1;j<=1;j++) {
      place(new T.TorusGeometry(.088,.016,6,12).rotateY(PI/2),straw,x+.03*j,y,.524)
    }
    // Physical folds catch a little skylight as the paper moves.
    const path=[[0,.0,.0],[.032,-.136,.04],[-.06,-.12,.068],[-.009,-.268,.104],
                [-.106,-.249,.134],[-.064,-.402,.152],[-.153,-.38,.164],[-.114,-.54,.182]]
    const tri=[]
    const point=(j,k)=>[path[j][0]+k*.121,path[j][1]+k*.021,path[j][2]-k*.03]
    for(let i=0;i<path.length-1;i++){
      const a=point(i,-.5),b=point(i,.5),c=point(i+1,.5),d=point(i+1,-.5)
      tri.push(...a,...d,...c,...a,...c,...b)
    }
    const strip = new T.BufferGeometry()
    strip.setAttribute('position',new T.Float32BufferAttribute(tri,3))
    strip.computeVertexNormals()
    const mesh = new T.Mesh(finish(strip,paper),material)
    mesh.scale.setScalar(1.1)
    mesh.position.set(x,y-.067,.536)
    gate.add(mesh)
    streamers.push(mesh)
  }
  const merged=mergeGeometries(pieces)
  gate.add(new T.Mesh(merged,material))
  for (const geo of pieces) geo.dispose()
  return {scene,gate,update(p,t) {
    gate.visible = p<.70
    for (const item of streamers) {
      const x=item.position.x
      item.rotation.x=.17*Math.sin(t*1.3+x*.87)+.065*Math.sin(t*2.5+x*.86)
      item.rotation.z=.08*Math.sin(t*1.62+x*.97)+.12
      item.rotation.y=.36*Math.cos(t*1.11+x*1.02)
    }
  }}
}