// areas/hibiki_cave：ひびきの どうくつの 見た目「音に 光が こたえる 水晶の 洞窟」（2026-12-31 オーナー決定「この案で お願いします！」。道・謎解き・トレーナー・道具の 場所は 前の まま）
// ・hbPulse(x,z,強さ,色)：音の 輪。床の 石の すじ・岩の 水晶・壁ぎわの 水晶が、輪の 通った 順に 光って、ゆっくり 消える（計算は GPU。同時に 6つまで）
// ・鳴るもの：ひびき石・大きな 水晶（調べると 音が 出る）・しずく・着地・紫の 水晶の かべが くだける とき
// ・明かり：水晶・湖・きのこの 光は、1まいの「光の 地図」（hbLightMap）に 焼いて 床と 岩に うつす。点の 明かりは 主人公の そばの 1つだけ（前は 12こ）
const HB_V=11,HB={P:Array.from({length:6},()=>new THREE.Vector4(0,0,-99,0)),C:Array.from({length:6},()=>new THREE.Vector3(1,1,1)),i:0,L:{value:null}};
const HB_COL={aqua:0x54d8ff,teal:0x38f0d8,vio:0x9a7cff,ice:0xc4ccff,gold:0xffd890};
const hbLin=h=>{const c=new THREE.Color(h);if(c.convertSRGBToLinear)c.convertSRGBToLinear();return c;};
function hbPulse(x,z,w,col){const i=HB.i=(HB.i+1)%6,c=hbLin(col==null?HB_COL.aqua:col);HB.P[i].set(x,z,LK.time.value,w==null?1:w);HB.C[i].set(c.r,c.g,c.b);}
/* すんだ 音と、だんだん 小さく なる こだま */
function hbTone(m,v,n){if(!AC)return;try{const t=AC.currentTime+0.02;for(let i=0;i<(n||4);i++){const g=(v||0.07)*Math.pow(0.55,i),q=t+i*0.36;note(m,q,1.3,'sine',g);note(m+12,q,0.8,'sine',g*0.45);note(m+19,q,0.5,'triangle',g*0.16);}}catch(e){}}
const HB_U=()=>({hbP:{value:HB.P},hbC:{value:HB.C},hbL:HB.L});
const HB_GL=`uniform vec4 hbP[6];uniform vec3 hbC[6];
/* 輪の ふち */vec3 hbRing(vec2 p,float t){vec3 s=vec3(0.);for(int i=0;i<6;i++){float a=t-hbP[i].z,w=hbP[i].w;if(a<0.||a>7.||w<=0.)continue;float d=length(p-hbP[i].xy),x=d-a*${HB_V}.;s+=hbC[i]*w*exp(-a*.5)*exp(-d/(5.+w*34.))*(exp(-x*x*2.2)+.42*exp(-(x+2.1)*(x+2.1)*2.)+.18*exp(-(x+4.)*(x+4.)*1.6));}return s;}
/* 通りすぎた あとの 余韻 */vec3 hbGlow(vec2 p,float t){vec3 s=vec3(0.);for(int i=0;i<6;i++){float w=hbP[i].w,d=length(p-hbP[i].xy),a=t-hbP[i].z-d/${HB_V}.;if(a<0.||a>7.||w<=0.)continue;s+=hbC[i]*w*smoothstep(0.,.10,a)*exp(-a*.85)*exp(-d/(5.+w*34.));}return s;}
`,HB_LM='uniform sampler2D hbL;vec4 hbLm(vec2 p){return texture2D(hbL,(p-vec2(-40.,-120.))/vec2(80.,126.));}\n';

