import {layer,instances,seeded} from './sky.js'
import * as T from 'three'

const head=`
  attribute vec4 orbit;
  varying vec2 v;
  varying vec3 tint;
  varying float star;
  vec3 spectrum(float k){
    return k<.10?vec3(1.,.59,.26):k<.37?vec3(.66,.72,1.):k<.73?vec3(.48,.77,1.):vec3(.98,.98,1.);
  }
  vec4 project(vec2 p){return vec4(2.*p/vec2(aspect,1.),0.,1.);}
  vec2 push(vec2 pos,float strength,float seed){
    vec2 d=pos-pointer;
    float l=length(d);
    float f=force*strength*exp(-l*l/(.22*globe*globe));
    return pos+((d/(l+.002))*.39+vec2(-d.y,d.x)*3.)*f*globe*(.25+seed*.82);
  }
  void point(vec2 pos,float radius,float spark,vec3 col){
    float limit=spark>.01?10.:3.6;
    float px=max(.79/resolution.y,1./990.);
    v=position.xy*limit;
    tint=col;
    star=spark;
    gl_Position=project(pos+v*radius*px);
  }`
const fs=`
  varying vec2 v;
  varying vec3 tint;
  varying float star;
  void main(){
    float d=dot(v,v);
    float alpha=exp(-d*1.32)+.134*exp(-d*.24);
    if(star>.01){
      alpha+=star*(.15*exp(-d*.037)+.65*exp(-5.2*min(abs(v.x),abs(v.y))-.38*sqrt(d)));
    }
    gl_FragColor=vec4(tint*alpha*lunarVisibility(),1.);
  }`

const dust=head+`
  void main(){
    vec2 pos=orbit.xy;
    float k=orbit.z;
    float id=orbit.w;
    pos.y-=lift*(.985+.03*id);
    float flash=pow(k,74.);
    float energy=(.15+.8*k+flash*.31)*(.83+.18*sin(time*(.63+id)+id*883.));
    energy*=1.-smoothstep(.37,.94,progress)*.6;
    float radius=.34+k*k*.49+flash*1.3;
    point(push(pos,.43,id),radius,flash,spectrum(id)*energy);
  }`

const arcs=head+`
  void main(){
    float k=orbit.z;
    float a=orbit.y+time*.011-(1.-uv.x)*(.056+.41*orbit.w*orbit.w)/max(orbit.x,.57);
    vec2 dir=vec2(cos(a),sin(a));
    vec2 pos=vec2(-.29,-.54-lift)+dir*(orbit.x+position.y*max(.77/resolution.y,.001)*2.9);
    tint=mix(spectrum(fract(orbit.w*49.15)),vec3(.91,.956,1.),.32)*(.146+.66*k*k)*trail;
    v=vec2(uv.x,position.y);
    star=k;
    gl_Position=project(pos);
  }`
const arcsFS=`
  varying vec2 v;
  varying vec3 tint;
  void main(){
    float d=v.y*v.y;
    float envelope=v.x*(1.-smoothstep(.966,1.,v.x));
    float line=exp(-d*26.)+.067*exp(-d*3.7);
    float tip=.86*exp(-d*7.-pow(abs(v.x-.968)*33.,2.));
    gl_FragColor=vec4(tint*(line*envelope+tip)*lunarVisibility(),1.);
  }`

// Angular momentum is local to each grain. Distant reference stars never rotate.
const arms=head+`
  void main(){
    float seed=orbit.w,k=orbit.z;
    float r=orbit.x;
    float a=orbit.y-2.45*log(r+.14)-.49+.012*time*(seed+.1)/(r+.3);
    vec2 pos=rotate(.28)*vec2(cos(a),sin(a)*.56)*r;
    pos+=pole;
    float flash=pow(k,62.);
    float power=(.065+k*k*.49+flash*.64)*(.8+.27*sin(time*(1.+k)+seed*712.));
    vec3 color=mix(spectrum(seed),vec3(1.,.59,.24),.64*(1.-smoothstep(.08,.42,r)));
    power*=(1.-.75*endMix*(1.-smoothstep(.8,1.6,length(pos-pole)/globe)))*surge*(.28+.72*smoothstep(.06,.28,r));
    point(push(pos,.78,k),.36+k*k*.48+flash*1.48,flash,color*power);
  }`
