// looks：画面ぜんたいの 描き方（2026-12-22 クオリティアップ）。core.js の あと、gfx.js の 前に 読む
// 色：コードに 書いた 色（0xRRGGBB）は 見たままの 色。光の 計算は リニアで するので、M() で 変換する（しないと 白っぽく なる）
// 地面・道・石畳・草・水は、ここの シェーダーを 共通で 使う。マップごとに 「水ぎわ・建物の 足もと」の 地図（マスク）を 作って 渡す
/* ---------- 模様の もと（くり返せる なめらかな ノイズ） ---------- */
const LK_NOISE=(()=>{const N=256,d=new Uint8Array(N*N*4);let sd=7;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  const layer=()=>{const out=new Float32Array(N*N);let amp=1,sum=0;[4,8,16,32,64].forEach(c=>{const g=new Float32Array(c*c).map(rn),s=N/c;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const fx=x/s,fy=y/s,ix=fx|0,iy=fy|0,u=fx-ix,v=fy-iy,a=u*u*(3-2*u),b=v*v*(3-2*v),G=(i,j)=>g[(j%c)*c+i%c];
    out[y*N+x]+=amp*((G(ix,iy)*(1-a)+G(ix+1,iy)*a)*(1-b)+(G(ix,iy+1)*(1-a)+G(ix+1,iy+1)*a)*b);}sum+=amp;amp*=0.55;});let mn=9,mx=-9;out.forEach(v=>{mn=Math.min(mn,v);mx=Math.max(mx,v);});return out.map(v=>(v-mn)/(mx-mn));};
  const a=layer(),b=layer(),c=layer();for(let i=0;i<N*N;i++){d[i*4]=a[i]*255;d[i*4+1]=b[i]*255;d[i*4+2]=c[i]*255;d[i*4+3]=255;}
  const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;})();