/* ---------- 水晶：六角の 柱（1種類＝1回の 描画） ---------- */
const hbPrism=()=>{const P=[],N=[],q=(...v)=>{const [a,b,c]=v,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;v.forEach(p=>{P.push(...p);N.push(n[0]/l,n[1]/l,n[2]/l);});};
  const R=(i,r,y)=>[Math.cos(i*Math.PI/3)*r*(i%2?1:0.86),y,Math.sin(i*Math.PI/3)*r*(i%2?1:0.86)],T=[0.10,1,0.06];for(let i=0;i<6;i++){const a=R(i,0.82,0),b=R(i+1,0.82,0),y0=0.70+(i%2)*0.07,y1=0.70+((i+1)%2)*0.07,c=R(i+1,1,y1),d=R(i,1,y0);q(a,c,b);q(a,d,c);q(d,T,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return g;};
/* L：[x,y,z, 太さ, 高さ, かたむく 向き, かたむき, 色, （くだける とき）飛ぶ 向きx,y,z] */
function hbCrystals(mp,L,o){o=o||{};if(!L.length)return null;const q=hbPrism(),B=new THREE.InstancedBufferGeometry(),n=L.length;['position','normal'].forEach(k=>B.setAttribute(k,q.attributes[k]));const A=new Float32Array(n*4),S=new Float32Array(n*4),C=new Float32Array(n*3),D=new Float32Array(n*3);
  L.forEach((l,i)=>{A.set([l[0],l[1],l[2],(i*0.618)%1],i*4);S.set([l[3],l[4],l[5],l[6]],i*4);const c=hbLin(l[7]);C.set([c.r,c.g,c.b],i*3);D.set(l[8]?[l[8],l[9],l[10]]:[0,0,0],i*3);});
  B.setAttribute('a',new THREE.InstancedBufferAttribute(A,4));B.setAttribute('s',new THREE.InstancedBufferAttribute(S,4));B.setAttribute('cl',new THREE.InstancedBufferAttribute(C,3));B.setAttribute('dv',new THREE.InstancedBufferAttribute(D,3));B.instanceCount=n;
  const U=Object.assign({br:{value:0},base:{value:o.base==null?0.30:o.base},pl:LKB.pl},HB_U());const m=new THREE.Mesh(B,kmMat({transparent:false,depthWrite:true,side:THREE.DoubleSide,uniforms:U,
   vertexShader:HB_GL+`attribute vec4 a,s;attribute vec3 cl,dv;uniform float t,br;varying vec3 c,w,nn,li;varying float y,d,h;
    vec3 rt(vec3 v,vec3 k,float g){return v*cos(g)+cross(k,v)*sin(g)+k*dot(k,v)*(1.-cos(g));}
    void main(){y=position.y;h=a.w;vec3 p=position*vec3(s.x,s.y,s.x),n=normalize(normal/vec3(s.x,s.y,s.x));float tw=a.w*6.28;p=rt(p,vec3(0.,1.,0.),tw);n=rt(n,vec3(0.,1.,0.),tw);vec3 k=vec3(cos(s.z),0.,sin(s.z));p=rt(p,k,s.w);n=rt(n,k,s.w);
     if(br>0.){vec3 ax=normalize(vec3(a.w-.5,.3,fract(a.w*7.)-.5));float g=br*9.*(a.w-.3);p=rt(p,ax,g);n=rt(n,ax,g);p*=1.-smoothstep(.55,1.,br);float T=br*1.7;p+=dv*T;p.y+=-3.6*T*T;p.y=max(p.y,.06-a.y);}
     w=p+a.xyz;nn=n;c=cl;li=hbGlow(a.xz,t);vec4 v=viewMatrix*vec4(w,1.);d=-v.z;gl_Position=projectionMatrix*v;}`,
   fragmentShader:`uniform float t,base;uniform vec4 pl;uniform sampler2D nz;varying vec3 c,w,nn,li;varying float y,d,h;void main(){vec3 N=normalize(nn),V=normalize(cameraPosition-w);if(dot(N,V)<0.)N=-N;
     float f=pow(1.-max(dot(N,V),0.),2.2),df=.5+.5*dot(N,normalize(vec3(.45,.8,.36))),fc=.78+.44*fract(sin(dot(floor(N*6.+.5),vec3(12.99,78.23,37.7)))*4375.85);
     float st=texture2D(nz,vec2(w.y*.10+h,(w.x+w.z)*.55+h*3.)).r;float in0=.35+.65*smoothstep(.0,.9,y)+(st-.5)*.7;float br0=.85+.15*sin(t*1.1+h*40.);
     vec3 k=c*(.10+.42*df*fc)+c*base*in0*br0+mix(c,vec3(1.),.6)*f*(.16+base*.4);
     float l=max(li.r,max(li.g,li.b));k+=(li*.55+c*l*.8)*(.5+.8*in0)+vec3(1.)*l*(.10+.42*f);
     vec3 H=normalize(V+normalize(vec3(.45,.8,.36)));k+=vec3(.9,.97,1.)*pow(max(dot(N,H),0.),60.)*.55;
     gl_FragColor=linearToOutputTexel(vec4(kmFog(k,d),1.));}`}));
  m.frustumCulled=false;m.castShadow=m.receiveShadow=false;m.name='hbCrystal';mp.g.add(m);m.hbBr=U.br;return m;}
/* ひとかたまり：まん中の 太い 柱と、外へ ひらいた 柱 */
function hbCluster(L,x,z,s,col,sd,o){o=o||{};let r=(sd*7919+13)%2147483647;const rn=()=>{r=(r*16807)%2147483647;return r/2147483647;},n=o.n||6,c2=o.c2||col;L.push([x,-0.12,z,0.27*s,1.95*s,rn()*6.28,0.05+rn()*0.10,col]);for(let i=0;i<n;i++){const a=(i+rn()*0.6)/n*6.283,q=(0.24+rn()*0.20)*s,h=(0.55+rn()*0.75)*s*(Math.sin(a)>0.3?0.72:1);/* かたむきの 軸は 外向きに 直角 */L.push([x+Math.cos(a)*q,-0.10,z+Math.sin(a)*q,(0.10+rn()*0.09)*s,h,a-Math.PI/2+Math.PI,0.30+rn()*0.42,i%3===1?c2:col]);}}

/* ---------- 光の 地図：明かりを 床と 岩に うつす（rgb＝光、a＝歩ける 所からの 近さ） ---------- */
function hbLightMap(L,W){const w=100,h=158,F=new Float32Array(w*h*3),d=new Uint8Array(w*h*4),sx=80/w,sz=126/h;L.forEach(([x,z,r,col,k])=>{const c=hbLin(col),i0=Math.max(0,((x-r*2.4+40)/sx)|0),i1=Math.min(w-1,((x+r*2.4+40)/sx)|0),j0=Math.max(0,((z-r*2.4+120)/sz)|0),j1=Math.min(h-1,((z+r*2.4+120)/sz)|0);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const X=-40+(i+0.5)*sx,Z=-120+(j+0.5)*sz,q=k*Math.exp(-((X-x)**2+(Z-z)**2)/(r*r)*1.2),n=(j*w+i)*3;F[n]+=c.r*q;F[n+1]+=c.g*q;F[n+2]+=c.b*q;}});
  const S=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=-40+(i+0.5)*sx,Z=-120+(j+0.5)*sz;S[j*w+i]=W.some(a=>inA(a,X,Z,0.2))?1:0;}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=j*w+i;let s=0,c=0;for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){const a=i+u,b=j+v;if(a<0||b<0||a>=w||b>=h)continue;s+=S[b*w+a];c++;}for(let q=0;q<3;q++)d[n*4+q]=Math.min(255,Math.sqrt(F[n*3+q]/2)*255);d[n*4+3]=s/c*255;}
  const t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t;}