const citrus=head+`
  attribute vec4 surface;
  void main(){
    float k=orbit.z;
    float seed=orbit.w;
    float r=orbit.x;
    float phase=seed*792.;
    float a=orbit.y-2.45*log(r+.14)-.49+.013*time*(seed+.1)/(r+.3);
    vec2 start=rotate(.28)*vec2(cos(a),sin(a)*.56)*r;
    float part=surface.w;
    float gather=smoothstep(.572+.141*seed,.92+.064*k,progress);
    float breath=.99+.011*sin(time*1.16);
    vec3 q=surface.xyz;
    float swing=(part<.5?time*(.24+.054*seed)+.054*q.y:.092*sin(.62*time))+.145*force*clamp(pointer.x/globe,-1.,1.)*exp(-4.*length(pointer-pole));
    q.xz=rotate(swing)*q.xz;
    q.xy=rotate(-.115+.016*sin(.72*time))*q.xy;
    q.xy+=vec2(sin(phase+.78*time),cos(46.*phase+.9*time))*(.005+.012*seed);
    q.xy*=breath;
    vec2 target=globe*q.xy;
    float f=gather*(1.-gather);
    vec2 pos=mix(start,target,gather)+f*.24*vec2(-sin(a),cos(a));
    pos+=normalize(pos+vec2(.0001))*globe*impulse*(.27+1.3*seed);
    pos=push(pole+pos,.92,seed);
    for(int i=0;i<3;i++){
      vec3 mark=i==0?wakeA:i==1?wakeB:wakeC;
      vec2 away=pos-mark.xy;
      float weight=exp(-dot(away,away)/(.178*globe*globe))*mark.z;
      pos+=vec2(cos(phase),sin(phase))*.38*weight*globe+vec2(-away.y,away.x)*weight*.55;
    }
    float bright=pow(k,36.);
    float lum=(.14+.68*k*k+bright*.60)*(.82+.26*sin(phase+time*(1.18+seed)));
    vec3 col=mix(vec3(1.,.17,.012),vec3(1.,.46,.052),.22+.62*seed);
    float key=clamp(dot(q,vec3(-.56,.78,.40)),0.,1.);
    col=mix(col,vec3(1.,.86,.44),key*.65+bright*.3);
    float edging=(1.-smoothstep(.04,.42,abs(q.z)));
    float shine=.745+.85*key+.22*edging;
    if(part>1.5){
      col=mix(vec3(.13,.75,.3),vec3(.88,1.,.35),.16+.7*seed);
      if(part>2.5) col=vec3(.46,.84,.16);
      shine=.82;
    }else if(part>.5){
      col=vec3(1.,.86,.41);
      shine=1.08;
    }
    float front=part>.5 ? 1. : .36+.64*smoothstep(-.28,.03,q.z);
    col=mix(mix(spectrum(k),vec3(1.,.62,.25),.57),col,gather);
    lum*=mix(.64,shine*front,gather)*smoothstep(.42,.67,progress);
    float radius=.54+k*.63+bright*1.10;
    point(pos,radius*(.68+.32*gather),bright,col*lum);
  }`

export function constellations(scene,u) {
  const rand=seeded(885);
  const n=()=>rand()+rand()+rand()-1.5
  const stars=instances(13700,1,i=>{
    let x=(rand()-.5)*3
    let y=i<9900 ? rand()*1.93-.5 : .265+x*.39+n()*.172
    return [x,y,rand(),rand()]
  })
  layer(scene,u,1,stars,dust,fs,true)
  const tail=layer(scene,u,2,instances(187,24,i=>[.15+1.85*(i+rand())/187,rand()*2.65,rand(),rand()]),arcs,arcsFS,true)
  const spiral=(narrow=1)=>[.036+Math.pow(rand(),1.5)*1.42,(rand()<.5?0:Math.PI)+n()*narrow*(.13+rand()*1.46),rand(),rand()]
  const field=layer(scene,u,3,instances(16200,1,()=>spiral()),arms,fs,true)
  const count=7200;
  const shape=instances(count,1,()=>spiral(.83))
  const data=new Float32Array(count*4)
  for(let i=0; i<count; i++){
    let pos
    if(i<6140) {
      // Oblate peel with polar dimples, shallow ribs and a few floating grains.
      const y=rand()*2-1,a=rand()*Math.PI*2
      const d=Math.sqrt(1-y*y);
      const rind=1+.012*Math.cos(9*a)+n()*(i<5620?.036:.216)
      pos=[d*Math.cos(a)*rind,(.865-.108*Math.pow(Math.abs(y),19))*y*rind,d*Math.sin(a)*rind,0]
    }else if(i<6290){
      let u=rand()
      pos=[-.09*u+.044*n(),.78+.32*u,.1+.046*n(),1]
    }else{
      // Convex leaf with a lighter vein, growing from the dimple.
      const a=rand(),v=i<7080?(2*rand()-1):0;
      const w=.166*Math.pow(Math.sin(a*Math.PI),.88)*v;
      pos=[-.055+.835*a-w*.45,.954+.396*a+.082*Math.sin(a*Math.PI)+w,.087+.24*a+.095*(1-v*v),v===0?3:2]
    }
    data.set(pos,i*4)
  }
  shape.setAttribute('surface',new T.InstancedBufferAttribute(data,4))
  const fruit=layer(scene,u,4,shape,citrus,fs,true)
  return p=>{tail.visible=p<.45;field.visible=p>.22;fruit.visible=p>.41}
}