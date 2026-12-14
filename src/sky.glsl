// The milky way stays on a fixed bearing. The camera travels vertically.
float fbm(vec2 p) {
    float n=0.;
    mat2 m=mat2(1.64,-1.23,1.23,1.64);
    for(int i=0;i<5;i++) {
        n+=noiseAt(p).r*exp2(-float(i)-1.);
        p=m*p+51.8;
    }
    return n;
}
void main() {
    vec2 p=screen();
    float h=p.y+tan(min(1.17,pitch))/lens;
    vec2 s=p+vec2(0.,lift);
    vec2 uv=rotate(-.395)*s;
    vec2 q=uv*vec2(2.6,4.4);
    float n=fbm(q+15.3);
    float a=fbm(q*3.7+vec2(2.6*n,17.));
    float b=fbm(q*16.+vec2(6.6*a,9.));
    float d=uv.y-.26+.085*sin(uv.x*3.2)+.185*(n-.5)+.068*(a-.5);
    float band=abs(d);
    float gas=sat(.41+2.45*(a-.5)+1.64*(b-.5)+1.24*(n-.5));
    vec3 sky=mix(vec3(.014,.026,.088),vec3(.026,.084,.243),exp(-2.2*max(.0,h-.25)));
    sky+=vec3(.016,.14,.235)*exp(-5.*abs(h-.17));
    float ash=.16+.84*smoothstep(.01,.068,abs(d+.22*(a-.51)+.045*(b-.5)));
    vec3 tint=mix(vec3(.085,.19,.47),vec3(.396,.20,.26),smoothstep(.43,.85,n+.13*b));
    sky+=tint*exp(-5.9*band)*(.16+gas)*(.48+.78*ash);
    sky+=vec3(.15,.32,.49)*exp(-18.*band)*gas*gas*(.48+b)*ash;
    sky+=vec3(.043,.068,.135)*pow(gas,3.)*exp(-2.8*band);
    // The crescent belongs to the distant sky. Nearby clouds are composited later.
    vec2 moon=lunarOffset(p);
    float disk=length(moon);
    float edge=1.-smoothstep(.045,.0468,disk);
    float shadow=smoothstep(.042,.0438,length(moon-vec2(.013,.011)));
    vec3 moonColor=vec3(1.,.929,.75)*(.84+.14*b);
    sky+=vec3(.38,.62,.96)*(.4*exp(-disk*12.)+.17*exp(-abs(disk-.046)*54.));
    sky=mix(sky,mix(mix(vec3(.121,.246,.43),sky,.57),moonColor,shadow),edge);
    vec2 c=p-pole;
    float dist=length(c);
    float deep=smoothstep(.24,.88,progress);
    // A faint, inclined halo of dust around the two broken arms.
    vec2 g=rotate(-.28)*c;
    g.y*=1.78;
    float r=length(g);
    float spiral=cos(2.*atan(g.y,g.x)+4.9*log(r+.14)+.98);
    vec3 space=vec3(.009,.016,.045)+vec3(.006,.016,.034)*(b+n);
    space+=vec3(.042,.106,.202)*exp(-2.3*r)*(.16+gas)*(.8+.42*spiral);
    space+=mix(vec3(.07,.09,.24),vec3(.14,.081,.102),n)*pow(.5+.5*spiral,3.)*gas*exp(-2.5*r);
    space+=vec3(.009,.016,.048)*smoothstep(.17,.66,dist);
    sky=mix(sky,space,deep);
    float orange=dist/globe;
    sky+=vec3(.347,.093,.013)*exp(-1.46*orange*orange)*endMix;
    sky+=vec3(.048,.011,.004)*exp(-4.*abs(orange-.9))*endMix;
    sky*=1.-.29*smoothstep(.4,1.27,length(p*vec2(.94,1.2)));
    sky+=grain()*.012;
    gl_FragColor=vec4(sky,1.);
}