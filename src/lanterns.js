import { instances, layer } from './sky.js'

const vertex=`
  attribute vec4 orbit;
  varying vec2 v;
  varying float lum, flicker, tilt;
  void main(){
    float distance=orbit.z;
    float age=orbit.w;
    float a=time*.32+age*67.;
    float dx=orbit.x+sin(a*.6)*.072;
    float height=orbit.y+.022*sin(a);
    vec2 point=vec2(dx,height-eyeHeight);
    float dz=distance-advance*3.8;
    float depth=dz*cos(pitch)+point.y*sin(pitch);
    vec2 center=vec2(point.x,(point.y*cos(pitch)-dz*sin(pitch)))/max(.01,depth)/lens;
    vec2 size=vec2(1.,3.4)*.87/max(depth,.1);
    vec2 offset=vec2(position.x,position.y-1.+1./3.4)*size;
    vec2 p=rotate(-roll)*(center+offset);
    v=offset*depth/.087;
    tilt=age*.25-.125+.035*sin(a);
    flicker=.92+.09*sin(7.*a)+.034*sin(12.6*a+age);
    lum=(.4+.64*age)*smoothstep(2.,8.,depth);
    gl_Position=vec4(2.*p/vec2(aspect,1.),0.,1.);
  }
`
const fragment=`
  varying vec2 v;
  varying float lum, flicker, tilt;
  void main(){
    vec2 w=rotate(tilt)*v;
    float d=length(w);
    float paper=1.-smoothstep(.87,1.1,max(abs(w.x)*1.63,abs(w.y)));
    paper*=.77+.22*cos(1.35*w.y);
    float glow=exp(-d*.81)+.109*exp(-d*.33);
    float frame=1.-.52*smoothstep(.76,.86,abs(w.y))-.25*smoothstep(.49,.56,abs(w.x));
    vec3 col=vec3(1.,.37,.073)*glow*.68;
    col+=vec3(1.,.78,.50)*paper*1.42*frame;
    if(v.y<-1.){
      float y=-v.y-1.;
      vec2 ripples=vec2(gl_FragCoord.x*.049,gl_FragCoord.y*.5+time*.47);
      vec4 jitter=noiseAt(ripples);
      float dx=v.x+(jitter.a-.5)*min(y*.53,6.);
      float ref=exp(-y*.13-abs(dx)*.77)*(.038+jitter.r*jitter.r*jitter.r);
      col+=vec3(1.,.54,.187)*ref;
    }
    gl_FragColor=vec4(col*lum*flicker,1.);
  }
`
export default function lights(scene,uniforms,rand) {
  const geometry=instances(54,1,i=>{
    const d=10.8+Math.pow(rand(),1.19)*94
    let x=(rand()-.5)*d*1.66
    if(d<22 && Math.abs(x)/d<.18) x+=Math.sign(x)*.28*d
    // Two close lights bookend the distant flotilla.
    if(i===0) return [-3.99,.19,8.35,.96]
    if(i===1) return [5.13,.18,10.32,.84]
    return [x, .15+rand()*.14, d, rand()]
  })
  return layer(scene,uniforms,4,geometry,vertex,fragment,true)
}
