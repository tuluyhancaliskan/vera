// Vera Kartal giriş sahnesi. Yalnız dış kabuk; iç mekân, plan ve program verisi içermez.
// © 2026 Tuluyhan Mustafa Çalışkan
(()=>{'use strict';
const MOB=Math.min(innerWidth,innerHeight)<=820&&matchMedia('(pointer:coarse)').matches,AZ=matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;const finReg=m=>m;
const finL=c=>new THREE.Color(c).convertSRGBToLinear();
const finV=c=>new THREE.Vector3(...[1,3,5].map(i=>parseInt(c.substr(i,2),16)/255));
const finCl=v=>v<0?0:v>1?1:v,finSm=(a,b,v)=>{const t=finCl((v-a)/(b-a));return t*t*(3-2*t)};
const finRnd=s=>{let x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const FIN_LAT=40.91*Math.PI/180,FIN_LON=29.20,FIN_N=new THREE.Vector3(-.0475,0,-.9989).normalize(),FIN_E=new THREE.Vector3(.9989,0,-.0475).normalize();
function finSun(h,gn){const g=2*Math.PI/365*(gn-1+(h-3-12)/24),eq=229.18*(75e-6+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)),
  dec=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g),
  tst=h*60+eq+4*FIN_LON-180,ha=(tst/4-180)*Math.PI/180,se=Math.sin(FIN_LAT)*Math.sin(dec)+Math.cos(FIN_LAT)*Math.cos(dec)*Math.cos(ha),el=Math.asin(se),
  az=Math.atan2(Math.sin(ha),Math.cos(ha)*Math.sin(FIN_LAT)-Math.tan(dec)*Math.cos(FIN_LAT))+Math.PI;
  const d=FIN_N.clone().multiplyScalar(Math.cos(el)*Math.cos(az)).addScaledVector(FIN_E,Math.cos(el)*Math.sin(az));d.y=Math.sin(el);return{el:el*180/Math.PI,az:az*180/Math.PI,dir:d.normalize()}}
const FIN_K=[
  [-18,'#050916','#141c33','#182039','#8ea6dc',.2,'#3d5080','#1a1b22',.5,1.0,1.12,'#2a3352','#0d1224'],
  [-9,'#0d1838','#2c3c60','#4d4362','#8ea6dc',.12,'#48608a','#23242a',.42,1.0,1.12,'#5b4c6e','#1c2442'],
  [-4,'#213d6b','#667a9e','#f08a5c','#ff9a66',.10,'#8b9db8','#4c443c',.52,1.05,1.12,'#f09a86','#3b4270'],
  [0,'#31548f','#93a2bf','#ffa650','#ff8a42',.75,'#a9b2d4','#6a5444',.44,.95,1.06,'#ffb27c','#66628c'],
  [6,'#4478bc','#b4c6de','#ffc774','#ffb266',1.75,'#b9c8e4','#8a7256',.36,.85,1.0,'#ffd8ae','#8a89a8'],
  [18,'#4a88cf','#d6dfe6','#f2ddc0','#ffe2b8',1.85,'#c4d6ee','#94836a',.27,.60,.76,'#fff3e2','#a3adc2'],
  [50,'#3a7acb','#bcd6ee','#d5e4ee','#fff3e2',1.9,'#cfe0f4','#9a8c74',.26,.55,.68,'#ffffff','#b4c0d2']];
const finMix=(a,b,t)=>{if(typeof a==='number')return a+(b-a)*t;return finV(a).lerp(finV(b),t)};
function finKey(el){let i=0;while(i<FIN_K.length-2&&el>FIN_K[i+1][0])i++;const A=FIN_K[i],B=FIN_K[i+1],t=finCl((el-A[0])/(B[0]-A[0])),o={};
  ['zen','hor','hs','sunC','sunI','hemS','hemG','hemI','env','exp','clL','clD'].forEach((n,j)=>{o[n]=typeof A[j+1]==='number'?finMix(A[j+1],B[j+1],t):finMix(A[j+1],B[j+1],t)});return o}
const FSK={uSun:{value:new THREE.Vector3(0,.2,1)},uZen:{value:new THREE.Vector3()},uHor:{value:new THREE.Vector3()},uHs:{value:new THREE.Vector3()},uSunC:{value:new THREE.Vector3()},uClL:{value:new THREE.Vector3()},uClD:{value:new THREE.Vector3()},uNight:{value:0},uDay:{value:1},uEarth:{value:0},uCut:{value:new THREE.Vector4()}};
const FIN_ENVD={value:.6};
const FIN_SKYGL=`uniform vec3 uSun,uZen,uHor,uHs,uSunC,uClL,uClD;uniform float uNight,uDay;
float fh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*fn(p);p=p*2.13+vec2(7.1,3.7);a*=.5;}return s;}
vec3 finSky(vec3 d,float clouds){float h=d.y;vec2 hz=normalize(d.xz+vec2(1e-5)),sz=normalize(uSun.xz+vec2(1e-5));
  float az=max(dot(hz,sz),0.),sd=max(dot(d,uSun),0.);
  vec3 hor=mix(uHor,uHs,pow(az,3.5));
  vec3 c=mix(hor,uZen,pow(clamp(h*1.55,0.,1.),.62));
  float low=1.-smoothstep(-.12,.14,uSun.y);
  c=mix(c,uHs,pow(az,5.)*(1.-smoothstep(0.,.3,h))*low*.6);
  float vis=smoothstep(-.12,.02,uSun.y);
  c+=uSunC*(pow(sd,8.)*.16+pow(sd,90.)*.35)*vis;
  if(uNight>0.&&h>.02){vec2 sp=vec2(atan(d.x,d.z)*190.,h*260.);vec2 ip=floor(sp);float r=fh(ip);if(r>.985){float k=1.-smoothstep(.1,.42,length(fract(sp)-.5));c+=vec3(.75,.8,.95)*k*uNight*smoothstep(.02,.25,h)*(r-.985)*55.;}}
  if(clouds>0.&&h>0.){vec2 p=d.xz/(h+.16)*1.35;p.x*=.75;
    float n=fbm(p+vec2(2.3,8.1)),n2=fbm(p*2.7+vec2(11.,4.));
    float dens=smoothstep(.45,.74,n+(n2-.5)*.38);
    float n3=fbm(p+vec2(2.3,8.1)+sz*.22);
    float lit=clamp((n-n3)*3.4+.38+pow(az,3.)*.35*low+(1.-dens)*.25,0.,1.);
    vec3 cc=mix(uClD,uClL,lit);
    float fade=smoothstep(.0,.16,h)*(1.-smoothstep(.55,.95,h)*.45);
    c=mix(c,cc,dens*fade*.9*clouds);
    float wisp=smoothstep(.56,.86,fbm(vec2(p.x*.6,p.y*3.1)+vec2(31.,5.)));
    c=mix(c,mix(cc,uClL,.5),wisp*fade*.28*clouds);}
  // alacakaranlıkta pembe-mor tüy bulutlar
  float dk=smoothstep(-.17,-.07,uSun.y)*(1.-smoothstep(.02,.14,uSun.y));
  if(dk>0.&&h>.05&&clouds>0.){vec2 q=d.xz/(h+.22);q=vec2(q.x*.82+q.y*.57,q.y*.82-q.x*.57);
    float w=fbm(vec2(q.x*1.1,q.y*5.2)+vec2(3.,17.)+fbm(q*2.1)*1.6),w2=fbm(q*9.+fbm(q*3.)*2.);
    float tuy=smoothstep(.50,.80,w+(w2-.5)*.34)*smoothstep(.05,.18,h)*(1.-smoothstep(.55,.9,h));
    c=mix(c,mix(vec3(.55,.33,.62),vec3(1.,.54,.58),clamp(pow(az,1.5)*.8+(1.-h*2.2)*.45,0.,1.)),tuy*dk*.72);}
  // hilal
  if(uSun.y<.03&&h>0.){vec3 md=normalize(vec3(.93,.165,-.10)),mr=normalize(cross(md,vec3(0.,1.,0.))),mu=cross(mr,md);
    if(dot(d,md)>.99){vec2 m=vec2(dot(d,mr),dot(d,mu))/.0085;float disc=1.-smoothstep(.9,1.02,length(m)),cut=1.-smoothstep(.9,1.02,length(m-vec2(-.46,.30)));
      float k=1.-smoothstep(-.06,.03,uSun.y);c=mix(c,vec3(1.,.93,.76),clamp(disc-cut,0.,1.)*k);c+=vec3(.20,.18,.14)*exp(-length(m)*1.1)*.35*k;}}
  c=mix(c,hor,1.-smoothstep(-.01,.07,h));
  c=mix(c,vec3(1.18,1.08,.80),max(smoothstep(.9992,.99985,sd)*.5,smoothstep(.99986,.99991,sd))*smoothstep(-.03,.0,uSun.y)*smoothstep(-.004,.004,h));
  c*=1.-.30*smoothstep(.02,.55,-h);
  return c;}`;
const finSkyMat=new THREE.ShaderMaterial({uniforms:FSK,side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',
  fragmentShader:FIN_SKYGL+`uniform vec4 uCut;uniform float uEarth;varying vec3 vD;void main(){vec3 c=finSky(normalize(vD),1.);c=mix(c,mix(vec3(.045,.050,.075),vec3(.20,.165,.14),uDay)*(1.+.25*clamp(1.+normalize(vD).y*5.,0.,1.)),uEarth*(1.-smoothstep(-.012,.0,normalize(vD).y))*(1.-smoothstep(-1.,1.,dot(uCut.xz,cameraPosition.xz+vD.xz/max(-vD.y,1e-4)*max(cameraPosition.y,1.))+uCut.w)));c+=(fh(gl_FragCoord.xy)-.5)/255.;
    vec3 l=mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));gl_FragColor=vec4(max(l,0.),1.);
    #include <encodings_fragment>
  }`});
const finSkyEnv=new THREE.ShaderMaterial({uniforms:Object.assign({uDes:FIN_ENVD},FSK),side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:finSkyMat.vertexShader,
  fragmentShader:finSkyMat.fragmentShader.replace('c+=(fh(','c=mix(c,vec3(dot(c,vec3(.3,.55,.15)))*vec3(.96,.99,1.04),uDes);c+=(fh(').replace('void main','uniform float uDes;void main')});
function finCanvas(w,h,draw,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(!o.lin)t.encoding=THREE.sRGBEncoding;return t}
const finSeed=s=>()=>(s=(s*16807)%2147483647)/2147483647;
function finLeafTex(hue,sat,lit,flower){const R=finSeed(hue+7);return finCanvas(256,256,(x,w,h)=>{
  x.strokeStyle='rgba(70,52,36,.9)';x.lineWidth=3;for(let i=0;i<9;i++){const a=R()*6.28;x.beginPath();x.moveTo(128,128);x.quadraticCurveTo(128+Math.cos(a)*40,128+Math.sin(a)*30,128+Math.cos(a+.3)*92,128+Math.sin(a+.3)*92);x.stroke()}
  for(let i=0;i<430;i++){const a=R()*6.28,r=Math.sqrt(R())*112,px=128+Math.cos(a)*r,py=128+Math.sin(a)*r,l=lit+(R()-.5)*22-(py-128)*.06;
    x.fillStyle=flower&&R()<.72?`hsl(${330+R()*18},${48+R()*20}%,${66+R()*18}%)`:`hsl(${hue+(R()-.5)*22},${sat}%,${l}%)`;x.save();x.translate(px,py);x.rotate(R()*6.28);x.beginPath();x.ellipse(0,0,7+R()*6,3+R()*3,0,0,7);x.fill();x.restore()}})}
function finCrown(n,rx,ry,size,seed,cone){const R=finSeed(seed),P=[],N=[],U=[],C=[];const v=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),nn=new THREE.Vector3();
  for(let i=0;i<n;i++){const t=(i+.5)/n,yy=1-2*t,ph=i*2.39996+R(),rr=Math.sqrt(1-yy*yy),k=(.42+R()*.6)*(1+.22*Math.sin(ph*1.7+yy*4+seed));let cx=Math.cos(ph)*rr*rx*k,cy=yy*ry*k,cz=Math.sin(ph)*rr*rx*k;
    if(cone){const q=t,w=rx*(.16+.84*Math.sin(Math.min(1,q*1.12)*1.45))*(.75+R()*.3);cx=Math.cos(ph)*w*.8;cz=Math.sin(ph)*w*.8;cy=ry-2*ry*q}
    v.set(R()-.5,R()-.5,R()-.5).normalize();a.set(v.y,-v.x,v.z*.3).cross(v).normalize();b.crossVectors(v,a);const s=size*(.75+R()*.5)*(cone?.55+t*.55:1);
    nn.set(cx/rx,cy/ry+.25,cz/rx).normalize();const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[cx+(a.x*i+b.x*j)*s,cy+(a.y*i+b.y*j)*s,cz+(a.z*i+b.z*j)*s,(i+1)/2,(j+1)/2]);
    const sh=.62+.38*finCl((cy/ry+1)/2+.1);
    for(const ix of[0,1,2,0,2,3,0,2,1,0,3,2]){const p=q[ix];P.push(p[0],p[1],p[2]);N.push(nn.x,nn.y,nn.z);U.push(p[3],p[4]);C.push(sh,sh,sh)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g}
function finRadial(stops){return finCanvas(128,128,(x,w,h)=>{const g=x.createRadialGradient(64,64,0,64,64,64);stops.forEach(([o,c])=>g.addColorStop(o,c));x.fillStyle=g;x.fillRect(0,0,w,h)})}
const FNB={uNB:{value:0},uWin:{value:1}};
function finCityMat(){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,metalness:0});
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,FNB);
    sh.vertexShader='varying vec3 vCW,vCN;\n'+sh.vertexShader.replace('#include <fog_vertex>',`#include <fog_vertex>
      {vec4 p=vec4(transformed,1.);vec3 nn=objectNormal;
      #ifdef USE_INSTANCING
      p=instanceMatrix*p;nn=mat3(instanceMatrix)*nn;
      #endif
      vCW=(modelMatrix*p).xyz;vCN=normalize(mat3(modelMatrix)*nn);}`);
    sh.fragmentShader='varying vec3 vCW,vCN;uniform float uNB;float ch(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+sh.fragmentShader
      .replace('#include <color_fragment>',`vec2 tg=normalize(vec2(-vCN.z,vCN.x)+vec2(1e-5));
        float bu=ch(floor((vCW.xz-vCN.xz*7.)/21.));
        vec3 base=bu<.25?vec3(.56,.50,.42):bu<.5?vec3(.60,.58,.55):bu<.75?vec3(.46,.36,.29):vec3(.52,.52,.54);
        float u=dot(vCW.xz,tg)/2.7,v=vCW.y/3.0,au=max(fwidth(u),1e-4),av=max(fwidth(v),1e-4),wl=step(abs(vCN.y),.5);
        #define BX(x,a,b,w) (smoothstep(a-w,a+w,x)-smoothstep(b-w,b+w,x))
        float far=smoothstep(.12,.45,max(au,av));
        float win=mix(BX(fract(u),.33,.67,au)*BX(fract(v),.36,.74,av),.13,far)*wl;
        float frm=mix(BX(fract(u),.29,.71,au)*BX(fract(v),.32,.78,av),.21,far)*wl;
        float roof=step(.5,vCN.y);
        diffuseColor.rgb=mix(base*.54,bu<.6?vec3(.22,.13,.10):vec3(.20,.20,.19),roof);
        diffuseColor.rgb=mix(diffuseColor.rgb,base*1.15,clamp(frm-win,0.,1.)*.6);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.048,.065),win*.92);
        diffuseColor.rgb*=1.-.12*step(fract(v),.06)*(1.-roof);
        float lit=win*(1.-far*.6)*step(1.-(.07+.12*ch(vec2(bu,3.))),ch(floor(vec2(u,v))+floor(vCN.xz*3.)*17.+bu*91.));`)
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=lit*uNB*mix(vec3(1.,.45,.13),vec3(1.,.62,.28),ch(floor(vec2(u,v))+5.));')
      .replace('#include <fog_fragment>','gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,max(.10,smoothstep(fogNear,fogFar,fogDepth)));')};
  m.customProgramCacheKey=()=>'fincity';return finReg(m)}

