import * as T from 'three'
import { noiseMap,makeSky } from './sky.js'
import { makeGate } from './gate.js'


const rad=Math.PI/180
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
export const smooth=(a,b,v)=>T.MathUtils.smoothstep(v,a,b)
export const fruitRadius=aspect=>Math.min(.143,.216*aspect)
export async function studio(canvas){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
  if(!gl) throw Error('WebGL 2 unavailable')
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:false,antialias:true})
  renderer.autoClear=false
  const camera=new T.PerspectiveCamera(42,1,.1,150)
  const u=Object.fromEntries(Object.entries({
    resolution:new T.Vector2(),pole:new T.Vector2(),pointer:new T.Vector2(),noiseMap:noiseMap(),
    aspect:1,time:0,progress:0,eyeHeight:0,advance:0,pitch:0,lens:2*Math.tan(21*rad),roll:0,
    surge:0,endMix:0,lift:0,force:0,impulse:0,twist:0,wakeA:new T.Vector3(),wakeB:new T.Vector3(),wakeC:new T.Vector3(),globe:.16,trail:1,gateX:.3
  }).map(([name,value])=>[name,{value}]))
  const sky=await makeSky(u)
  const shrine=makeGate(u)
  let w,h,rw,rh,aspect
  function resize(width,height,quality=1){
    w=width; h=height
    const ratio=Math.min(devicePixelRatio,1.7,Math.sqrt(2300000/w/h))*quality
    rw=Math.max(1,Math.round(w*ratio)); rh=Math.max(1,Math.round(h*ratio))
    renderer.setSize(rw,rh,false)
    u.resolution.value.set(rw,rh)
    aspect=u.aspect.value=camera.aspect=w/h
    u.globe.value=fruitRadius(aspect)
    camera.updateProjectionMatrix()
  }
  function draw(state) {
    const {p,t,pointer,r,orbY}=state
    const slim=clamp((1.24-aspect)/.82)
    const near=clamp(p/.48)
    const lift=smooth(.02,.605,p)
    const pitch=(11.38-4.08*slim+41*lift)*rad
    const high=1.17+3.32*near*near
    const z=Math.max(17.7,14.23/(.768*aspect*1.055))-3.8*near
    camera.position.set(0,high,z)
    camera.rotation.set(pitch,0,0,'YXZ')
    u.gateX.value=4.15/((z*Math.cos(pitch)-high*Math.sin(pitch))*u.lens.value)
    u.eyeHeight.value=high
    u.advance.value=near
    u.pitch.value=pitch
    u.lift.value=(.739+slim*.07)*smooth(-.04,.795,p)
    u.time.value=t
    u.progress.value=p
    u.trail.value=1-smooth(.075,.443,p)
    u.endMix.value=smooth(.64,.98,p)
    u.surge.value=smooth(.224,.62,p)
    u.pole.value.set(0,.5-orbY/1000)
    u.pointer.value.set(pointer.x/1000,.5-pointer.y/1000)
    u.force.value=pointer.power
    u.impulse.value=0
    u.twist.value=0
    for(const [key,v] of Object.entries(state.wakes))u[key].value.set(v.x/1000,.5-v.y/1000,v.k)
    sky.update(p,state.specks)
    shrine.update(p,t)
    renderer.clear()
    renderer.render(sky.scene,camera)
    if(shrine.gate.visible) renderer.render(shrine.scene,camera)
  }
  return {draw,resize}
}