float hill(float x,float scale){
    float y=noiseAt(vec2(x*scale,91.)).r*.61;
    y+=noiseAt(vec2(x*scale*3.15,166.)).g*.225;
    y+=noiseAt(vec2(x*scale*8.,158.)).a*.104;
    y+=noiseAt(vec2(x*scale*20.,103.)).r*.044;
    y+=noiseAt(vec2(x*scale*70.,33.)).b*.017;
    return y;
}
vec3 cloudLight(vec3 map,vec3 shade,vec3 rim){
    return shade*map.b + vec3(.044,.108,.208)*map.g+rim*map.r;
}
void main() {
    vec2 p=rotate(roll)*screen();
    float horizon=tan(pitch)/lens;
    float h=p.y+horizon;
    if(h>.68) discard;
    float x=p.x;
    // Far and near banks have different altitudes and wind speeds.
    float wind=.022*sin(time*.038);
    vec3 farBank=texture2D(clouds,vec2(.318-x/1.79+wind*.4,h/.34)).rgb;
    vec3 bank=texture2D(clouds,vec2(.503+x/2.45-wind,h/.50+.015)).rgb;
    float glow=exp(-3.1*abs(x));
    vec3 mist=vec3(.125,.262,.49)+vec3(.25,.25,.25)*glow;
    vec3 color=cloudLight(farBank,vec3(.093,.21,.422),vec3(.36,.59,.77));
    float alpha=farBank.b;
    vec3 bottom=vec3(.018,.047,.139)+vec3(.035,.076,.135)*glow;
    color=color*(1.-bank.b)+cloudLight(bank,bottom,vec3(.16,.275,.40));
    alpha=alpha*(1.-bank.b)+bank.b;
    float haze=exp(-abs(h)*12.)*.73;
    color=mix(color,mist*alpha,haze);
    if(h<.22) {
        float y=abs(h);
        float dx=x;
        vec4 ripple=vec4(0.);
        if(h<0.) {
            ripple=noiseAt(vec2(x*22.,y*486.+time*.32));
            ripple+=noiseAt(vec2(x*7.-time*.45,y*178.));
            ripple-=1.;
            dx+=ripple.a*.012;
            y+=ripple.b*.012;
        }
        float sides=smoothstep(.08,1.05,abs(dx));
        float ridge=.024+.087*hill(dx+13.,6.)+.068*sides;
        float forest=.008+(.019+.097*sides)*hill(dx-18.,8.);
        float r=1.-smoothstep(ridge-.002,ridge,y);
        float f=1.-smoothstep(forest-.001,forest,y);
        float valley=hill(dx+y*.38,16.);
        float fog=exp(-16.*y)*(.66+.34*cos(17.*dx+y*32.));
        vec3 slopes=vec3(.023,.044,.121)+vec3(.032,.06,.104)*glow;
        slopes+=vec3(.038,.092,.148)*(fog+.58*valley);
        color=mix(color,slopes,r);
        color=mix(color, vec3(.009,.018,.059)+vec3(.028,.059,.108)*glow*fog,f);
        alpha=max(alpha,max(r,f));
        // Distant homes and their dim, broken reflections on the lake.
        float town=pow(noiseAt(vec2(dx*137.,6.)).b,2.)*smoothstep(.075,.37,abs(dx));
        float houses=smoothstep(.78,.95,noiseAt(vec2(dx*757.,floor(y*620.))).g);
        color+=vec3(.84,.61,.38)*town*houses*exp(-185.*abs(y-.008));
        color+=vec3(.18,.10,.057)*town*exp(-142.*abs(y-.008));
        if(h<0.) {
            color=mix(color*.61,vec3(.009,.023,.087),sat(-h*5.1));
            color+=vec3(.019,.043,.092)*sat(.23+ripple.r+ripple.g*.45)*(.41+glow);
            color+=vec3(.17,.23,.29)*exp(h*487.);
            float z=abs(y);
            float wobble=(ripple.a*.042+ripple.g*.011)*(1.+z*7.);
            float proj=abs(x+wobble)-gateX;
            float foot=gateX*eyeHeight/4.15;
            float mask=(1.-smoothstep(.033,.066,abs(proj)))*smoothstep(foot-.012,foot+.01,z);
            color=mix(color,vec3(.023,.012,.035)+vec3(.13,.012,.003)*sat((z-foot)*11.),mask*.87);
            color+=vec3(.034,.074,.147)*sat(.26+ripple.g+ripple.b)*exp(-abs(x)*3.7);
            color+=vec3(.164,.107,.05)*mask*smoothstep(.48,.88,ripple.b);
            float wake=abs(length(vec2(proj,(z-foot)*4.))-.063);
            color+=vec3(.25,.36,.55)*exp(-120.*wake)*(.5+ripple.g)*.62;
            alpha=1.;
        }
    }
    if(alpha<.001) discard;
    color*=1.-.35*smoothstep(.5,1.31,abs(x));
    gl_FragColor=vec4(color/alpha+grain()*.009,alpha);
}
