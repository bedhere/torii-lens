// All lighting here is display-referred, matching the adjacent sky and lake.
uniform sampler2D noiseMap;
uniform float time;
varying vec3 P, N, view;
varying float part;
float sat(float a){return clamp(a,0.,1.);}
vec4 tex(vec2 p){return texture2D(noiseMap,p/256.);}
void main(){
    vec3 n=normalize(N);
    vec3 v=normalize(view);
    float rim=pow(1.-sat(dot(n,v)),2.5);
    float pillar=abs(P.x)-4.15+.025*P.y;
    // Growth lines run along the shaft and along the curvature of the lintel.
    float rise=pow(abs(P.x)*.14,3.45)*.64*smoothstep(8.75,9.1,P.y);
    vec2 uv=part<.5 || (P.y<1.68 && part<2.5)
        ? vec2(atan(P.z,pillar)*.54+sign(P.x)*.83,P.y)
        : vec2(P.y-rise+P.z*.72,P.x);
    vec4 patches=tex(uv*vec2(3.31,1.93)+11.2);
    float rings=tex(uv*vec2(9.,2.5)).g;
    vec2 wood=uv*vec2(67.,2.9)+vec2(rings*1.46+patches.b*2.23,23.4);
    vec4 streak=tex(wood);
    vec4 fine=tex(wood*vec2(2.83,2.1));
    float grain=dot(streak.rb-.5,vec2(.18,.04))+(patches.r-.5)*.18+(fine.g-.5)*.095;
    float wear=smoothstep(.78,.95,.56*patches.b+.28*streak.r+.16*fine.g);
    float wetNoise=tex(vec2(P.x*9.2+P.z*5.4,P.y*47.+time*.43)).r;
    float glint=(.31+.69*wetNoise)*exp(-max(0.,P.y)*2.56);
    vec3 key=normalize(vec3(-.83,.53,.61));
    vec3 fill=normalize(vec3(.76,.04,.79));
    float sun=sat(dot(n,key)), soft=sat(dot(n,fill));
    float bounce=sat(dot(n,normalize(vec3(-P.x,-P.y,3.6))));
    float hi=pow(sat(dot(n,normalize(key+v))),22.);
    float sky=sat(dot(n,normalize(vec3(.47,.73,-.72))));
    float blue=sat(.35+.56*n.x+.82*n.y);
    float copper=sat(.29-.81*n.x-.55*n.y);
    vec3 edge=mix(vec3(.26,.31,.56),vec3(.37,.56,.78),blue);
    vec3 col;
    if(part<1.5 || (part>5.5 && part<6.5)) {
        float ao=1.;
        if(part<.5) {
            // Ambient occlusion at the sleeve, rope, crosspiece and capital.
            ao=.46+.54*smoothstep(0.,.18,P.y-1.67);
            ao*=1.-.65*smoothstep(8.07,8.78,P.y);
            ao*=1.-.6*exp(-abs(P.y-7.85)*5.)*(1.-smoothstep(.26,.5,P.z));
            ao*=1.-.53*exp(-abs(P.y-7.35)*8.);
        } else {
            ao=.39+.61*smoothstep(.39,.93,abs(pillar));
            ao=mix(ao,.95,smoothstep(8.8,9.12,P.y));
            vec2 plaque=max(abs(P.xy-vec2(0.,8.56))-vec2(.377,.501),vec2(0.));
            ao*=1.-.6*exp(-length(plaque)*4.7);
        }
        // A cool key from above the lake and warm light returned by the water.
        float polish=sat(.45+.73*patches.a+.48*streak.g);
        vec3 pigment=vec3(.106,.017,.038)+vec3(.37,.05,.026)*sun;
        pigment+=vec3(.29,.064,.028)*soft;
        pigment+=vec3(.07,.026,.038)*sky;
        pigment+=vec3(.113,.034,.011)*bounce;
        pigment+=vec3(.088,.031,.007)*exp(-.87*abs(P.y-2.))*soft;
        pigment+=vec3(.107,.055,.057)*hi*polish;
        pigment+=vec3(.094,.041,.022)*pow(sat(dot(n,normalize(fill+v))),38.)*polish;
        pigment*=.94+.055*patches.r+grain;
        pigment=mix(pigment,vec3(.29,.127,.086)*(.71+.47*soft),wear*.83);
        // Lacquer hairline splits expose the grey undercoat.
        pigment*=1.-.35*smoothstep(.86,.947,.72*streak.r+.28*fine.g);
        if(part<.5) {
            // Falloff across a curved shaft, with a narrow cool highlight
            // on the glaze opposite the two broad warm reflections.
            float orientation=n.x*sign(P.x);
            float incident=sat(.48*n.z+.68*orientation+.05);
            pigment*=.35+.86*incident;
            pigment+=vec3(.147,.048,.014)*sat(-orientation)*exp(-abs(P.y-2.6)*.7);
            float sheen=exp(-53.*pow(abs(orientation-.51),2.));
            pigment+=vec3(.132,.064,.034)*sheen*(.72+.54*patches.a);
            pigment+=vec3(.068,.121,.21)*pow(sat(-orientation),4.);
        } else pigment*=.89+.43*n.y;
        if(part>5.5) pigment*=vec3(.53,.59,.74);
        col=pigment*ao;
        col+=edge*(.15*sky+.82*rim)*(.64+.36*ao);
        col+=vec3(.054,.018,.009)*copper*exp(-abs(P.y-2.35)*.49);
    } else if(part<2.5) {
        col=vec3(.016,.021,.048)+vec3(.038,.044,.068)*sun;
        col+=vec3(.077,.14,.22)*sky+vec3(.084,.037,.016)*bounce;
        float roof=smoothstep(9.75,9.825,P.y-rise);
        col+=edge*roof*(.57+.28*streak.g)*(.28+.72*exp(-abs(P.x-2.)));
        col+=vec3(.092,.065,.063)*hi+edge*rim*.44;
        col*=1.+grain;
        if(P.y<1.7){
            // A dark high-water mark, salt deposits and a moving wet edge.
            float line=tex(vec2(P.x*8.+P.z*5.,time*.17)).r;
            float water=.031*(line-.5)+.008*sin(time*1.2+P.x*4.);
            if(P.y<water) discard;
            float mark=.155+.087*patches.b+.079*streak.r;
            col*=.57+.43*smoothstep(mark-.08,mark+.1,P.y);
            col+=vec3(.053,.057,.061)*exp(-43.*abs(P.y-mark))*fine.b;
            col+=glint*(edge*.16+vec3(.27,.105,.022)*soft);
            col+=vec3(.29,.39,.52)*exp(-40.*abs(P.y-water))*line;
        }
    } else if(part<3.5 || part>6.5) {
        float shine=.27+.41*sun+.8*hi+.38*rim+.39*bounce;
        float patina=smoothstep(.57,.9,.65*patches.b+.35*fine.g);
        vec3 brass=mix(vec3(.65,.401,.167),vec3(.139,.231,.19),patina*.81);
        col=brass*shine*(.72+.48*fine.a)+sky*vec3(.16,.2,.27);
        if(part>6.5) {
            float highlight=sat(.4-.46*n.x+.73*n.y);
            col=mix(col,vec3(.78,.39,.103),.55)+vec3(.32,.232,.067)*highlight;
        }
    } else if(part<4.5) {
        float thread=.13+.43*sun+.39*bounce+.34*sky+.26*soft+.27*max(0.,n.y);
        col=vec3(.62,.378,.166)*thread*(.6+.46*fine.r)+vec3(.05,.044,.055);
    } else {
        float fold=sat(.25+n.z*.54+n.y*.47);
        col=mix(vec3(.32,.391,.53),vec3(.90,.88,.79),fold);
        col*=.74+.26*smoothstep(0.,.45,-P.y);
    }
    col+=vec3(.008,.009,.022);
    gl_FragColor=vec4(col,1.);
}
