(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,90445,a=>{"use strict";var b=a.i(11027),c=a.i(67913),d=a.i(62234),e=a.i(88719),f=a.i(93164),g=a.i(3626);let h=`
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`,i=`
uniform float uTime;
uniform float uAmp;
uniform float uFreq;
varying vec3 vNormal;
varying vec3 vView;
varying vec3 vPos;
varying float vNoise;
${h}

float field(vec3 n){
  return snoise(n*uFreq+vec3(0.0,uTime*0.22,uTime*0.12))*0.65
       + snoise(n*uFreq*2.1-vec3(uTime*0.17))*0.25;
}
vec3 displace(vec3 p){
  vec3 n=normalize(p);
  return n*(1.0+field(n)*uAmp);
}
vec3 orthogonal(vec3 v){
  return normalize(abs(v.x)>abs(v.z)?vec3(-v.y,v.x,0.0):vec3(0.0,-v.z,v.y));
}

void main(){
  vec3 n=normalize(position);
  float d=field(n);
  vec3 dp=n*(1.0+d*uAmp);

  // Recompute the normal from two displaced neighbours
  vec3 t=orthogonal(n);
  vec3 b=normalize(cross(n,t));
  float e=0.01;
  vec3 dn=normalize(cross(displace(position+t*e)-dp,displace(position+b*e)-dp));

  vNoise=d;
  vPos=dp;
  vNormal=normalize(normalMatrix*dn);
  vec4 mv=modelViewMatrix*vec4(dp,1.0);
  vView=-mv.xyz;
  gl_Position=projectionMatrix*mv;
}
`,j=`
uniform float uTime;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform vec3 uC4;
varying vec3 vNormal;
varying vec3 vView;
varying vec3 vPos;
varying float vNoise;

vec3 palette(float t){
  t=fract(t);
  vec3 c=mix(uC1,uC2,smoothstep(0.0,0.25,t));
  c=mix(c,uC3,smoothstep(0.25,0.5,t));
  c=mix(c,uC4,smoothstep(0.5,0.75,t));
  return mix(c,uC1,smoothstep(0.75,1.0,t));
}

void main(){
  vec3 n=normalize(vNormal);
  vec3 v=normalize(vView);
  float ndv=clamp(dot(n,v),0.0,1.0);
  float fres=pow(1.0-ndv,2.2);

  float t=vPos.y*0.22+vPos.x*0.12+vNoise*0.35+uTime*0.04;
  vec3 col=palette(t);

  vec3 L=normalize(vec3(-0.4,0.7,0.8));
  float diff=clamp(dot(n,L),0.0,1.0);
  float spec=pow(clamp(dot(n,normalize(L+v)),0.0,1.0),56.0);

  vec3 base=col*(0.06+diff*0.42);
  vec3 rim=col*fres*1.7;
  vec3 sheen=palette(t+ndv*0.5)*pow(1.0-ndv,5.0)*0.9;
  gl_FragColor=vec4(base+rim+sheen+vec3(spec)*0.6,1.0);
}
`,k=["#0894ff","#c959dd","#ff2e54","#ff9004"],l=a=>{let b=parseInt(a.slice(1),16);return new g.cE((b>>16&255)/255,(b>>8&255)/255,(255&b)/255)};function m({progress:a,pointer:d}){let h=(0,c.useRef)(null),n=(0,c.useRef)(null),o=(0,c.useRef)(null),p=(0,c.useRef)(null),q=(0,c.useRef)(!1),{viewport:r,size:s}=(0,f.f)(),t=s.width<768,u=(0,c.useMemo)(()=>({uTime:{value:0},uAmp:{value:.16},uFreq:{value:1.35},uC1:{value:l(k[0])},uC2:{value:l(k[1])},uC3:{value:l(k[2])},uC4:{value:l(k[3])}}),[]),v=(0,c.useMemo)(()=>{let a=new Float32Array(2700),b=new Float32Array(2700),c=new g.Es;for(let d=0;d<900;d++){let e=1.45+1.3*Math.random(),f=Math.random()*Math.PI*2,h=Math.acos(2*Math.random()-1);a[3*d]=e*Math.sin(h)*Math.cos(f),a[3*d+1]=e*Math.cos(h)*.7,a[3*d+2]=e*Math.sin(h)*Math.sin(f),c.set(k[d%k.length]).lerp(new g.Es("#ffffff"),.35),b.set([c.r,c.g,c.b],3*d)}let d=new g.ld;return d.setAttribute("position",new g.f5(a,3)),d.setAttribute("color",new g.f5(b,3)),d},[]);(0,c.useEffect)(()=>()=>v.dispose(),[v]),(0,e.f)((b,c)=>{let e=h.current,f=n.current,i=p.current?.uniforms;if(!e||!f||!i)return;let j=a.current??0,k=d.current??{x:0,y:0,energy:0};k.energy=g.rB.damp(k.energy,0,1.6,c),i.uTime.value+=c,i.uAmp.value=g.rB.damp(i.uAmp.value,.15+.14*k.energy+.12*j,3,c);let l=t?Math.min(.3*r.width,.36*r.height):Math.min(.26*r.height,.18*r.width),m=t?0:.23*r.width,s=t?0:.08*r.height,u=l*(1+.35*j),v=s+j*r.height*.25;q.current||(e.scale.setScalar(u),e.position.set(m,v,0),q.current=!0),e.scale.setScalar(g.rB.damp(e.scale.x,u,4,c)),e.position.x=g.rB.damp(e.position.x,m,4,c),e.position.y=g.rB.damp(e.position.y,v,4,c),e.rotation.x=g.rB.damp(e.rotation.x,.35*k.y,2.5,c),e.rotation.y=g.rB.damp(e.rotation.y,.5*k.x,2.5,c),f.rotation.y+=.08*c,f.rotation.z=.1*Math.sin(.2*b.clock.elapsedTime),o.current&&(o.current.rotation.y-=.03*c)});let w=t?128:192;return(0,b.jsxs)("group",{ref:h,scale:.001,children:[(0,b.jsxs)("mesh",{ref:n,children:[(0,b.jsx)("sphereGeometry",{args:[1,w,w]}),(0,b.jsx)("shaderMaterial",{ref:p,uniforms:u,vertexShader:i,fragmentShader:j})]}),(0,b.jsx)("points",{ref:o,geometry:v,children:(0,b.jsx)("pointsMaterial",{size:.018,vertexColors:!0,transparent:!0,opacity:.7,sizeAttenuation:!0,depthWrite:!1,blending:g.tq})})]})}a.s(["default",0,function({progress:a}){let e=(0,c.useRef)(null),f=(0,c.useRef)({x:0,y:0,energy:0}),[g,h]=(0,c.useState)(!0);return(0,c.useEffect)(()=>{let a=e.current;if(!a)return;let b=new IntersectionObserver(([a])=>h(a.isIntersecting));b.observe(a);let c=0,d=0,g=a=>{let b=f.current;b.x=a.clientX/window.innerWidth*2-1,b.y=a.clientY/window.innerHeight*2-1;let e=Math.hypot(a.clientX-c,a.clientY-d);b.energy=Math.min(1,b.energy+.0025*e),c=a.clientX,d=a.clientY};return window.addEventListener("pointermove",g),()=>{b.disconnect(),window.removeEventListener("pointermove",g)}},[]),(0,b.jsx)("div",{ref:e,className:"absolute inset-0",children:(0,b.jsx)(d.f,{frameloop:g?"always":"never",resize:{offsetSize:!0},camera:{position:[0,0,6],fov:35},dpr:[1,1.75],gl:{antialias:!0,alpha:!0,powerPreference:"high-performance"},style:{background:"transparent"},children:(0,b.jsx)(m,{progress:a,pointer:f})})})}])},77150,function(a){a.n(a.i(90445))}]);