const LK_NONE=(()=>{const t=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1,THREE.RGBAFormat);t.needsUpdate=true;return t;})();
const LK={time:{value:0},noise:{value:LK_NOISE},mask:{value:LK_NONE},box:{value:new THREE.Vector4(0,0,1,1)},on:{value:0},cloud:{value:0}};
/* ---------- 共通の 部品（GLSL） ---------- */
const LK_VPARS='varying vec3 lkW;varying vec3 lkN;\n';
const LK_VMAIN='#include <project_vertex>\nvec4 lkP=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nlkP=instanceMatrix*lkP;\n#endif\nlkW=(modelMatrix*lkP).xyz;lkN=mat3(modelMatrix)*normal;\n';
const LK_FPARS=`uniform float lkTime,lkOn,lkCloud;uniform sampler2D lkNoise,lkMask;uniform vec4 lkBox;varying vec3 lkW;varying vec3 lkN;uniform vec4 lkGt,lkLa,lkPl;uniform vec3 lkLb,lkRk;uniform float lkSoft;
vec2 lkUv(vec2 q){return (q-lkBox.xy)/lkBox.zw;}
float lkIn(vec2 u){return lkOn*step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);}
/* 雲の影と、建物・木の 足もとの 影 */
vec3 lkAmb(vec3 c,vec2 q){vec2 u=lkUv(q);float ao=texture2D(lkMask,u).g*lkIn(u);c*=mix(vec3(1.),vec3(.56,.60,.70),smoothstep(.05,.85,ao));
 float cl=texture2D(lkNoise,q*.0075+vec2(lkTime*.0022,lkTime*.0011)).b;c*=mix(vec3(1.),vec3(.76,.80,.90),smoothstep(.52,.68,cl)*lkCloud);return c;}
/* 地方の 色（biome.js）：もとの 明るさに 色を かける */
vec3 lkTint(vec3 c){float l=dot(c,vec3(.30,.60,.10));return mix(c,l*lkGt.rgb*1.22,lkGt.a);}
vec3 lkLeafT(vec3 c){float l=dot(c,vec3(.30,.60,.10)),n=texture2D(lkNoise,lkW.xz*.021+.13).b*.6+texture2D(lkNoise,lkW.xz*.09).r*.4;return mix(c,l*mix(lkLa.rgb,lkLb,smoothstep(.42,.60,n))*1.18,lkLa.a);}
/* 水ぎわの ゆらぎ（自然の 池と 川だけ）。草地と 水で 同じ 式を 使う */
float lkBank(vec2 q){return lkSoft*((texture2D(lkNoise,q*.055).g-.5)*.62+(texture2D(lkNoise,q*.23).r-.5)*.16);}
/* のぞき穴：カメラと 主人公の あいだに 来た 物を すかす */
void lkSee(){if(lkPl.w<.5||lkW.y<lkPl.y-.25)return;vec3 a=lkPl.xyz-cameraPosition;float L=length(a);a/=L;vec3 b=lkW-cameraPosition;float t=dot(b,a);if(t>L-(lkW.y>lkPl.y+.9?.15:1.25)||t<.1)return;float r=length(b-a*t)*L/t;float k=smoothstep(1.05,2.35,r);if(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>=k)discard;}
vec3 lkMeadow(vec2 q){float m=texture2D(lkNoise,q*.0085).r*.6+texture2D(lkNoise,q*.037+.31).g*.4;return mix(vec3(.70,.84,.72),vec3(1.24,1.12,.86),smoothstep(.32,.68,m));}
`;
const LK_FRAG={
  grass:'vec2 q=lkW.xz;diffuseColor.rgb*=lkMeadow(q);{vec3 pa=texture2D(lkNoise,q*.029+.17).rgb,pb=texture2D(lkNoise,q*.31).rgb;diffuseColor.rgb*=mix(vec3(1.),vec3(.74,.90,.78),smoothstep(.56,.66,pa.r+(pb.g-.5)*.16)*.8);}diffuseColor.rgb=lkTint(diffuseColor.rgb);{vec3 pa=texture2D(lkNoise,q*.029+.17).rgb,pb=texture2D(lkNoise,q*.31).rgb;float dt=smoothstep(.70,.77,pa.g+(pb.r-.5)*.14);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.19,.10)*mix(.75,1.3,pb.b),dt*.62);vec2 ce=q*2.6,ci=floor(ce);float h1=fract(sin(dot(ci,vec2(12.9898,78.233)))*43758.5453),h2=fract(h1*57.31),h3=fract(h1*193.7);float rg=smoothstep(.50,.62,pa.b);float fd=1.-smoothstep(16.,30.,length(vViewPosition));float ds=length(fract(ce)-vec2(.25+h2*.5,.25+h3*.5));diffuseColor.rgb=mix(diffuseColor.rgb,h3<.55?vec3(.86,.86,.80):(h3<.8?vec3(.85,.62,.10):vec3(.72,.42,.62)),(1.-smoothstep(.07,.11,ds))*step(h1,.16*rg+.012)*fd*(1.-dt));}{vec2 u=lkUv(q);float w0=texture2D(lkMask,u).r*lkIn(u),w=w0+lkBank(q)*smoothstep(.02,.2,w0);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.22,.11),smoothstep(.12,.42,w)*.8);}diffuseColor.rgb=lkAmb(diffuseColor.rgb,q);',
  terra:'vec2 q=lkW.xz;diffuseColor.rgb*=lkMeadow(q);diffuseColor.rgb=lkTint(diffuseColor.rgb);{float st=1.-smoothstep(.66,.86,normalize(lkN).y+(texture2D(lkNoise,q*.06).g-.5)*.22);vec3 rk=lkRk*mix(.62,1.35,texture2D(lkNoise,vec2(q.x+q.y,lkW.y*3.)*.05).r);diffuseColor.rgb=mix(diffuseColor.rgb,rk,st);}diffuseColor.rgb=lkAmb(diffuseColor.rgb,q);',
  blade:'diffuseColor.rgb*=lkMeadow(lkW.xz);diffuseColor.rgb=lkTint(diffuseColor.rgb);diffuseColor.rgb=lkAmb(diffuseColor.rgb,lkW.xz);',
  land:'{vec2 q=lkW.xz;float m=texture2D(lkNoise,q*.03).r*.6+texture2D(lkNoise,q*.11).b*.4;diffuseColor.rgb*=mix(.84,1.12,m);diffuseColor.rgb=lkAmb(diffuseColor.rgb,q);}',
  crag:'lkSee();{vec2 q=lkW.xz;vec3 a=texture2D(lkNoise,vec2(q.x+q.y*.4,lkW.y*1.6+q.y*.6)*.09).rgb;diffuseColor.rgb*=mix(.55,1.5,a.r*.6+a.g*.4);diffuseColor.rgb=lkAmb(diffuseColor.rgb,q);}',
  trail:`{vec2 q=lkW.xz;float y=lkT.y-clamp(lkT.y,0.,lkT.z);float ds=length(vec2(lkT.x,y));float n=texture2D(lkNoise,q*.055).r*.6+texture2D(lkNoise,q*.19).g*.4;float ed=lkT.w+(n-.5)*.75;
   diffuseColor.a*=1.-smoothstep(ed-.16,ed+.03,ds);if(diffuseColor.a<.02)discard;
   float p=texture2D(lkNoise,q*.42).b,g=texture2D(lkNoise,q*.9).r;vec3 c=diffuseColor.rgb*mix(.80,1.16,n);c*=mix(.90,1.10,smoothstep(.35,.65,g));c=mix(c,c*1.5+vec3(.03),smoothstep(.70,.76,p));c*=mix(1.,.70,smoothstep(ed-.75,ed,ds));diffuseColor.rgb=lkAmb(c,q);}`,
  leaf:'lkSee();diffuseColor.rgb=lkLeafT(diffuseColor.rgb);{float up=clamp(normalize(lkN).y*.5+.5,0.,1.);float n=texture2D(lkNoise,lkW.xz*.05+lkW.y*.09).g;diffuseColor.rgb*=mix(vec3(.52,.64,.78),vec3(1.30,1.20,.86),smoothstep(.15,.95,up))*mix(.84,1.16,n);}',
  lava:'vec2 lkq=lkW.xz;vec4 la=texture2D(lkNoise,lkq*.05+lkTime*vec2(.006,.004)),lb=texture2D(lkNoise,lkq*.085-lkTime*vec2(.005,.008)+.3);float lk=la.r*.55+lb.g*.45;float lh=smoothstep(.47,.72,lk),lc=1.-smoothstep(0.,.07,abs(la.g-lb.r));diffuseColor.rgb=mix(vec3(.05,.012,.008),vec3(.9,.18,.02),lh);vec3 lkGlow=mix(vec3(.07,.008,.0),vec3(1.05,.20,.010),lh)+lc*vec3(1.0,.42,.05)*(.35+.65*lh);lkGlow*=.92+.08*sin(lkTime*1.7+la.b*9.);',
  water:`float lkD=1.;vec2 lkS=vec2(0.);if(lkN.y>.5){vec2 q=lkW.xz,u=lkUv(q);float in0=lkIn(u);lkD=mix(1.,texture2D(lkMask,u).r,in0);if(lkSoft>.5&&in0>.5&&lkD>.02){lkD+=lkBank(q);if(lkD<.46)discard;lkD=max(lkD,.5);}
   vec4 a=texture2D(lkNoise,q*.045+lkTime*vec2(.010,.006)),b=texture2D(lkNoise,q*.062-lkTime*vec2(.007,.011)+.4);lkS=vec2(a.r-b.g,a.g-b.r);
   vec3 base=diffuseColor.rgb;float dp=smoothstep(.55,.98,lkD);vec3 c=mix(base*1.05+vec3(.02,.20,.16),base*.72,dp);
   float ln=1.-smoothstep(.0,.055,abs(a.r-b.g));c+=ln*mix(.16,.07,dp)*vec3(.8,1.,1.);
   float sh=lkD+(b.b-.5)*.10;float w1=sin(lkTime*.9+a.b*5.)*.035;float f=(1.-smoothstep(.56+w1,.63+w1,sh))*step(.03,lkD);float r=fract(lkTime*.10+a.r*.25);float rk=.62+r*.30;f=max(f,(1.-smoothstep(.0,.030,abs(sh-rk)))*(1.-r)*step(.03,lkD)*.65);
   c=mix(c,mix(vec3(.42,.58,.78),vec3(.93,.98,1.),lkCloud),clamp(f,0.,1.)*mix(.55,.88,lkCloud));diffuseColor.rgb=c;diffuseColor.a=mix(max(diffuseColor.a,.80),.97,max(f,dp));}`};