const Q=location.hostname==='localhost'?window.__sahneT||{}:{};
// ışık gün batımı ile akşam arasında gidip gelir (bir gidiş geliş 64 sn); günün gerçek batış saatine göre
const GUN=(()=>{if(Q.gun)return Q.gun;const d=new Date(Date.now()+108e5);return Math.floor((d-Date.UTC(d.getUTCFullYear(),0,0))/864e5)})(),
 bul=y=>{let a=13,b=23;for(let i=0;i<40;i++){const m=(a+b)/2;finSun(m,GUN).el>y?a=m:b=m}return a},H0=bul(2.6),H1=bul(-8.5);
const isikS=t=>{const k=.5-.5*Math.cos(t*Math.PI*2/64);return H0+(H1-H0)*(Q.k!==undefined?Q.k:AZ?.62:k)};
async function kur(tuval,kart){
 const gl=tuval.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)throw 0;
 const buf=await new Response((await fetch('kule.bin?v=041f0fb5')).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const hl=new DataView(buf).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl))),B=new Uint8Array(buf,4+hl);
 const R=renderer=new THREE.WebGLRenderer({canvas:tuval,context:gl});R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.autoUpdate=false;R.shadowMap.type=THREE.PCFSoftShadowMap;
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,8,2600);sc.fog=new THREE.Fog(0xffffff,200,1400);
 const sun=new THREE.DirectionalLight(0xffffff,1),hemi=new THREE.HemisphereLight(0xffffff,0x888888,.3);sun.castShadow=true;const sm=MOB?2048:4096;sun.shadow.mapSize.set(sm,sm);sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;Object.assign(sun.shadow.camera,{left:-95,right:95,top:95,bottom:-95,far:520});sc.add(sun,sun.target,hemi);
 const mats=[],U={uUp:{value:0},uNight:FSK.uNight};const std=o=>{const m=new THREE.MeshStandardMaterial(Object.assign({roughness:.82,metalness:0},o));mats.push(m);return m};
 // ---- kabuk
 const ac=ad=>{const b=H.blok[ad],n=b.n,P=new Float32Array(n*9);let o=b.o;for(let e=0;e<3;e++){let v=0;const l=o,h=o+n*3;for(let i=0;i<n*3;i++){v=(v+B[l+i]+(B[h+i]<<8))&65535;P[i*3+e]=b.lo[e]+v*b.s[e]}o+=n*6}return{n,P,c:[0,1,2].map(j=>B.subarray(o+n*j,o+n*(j+1))),k:B.subarray(o+n*3,o+n*4)}};
 const geo=(b,sec)=>{let n=0;for(let i=0;i<b.n;i++)if(sec(b.k[i]))n++;const P=new Float32Array(n*9),C=new Float32Array(n*9),K=new Float32Array(n*3);let q=0;
  for(let i=0;i<b.n;i++){if(!sec(b.k[i]))continue;P.set(b.P.subarray(i*9,i*9+9),q*9);for(let j=0;j<3;j++){K[q*3+j]=b.k[i];for(let e=0;e<3;e++)C[q*9+j*3+e]=Math.pow(b.c[e][i]/255,2.2)}q++}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('aK',new THREE.BufferAttribute(K,1));g.computeVertexNormals();return g};
 const yak=ac('yakin'),uz=ac('uzak'),ana=std({vertexColors:true,side:THREE.DoubleSide});
 ana.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='attribute float aK;varying float vK;varying vec3 vP,vNw;\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nvK=aK;vP=transformed;vNw=normal;');
  s.fragmentShader='varying float vK;varying vec3 vP,vNw;uniform float uUp;float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}\n'+s.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>
   int K=int(vK+.5);
   if(K==1||K==2){vec2 t=normalize(vec2(-vNw.z,vNw.x)+1e-5);float u=dot(vP.xz,t)/1.2,v=vP.y/.6;float r=floor(v);u+=mod(r,2.)*.5;float au=fwidth(u),av=fwidth(v);
     float c=(h1(vec2(floor(u),r))-.5)*.09*(1.-smoothstep(.15,.5,max(au,av)));
     float j=max(1.-smoothstep(.006,.006+au,abs(fract(u+.5)-.5)),1.-smoothstep(.012,.012+av,abs(fract(v+.5)-.5)))*(1.-smoothstep(.05,.24,max(au,av)));
     diffuseColor.rgb*=1.+c-.32*j*step(abs(vNw.y),.5);}
   else if(K>=4&&K<=7){float a=n1(vP.xz*.23)*.6+n1(vP.xz*.051)*.8;diffuseColor.rgb*=.62+a*.42;
     if(K==7){float g=smoothstep(.45,.7,n1(vP.xz*.021)*.6+n1(vP.xz*.09)*.4);diffuseColor.rgb=mix(diffuseColor.rgb*vec3(1.02,.98,.9),vec3(.075,.095,.04),g*.8);}
     if(K==4)diffuseColor.rgb*=.85+.3*n1(vP.xz*2.3);}`)
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.55,.2)*uUp*(exp(-max(vP.y,0.)/9.)*.8+.035)*(1.-.7*step(3.5,vK));')};
 const kab=new THREE.Mesh(geo(yak,k=>k!==3),ana);kab.castShadow=kab.receiveShadow=true;sc.add(kab);
 const zem=new THREE.Mesh(geo(uz,k=>k!==9&&k!==3),ana);zem.receiveShadow=true;sc.add(zem);
 {const g=new THREE.RingGeometry(150,1700,72,6);g.rotateX(-Math.PI/2);const n=g.attributes.position.count,C=new Float32Array(n*3),K=new Float32Array(n).fill(7);for(let i=0;i<n;i++)C.set([.23,.21,.18],i*3);g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('aK',new THREE.BufferAttribute(K,1));const m=new THREE.Mesh(g,ana);m.position.set(14,-.4,-20);sc.add(m)}
 const cm=finCityMat();mats.push(cm);cm.side=THREE.DoubleSide;const kom=new THREE.Mesh(geo(uz,k=>k===9),cm);kom.castShadow=kom.receiveShadow=true;sc.add(kom);
 {const kg=geo(yak,k=>k===9);if(kg.attributes.position.count){const m=new THREE.Mesh(kg,cm);m.castShadow=m.receiveShadow=true;sc.add(m)}}
 const finEnvG=sc;const obj=new THREE.Object3D();const inst=(g,m,L,o={})=>{const q=new THREE.InstancedMesh(g,m,L.length);L.forEach((p,i)=>{obj.position.set(p.x,p.y,p.z);obj.rotation.set(0,p.r||0,0);obj.scale.set(p.sx,p.sy,p.sz);obj.updateMatrix();q.setMatrixAt(i,obj.matrix);if(p.c)q.setColorAt(i,p.c)});q.frustumCulled=false;q.castShadow=!!o.cast;q.receiveShadow=!!o.recv;sc.add(q);return q};
 {const S=finSeed(1234),L=[],n=MOB?110:240;for(let i=0;i<n;i++){const a=S()*6.28,d=320+Math.pow(S(),1.2)*420,x=14+Math.cos(a)*d,z=-14+Math.sin(a)*d,t=S()<.05,h=t?30+S()*24:9+S()*16;L.push({x,y:h/2,z,r:S()*3.14,sx:t?13+S()*7:12+S()*26,sy:h,sz:10+S()*12})}
  for(let i=0;i<(MOB?80:220);i++){const a=S()*6.28,d=170+S()*150,h=6+S()*9;L.push({x:14+Math.cos(a)*d,y:h/2,z:-14+Math.sin(a)*d,r:S()*3.14,sx:9+S()*12,sy:h,sz:8+S()*9})}
  inst(new THREE.BoxGeometry(1,1,1),cm,L)}
 // ---- bitkiler
 const tx=[finLeafTex(94,28,21),finLeafTex(132,26,16),finLeafTex(96,28,27,true),finLeafTex(78,28,25)],sk=MOB?.55:.75;
 const T=[[72,1,1.12,.36,3,0,0],[76,.52,1.75,.27,8,1,1],[66,1.05,.95,.34,17,0,2],[64,.95,1.2,.36,29,0,3],[26,1,.82,.5,71,0,0]];
 for(const a of H.agac){const t=T.find(q=>q[0]===a.v);if(!t)continue;const m=std({map:tx[t[6]],vertexColors:true,alphaTest:.42,roughness:.92});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.a=1.;')};
  const q=inst(finCrown(Math.round(t[0]*sk),t[1],t[2],t[3]/Math.sqrt(sk),t[4],t[5]),m,a.o.map(p=>({x:p[0],y:p[1],z:p[2],sx:p[3],sy:p[4],sz:p[3],r:p[5],c:new THREE.Color(p[6],p[7],p[8])})),{cast:true,recv:true});
  q.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:m.map,alphaTest:.42})}
 {const g=new THREE.CylinderGeometry(.6,1,1,6,1,true);g.translate(0,.5,0);for(const b of H.bitki)inst(g,std({color:new THREE.Color('#6a5545').convertSRGBToLinear()}),b.map(p=>({x:p[0],y:p[1],z:p[2],sx:p[3],sy:p[4],sz:p[3]})),{cast:true})}
 // ---- lambalar
 const pg=new THREE.PlaneGeometry(1,1);pg.rotateX(-Math.PI/2);
 const pm=new THREE.MeshBasicMaterial({map:finRadial([[0,'rgba(255,255,255,.55)'],[.22,'rgba(255,255,255,.36)'],[.5,'rgba(255,255,255,.14)'],[.75,'rgba(255,255,255,.04)'],[1,'rgba(255,255,255,0)']]),transparent:true,toneMapped:false,fog:false,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});
 const pool=inst(pg,pm,H.havuz.map(p=>({x:p[0],y:p[1],z:p[2],sx:p[3],sy:1,sz:p[3],c:new THREE.Color(1,.693,.352).multiplyScalar(p[4])})));pool.renderOrder=4;
 const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(H.hale.flat(),3));const hm=new THREE.PointsMaterial({map:finRadial([[0,'rgba(255,217,160,1)'],[.22,'rgba(255,184,104,.42)'],[1,'rgba(0,0,0,0)']]),size:3,transparent:true,fog:false,blending:THREE.AdditiveBlending,depthWrite:false});const hal=new THREE.Points(hg,hm);sc.add(hal);
 // ---- camlar: gökyüzü yansıması, arkasında derinliği olan oda
 const cg=geo(yak,k=>k===3);{const p=cg.attributes.position,n=p.count,F=new Float32Array(n*2),kt=H.kat;for(let i=0;i<n;i+=3){const y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3;let j=0;while(j+1<kt.length&&kt[j+1]<=y+.05)j++;const h=(kt[j+1]||kt[j]+3)-kt[j];for(let e=0;e<3;e++){F[(i+e)*2]=kt[j];F[(i+e)*2+1]=h}}cg.setAttribute('aF',new THREE.BufferAttribute(F,2))}
 const GU=Object.assign({uLit:{value:0},uRk:{value:.4}},FSK);
 const cam_=new THREE.ShaderMaterial({uniforms:GU,side:THREE.DoubleSide,vertexShader:'attribute vec2 aF;varying vec2 vF;varying vec3 vW,vN;void main(){vF=aF;vW=position;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:FIN_SKYGL+`uniform float uLit,uRk;varying vec2 vF;varying vec3 vW,vN;
  void main(){vec2 aF=floor(vF*20.+.5)/20.;vec3 n=normalize(vN),v=normalize(cameraPosition-vW);if(dot(n,v)<0.)n=-n;
   vec3 t=normalize(cross(vec3(0.,1.,0.),n)+vec3(1e-5,0.,0.));float W=3.5,D=4.6,h=aF.y-.3;
   float u=dot(vW,t)+500.,x=mod(u,W),y=clamp(vW.y-aF.x,0.,h);vec2 id=vec2(floor(u/W)+floor(n.x*3.+.5)*31.+floor(n.z*3.+.5)*57.,aF.x);
   float r0=fh(id*.173+.31),r1=fh(id*.291+4.7),r2=fh(id*.117+9.1);
   vec3 d=-v;float dx=dot(d,t),dy=d.y,dz=max(dot(d,-n),.02);
   float tx=(dx>0.?W-x:-x)/(abs(dx)<1e-4?1e-4:dx),ty=(dy>0.?h-y:-y)/(abs(dy)<1e-4?1e-4:dy),tz=D/dz,m=min(tx,min(ty,tz));
   vec3 q=vec3(x+dx*m,y+dy*m,dz*m);
   vec3 mal=m==ty?(dy>0.?vec3(.95,.93,.88):vec3(.46,.33,.22)):m==tz?mix(vec3(.80,.74,.66),vec3(.60,.62,.62),r2):vec3(.84,.79,.72);
   if(m==tz){mal*=mix(1.,.45,step(abs(q.x-W*(.3+.4*r1)),.65)*step(q.y,.9+r2*.7));}
   vec3 lp=vec3(W*.5,h-.45,D*.5);float ld=length(q-lp);
   float yan=step(1.-uLit*(.55+.5*r1),r0);vec3 isik=mix(vec3(1.,.60,.27),vec3(1.,.80,.56),r2);
   vec3 ic=mal*(isik*yan*(.30+1.5/(1.+ld*ld*.55))+vec3(.055,.065,.08)*(.15+uDay));
   // tül ve perde
   float pe=.12+.33*r1*r1,k0=x/W,per=max(1.-smoothstep(pe-.02,pe,k0),smoothstep(1.-pe,1.-pe+.02,k0));float kv=.86+.14*sin(x*34.);
   vec3 pc=mix(vec3(.80,.76,.69),vec3(.52,.50,.50),r2)*kv*(isik*yan*.62+vec3(.10,.11,.13)*uDay+.012);ic=mix(ic,pc,per*.92);ic=mix(ic,vec3(.8,.75,.68)*(isik*yan*.42+.07*uDay),.28*step(.5,r2));
   ic=pow(clamp(ic,0.,1.4),vec3(.62));
   vec3 nn=normalize(n+vec3(r0-.5,(r1-.5)*.6,r2-.5)*.035),R=reflect(-v,nn);float fr=.07+.93*pow(1.-clamp(dot(nn,v),0.,1.),4.);
   vec3 sky=finSky(normalize(vec3(R.x,abs(R.y)*.9+.02,R.z)),1.),yer=mix(uHor,vec3(.17,.17,.165),.72)*(.3+.7*uDay);
   vec3 re=mix(yer,sky,smoothstep(-.16,.06,R.y));float k=clamp((uRk+fr)*(.85+.3*r1),0.,.9)*(1.-.55*yan*(1.-uDay));
   vec3 c=mix(ic,re,k)+uSunC*pow(max(dot(R,uSun),0.),350.)*1.6*smoothstep(-.02,.05,uSun.y);
   vec3 l=mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));gl_FragColor=vec4(max(l,0.),1.);
   #include <encodings_fragment>
  }`});
 sc.add(new THREE.Mesh(cg,cam_));
 {const m=new THREE.MeshBasicMaterial({color:0x9fb6c4,transparent:true,opacity:.14,depthWrite:false,side:THREE.DoubleSide});const b=ac('korkuluk'),o=new THREE.Mesh(geo(b,()=>true),m);sc.add(o);kur.kork=m}
 const bea=new THREE.Mesh(new THREE.SphereGeometry(.3,8,6),new THREE.MeshBasicMaterial({color:new THREE.Color(5,.25,.15),fog:false}));bea.position.set(17,H.top+.4,-23);sc.add(bea);
 // ---- gök ve yansıma
 const gm=m=>{const o=new THREE.Mesh(new THREE.SphereGeometry(10,40,24),m);o.frustumCulled=false;o.renderOrder=-100;return o};sc.add(gm(finSkyMat));
 const pmr=new THREE.PMREMGenerator(R),es=new THREE.Scene();es.add(gm(finSkyEnv));let env=null;
 let ufuk=null;
 function saat(t,tam){const h=isikS(t),s=finSun(h,GUN),k=finKey(s.el),gece=1-finSm(-7,3,s.el),ak=1-finSm(-1,9,s.el),gun=finSm(-8,12,s.el);
  FSK.uSun.value.copy(s.dir);FSK.uZen.value.copy(k.zen);FSK.uHor.value.copy(k.hor);FSK.uHs.value.copy(k.hs);FSK.uSunC.value.copy(k.sunC);FSK.uClL.value.copy(k.clL);FSK.uClD.value.copy(k.clD);FSK.uNight.value=1-finSm(-12,-4,s.el);FSK.uDay.value=gun;
  const ay=new THREE.Vector3(-.45,.7,.55).normalize(),d=s.el>-3?s.dir.clone():s.el<-6?ay:s.dir.clone().lerp(ay,finCl((-3-s.el)/3)).normalize();if(d.y<.07){d.y=.07;d.normalize()}
  const c=new THREE.Vector3(16,30,-20);sun.target.position.copy(c);sun.position.copy(c).addScaledVector(d,230);sun.color.setRGB(k.sunC.x,k.sunC.y,k.sunC.z).convertSRGBToLinear();sun.intensity=k.sunI*(s.el>-3&&s.el<1?finCl(.2+(s.el+3)/5):1);
  hemi.color.setRGB(k.hemS.x,k.hemS.y,k.hemS.z).convertSRGBToLinear();hemi.groundColor.setRGB(k.hemG.x,k.hemG.y,k.hemG.z).convertSRGBToLinear();{const f=.45*gece;for(const c of[hemi.color,sun.color]){const l=c.r*.3+c.g*.5+c.b*.2;c.lerp(new THREE.Color(l,l,l*1.12),f)}}hemi.intensity=k.hemI*(1-.25*gece);R.toneMappingExposure=k.exp*(1+.28*gun);
  // hava karardıkça daire ışıkları tek tek yanar
  GU.uLit.value=.16+.62*finSm(3.4,-5,s.el);GU.uRk.value=.05+.24*gun;U.uUp.value=.9*ak;FNB.uNB.value=.34*finSm(4,-4,s.el);
  pm.opacity=.9*ak;pool.visible=ak>.02;hm.opacity=.95*ak;hal.visible=ak>.05;bea.visible=ak>.2;
  ufuk=k;kur.gun=gun;if(!tam)return;
  if(tam&1){const y=pmr.fromScene(es,0,.1,100);if(env)env.dispose();env=y;sc.environment=y.texture;mats.forEach(m=>m.envMapIntensity=k.env*(.95-.5*gece))}if(tam&2)R.shadowMap.needsUpdate=true}
 // ---- cam kart: sahnenin kendisini kıran mercek
 const rt=new THREE.WebGLMultisampleRenderTarget(4,4,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true});rt.texture.encoding=THREE.sRGBEncoding;rt.samples=4;
 const KU={t:{value:rt.texture},uR:{value:new THREE.Vector2()},uK:{value:new THREE.Vector4()},uS:{value:1},uI:{value:new THREE.Vector2(.6,.8)},uIc:{value:new THREE.Vector3(1,1,1)},uD:{value:1},uA:{value:0}};
 const ks=new THREE.Scene(),kc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);ks.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:KU,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D t;uniform vec2 uR,uI;uniform vec4 uK;uniform float uS,uD,uA;uniform vec3 uIc;
  float sd(vec2 p){float r=28.*uS;vec2 q=abs(p-uK.xy)-uK.zw+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
  vec3 bul(vec2 p,float r,float b){vec3 s=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*2.39996,d=sqrt((float(i)+.5)/12.)*r;s+=texture2D(t,(p+vec2(cos(a),sin(a))*d)/uR,b).rgb;}return s/12.;}
  void main(){vec2 p=gl_FragCoord.xy;vec3 c=texture2D(t,p/uR).rgb;
   vec2 e=p/uR-.5;c*=1.-dot(e,e)*.38;
   if(uK.z>0.){float s=sd(p),e1=1.;vec2 g=normalize(vec2(sd(p+vec2(e1,0.))-sd(p-vec2(e1,0.)),sd(p+vec2(0.,e1))-sd(p-vec2(0.,e1)))+1e-5);
    float go=sd(p+vec2(0.,14.*uS));c*=1.-.24*uA*exp(-max(go,0.)/(20.*uS))*step(0.,s);
    float ic=clamp(.5-s,0.,1.);
    if(ic>0.){float B=30.*uS,x=clamp(-s/B,0.,1.),eg=pow(1.-x,2.4);vec2 of=-g*eg*58.*uS;
     float bl=mix(3.,15.,smoothstep(0.,1.,x))*uS,b=mix(.6,2.6,smoothstep(0.,1.,x));
     vec3 q;q.r=bul(p+of*.90,bl,b).r;q.g=bul(p+of,bl,b).g;q.b=bul(p+of*1.12,bl,b).b;
     float l=dot(q,vec3(.3,.59,.11));q=mix(vec3(l),q,1.25);
     q=mix(q,vec3(.045,.062,.085),mix(.16,.60+.10*uD,smoothstep(0.,.9,x)));
     float yon=dot(g,uI),kn=exp(-pow((s+1.1*uS)/(1.0*uS),2.));
     q+=mix(vec3(1.),uIc,.55)*kn*(.16+.62*pow(max(yon,0.),2.)+.30*pow(max(-yon,0.),3.));
     q+=uIc*eg*.10*max(yon,0.);
     c=mix(c,q,ic*uA);}}
   gl_FragColor=vec4(c,1.);}`})));
 // ---- kamera ve döngü
 let tam_=2,az0=-.62,W=0,Hh=0,pr=1,bitti=false,raf=0,t0=performance.now(),tk=0,sonS=0,ort=0,say=0,onc=0,acik=Q.s||0;const sn=Math.min(devicePixelRatio||1,MOB?1.5:1.75);pr=sn;
 const boy=()=>{W=tuval.clientWidth||innerWidth;Hh=tuval.clientHeight||innerHeight;R.setPixelRatio(1);R.setSize(Math.round(W*pr),Math.round(Hh*pr),false);rt.setSize(Math.round(W*pr),Math.round(Hh*pr));KU.uR.value.set(Math.round(W*pr),Math.round(Hh*pr));KU.uS.value=pr};
 function kare(s){const dar=W<760,b=kart.getBoundingClientRect(),ust=dar?18:0,alt=dar?Math.max(b.top-6,Hh*.3):Hh,yuk=alt-ust;
  const az=az0+s*Math.PI*2/130,yk=.5-.5*Math.cos(s*Math.PI*2/90),el=.17-.05*yk;
  const tan=Math.tan(cam.fov*Math.PI/360),pay=dar?.86:.74,D0=Math.max(92/(2*tan*pay*yuk/Hh),46/(2*tan*.8*W/Hh)),D=D0*(1.12-.16*yk),hed=dar?43:41;
  cam.aspect=W/Hh;const mk=(ust+alt)/2,yg=24*Hh/(2*tan*D),ox=dar?0:Math.max(0,Math.min(b.right+28+yg-W/2,W-yg*.8-W/2));cam.setViewOffset(W,Hh,-ox,Hh/2-mk,W,Hh);
  cam.position.set(18+Math.sin(az)*Math.cos(el)*D,hed+Math.sin(el)*D,-20+Math.cos(az)*Math.cos(el)*D);cam.lookAt(18,hed,-20);
  const f=sc.fog,u=FSK.uHor.value,w=FSK.uHs.value,S=FSK.uSun.value,v=cam.getWorldDirection(new THREE.Vector3()),q=Math.pow(Math.max(0,(v.x*S.x+v.z*S.z)/(Math.hypot(v.x,v.z)*Math.hypot(S.x,S.z)+1e-6)),3.5);f.color.setRGB(u.x+(w.x-u.x)*q,u.y+(w.y-u.y)*q,u.z+(w.z-u.z)*q);f.near=D*.85+140;f.far=D+1150;
  const vis=b.width>0;KU.uK.value.set((b.left+b.width/2)*pr,(Hh-b.top-b.height/2)*pr,vis?b.width/2*pr:0,b.height/2*pr);KU.uA.value=1;
  const l=FSK.uSun.value.clone();if(l.y<-.05)l.set(-.45,.7,.55);cam.updateMatrixWorld();const sag=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,0);KU.uI.value.set(l.dot(sag)*.9,Math.max(.45,l.y+.35)).normalize();const sc3=ufuk.sunC;KU.uIc.value.set(sc3.x,sc3.y,sc3.z);KU.uD.value=kur.gun;
  R.setRenderTarget(rt);R.render(sc,cam);R.setRenderTarget(null);R.render(ks,kc)}
 function dongu(n){if(bitti)return;raf=requestAnimationFrame(dongu);const dt=tk?n-tk:16;tk=n;if(dt<400)acik+=Math.min(dt,50)/1000;
  {let tam=0;if(n-sonS>450){sonS=n;tam=tam_^=3}saat(acik,tam)}kare(Q.s!==undefined?Q.s:acik);
  // yavaş cihazda çözünürlük düşer; işe yaramazsa geri alınır, çok yavaşsa görüntü durur
  if(dt<400){ort+=dt;if(++say===45){const o=ort/45;ort=say=0;if(o>42&&pr>.75&&!(onc&&o>onc*.9)){onc=o;pr=Math.max(.75,pr*.75);boy()}else if(o>110)dur();else if(onc&&o>onc*.9&&pr<sn){pr=sn;boy();onc=1e-9}}}}
 const dur=()=>{cancelAnimationFrame(raf);raf=0;kur.durdu=true};
 boy();saat(acik,3);sonS=performance.now();await(R.compile(sc,cam),0);
 // açılışta batan güneş kulenin sağında kalır
 {const x=finSun(H0,GUN);az0=Math.atan2(-x.dir.x,-x.dir.z)+.30}
 kare(Q.s||0);kare(Q.s||0);
 const yb=()=>{boy();if(!raf){kare(acik);kare(acik)}};addEventListener('resize',yb);const go=new ResizeObserver(()=>{if(!raf&&!bitti)kare(acik)});go.observe(kart);
 if(!AZ&&!Q.dur)raf=requestAnimationFrame(dongu);
 return{kapat(){bitti=true;cancelAnimationFrame(raf);removeEventListener('resize',yb);go.disconnect();sc.traverse(o=>{if(o.geometry)o.geometry.dispose()});rt.dispose();R.dispose();R.forceContextLoss()},R}}
window.VeraSahne=kur;
})();