/* ---------- 床：ぬれた 石の 板・光る すじ・モンスターの ひそむ じゃり ---------- */
function hbFloor(mp,rub,lake){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.8});m.customProgramCacheKey=()=>'hb-floor';m.onBeforeCompile=s=>{Object.assign(s.uniforms,{t:LK.time,nz:LK.noise,rb:{value:rub.map(a=>new THREE.Vector4(...a.e))},lk:{value:new THREE.Vector4(...lake)}},HB_U());s.vertexShader='varying vec3 kW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nkW=(modelMatrix*vec4(position,1.)).xyz;');
   s.fragmentShader=`varying vec3 kW;uniform float t;uniform sampler2D nz;uniform vec4 rb[${rub.length}],lk;vec3 kE=vec3(0.);float kRo=.85;${TW_GLSL}${HB_GL}${HB_LM}`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec2 p=kW.xz;vec3 n1=texture2D(nz,p*.031).rgb,n2=texture2D(nz,p*.17).rgb,n3=texture2D(nz,p*.8).rgb;float aa=max(fwidth(p.x)+fwidth(p.y),.004);vec4 lm=hbLm(p);vec3 L=lm.rgb*lm.rgb*2.;
    /* 大きな 石の 板と、その 中の 細かい われ */vec3 a=twCell((p+(n2.rg-.5)*.7)*.46,.92),b=twCell((p+(n2.gb-.5)*.3)*1.5,.95);float h=twH(a.yz),h2=twH(b.yz+3.);
    vec3 s=mix(vec3(.066,.074,.128),vec3(.115,.112,.185),h*.6+n1.r*.5);s=mix(s,vec3(.070,.105,.150),smoothstep(.45,.70,n1.b)*.6);s*=.86+.28*h2*n2.b+.22*(n3.r-.5);
    float ga=smoothstep(.0,.085,a.x),gb=smoothstep(.0,.05,b.x);s*=mix(.36,1.,ga)*mix(.80,1.,gb);s+=vec3(.035,.04,.06)*smoothstep(.085,.13,a.x)*(1.-smoothstep(.13,.22,a.x));
    /* 水たまり */float wt=smoothstep(.57,.66,n1.g+(n2.r-.5)*.18);s*=mix(1.,.55,wt);kRo=mix(.86,.16,wt);
    /* 石の つなぎ目の、光る すじ（ふだんは ほのか） */float vn=(1.-smoothstep(.012,.045+aa,a.x))*smoothstep(.40,.62,n1.r+(n2.g-.5)*.3);
    /* モンスターの ひそむ じゃり */float rd=9.;for(int i=0;i<${rub.length};i++){vec2 q=(p-rb[i].xy)/rb[i].zw;rd=min(rd,(length(q)-1.)*min(rb[i].z,rb[i].w));}rd+=(n2.r-.5)*.9+(n3.g-.5)*.25;float rk=1.-smoothstep(-.12,.10,rd);
    if(rd<.7){vec3 g=twCell(p*3.1,.95),g2=twCell(p*6.7+4.,.95);float r1=twH(g.yz),r2=twH(g2.yz);vec3 gc=mix(vec3(.135,.10,.125),vec3(.245,.185,.20),r1);gc=mix(gc,vec3(.12,.10,.14),step(.72,r2));gc*=mix(.42,1.,smoothstep(.0,.12,g.x))*mix(.72,1.,smoothstep(.0,.12,g2.x));gc*=.80+.45*n2.b;
      s=mix(s,s*.55,(1.-smoothstep(.0,.7,rd))*.7);s=mix(s,gc,rk);kRo=mix(kRo,.95,rk);wt*=1.-rk;vn*=1.-rk;float sp=step(.955,r1)*(.35+.65*pow(.5+.5*sin(t*1.4+r1*900.),3.));kE+=vec3(1.,.62,.22)*sp*rk*.22;}
    /* 湖の ふち */{vec2 q=(p-lk.xy)/lk.zw;float ld=(length(q)-1.)*lk.w-(n1.g-.5)*.9;if(ld<-.12)discard;s*=mix(.50,1.,smoothstep(-.2,1.5,ld+(n2.g-.5)));kRo=mix(.2,kRo,smoothstep(.2,1.5,ld));}
    s*=mix(.34,1.,smoothstep(.12,.92,lm.a));
    vec3 R=hbRing(p,t),G=hbGlow(p,t);kE+=s*L*2.6+L*wt*.13+(L*.40+vec3(.03,.07,.15))*vn*.50;kE+=R*(s*3.6+.10+vn*1.1+wt*.10)+G*(s*1.1+vn*1.3);
    diffuseColor.rgb=s;}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=kRo;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=kE;');};
  const f=mk(new THREE.PlaneGeometry(76,118),m,0,0,-56,mp.g,false);f.rotation.x=-Math.PI/2;f.receiveShadow=true;return f;}