const LKB={gt:{value:new THREE.Vector4(1,1,1,0)},la:{value:new THREE.Vector4(1,1,1,0)},lb:{value:new THREE.Vector3(1,1,1)},pl:{value:new THREE.Vector4(0,0,0,0)},soft:{value:0},rk:{value:new THREE.Color(0x6b6258).convertSRGBToLinear()},wm:{value:1}};
function lkBioU(s){s.uniforms.lkGt=LKB.gt;s.uniforms.lkLa=LKB.la;s.uniforms.lkLb=LKB.lb;s.uniforms.lkPl=LKB.pl;s.uniforms.lkSoft=LKB.soft;s.uniforms.lkRk=LKB.rk;}
function lkFx(m,kind){const prev=m.lkPrev;m.customProgramCacheKey=()=>'lk-'+kind+(m.lkKey||'');m.onBeforeCompile=(s,r)=>{if(prev)prev(s,r);s.uniforms.lkTime=LK.time;s.uniforms.lkNoise=LK.noise;s.uniforms.lkMask=LK.mask;s.uniforms.lkBox=LK.box;s.uniforms.lkOn=LK.on;s.uniforms.lkCloud=LK.cloud;lkBioU(s);
  const tr=kind==='trail';s.vertexShader=LK_VPARS+(tr?'attribute vec4 lkA;varying vec4 lkT;\n':'')+s.vertexShader.replace('#include <project_vertex>',LK_VMAIN+(tr?'lkT=lkA;\n':''));
  s.fragmentShader=LK_FPARS+(tr?'varying vec4 lkT;\n':'')+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+LK_FRAG[kind]);
  if(kind==='lava')s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance=lkGlow;');
  if(kind==='water')s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(lkS.x*.55,0.,lkS.y*.55,0.)).xyz);');};return m;}
