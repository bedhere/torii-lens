import * as T from 'three'
import sky from './sky.glsl'
import landscape from './landscape.glsl'
import lights from './lanterns.js'
import bankURL from './clouds.webp'

// Seeded layouts keep the stars fixed to their individual orbits on resize.
export function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function noiseMap() {
  const rand = seeded(1219)
  const a = new Uint8Array(256 * 256 * 4)
  for (let i = 0; i < a.length; i++) a[i] = rand() * 256
  const tex = new T.DataTexture(a, 256, 256)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.magFilter = tex.minFilter = T.LinearFilter
  tex.needsUpdate = true
  return tex
}

const common = `
  uniform vec2 resolution, pole, pointer;
  uniform vec3 wakeA,wakeB,wakeC;
  uniform float time, progress, eyeHeight, pitch, lens, roll, aspect, advance, endMix, surge, lift, force, impulse, twist, globe, trail, gateX;
  uniform sampler2D noiseMap, clouds;
  mat2 rotate(float a){ float s=sin(a),c=cos(a); return mat2(c,s,-s,c); }
  float sat(float x){return clamp(x,0.,1.);}
  vec4 noiseAt(vec2 p){ return texture2D(noiseMap, (p+.5)/256.); }
`
const pixels = `
  vec2 screen(){return (gl_FragCoord.xy-.5*resolution)/resolution.y;}
  vec2 lunarOffset(vec2 p) {
    float s=min(1.,aspect*.96);
    return (p+vec2(0.,tan(min(1.17,pitch))/lens)-vec2(.031*s,.187*s+.074))/s;
  }
  float lunarVisibility(){
    if(progress>.36)return 1.;
    return smoothstep(.045,.047,length(lunarOffset(screen())));
  }
  float grain(){return noiseAt(gl_FragCoord.xy).g-.5;}
`
const plane = 'void main(){gl_Position=vec4(position.xy,0.,1.);}'

// Transparent layers are composited back-to-front in screen-referred RGB.
// Only the gate uses a depth buffer, in the second render pass.
export function layer(scene, uniforms, order, geo, vertex, fragment, additive=false) {
  const material = new T.ShaderMaterial({
    uniforms, vertexShader:common+vertex, fragmentShader:common+pixels+fragment,
    transparent: true, depthWrite: false, depthTest:false,
    side:T.DoubleSide, forceSinglePass:true,
    blending:additive?T.AdditiveBlending:T.NormalBlending
  })
  const mesh = new T.Mesh(geo, material)
  mesh.frustumCulled = false
  mesh.renderOrder = order
  scene.add(mesh)
  return mesh
}

export function instances(n, steps, make) {
  const geo = new T.InstancedBufferGeometry()
  geo.copy(new T.PlaneGeometry(2, 2, steps, 1))
  const buf = new Float32Array(n*4)
  if(make) for (let i = 0; i<n; i++) buf.set(make(i), i*4)
  geo.setAttribute('orbit', new T.InstancedBufferAttribute(buf,4))
  geo.instanceCount = n
  return geo
}


import {constellations} from './particles.js'
// Six instanced comets. Place them under the cloud layer and the physical gate.
function shootingStars(scene,uniforms){
  const g=instances(6,1)
  const pos=g.getAttribute('orbit')
  const motion=new T.InstancedBufferAttribute(new Float32Array(12),2)
  g.setAttribute('motion',motion)
  const streak=layer(scene,uniforms,5,g,`
    attribute vec4 orbit;
    attribute vec2 motion;
    varying vec2 v;
    varying vec3 profile;
    void main(){
      float len=75.+orbit.z*134.+orbit.w*91.;
      v=vec2(mix(-len,32.,uv.x),position.y*32.);
      profile=vec3(len,orbit.z,orbit.w);
      vec2 pt=orbit.xy+vec2(v.x,v.y+v.x*motion.x);
      gl_Position=vec4(2.*pt.x/(1000.*aspect),1.-pt.y*.002,0.,1.);
    }`,`
    varying vec2 v;
    varying vec3 profile;
    void main(){
      vec2 d=vec2(v.x,v.y-v.x*.28);
      float scale=.65+profile.y*.54+profile.z*.46;
      float axis=abs(v.y)/scale;
      float fall=pow(max(0.,1.+min(0.,v.x)/profile.x),1.65)*smoothstep(-2.,1.,-v.x);
      vec3 light=vec3(.44,.72,1.)*(.88*exp(-axis*1.65)+.15*exp(-axis*.24))*fall;
      float dist=length(d)/scale;
      float rays=exp(-min(abs(d.x),abs(d.y))*1.95-dist*.157);
      light+=vec3(.38,.58,1.)*exp(-dist*.142)+vec3(1.,.96,.79)*(1.48*exp(-dist*.64)+rays*.87);
      gl_FragColor=vec4(light*(1.-smoothstep(.18,.58,progress)),1.);
    }`,true)
  return (p,specks)=>{
    streak.visible=p<.58
    if(!streak.visible)return
    specks.forEach(({x,y,k,accel,dy},i)=>{pos.setXYZW(i,x,y,k,accel);motion.setXY(i,dy,0)})
    motion.needsUpdate=pos.needsUpdate=true
  }
}
export async function makeSky(uniforms) {
  const scene=new T.Scene()
  const map=await new T.TextureLoader().loadAsync(bankURL)
  map.wrapS=T.MirroredRepeatWrapping
  uniforms.clouds={value:map}
  const quad=new T.PlaneGeometry(2,2)
  layer(scene,uniforms,0,quad,plane,sky)
  const stars=constellations(scene,uniforms),comets=shootingStars(scene,uniforms)
  const land=layer(scene,uniforms,7,quad,plane,landscape)
  const lamps=lights(scene,uniforms,seeded(1872))
  lamps.renderOrder=8
  return {scene,update(p,specks){
    stars(p);comets(p,specks)
    land.visible=p<.59
    lamps.visible=p<.42
  }}
}