/* ---------- 岩の かべ：地形と 大岩の 両方で 使う。上の 面は 暗く、歩ける 所の そばだけ 光を うける ---------- */
const hbRockC={};/* 大岩（inst）と 地形で 別の 材質に */function hbRockM(k){k=k||0;if(hbRockC[k])return hbRockC[k];const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.88,flatShading:true});m.customProgramCacheKey=()=>'hb-rock'+k;m.onBeforeCompile=s=>{Object.assign(s.uniforms,{t:LK.time,nz:LK.noise,hp:LKB.pl},HB_U());s.vertexShader='varying vec3 kW,kN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 q=vec4(position,1.);vec3 n0=normal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;n0=mat3(instanceMatrix)*n0;\n#endif\nkW=(modelMatrix*q).xyz;kN=n0;}');
   s.fragmentShader=`varying vec3 kW,kN;uniform float t;uniform sampler2D nz;uniform vec4 hp;vec3 kE=vec3(0.);${TW_GLSL}${HB_GL}${HB_LM}`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {if(kW.y<-.05)discard;if(hp.w>.5&&kW.y>hp.y-.4){vec3 a=hp.xyz-cameraPosition;float l=length(a);a/=l;vec3 b=kW-cameraPosition;float u=dot(b,a);if(u<l-.35&&u>.1){float r=length(b-a*u)*l/u;if(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>=smoothstep(1.05,2.3,r))discard;}}
    vec3 N=normalize(cross(dFdx(kW),dFdy(kW)));if(dot(N,cameraPosition-kW)<0.)N=-N;vec2 q=abs(N.x)>abs(N.z)?vec2(kW.z,kW.y):vec2(kW.x,kW.y);if(N.y>.72)q=kW.xz;vec3 n1=texture2D(nz,q*.045).rgb,n2=texture2D(nz,q*.21).rgb,n3=texture2D(nz,q*.75).rgb;
    /* 地層 */float ly=fract(kW.y*1.15+n1.r*1.6+kW.x*.05);vec3 c=mix(vec3(.105,.105,.165),vec3(.185,.175,.255),n1.g*.7+n2.r*.4);c*=.76+.36*smoothstep(.0,.16,ly)*(1.-.35*smoothstep(.6,1.,ly));c*=.84+.32*n3.r;c=mix(c,vec3(.10,.15,.19),smoothstep(.55,.75,n1.b)*.5);c*=mix(.40,1.45,smoothstep(-.35,1.,dot(N,normalize(vec3(.42,.72,.50)))));c*=mix(.45,1.,smoothstep(.0,.55,kW.y));
    vec4 lm=hbLm(kW.xz);vec3 L=lm.rgb*lm.rgb*2.;float nr=smoothstep(.0,.5,lm.a);/* 上の 面は 闇に とける */float hi=smoothstep(.9,3.2,kW.y);c*=mix(1.,.16,hi*smoothstep(.35,.8,N.y))*mix(.42,1.,max(nr,1.-smoothstep(.4,2.2,kW.y)));
    /* 岩の 中の 水晶の すじ */vec2 vq=q*.30+n1.gb*.5;vec3 vc=twCell(vq,.95);float vn=(1.-smoothstep(.010,.040,vc.x))*smoothstep(.50,.62,n1.r)*(1.-smoothstep(1.4,3.4,kW.y));
    float fy=exp(-max(kW.y,0.)*.42);kE+=c*L*2.1*fy+(L*.5+vec3(.02,.06,.09))*vn*.8;vec3 R=hbRing(kW.xz,t),G=hbGlow(kW.xz,t);kE+=R*(c*2.2+vn*1.2)*fy+G*(c*.9+vn*1.5)*fy;
    diffuseColor.rgb*=c;}`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=kE;');};return hbRockC[k]=m;}
const hbRockG=()=>{const K=new PK(108);K.rock(1.08,1.05,1.08,0,0,0,{k:'stone',c:0xffffff,j:0,ry:0,flat:false});const g=K.geo();if(g.deleteAttribute)g.deleteAttribute('color');return g;};
function hbRocks(mp,W){const isF=(x,z,m)=>W.some(a=>inA(a,x,z,m||0)),P=[],rs=(()=>{let r=4177;return(a,b)=>{r=(r*16807)%2147483647;return a+(b-a)*r/2147483647;};})();
  for(let z=3;z>=-118;z-=1.35)for(let x=-39;x<=39;x+=1.35){if(x<-21&&x>-31&&z<-109)continue;/* とびらの まわりは shounon.js */const X=x+rs(-0.4,0.4),Z=z+rs(-0.4,0.4);if(isF(X,Z,0.55))continue;
    /* 手前（カメラがわ）の 岩は 低く して、主人公を かくさない */let fr=0;for(const k of[1,2,3,4.2,5.4])if(isF(X,Z-k,0.2)){fr=k;break;}
    if(fr){if(!isF(X,Z,1.5))continue;const r=rs(0.50,0.85);if(isF(X,Z,r*0.8))continue;P.push([X,-0.08,Z,r,rs(0.36,0.56)]);continue;}
    if(isF(X,Z,1.7)){let r=rs(0.95,1.35);while(isF(X,Z,r*0.78)&&r>0.6)r-=0.08;P.push([X,rs(-0.15,0.1),Z,r,rs(1.0,1.8)*(r<0.8?0.7:1)]);}
    else if(isF(X,Z,3.1)&&rs(0,1)<0.62)P.push([X,rs(-0.2,0.4),Z,rs(1.3,2.0),rs(1.7,2.9)]);}
  const im=new THREE.InstancedMesh(hbRockG(),hbRockM(1),P.length),o=new THREE.Object3D();P.forEach((q,i)=>{o.position.set(q[0],q[1],q[2]);o.rotation.set(rs(-0.2,0.2),rs(0,6.28),rs(-0.2,0.2));o.scale.set(q[3],q[4],q[3]);o.updateMatrix();im.setMatrixAt(i,o.matrix);});im.castShadow=false;im.receiveShadow=true;im.frustumCulled=false;im.name='hbRock';mp.hbRn=P.length;mp.g.add(im);return im;}

/* ---------- 地底の 湖：床に 本当の くぼみを 作り、底に 光る 水晶を しずめる。水面は うすい 1まい ---------- */
const HB_DEEP=2.7;function hbLake(mp,e,L,lm){
  /* くぼみ */{const n=48,m=14,P=[],I=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=i/n*6.283,u=j/m,k=1.10*(1-u),y=-HB_DEEP*Math.pow(Math.min(1,u*2.1),0.75)-0.10+(j>3?Math.sin((i%n)*2.7+j*1.9)*0.16*(1-u):0);P.push(e[0]+Math.cos(a)*e[2]*k,y,e[1]+Math.sin(a)*(e[3]*k+(1-u)*0.4));}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;I.push(a,a+1,b,b,a+1,b+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const f=new THREE.Mesh(g,kmMat({transparent:false,depthWrite:true,side:THREE.DoubleSide,uniforms:HB_U(),vertexShader:'varying vec3 w;varying float d;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vec4 v=viewMatrix*p;d=-v.z;gl_Position=projectionMatrix*v;}',
     fragmentShader:`uniform float t;uniform sampler2D nz;varying vec3 w;varying float d;${TW_GLSL}${HB_GL}${HB_LM}void main(){vec2 p=w.xz;vec3 n2=texture2D(nz,p*.17).rgb;vec3 a=twCell((p+n2.rg*.6)*.8,.95);float dp=clamp(-w.y/${HB_DEEP.toFixed(1)},0.,1.);vec3 c=mix(vec3(.075,.10,.16),vec3(.030,.050,.105),dp)*(.7+.5*twH(a.yz))*mix(.72,1.,smoothstep(.0,.16,a.x));c*=mix(1.,.50,dp);vec4 lm=hbLm(p);vec3 L=lm.rgb*lm.rgb*2.;c+=c*L*4.2+L*.030;
      /* 水の 光の あみ */vec3 u=texture2D(nz,p*.09+t*.012).rgb,v=texture2D(nz,p*.11-t*.014+.4).rgb;float ca=1.-smoothstep(0.,.11,abs(u.r-v.g)+abs(u.b-v.b)*.35);c+=(vec3(.02,.06,.11)+L*.16)*ca*(1.-dp*.4);c+=hbGlow(p,t)*(.10+c);gl_FragColor=linearToOutputTexel(vec4(kmFog(c,d),1.));}`}));f.castShadow=f.receiveShadow=false;f.raycast=()=>{};f.name='hbBowl';mp.g.add(f);}
  /* 底の 水晶（いちばん 高い 先が 水面の 少し 下） */{const Q=[];[[-9.6,-61.6,1.15],[-5.4,-63.4,0.9],[-11.4,-55.0,0.95],[-6.2,-53.6,1.05],[-3.4,-55.4,0.7],[4.6,-62.6,1.2],[9.8,-60.6,1.05],[6.4,-56.6,1.3],[11.6,-56.4,0.9],[3.8,-53.2,0.85],[-3.0,-60.8,0.8],[8.6,-53.2,0.75],[13.0,-58.8,0.7],[-13.0,-58.0,0.75],[-8.4,-58.4,0.6],[1.9,-59.4,0.6],[7.2,-64.2,0.7],[-2.6,-51.2,0.6]].forEach(([x,z,s],i)=>{const c=i%4===2?HB_COL.vio:i%4===1?HB_COL.teal:0x3ab0ff,A=[];hbCluster(A,x,z,s*1.12,c,i+91,{n:9,c2:i%4===2?0x5aa0ff:HB_COL.aqua});A.forEach(q=>{q[1]=-HB_DEEP-0.1;Q.push(q);});lm.push([x,z,3.4*s,c,0.85]);});hbCrystals(mp,Q,{base:1.15});}
  const m=kmMat({transparent:true,depthWrite:false,uniforms:Object.assign({lk:{value:new THREE.Vector4(...e)}},HB_U()),vertexShader:'varying vec3 w;varying float d;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vec4 v=viewMatrix*p;d=-v.z;gl_Position=projectionMatrix*v;}',
   fragmentShader:`uniform float t;uniform sampler2D nz;uniform vec4 lk;varying vec3 w;varying float d;${HB_GL}${HB_LM}
   void main(){vec2 p=w.xz;vec3 n1=texture2D(nz,p*.055+t*.006).rgb,n2=texture2D(nz,p*.075-t*.008+.4).rgb,n0=texture2D(nz,p*.031).rgb;float dd=(1.-length((p-lk.xy)/lk.zw))*lk.w+(n0.g-.5)*.9;if(dd<-.02)discard;vec3 V=normalize(cameraPosition-w);vec2 rf=(n1.rg-n2.gr);
    vec3 L=hbLm(p+rf*2.).rgb;L=L*L*2.;float dp=smoothstep(.0,4.,dd);vec3 c=mix(vec3(.012,.075,.120),vec3(.006,.050,.125),dp);float al=mix(.26,.40,dp);
    float ln=1.-smoothstep(0.,.050,abs(n1.r-n2.g)+abs(n1.b-n2.b)*.30);c+=vec3(.35,.80,1.)*ln*.30;al+=ln*.22;
    /* 岸の 光と さざなみ */float ed=1.-smoothstep(.0,.13,abs(dd-.07-.05*sin(t*1.1+n0.r*20.))),e2=1.-smoothstep(.0,.06,abs(dd-.55-.10*sin(t*.8+n1.r*9.)));c+=vec3(.30,.85,1.)*(ed*.55+e2*.10);al=max(al,ed*.8);
    /* 天井の 光の きらめき */vec3 N=normalize(vec3(rf.x*1.6+(texture2D(nz,p*.7+t*.03).r-.5)*.5,1.,rf.y*1.6+(texture2D(nz,p*.7-t*.03).g-.5)*.5)),H=normalize(V+normalize(vec3(.25,.8,-.5)));float sp=pow(max(dot(N,H),0.),420.)*.55;c+=vec3(.75,.92,1.)*sp;al=max(al,sp);
    vec3 R=hbRing(p+rf*.9,t);c+=R*.9;al=clamp(al+max(R.r,max(R.g,R.b))*.8,0.,.96);
    gl_FragColor=linearToOutputTexel(vec4(kmFog(c/max(al,.3)*.62,d),al));}`});
  const f=mk(new THREE.PlaneGeometry(e[2]*2+3,e[3]*2+3),m,e[0],0.0,e[1],mp.g,false);f.rotation.x=-Math.PI/2;f.renderOrder=2;f.castShadow=f.receiveShadow=false;f.raycast=()=>{};f.name='hbLake';return f;}

/* ---------- 天井の すきまから さす 光（ふちが ぼける） ---------- */
function hbShafts(mp,L){const m=kmMat({side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{},vertexShader:'varying vec3 w,n;varying float y,d;void main(){y=uv.y;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=mat3(modelMatrix)*normal;vec4 v=viewMatrix*p;d=-v.z;gl_Position=projectionMatrix*v;}',
   fragmentShader:'uniform float t;uniform sampler2D nz;varying vec3 w,n;varying float y,d;void main(){vec3 V=normalize(cameraPosition-w);vec3 N=normalize(n);float k=pow(abs(dot(N,V)),3.);float s=texture2D(nz,vec2(atan(N.x,N.z)*.35,y*.12+t*.006)).r;k*=smoothstep(.30,.75,s)*smoothstep(0.,.22,y)*(1.-smoothstep(.55,1.,y))*smoothstep(3.,8.,d);gl_FragColor=vec4(vec3(.42,.66,1.)*k*.34,1.);}'});
  L.forEach(([x,z])=>{const c=mk(new THREE.CylinderGeometry(0.8,2.2,10,24,1,true),m,x+0.5,5,z,mp.g,false);c.rotation.z=0.10;c.renderOrder=7;c.castShadow=c.receiveShadow=false;c.raycast=()=>{};});}

/* ---------- ひびき石：音叉の 形。まん中の 水晶が 鳴ると 光り、足もとの 輪が 残り時間を 見せる ---------- */
function hbEchoStone(mp,x,z){const G0=new THREE.Group();G0.position.set(x,0,z);mp.g.add(G0);pkPut(G0,'hbEcho',K=>{const c=0x8e8cb0,o={k:'stone',c,b:0.03};K.lathe([[0.86,0],[0.84,0.16],[0.70,0.18],[0.68,0.34],[0.50,0.40],[0,0.42]],8,0,0,0,{k:'stone',c:0x74729a,b:0});K.box(0.86,0.34,0.36,0,0.56,0,o);[-1,1].forEach(s=>{K.box(0.24,1.30,0.32,s*0.36,1.32,0,Object.assign({rz:-s*0.05},o));K.box(0.30,0.22,0.38,s*0.40,2.02,0,{k:'stone',c:0xa6a4c8,b:0.04});[0.95,1.25,1.55].forEach(y=>K.box(0.02,0.05,0.34,s*0.232,y,0,{k:'gold',c:0xc8a860,b:0}));});K.lathe([[0.60,0.165],[0.60,0.19],[0.56,0.19]],24,0,0,0,{k:'gold',c:0xc8a860,b:0});},0,0,0);
  const sm=M(0x8ad8ff,{emissive:0x4ab8ff,emissiveIntensity:0,flatShading:true,roughness:0.25}),co=mk(new THREE.OctahedronGeometry(0.20,0),sm,0,1.34,0.02,G0,false);co.scale.y=2.5;
  const U={k:{value:0},on:{value:0}},r=mk(new THREE.PlaneGeometry(4.2,4.2),kmMat({uniforms:U,vertexShader:'varying vec2 u;varying float d;void main(){u=(uv-.5)*4.2;vec4 v=modelViewMatrix*vec4(position,1.);d=-v.z;gl_Position=projectionMatrix*v;}',
   fragmentShader:'uniform float t,k,on;varying vec2 u;varying float d;void main(){float r=length(u),a=fract(atan(u.x,u.y)/6.28318+.5);/* 12この しるし */float sg=abs(fract(a*12.)-.5);float bar=smoothstep(.06,.10,sg)*0.+step(sg,.40)*(1.-smoothstep(.07,.10,abs(r-1.52)));float li=step(a,k);float th=1.-smoothstep(.012,.035,min(abs(r-1.32),abs(r-1.72)));vec3 c=mix(vec3(.10,.22,.34),vec3(.45,.95,1.),li)*(li>.5?1.1+.2*sin(t*5.):.55);float al=max(bar*mix(.55,1.,li),th*(.35+.4*on));if(al<.01)discard;gl_FragColor=linearToOutputTexel(vec4(kmFog(c,d),al*.92));}'}),0,0.03,0,G0,false);r.rotation.x=-Math.PI/2;r.renderOrder=3;r.castShadow=r.receiveShadow=false;r.raycast=()=>{};
  return{m:sm,co,ring:U};}

/* ---------- 紫の 水晶の かべ ---------- */
function hbWall(par,x,z){const L=[],c=[0x9a62ff,0xb47aff,0x7a5aff,0xd49aff];let r=911;const rn=(a,b)=>{r=(r*16807)%2147483647;return a+(b-a)*r/2147483647;};
  for(let i=0;i<30;i++){const u=i/29,X=-3.3+u*6.6+rn(-0.1,0.1),row=i%3,Z=[0.35,-0.15,-0.6][row]+rn(-0.12,0.12),h=[1.2,2.3,2.9][row]*rn(0.75,1.12)*(1-0.22*Math.abs(X)/3.3);L.push([x+X,-0.15,z+Z,rn(0.24,0.40)*(row?1.1:0.9),h,rn(0,6.28),rn(0,0.24),c[(rn(0,4))|0],X*rn(0.5,1.3)+rn(-0.6,0.6),rn(2.2,4.6),rn(0.4,3.4)*(i%2?1:-1)]);}
  return hbCrystals({g:par},L,{base:0.55});}
const HB_BIG=[[-7,-3,1.0],[7,-12,1.25],[30,-22,1.3],[-30,-30,1.2],[-26,-46,1.35],[26,-50,1.2],[-24,-70,1.4],[28,-62,1.3],[12,-92,1.1],[-12,-98,1.0],[30,-110,1.2],[-30,-104,1.0]],HB_SCALE=[72,74,76,79,81,84,86,88,91,93,67,69];
const hbZone=z=>z>-36?[HB_COL.aqua,0x9ae8ff]:z>-82?[HB_COL.aqua,HB_COL.vio]:[HB_COL.ice,0xe8e4ff];

/* ---------- ぜんぶを ならべる（buildCave から） ---------- */
function hbBuild(mp,W,rub){const L=[],lm=[];mp.hbW=W;mp.hemiC=0xb8c4ff;hbFloor(mp,rub,[0,-58,16,9]);hbLake(mp,[0,-58,16,9],L,lm);
  /* 大きな 水晶：調べると 音が 出る（12この 高さの ちがう 音） */HB_BIG.forEach(([x,z,s],i)=>{const c=hbZone(z);hbCluster(L,x,z,s*1.3,c[0],i+3,{n:9,c2:c[1]});mp.circles.push([x,z,0.62]);lm.push([x,z,3.6*s,c[0],0.62]);
    mp.inter.push({x,z,fz:z,r:1.25,hb:i,act:()=>{hbPulse(x,z,0.8,c[0]);hbTone(HB_SCALE[i],0.075,5);}});});
  /* 壁ぎわの 小さな 水晶 */const isF=(x,z,m)=>W.some(a=>inA(a,x,z,m||0)),near=(x,z,r)=>mp.circles.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]+r);let sd=57;const rn=(a,b)=>{sd=(sd*16807)%2147483647;return a+(b-a)*sd/2147483647;},put=[];
  for(let z=-1;z>-114;z-=1.1)for(let x=-35;x<=35;x+=1.1){const X=x+rn(-0.4,0.4),Z=z+rn(-0.4,0.4);if(isF(X,Z,0.10)||!isF(X,Z,0.62)||(X<-20&&X>-32&&Z<-108.6))continue;if(put.some(q=>Math.hypot(q[0]-X,q[1]-Z)<2.7)||near(X,Z,1.1)||Math.abs(X)<2.6&&(Z>-1.4||Z<-112||Math.abs(Z+79)<2))continue;const fr=[1,2,3].some(k=>isF(X,Z-k,0)),c=hbZone(Z),s=fr?rn(0.26,0.36):rn(0.42,0.85);put.push([X,Z]);hbCluster(L,X,Z,s,rn(0,1)<0.62?c[0]:c[1],put.length+40,{n:fr?4:5,c2:c[1]});lm.push([X,Z,1.2+s*1.6,c[0],0.22+s*0.30]);}
  mp.hbCry=hbCrystals(mp,L);const SH=[[3,-10],[24,-26],[-24,-25],[-12,-50],[14,-66],[-3,-95],[26,-107]];hbShafts(mp,SH);SH.forEach(([x,z])=>lm.push([x-0.3,z,2.6,0x9ab8ff,0.34]));
  /* 湖の 光は 岸へ */for(let i=0;i<22;i++){const a=i/22*6.283;lm.push([Math.cos(a)*16.2,-58+Math.sin(a)*9.2,3.4,0x2ac8f0,0.30]);}lm.push([0,-79,3.4,HB_COL.vio,G.flags.caveWall?0:0.55]);mp.hbLm=lm;hbRocks(mp,W);
  twFlakes(mp,{n:70,cols:[0x6adcff,0x9a8cff,0x7affe8,0xd0e0ff],kind:2,s:0.13,v:-0.22,w:[0.05,0.02]});
  mp.hbHl=new THREE.PointLight(0x7ad0ff,0,9,1.6);mp.g.add(mp.hbHl);
  /* 飾りつけと 外の 岩が できた あと：光の 地図を 焼いて、岩に 洞窟の 材質を はる */mp.dressTown=f=>{f();try{(mp.scn||[]).forEach(q=>{if(q[2]==='mush')lm.push([q[0],q[1],1.9,0x7ae0ff,0.30]);});const old=HB.L.value;HB.L.value=hbLightMap(lm,W);if(old)old.dispose();if(typeof bioG!=='undefined'&&bioG)bioG.traverse(o=>{if(o.isMesh&&o.material===TERRA_R){o.material=hbRockM();o.receiveShadow=false;const A=o.geometry.attributes.position;for(let i=0;i<A.count;i++){const X=A.getX(i),Z=A.getZ(i);if(isF(X,Z,1.25))A.setY(i,-0.5);else if(isF(X,Z,2.4))A.setY(i,A.getY(i)*0.7);}A.needsUpdate=true;}});}catch(e){console.warn('洞窟の 光',e);}};
  let dn=2,air=0;const col=[HB_COL.aqua,HB_COL.teal,HB_COL.vio];
  mp.hbTick=(dt,t)=>{twTick(mp);const p=player.grp.position,st=player.st;
    /* しずく */dn-=dt;if(dn<0){dn=rnd(2.6,5.2);const a=rnd(0,6.28),r=rnd(3,9),x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r-2;if(isF(x,z)){hbPulse(x,z,0.20,col[rnd(0,3)|0]);if(G.mode==='field')hbTone(rnd(0,1)<0.5?96:91,0.010,3);}}
    /* 着地 */const hgt=(st.y||0)-groundAt(p.x,p.z);if(hgt>0.35)air=1;else if(air&&hgt<0.05){air=0;hbPulse(p.x,p.z,0.32,HB_COL.aqua);if(G.mode==='field')hbTone(79,0.018,2);}
    /* 主人公の 明かり：近くの 水晶と、通りすぎる 輪の 光 */let b=1e9,q=null;for(const o of HB_BIG){const d=(o[0]-p.x)**2+(o[1]-p.z)**2;if(d<b){b=d;q=o;}}b=Math.sqrt(b);let k=Math.max(0,1-b/7)*0.75;const T=LK.time.value;HB.P.forEach(o=>{const a=T-o.z-Math.hypot(p.x-o.x,p.z-o.y)/HB_V;if(a>0&&a<2)k+=o.w*0.9*Math.exp(-a*2.2);});const l=mp.hbHl;l.intensity+=(Math.min(1.5,k)-l.intensity)*Math.min(1,dt*9);const u=b<7?0.55:0;l.position.set(p.x+(q[0]-p.x)*u,1.9,p.z+(q[1]-p.z)*u+(b<7?0:0.6));};}
/* 3つ 鳴った：光が 北へ 集まり、かべが くだける */
async function hbShatter(mp,g,stones){const m=mp.hbWall;G.camAt=[0,1.2,-74.5];stones.forEach(([x,z],i)=>setTimeout(()=>{hbPulse(x,z,1.1,[HB_COL.aqua,HB_COL.teal,HB_COL.vio][i]);hbTone([72,76,79][i],0.08,5);},i*260));await wait(2300);hbPulse(0,-79,1.4,0xb48aff);hbTone(84,0.10,6);hbTone(91,0.05,4);sfx('get');if(m)await tween(1.7,k=>{m.hbBr.value=k;});g.visible=false;await wait(500);}