/* M() から 呼ばれる：水らしい 材質（透けて つるつる）は 自動で 水の 描き方に、草地の 模様は 草地の 描き方に */
function lkAuto(m,c,o){if(!o)return m;if(o.transparent&&o.flatShading===false&&o.roughness<=0.1&&typeof c==='number'&&(c&255)>110&&(c&255)>=(c>>16))return lkFx(m,'water');if(o.map&&o.map.lkGrass)return lkFx(m,'grass');return m;}
/* 近づくほど 縁が 光る（モンスター・人物を 背景から 浮かせる） */
const LK_RIM={value:new THREE.Color(0.42,0.52,0.62)};
function rimFx(m){if(!m||!m.isMeshStandardMaterial||m.lkRim)return m;m.lkRim=1;m.customProgramCacheKey=()=>'lk-rim';m.onBeforeCompile=s=>{s.uniforms.lkRimC=LK_RIM;s.fragmentShader='uniform vec3 lkRimC;\n'+s.fragmentShader.replace('#include <tonemapping_fragment>','{float rm=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;gl_FragColor.rgb+=lkRimC*(diffuseColor.rgb*.75+.10)*pow(rm,2.6)*(.55+.45*dot(normal,up))*1.5;}\n#include <tonemapping_fragment>');};return m;}

/* ---------- マップの マスク：R＝水（1が 水の まん中、0.5が 水ぎわ）、G＝建物・木の 足もと ---------- */
function lkMask(mp){const old=LK.mask.value;if(old&&old!==LK_NONE)old.dispose();LK.mask.value=LK_NONE;LK.on.value=0;LK.cloud.value=mp.interior||mp.noBirds?0:1;if(mp.interior&&!mp.water.length)return;
  const b=mp.bounds,x0=b[0]-5,z0=b[2]-5,sx=b[1]-b[0]+10,sz=b[3]-b[2]+10,k=Math.min(3.2,440/Math.max(sx,sz)),w=Math.max(8,Math.round(sx*k)),h=Math.max(8,Math.round(sz*k));
  const W=new Float32Array(w*h),A=new Float32Array(w*h);const kx=w/sx,kz=h/sz;
  const put=(T,v,ax,bx,az,bz,ts)=>{const i0=Math.max(0,Math.floor((ax-x0)*kx)),i1=Math.min(w-1,Math.ceil((bx-x0)*kx)),j0=Math.max(0,Math.floor((az-z0)*kz)),j1=Math.min(h-1,Math.ceil((bz-z0)*kz));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=x0+(i+0.5)/kx,z=z0+(j+0.5)/kz;if(ts(x,z))T[j*w+i]=v;}};
  mp.water.forEach(q=>{if(q.a)return;/* 水路は seaFn で */if(q.e){const e=q.e.slice();if(Math.min(e[2],e[3])<4.5){e[2]+=1.1;e[3]+=1.1;}/* 小さい 池は 岸の けずれで 消えない ように 広めに */put(W,1,e[0]-e[2],e[0]+e[2],e[1]-e[3],e[1]+e[3],(x,z)=>((x-e[0])/e[2])**2+((z-e[1])/e[3])**2<1);}else{/* 画面の はしの 海は、外へも 続いている */const r=q.r.slice();if(r[0]<=b[0]+0.7)r[0]-=9;if(r[1]>=b[1]-0.7)r[1]+=9;if(r[2]<=b[2]+0.7)r[2]-=9;if(r[3]>=b[3]-0.7)r[3]+=9;put(W,1,r[0],r[1],r[2],r[3],(x,z)=>inR(r,x,z));}});
  if(mp.seaFn)for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(mp.seaFn(x0+(i+0.5)/kx,z0+(j+0.5)/kz))W[j*w+i]=1;
  if(!mp.interior){mp.blocks.forEach(r=>{if(r[1]-r[0]>0.5&&r[3]-r[2]>0.5)put(A,1,r[0],r[1],r[2],r[3],(x,z)=>inR(r,x,z));});mp.circles.forEach(([cx,cz,r])=>{const R0=r>0.45?r+0.35:r;put(A,r>0.45?1:0.6,cx-R0,cx+R0,cz-R0,cz+R0,(x,z)=>Math.hypot(x-cx,z-cz)<R0);});}
  const blur=(T,r)=>{r=Math.max(1,Math.round(r));for(let p=0;p<2;p++){const t=new Float32Array(w*h),n=2*r+1;for(let j=0;j<h;j++){let s=0;for(let i=-r;i<=r;i++)s+=T[j*w+Math.max(0,Math.min(w-1,i))];for(let i=0;i<w;i++){t[j*w+i]=s/n;s+=T[j*w+Math.min(w-1,i+r+1)]-T[j*w+Math.max(0,i-r)];}}
    for(let i=0;i<w;i++){let s=0;for(let j=-r;j<=r;j++)s+=t[Math.max(0,Math.min(h-1,j))*w+i];for(let j=0;j<h;j++){T[j*w+i]=s/n;s+=t[Math.min(h-1,j+r+1)*w+i]-t[Math.max(0,j-r)*w+i];}}}};
  blur(W,(bioOf(G.mapName).soft?1.35:1.0)*k);blur(A,0.62*k);const d=new Uint8Array(w*h*4);for(let i=0;i<w*h;i++){d[i*4]=W[i]*255;d[i*4+1]=A[i]*255;d[i*4+3]=255;}
  const t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;LK.mask.value=t;LK.box.value.set(x0,z0,sx,sz);LK.on.value=1;}

