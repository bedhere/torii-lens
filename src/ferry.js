// Shared silhouette and position of the little light boat, drawn in each medium.
const paint={
  base:['#080d21','#b16934','#ffbb57','#fff3bc'],
  ink:['#282321','#7d381a','#c83c17','#ffe1a1'],
  snow:['#214064','#f2f6ff','#ff9333','#fffbdb'],
  clay:['#5f4778','#f09494','#ffcc59','#fff5c8'],
  manga:['#0a090d','#08080b','#e02719','#fffaf2'],
  cyber:['#090629','#04dfff','#ff2e99','#fdeafa'],
  bauhaus:['#16181c','#1d3fb4','#ef4b21','#ffcb30'],
  glass:['#111a28','#ffd384','#f37e20','#fff4b6'],
  paper:['#503348','#9a4642','#ffc44a','#fff2c9'],
  minimal:['#403938','#5a4733','#ee6a22','#ffdf9b']
}
export function ferry(c,s,theme='base'){
  const {w,horizon,t,gateScale}=s
  if(horizon>1010)return
  const scale=Math.min(1,gateScale*1.12,w/1140),x=(95*Math.sin(.057*t-.48))*scale
  const y=horizon+scale*(24+8*Math.sin(.142*t))
  const [dark,rim,hot,warm]=paint[theme],quiet=theme==='minimal',print=theme==='manga'||theme==='bauhaus',tech=theme==='cyber'
  c.save();c.translate(x,y);c.scale(scale,scale)
  const stroke=(x,y,b,d,color,size)=>{
    c.strokeStyle=color;c.lineWidth=size;c.beginPath();c.moveTo(x,y);c.lineTo(b,d);c.stroke()
  }
  const shape=(d,tone)=>{c.fillStyle=tone;c.fill(new Path2D(d))}
  const glow=(x,y,r)=>{
    if(print||quiet||theme==='ink')return
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,hot+'ec');g.addColorStop(.27,hot+'55');g.addColorStop(1,hot+'00')
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
  }
  // Reflections break into fragments, broadening in the foreground.
  for(let i=0;i<40;i++){
    const rise=i*1.59,amp=3+rise*.18,a=i*.937
    const pos=29+amp*(Math.sin(5*a+t)+.68*Math.sin(7*a-t*1.2))
    c.globalAlpha=(.85-.81*i/40)*(.82+.18*Math.sin(i+t*1.7))
    stroke(pos-amp,rise,pos+amp*.82,rise,i%4===1?warm:hot,.72+Math.abs(Math.sin(3.4*a)))
    if(i<10)stroke(-55+Math.sin(7*a+t)*13,rise,3+24*Math.sin(a*30-t),rise,dark,1.4)
  }
  c.globalAlpha=1
  c.translate(0,.92*Math.sin(1.8*t));c.rotate(.018*Math.sin(1.64*t+.5))
  shape(print?'M-64 -13L62 -13L41 0H-42Z':'M-64 -14Q-12 -4 61 -16L45 -2Q0 3 -45 -1Z',dark)
  stroke(-50,-8,53,-10,rim,1.4)
  if(!quiet){
    shape(tech||print?'M-38 -10L-23 -32H5L18 -10Z':'M-38 -10Q-37 -33 -27 -33H0Q13 -33 16 -10Z',dark)
    shape('M-32 -13L-27 -28H4L10 -13Z',hot)
    for(let j=0;j<7;j++)stroke(-27+j*5.3,-28,-29+j*6,-12,dark,1.8)
    stroke(-26,-32,3,-32,rim,1.9)
    stroke(-27,-21,6,-21,dark,1.1)
    glow(-6,-20,28)
  }
  stroke(39,-11,39,-60,dark,2.3)
  stroke(24,-55,46,-55,dark,2)
  stroke(29,-55,29,-46,dark,1.2)
  glow(29,-40,63)
  c.fillStyle=hot
  c.beginPath();c.roundRect(22,-48,14,18,print||tech?0:6);c.fill()
  c.fillStyle=warm;c.fillRect(24,-46,10,14)
  stroke(24,-49,34,-49,dark,1.65);stroke(24,-29,34,-29,rim,1.9)
  stroke(29,-29,29,-24,hot,1.35)
  if(theme==='snow')stroke(-26,-34,1,-34,'#ffffff',4)
  c.restore()
}