/* ---------- 空：地平線（霧の色）から 天頂への グラデーション、雲、太陽の にじみ ---------- */
function makeSky(){const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,uniforms:{dm:{value:1},hor:{value:new THREE.Color(0x9fd8ff)},top:{value:new THREE.Color(0x4a9ee8)},cl:{value:1},t:LK.time,nz:LK.noise,sd:{value:new THREE.Vector3(0.45,0.8,0.36).normalize()}},
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);}',
  fragmentShader:`varying vec3 d;uniform vec3 hor,top,sd;uniform float t,cl,dm;uniform sampler2D nz;void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.75,y),.72));
   float s=max(dot(n,sd),0.);c+=vec3(1.,.93,.78)*(pow(s,8.)*.12+pow(s,220.)*.9)*cl;
   vec2 u=n.xz/(n.y+.22);float a=texture2D(nz,u*.10+t*vec2(.0016,.0007)).r*.62+texture2D(nz,u*.27+t*.0022).g*.30+texture2D(nz,u*.7).b*.08;float k=smoothstep(.50,.66,a)*smoothstep(.02,.16,y)*cl;float sh=smoothstep(.50,.80,a);
   c=mix(c,mix(vec3(1.),vec3(.80,.87,.95),sh*.7),k*.92);gl_FragColor=vec4(c*dm,1.);}`});
  const g=new THREE.Mesh(new THREE.SphereGeometry(50,32,20),m);g.frustumCulled=false;g.renderOrder=-1000;g.castShadow=g.receiveShadow=false;return g;}
/* hex：地平線の 色。暗い場所（どうくつ・ジム）では 雲と 太陽を 出さない */
function skySet(sky,hex){const u=sky.material.uniforms,h={};u.hor.value.set(hex);u.hor.value.getHSL(h);const bright=h.l>0.55;u.cl.value=bright?1:0;u.top.value.setHSL(h.h+(bright?0.022:0),Math.min(1,bright?Math.max(h.s*0.82,0.5):h.s),bright?h.l-0.25:h.l*0.45);}
const fieldSky=makeSky(),battleSky=makeSky();fieldScene.add(fieldSky);battleScene.add(battleSky);

/* ---------- ただよう 光の つぶ（花粉・ほたる・海の 泡） ---------- */
const motes=(()=>{const n=70,p=new Float32Array(n*3),s=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=Math.random();p[i*3+1]=Math.random();p[i*3+2]=Math.random();s[i]=Math.random();}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('sd',new THREE.BufferAttribute(s,1));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:LK.time,c:{value:new THREE.Vector3()},col:{value:new THREE.Color(0xfff2c0)},px:{value:1},pw:{value:0.55}},
   vertexShader:`attribute float sd;uniform float t,px;uniform vec3 c;varying float a;void main(){vec3 b=vec3(26.,6.,22.);vec3 p=position*b+vec3(sin(t*.3+sd*40.)*.8+t*.35,sin(t*.5+sd*30.)*.4+t*.10,cos(t*.25+sd*50.)*.8);p=mod(p-c+b*.5,b)-b*.5+c;p.y=mod(position.y*b.y+t*.12+sin(t*.6+sd*30.)*.3,b.y)+.15;a=(.35+.65*sin(t*(.8+sd)+sd*60.))*smoothstep(0.,.8,p.y)*(1.-smoothstep(4.,6.,p.y));vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=px*(1.2+sd*2.2)*22./-v.z;}`,
   fragmentShader:'uniform vec3 col;uniform float pw;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(col,max(a,0.)*pw*pow(max(1.-d,0.),1.8));}'});
  const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=5;fieldScene.add(o);return o;})();
/* 地面の 外がわ：マップの はしより 先にも 草原が 続いて 見えるように */
let lkFar=null;function lkOuter(mp){if(lkFar){fieldScene.remove(lkFar);lkFar.geometry.dispose();lkFar=null;}if(mp.interior||(bioOf(G.mapName).edge!=='none')||mp.noBirds||/かいじょう|うみ/.test(mp.area||'')||(mp.area==='カモガワシティ'))return;const t=grassClone();t.repeat.set(100,100);const b=mp.bounds;lkFar=mk(new THREE.PlaneGeometry(400,400),M(0xffffff,{map:t,flatShading:false,roughness:1}),(b[0]+b[1])/2,-0.45,(b[2]+b[3])/2,fieldScene,false);lkFar.rotation.x=-Math.PI/2;}
/* 草地の かざり：草株・花の 群れ・小石を 空いている 所に 散らす（場所から 決まる 乱数なので、同じ マップは いつも 同じ） */
function lkDress(mp){if(mp.interior||!mp.grassR||mp.lkDressed)return;mp.lkDressed=1;let sd=1;for(const c of G.mapName||'x')sd=(sd*31+c.charCodeAt(0))%2147483647;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;},rr=(a,b)=>a+rn()*(b-a);
  const b=mp.bounds,gr=mp.grassR,A=(b[1]-b[0])*(b[3]-b[2]),N=Math.min(520,A*0.055)|0,dark=/もり/.test(mp.area||'');const tuft=[],peb=[],stem=[],head=[];const free=(x,z,m)=>(!mp.areas||mp.areas.some(q=>inR(q,x,z,-0.5)))&&x>b[0]+0.5&&x<b[1]-0.5&&z>b[2]+0.5&&z<b[3]-0.5&&inR(gr,x,z)&&(!mp.walk.length||mp.walk.some(w=>inA(w,x,z)))&&!onRoad(mp,x,z,m)&&!blockedPt(mp,x,z,m)&&!mp.tall.some(a=>inA(a,x,z,0.2))&&!mp.deep.some(d=>inA(d.a,x,z,0.2))&&!mp.triggers.some(t=>inR(t.r,x,z,0.6));
  const fc=dark?[0xd8e8ff,0xb8a0f0,0x9ad8e0]:[0xff7a9a,0xffd447,0xffffff,0xb48cff,0xff9a4a,0x8ac8ff];
  for(let i=0;i<N;i++){const cx=rr(b[0],b[1]),cz=rr(b[2],b[3]);if(!free(cx,cz,0.25))continue;const k=rn();
    if(k<0.56){const n=7+(rn()*7|0);for(let j=0;j<n;j++){const a=rn()*6.283,q=Math.sqrt(rn())*0.34;tuft.push([cx+Math.cos(a)*q,0,cz+Math.sin(a)*q,rr(0.9,1.9)*(1.2-q),1.5,new THREE.Color().setHSL(rr(0.24,0.33),rr(0.45,0.65),dark?rr(0.24,0.36):rr(0.36,0.52))]);}}
    else if(k<0.86){const c=new THREE.Color(fc[rn()*fc.length|0]).convertSRGBToLinear(),n=4+(rn()*6|0);for(let j=0;j<n;j++){const a=rn()*6.283,q=Math.sqrt(rn())*0.75,x=cx+Math.cos(a)*q,z=cz+Math.sin(a)*q;if(!free(x,z,0.1))continue;const h=rr(0.20,0.40);stem.push({m:mtx(x,0,z,0,0,0,1,h,1)});head.push({m:mtx(x,h,z,rr(-0.35,0.35),rn()*6,rr(-0.35,0.35),rr(0.7,1.1)),c});}}
    else{const n=1+(rn()*3|0);for(let j=0;j<n;j++){const x=cx+rr(-0.35,0.35),z=cz+rr(-0.35,0.35),s=rr(0.07,0.17);peb.push({m:mtx(x,s*0.35,z,rn()*3,rn()*3,0,s*1.2,s*0.8,s),c:new THREE.Color().setHSL(0.1,0.07,rr(0.24,0.42))});}}}
  if(tuft.length)inst(mp.g,shortBlade,shortM,tuft,false);if(stem.length){chunkInst(mp.g,LK_ST,LK_STM,stem,false,14);chunkInst(mp.g,LK_FL,LK_FLM,head,false,14);}if(peb.length)chunkInst(mp.g,LK_PB,LK_PBM,peb,true,14);}
/* 5まいの 花びら（まん中は 少し へこむ） */
const LK_FL=(()=>{const P=[],n=5;for(let i=0;i<n;i++){const a=i/n*6.283,b=a+6.283/n*0.5,c=a-6.283/n*0.5;P.push(0,0,0,Math.cos(c)*0.07,0.02,Math.sin(c)*0.07,Math.cos(a)*0.145,0.045,Math.sin(a)*0.145,0,0,0,Math.cos(a)*0.145,0.045,Math.sin(a)*0.145,Math.cos(b)*0.07,0.02,Math.sin(b)*0.07);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g;})(),LK_FLM=M(0xffffff,{side:THREE.DoubleSide,roughness:0.7,emissive:0x2a2a2a});
const LK_ST=CY(0.012,0.016,1,4).translate(0,0.5,0),LK_STM=M(0x4f9a38),LK_PB=new THREE.DodecahedronGeometry(1,0),LK_PBM=M(0xffffff,{roughness:0.95});
/* マップに 入ったとき（goMap から） */
function lookMap(mp){const bio=bioOf(G.mapName);bioTint(mp.interior?null:bio);if(typeof dressMap==='function')dressMap(mp);try{lkMask(mp);}catch(e){console.warn('マスク',e);}if(mp.interior||bio.edge==='none')bioClear();else{try{bioWorld(mp);}catch(e){console.warn('外の 世界',e);if(typeof errLog==='function')errLog(e,'bioWorld');}}lkOuter(mp);try{lkDress(mp);}catch(e){console.warn('かざり',e);}
  const bg=fieldScene.fog?fieldScene.fog.color.getHex():fieldScene.background.getHex();fieldSky.visible=!mp.interior;skySet(fieldSky,bg);
  const dark=!!mp.noBirds;motes.visible=!mp.interior;motes.material.uniforms.col.value.set(dark?0x9ae0ff:0xfff0b8);motes.material.uniforms.pw.value=dark?0.8:0.5;LK_RIM.value.setRGB(dark?0.30:0.42,dark?0.46:0.50,dark?0.75:0.56);}

/* ---------- 技の 演出の 色 ----------
   足し算で 重ねると 明るい 草原では ほのおも 水も 白く なるので、「色を のせる」重ね方に する。光の 強い 所（まん中）だけ 白に 近づける */
const FX_ADD=THREE.CustomBlending;/* 標準の 設定（色×不透明度＋背景×残り）で 重ねる */
const fxCol=(c,k)=>{const x=c&&c.isColor?c.clone():new THREE.Color(c==null?0xffffff:c);return x.convertSRGBToLinear().multiplyScalar(k);};
const fxGlow=o=>o&&o.blending===FX_ADD;
/* 光の 重ね方：色を そのまま 足しながら、後ろの 絵も 8割 おさえる（色が 残って、しかも 光って 見える） */
function fxMix(m,key,edit){m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;m.customProgramCacheKey=()=>'fx-'+key;m.onBeforeCompile=s=>{if(edit)edit(s);const f=s.fragmentShader,e=f.lastIndexOf('}');s.fragmentShader=f.slice(0,e)+'gl_FragColor=vec4(gl_FragColor.rgb*gl_FragColor.a,gl_FragColor.a*.90);}';};return m;}
function fxBasic(o){o=Object.assign({},o);const g=fxGlow(o);o.color=fxCol(o.color,g?1.1:1.0);const m=new THREE.MeshBasicMaterial(o);return g?fxMix(m,'mesh'):m;}
function fxLine(o){o=Object.assign({},o);o.color=fxCol(o.color,1.6);return new THREE.LineBasicMaterial(o);}
function fxStd(o){o=Object.assign({},o);if(typeof o.color==='number')o.color=lin(o.color);if(typeof o.emissive==='number')o.emissive=lin(o.emissive);return new THREE.MeshStandardMaterial(o);}
function fxSprite(o){o=Object.assign({},o);const g=fxGlow(o);o.color=fxCol(o.color,g?FX_HOT:1);const m=new THREE.SpriteMaterial(o);return g?fxMix(m,'spr',s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat fxA=texture2D(map,vUv).a;diffuseColor.rgb=mix(diffuse,vec3(1.8),smoothstep(.86,1.,fxA)*.6);diffuseColor.a=clamp(pow(fxA,.7)*1.55,0.,1.)*min(1.,opacity*1.2);');}):m;}
const FX_HOT=1.2;

/* ---------- 仕上げ：明るい所の にじみ（ブルーム）・画面の ふちを 少し 暗く・色の ひきしめ ---------- */
const POST=(()=>{const st={on:false,ok:R.capabilities.isWebGL2,w:0,h:0};const q=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),mesh=new THREE.Mesh(new THREE.PlaneGeometry(2,2));mesh.frustumCulled=false;q.add(mesh);
  const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',SM=(fs,un)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 u;'+fs,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false});
  const br=SM('uniform sampler2D a;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=min(texture2D(a,u+o*px).rgb,vec3(1.));}c*=.25;float l=max(c.r,max(c.g,c.b));float s=l-min(c.r,min(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.80,1.02,l+s*.10)*.9,1.);}',{a:{value:null},px:{value:new THREE.Vector2()}});
  const bl=SM('uniform sampler2D a;uniform vec2 px;void main(){vec3 c=texture2D(a,u).rgb*.227;c+=(texture2D(a,u+px*1.385).rgb+texture2D(a,u-px*1.385).rgb)*.316;c+=(texture2D(a,u+px*3.231).rgb+texture2D(a,u-px*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{a:{value:null},px:{value:new THREE.Vector2()}});
  const co=SM('uniform sampler2D a,b,c;uniform float k,vg;void main(){vec3 s=texture2D(a,u).rgb;vec3 g=texture2D(b,u).rgb*.55+texture2D(c,u).rgb*.75;s=1.-(1.-s)*(1.-clamp(g*k,0.,1.));s=mix(s,s*s*(3.-2.*s),.16);vec2 p=u-.5;s*=1.-vg*smoothstep(.18,.62,dot(p,p));gl_FragColor=vec4(s,1.);}',{a:{value:null},b:{value:null},c:{value:null},k:{value:0.55},vg:{value:0.34}});
  let A,B1,B2,C1,C2;const mkT=(w,h)=>new THREE.WebGLRenderTarget(Math.max(2,w|0),Math.max(2,h|0),{depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
  const size=()=>{const v=R.getDrawingBufferSize(new THREE.Vector2());if(v.x===st.w&&v.y===st.h)return;st.w=v.x;st.h=v.y;[A,B1,B2,C1,C2].forEach(t=>t&&t.dispose());A=new THREE.WebGLMultisampleRenderTarget(v.x,v.y,{stencilBuffer:true,/* 奥行きを 24ビットに する（16ビットだと 石畳などが ちらつく） */minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});A.samples=4;A.texture.encoding=THREE.sRGBEncoding;B1=mkT(v.x/4,v.y/4);B2=mkT(v.x/4,v.y/4);C1=mkT(v.x/12,v.y/12);C2=mkT(v.x/12,v.y/12);};
  const pass=(m,src,dst,x,y)=>{mesh.material=m;m.uniforms.a.value=src;if(m.uniforms.px)m.uniforms.px.value.set(x,y);R.setRenderTarget(dst);R.render(q,qc);};
  st.render=(sc,cm)=>{if(!st.on||!st.ok){R.render(sc,cm);return;}try{size();R.setRenderTarget(A);R.clear();R.render(sc,cm);const sh=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;
    pass(br,A.texture,B1,1/st.w,1/st.h);pass(bl,B1.texture,B2,1/B1.width,0);pass(bl,B2.texture,B1,0,1/B1.height);pass(bl,B1.texture,C1,1/C1.width,0);pass(bl,C1.texture,C2,0,1/C1.height);
    mesh.material=co;co.uniforms.a.value=A.texture;co.uniforms.b.value=B1.texture;co.uniforms.c.value=C2.texture;R.setRenderTarget(null);R.render(q,qc);R.shadowMap.autoUpdate=sh;}catch(e){st.ok=false;R.setRenderTarget(null);console.warn('仕上げを 切った',e);R.render(sc,cm);}};
  st.free=()=>{[A,B1,B2,C1,C2].forEach(t=>t&&t.dispose());A=null;st.w=0;};return st;})();
/* 画質の せってい：auto＝重ければ 自動で 下げる、high＝いつも きれい、low＝軽さ優先 */
/* 技で 空の 色が 変わったとき（暗くなる・赤くなる）や、森で 霧の 色が 変わったときに、空の ドームも 合わせる */
function skySync(){if(B.on){const h=battleScene.background.getHex();if(h!==battleSky.userData.h){battleSky.userData.h=h;skySet(battleSky,h);}}else if(fieldScene.fog&&fieldSky.visible){const h=fieldScene.fog.color.getHex();if(h!==fieldSky.userData.h){fieldSky.userData.h=h;skySet(fieldSky,h);}}}
function lookQuality(){const q=(typeof SET!=='undefined'&&SET.gfx)||'auto';POST.on=q!=='low'&&!new URLSearchParams(location.search).has('nopost');if(!POST.on)POST.free();const pr=q==='low'?1:Math.min(devicePixelRatio,2);if(typeof PF!=='undefined'){PF.pr=pr;PF.acc=PF.n=0;}R.setPixelRatio(pr);}
