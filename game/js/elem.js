// elem.js：技の「ほのお・水・葉・いなずま」などを、ひと目で それと 分かる 形で 描く 部品（2026-12-27）
// ・絵：game/fx/*.webp（tools/fxbake で 作る）。明るさだけの 絵を、ここで タイプの 色（こい色 → その色 → 明るい色 → 白）に する
// ・いままでの 部品（sp・impact・bolt・pillar・boom・smoke・slash など）を、この 絵を 使う 描き方に 入れ替える。だから 全部の 技が いっぺんに 変わる
// ・技の あいだは 背景を 少し 暗くして 目立たせる。攻撃する 側の 体も 動かす
// くらべる とき：?oldfx を つけると 前の 描き方に なる

/* ---------- 色：[こい色, その色, 明るい色, まん中] ---------- */
const EL_OLD=new URLSearchParams(location.search).has('oldfx');
const elLin=h=>new THREE.Color(h).convertSRGBToLinear();
const elMk=(l,m,h,w,a,hex)=>({l:elLin(l),m:elLin(m),h:elLin(h),w:elLin(w==null?0xffffff:w),a:a==null?1:a,hex:m,hi:h});
const EPAL={
  fire:elMk(0x7a1000,0xff4e00,0xffb414,0xfff3b8,.86),water:elMk(0x0a3a96,0x1c86ee,0x92dcff,0xffffff,1),grass:elMk(0x14560e,0x46b826,0xb6f26a,0xfbffe0,1),elec:elMk(0x8a2c00,0xffae00,0xffe628,0xfffdd8,1),
  ice:elMk(0x1f6ec8,0x72ccff,0xd2f3ff,0xffffff,1),poison:elMk(0x3a0860,0x9a2cd8,0xdc92ff,0xfff0ff,1),ghost:elMk(0x180640,0x5b2ad0,0xae92ff,0xf4eeff,.95),dark:elMk(0x07030c,0x3a1050,0xd02a60,0xffd8e4,1),
  psychic:elMk(0x86105e,0xff44a4,0xffaade,0xffffff,.92),dragon:elMk(0x160878,0x5238ff,0x50dcff,0xf2ffff,.88),flying:elMk(0x2c6aa8,0x74c4f0,0xd4f4ff,0xffffff,.95),fighting:elMk(0x861e00,0xff7010,0xffd050,0xffffff,.95),
  bug:elMk(0x365400,0x94c81a,0xe6fa7a,0xffffff,1),rock:elMk(0x43352a,0x94795a,0xd6c09a,0xfff6e4,1),normal:elMk(0x90602a,0xffc860,0xfff0b8,0xffffff,.95),
  dust:elMk(0x6a563e,0xb49c78,0xe2d2b4,0xfffaf0,1),ash:elMk(0x15110f,0x4a413c,0x857a72,0xb8aea6,1),snow:elMk(0x86b4dc,0xd4ecfc,0xf6fdff,0xffffff,1),white:elMk(0x7888a8,0xd4deee,0xffffff,0xffffff,.95),
  bfire:elMk(0x0a1c90,0x2a78ff,0x8ae8ff,0xffffff,.86),petal:elMk(0xb02a70,0xff7cb8,0xffc8e4,0xffffff,1),blood:elMk(0x3a0008,0xe01830,0xff8a90,0xffffff,1)};
/* 好きな 色から 4つの 色を 作る（うすい 色は こくする） */
const elPC=new Map();
let elOv=null;/* 当たる 色を 技ごとに 変える とき（ひすい など） */
function elPal(c){if(c&&c.m)return c;if(typeof c==='string')return elOv&&elOv.t===c?elOv.p:EPAL[c]||EPAL.normal;const k=c&&c.isColor?c.getHex():(c==null?0xffffff:c);let p=elPC.get(k);if(p)return p;const q=new THREE.Color(k),s={};q.getHSL(s);const mk=(h,a,l)=>new THREE.Color().setHSL((h+1)%1,a,l).getHex();
  if(s.s<.10||s.l>.955){const l=s.l;p=l>.8?EPAL.white:elMk(mk(s.h,s.s,l*.30),mk(s.h,s.s,l*.85),mk(s.h,s.s,Math.min(.92,l*1.35+.1)),mk(s.h,s.s*.5,Math.min(1,l*1.5+.25)));}
  else if(s.s<.42&&s.l<.62)p=elMk(mk(s.h,s.s,s.l*.38),mk(s.h,s.s,s.l),mk(s.h,s.s,Math.min(.86,s.l*1.5)),mk(s.h,s.s*.5,Math.min(.96,s.l*1.5+.2)));
  else{const l=Math.min(.55,Math.max(.40,s.l*.78));p=elMk(mk(s.h-.02,.92,l*.38),mk(s.h,Math.max(.85,s.s),l),mk(s.h+(s.h<.18?.05:0),.96,.76),0xffffff,.93);}
  if(elPC.size>200)elPC.clear();elPC.set(k,p);return p;}

/* ---------- 絵：どれも 横8×たて4 に 分かれている ---------- */
const ELT={ok:false,n:0,t:{}};
const BIT={drop:0,ball:1,foam:2,streak:3,leaf:4,blade:5,leaf2:6,petal:7,bubble:8,flake:9,ice:10,rock:11,glint:12,hit:13,zap:14,cres:15,claw:16,feather:17,flower:18,heart:19,note:20,ring:21,line:22,wisp:23,scale:24,web:25,sand:26,crack:27,arrow:28,star:29,smear:30,eye:31};
const ELQ=[];/* 32コマぶんの 四角（コマを 変えるときは 形だけ 取りかえる：絵を 送り直さない） */
function elUV(i){const x=i%8,y=i>>3,e=.0035;return [x/8+e,1-(y+1)/4+e*2,(x+1)/8-e,1-y/4-e*2];}
for(let i=0;i<32;i++){const [a,b,c,d]=elUV(i),ib=new THREE.InterleavedBuffer(new Float32Array([-.5,-.5,0,a,b,.5,-.5,0,c,b,.5,.5,0,c,d,-.5,.5,0,a,d]),5),g=new THREE.BufferGeometry();g.setIndex([0,1,2,0,2,3]);g.setAttribute('position',new THREE.InterleavedBufferAttribute(ib,3,0,false));g.setAttribute('uv',new THREE.InterleavedBufferAttribute(ib,2,3,false));ELQ.push(g);}
function elLoad(){if(EL_OLD||ELT.n)return;const L=new THREE.TextureLoader(),ks=['flame','boom','smoke','splash','bits'];ELT.n=ks.length;let left=ks.length;ks.forEach(k=>{const t=L.load('fx/'+k+'.webp'+(typeof DATA_V==='string'?DATA_V:''),()=>{if(!--left)ELT.ok=true;},undefined,()=>console.warn('技の 絵が 読めない（前の 描き方で 出す）',k));t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;ELT.t[k]=t;});}
elLoad();
/* バトルの はじめ（画面が かくれている あいだ）に、絵と シェーダーを 先に 用意する。技の とちゅうで 止まらない */
function elWarm(){if(!ELT.ok||ELT.warm)return;ELT.warm=true;const g=new THREE.Group(),rt=new THREE.WebGLRenderTarget(8,8),n=B.parts.length,tb=[];rt.texture.encoding=R.outputEncoding;const old=R.getRenderTarget(),au=R.shadowMap.autoUpdate;
  try{for(const k in ELT.t){const s=elSprite();s.material.map=ELT.t[k];s.geometry=ELQ[0];g.add(s);}g.add(new THREE.Mesh(elPlane('leaf'),elMeshMat('leaf','grass')),elBoltMesh(V(0,0,0),V(1,0,0),'elec',.1));for(const k of ['fire','water','beam','wind','pillar']){const t=elTube({from:V(0,0,0),to:V(1,0,0),r:()=>.1,kind:k,pal:'fire',seg:2,rad:3});tb.push(t);g.add(t.mesh);}
    if(typeof kWaveMesh==='function'){const w=kWaveMesh(1,1),q=kSea(V(0,0,0),1);tb.push(w,q);g.add(w.mesh,q.mesh);}elSlash(V(0,0,0),{});g.add(B.parts[B.parts.length-1].o);B.parts.length=n;g.traverse(o=>o.frustumCulled=false);battleScene.add(g);R.shadowMap.autoUpdate=false;R.setRenderTarget(rt);R.render(battleScene,bcam);}catch(e){console.warn('技の 絵の 準備',e);}
  R.setRenderTarget(old);R.shadowMap.autoUpdate=au;battleScene.remove(g);tb.forEach(t=>t.rm());rt.dispose();}

/* ---------- 色を つける シェーダー ---------- */
const EL_FV='uniform vec3 eL,eM,eH,eW;uniform float eD,eA;\n';
const EL_FR='vec3 elRamp(float v){vec3 c=mix(eL,eM,smoothstep(.10,.42,v));c=mix(c,eH,smoothstep(.42,.74,v));return mix(c,eW,smoothstep(.78,.98,v));}\n';
/* eD＝1：消えるとき、うすくなるのでは なく 端から 燃えつきる */
const EL_MAP='#include <map_fragment>\n{vec4 et=texture2D(map,vUv);float ev=et.r,ea=et.a;if(eD>.5){ev-=(1.-opacity)*.80;ea*=smoothstep(.0,.13,ev);}else ea*=opacity;diffuseColor=vec4(elRamp(ev),ea);}';
const elEnd=f=>{const e=f.lastIndexOf('}');return f.slice(0,e)+'gl_FragColor=vec4(gl_FragColor.rgb*gl_FragColor.a,gl_FragColor.a*eA);}';};
function elPatch(m,key){m.userData.u={eL:{value:new THREE.Color()},eM:{value:new THREE.Color()},eH:{value:new THREE.Color()},eW:{value:new THREE.Color()},eD:{value:0},eA:{value:1}};m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;m.fog=false;m.customProgramCacheKey=()=>'el-'+key;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.userData.u);let f=s.fragmentShader.replace('#include <map_fragment>',EL_MAP);s.fragmentShader=EL_FV+EL_FR+elEnd(f);};return m;}
function elTint(m,p){const u=m.userData.u;u.eL.value.copy(p.l);u.eM.value.copy(p.m);u.eH.value.copy(p.h);u.eW.value.copy(p.w);u.eA.value=p.a;}
/* 使い終わった 粒は 取っておいて また 使う（作り直さないので 軽い） */
const elPool=[];
function elSprite(){const s=elPool.pop();if(s)return s;const q=new THREE.Sprite(elPatch(new THREE.SpriteMaterial({map:ELT.t.bits,color:0xffffff,transparent:true,depthWrite:false}),'sp'));return q;}
const elEndP=p=>{if(elPool.length<160)elPool.push(p.o);else p.o.material.dispose();};
/* 画面での 向き（速度 v の 向き。上が 0） */
const _ea=new THREE.Vector3(),_eb=new THREE.Vector3();
function elAng(pos,v){_ea.copy(pos).project(bcam);_eb.copy(pos).addScaledVector(v,.05/Math.max(.2,v.length())*v.length()).project(bcam);return Math.atan2(_eb.y-_ea.y,(_eb.x-_ea.x)*(bcam.aspect||1))-Math.PI/2;}
/* 粒の 数の 調整。tw＝tween の 中（毎コマ 呼ばれる）、ok＝この コマで 出して よい、od＝いま 粒が 画面 何枚ぶん 重なっているか */
const ELG={tw:false,ok:true,acc:1,od:0,max:9};const elDummy=new THREE.Sprite(new THREE.SpriteMaterial());
function elGate(dt){ELG.acc+=dt*62;ELG.ok=ELG.acc>=1;if(ELG.ok)ELG.acc=Math.min(1,ELG.acc-1);if(!B.on||!B.parts.length){ELG.od=0;return;}let s=0;const c=bcam.position,tf=Math.tan(bcam.fov*Math.PI/360),q=4*tf*tf*(bcam.aspect||1);for(const p of B.parts)if(p.el&&p.o.visible){const d=p.o.position.distanceToSquared(c);s+=Math.min(1,p.o.scale.x*p.o.scale.y/(q*Math.max(.3,d)));}ELG.od=s;ELG.max=(typeof POST!=='undefined'&&!POST.on)?4.5:9;}
/* 粒 1つ。k＝絵の 名前（flame・boom・smoke・splash・BIT の 名前）、p＝色、s0→s1 大きさ、ax・ay 横・たての 倍率、dir＝動く 向きに 向ける、rs 回る 速さ、fw＝カメラの ほうへ 寄せる、dis＝燃えつきて 消える、hold＝消えはじめる ところ */
function elSp(o){if(!ELT.ok)return elDummy;/* 絵が まだ 読めていない（黒い 四角を 出さない） */if(ELG.tw&&!ELG.ok&&!o.now)return elDummy;if(ELG.od>ELG.max&&!o.now&&Math.random()<Math.min(.85,(ELG.od-ELG.max)/ELG.max+.3))return elDummy;const sh=o.k in ELT.t&&o.k!=='bits',s=elSprite(),m=s.material,p=elPal(o.p);m.map=sh?ELT.t[o.k]:ELT.t.bits;elTint(m,p);if(o.a!=null)m.userData.u.eA.value=o.a;m.userData.u.eD.value=o.dis?1:0;const loop=o.k==='flame',f0=loop?Math.random()*32:0;s.geometry=ELQ[sh?Math.floor(f0):(BIT[o.k]||0)];
  s.position.copy(o.pos);if(o.fw&&B.lastPos){_ea.copy(B.lastPos).sub(o.pos);const L=_ea.length()||1;s.position.addScaledVector(_ea,Math.min(o.fw,L*.35)/L);}
  const v=o.vel||V(0,0,0),s0=o.s0==null?.4:o.s0,s1=o.s1==null?s0:o.s1,ax=o.ax||1,ay=o.ay||1;m.rotation=o.rot==null?0:o.rot;if(o.dir)m.rotation=elAng(s.position,v)+(o.rot||0);m.opacity=0;s.renderOrder=o.ro||0;s.scale.set(s0*ax,s0*ay,1);s.visible=true;battleScene.add(s);
  const P={o:s,el:1,v,life:o.life||.5,max:o.life||.5,s0,s1,g:o.g||0,drag:o.drag||0,end:elEndP,fn:(P,k,bdt)=>{const e=o.pop?ezo(Math.min(1,k*(o.pop===true?2.2:o.pop))):k,z=s0+(s1-s0)*e;s.scale.set(z*ax,z*ay,1);
    if(sh)s.geometry=ELQ[loop?Math.floor(f0+(P.max-P.life)*(o.fps||26))&31:Math.min(31,Math.floor((o.f0||0)+k*(32-(o.f0||0))))];
    const hd=o.hold==null?(o.dis?.30:.55):o.hold;m.opacity=(o.op==null?1:o.op)*(k<.05&&!o.now?k/.05:k<hd?1:Math.max(0,1-(k-hd)/(1-hd)));if(!o.fw&&B.lastPos){const q=s.position.distanceTo(B.lastPos)-Math.max(s.scale.x,s.scale.y)*.35;if(q<1.5)m.opacity*=Math.max(0,Math.min(1,(q-.35)/1.15));if(q<2.2&&ELG.od>ELG.max*1.6)m.opacity=0;}s.visible=m.opacity>.012;if(o.dir)m.rotation=elAng(s.position,P.v)+(o.rot||0);else if(o.rs)m.rotation+=o.rs*bdt;if(o.jit){P.jt=(P.jt||0)+bdt;if(P.jt>.05){P.jt=0;m.rotation=Math.random()*6.28;s.scale.multiplyScalar(.7+Math.random()*.6);}}if(o.each)o.each(P,k);}};
  B.parts.push(P);return s;}

/* ---------- 板（葉・花びら・羽根など。空中で くるくる 回る） ---------- */
const elPlaneG={};
function elPlane(bit){let g=elPlaneG[bit];if(!g){g=new THREE.PlaneGeometry(1,1);const [a,b,c,d]=elUV(BIT[bit]);g.setAttribute('uv',new THREE.Float32BufferAttribute([a,d,c,d,a,b,c,b],2));g.dispose=()=>{};/* みんなで 使うので すてない */elPlaneG[bit]=g;}return g;}
function elMeshMat(bit,pal){const m=elPatch(new THREE.MeshBasicMaterial({map:ELT.t.bits,transparent:true,depthWrite:false,side:THREE.DoubleSide}),'mesh');elTint(m,elPal(pal));m.userData.u.eA.value=1;if(!ELT.ok)m.visible=false;return m;}
function elCard(bit,pal,size,ax){const m=new THREE.Mesh(elPlane(bit),elMeshMat(bit,pal));m.scale.set((size||.3)*(ax||1),size||.3,1);const g=new THREE.Group();g.add(m);/* 外側を 1倍に しておく（meshP などが scale を 書きかえても 大きさが 残る） */Object.defineProperty(g,'material',{get:()=>m.material});g.geometry=m.geometry;return g;}

/* ---------- 流れる 筒（ほのおの 息・水の ほうすい・光線・風） ----------
   path(k) か from→to に そって 筒を 作り、模様を 流す。head まで のびて、tail から 消える */
const ELU={t:{value:0}};
const EL_TV=`attribute vec3 aC;varying vec2 u;varying vec3 vN,vW;uniform float t,head,tail,wob,len;uniform sampler2D nz;void main(){u=uv;vec3 r=position-aC;float v=uv.y;float nn=texture2D(nz,vec2(uv.x*.5+.1,v*len*.16-t*1.3)).g-.5;float tp=smoothstep(0.,.10,head-v)*smoothstep(-.02,.07,v-tail);vec3 p=aC+r*(1.+nn*wob)*mix(.12,1.,tp);vec4 w=modelViewMatrix*vec4(p,1.);vN=normalMatrix*normalize(r);vW=-w.xyz;gl_Position=projectionMatrix*w;}`;
const EL_TK={
  fire:'float a1=texture2D(nz,vec2(u.x,u.y*len*.20-t*2.6)).r,a2=texture2D(nz,vec2(u.x*2.+.3,u.y*len*.42-t*3.9)).g;float ev=f*.82+(a1-.5)*1.35+(a2-.5)*.85+.06-u.y*.10;float ea=smoothstep(.05,.17,ev);',
  water:'float a1=texture2D(nz,vec2(u.x*1.,u.y*len*.10-t*1.9)).r,a2=texture2D(nz,vec2(u.x*3.+.4,u.y*len*.16-t*2.7)).g;float ev=.16+.34*f+smoothstep(.54,.66,a1)*.30+smoothstep(.60,.70,a2)*.55+pow(1.-f,2.5)*.30;float ea=smoothstep(.02,.10,f+.05);',
  beam:'float a1=texture2D(nz,vec2(u.x,u.y*len*.12-t*3.2)).r;float ev=.10+pow(f,1.6)*1.05+(a1-.5)*.35;float ea=smoothstep(.02,.34,f);',
  wind:'float a1=texture2D(nz,vec2(u.x*1.+u.y*.8,u.y*len*.05-t*1.2)).r,a2=texture2D(nz,vec2(u.x*2.+u.y*1.4+.5,u.y*len*.09-t*2.1)).b;float st=smoothstep(.54,.64,a1)*.75+smoothstep(.60,.70,a2)*.5;float ev=.30+st*.48;float ea=clamp(st*.9+pow(1.-f,3.)*.30,0.,1.)*.85;',
  pillar:'float a1=texture2D(nz,vec2(u.x*2.,u.y*len*.10-t*1.6)).r,a2=texture2D(nz,vec2(u.x*5.+.3,u.y*len*.05-t*2.6)).g;float ev=.34+.40*smoothstep(.45,.70,a2)+.35*smoothstep(.55,.70,a1)+(1.-u.y)*.18;float ea=(.30+.70*smoothstep(.48,.64,a2*.6+a1*.4))*pow(1.-u.y,1.15)*smoothstep(0.,.35,1.-pow(1.-f,2.)+.15);'};
function elFlow(kind,pal){const p=elPal(pal);return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:kind==='wind'||kind==='pillar'?THREE.DoubleSide:THREE.FrontSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{t:ELU.t,nz:LK.noise,head:{value:1},tail:{value:-.1},wob:{value:kind==='fire'?1.1:kind==='water'?.55:.25},len:{value:4},op:{value:1},eL:{value:p.l},eM:{value:p.m},eH:{value:p.h},eW:{value:p.w},eD:{value:0},eA:{value:p.a}},vertexShader:EL_TV,
  fragmentShader:'varying vec2 u;varying vec3 vN,vW;uniform float t,head,tail,len,op;uniform sampler2D nz;'+EL_FV+EL_FR+'void main(){if(u.y>head||u.y<tail)discard;float f=abs(dot(normalize(vN),normalize(vW)));'+EL_TK[kind]+'ea*=op;gl_FragColor=vec4(elRamp(ev),ea);\n#include <encodings_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*gl_FragColor.a,gl_FragColor.a*eA);}'});}
function elTube(o){const N=o.seg||22,M=o.rad||12,P=[],C=[],U=[],I=[],pa=o.path||(k=>o.from.clone().lerp(o.to,k)),pts=[];for(let i=0;i<=N;i++)pts.push(pa(i/N));let len=0;for(let i=1;i<=N;i++)len+=pts[i].distanceTo(pts[i-1]);const up=V(0,1,0),t=V(0,0,0),a=V(0,0,0),b=V(0,0,0),up2=V(1,0,0);
  for(let i=0;i<=N;i++){t.copy(pts[Math.min(N,i+1)]).sub(pts[Math.max(0,i-1)]).normalize();a.crossVectors(t,Math.abs(t.y)>.92?up2:up).normalize();b.crossVectors(a,t).normalize();const r=o.r(i/N);for(let j=0;j<=M;j++){const an=j/M*6.2832,ca=Math.cos(an)*r,sa=Math.sin(an)*r;P.push(pts[i].x+a.x*ca+b.x*sa,pts[i].y+a.y*ca+b.y*sa,pts[i].z+a.z*ca+b.z*sa);C.push(pts[i].x,pts[i].y,pts[i].z);U.push(j/M,i/N);if(i<N&&j<M){const q=i*(M+1)+j;I.push(q,q+1,q+M+1,q+1,q+M+2,q+M+1);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aC',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);const mt=elFlow(o.kind||'beam',o.pal);mt.uniforms.len.value=Math.max(1,len);if(o.wob!=null)mt.uniforms.wob.value=o.wob;const m=new THREE.Mesh(g,mt);m.frustumCulled=false;m.renderOrder=o.ro||0;battleScene.add(m);
  return {mesh:m,u:mt.uniforms,at:pa,len,rm(){battleScene.remove(m);g.dispose();mt.dispose();}};}
/* のびて → 当たって → 消える までを ひとまとめに。each(k,今の先頭) */
async function elJet(o){const j=elTube(o);j.u.head.value=0;try{await tween(o.grow||.2,k=>{j.u.head.value=k*1.02;if(o.each)o.each(k,j.at(Math.min(1,k)),0);});if(o.onHit)o.onHit();await tween(o.hold||.45,k=>{j.u.head.value=1.02;if(o.each)o.each(k,j.at(1),1);});await tween(o.fade||.2,k=>{j.u.tail.value=-.1+k*1.15;j.u.op.value=1-k*k*.6;});}finally{j.rm();}}

/* ---------- いなずま（太い 帯。まわりに こい ふち、まん中は 白） ---------- */
const elBM={};
function elBoltMat(pal){const p=elPal(pal),k=p.hex;if(elBM[k])return elBM[k];const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{eL:{value:p.l},eM:{value:p.m},eH:{value:p.h},eW:{value:p.w},eD:{value:0},eA:{value:.95}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 u;'+EL_FV+EL_FR+'void main(){float x=abs(u.x);float ev=x<.15?1.:mix(.80,.40,smoothstep(.15,.54,x));float ea=x<.50?1.:pow(1.-(x-.50)/.50,1.6)*.72;ev=x<.50?ev:mix(.42,.20,smoothstep(.5,.9,x));gl_FragColor=vec4(elRamp(ev),ea);\n#include <encodings_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*gl_FragColor.a,gl_FragColor.a*eA);}'});m.dispose=()=>{};elBM[k]=m;return m;}
function elBoltGeo(a,b,w,amp,br){const P=[],U=[],I=[],cam=B.lastPos&&B.lastPos.lengthSq()>0?B.lastPos:bcam.position,L=a.distanceTo(b);
  const strip=(pts,w0,w1)=>{const n=pts.length;let q0=P.length/3;for(let i=0;i<n;i++){const t=pts[Math.min(n-1,i+1)].clone().sub(pts[Math.max(0,i-1)]).normalize(),s=t.cross(cam.clone().sub(pts[i])).normalize().multiplyScalar((w0+(w1-w0)*i/(n-1)));P.push(pts[i].x-s.x,pts[i].y-s.y,pts[i].z-s.z,pts[i].x+s.x,pts[i].y+s.y,pts[i].z+s.z);U.push(-1,i/n,1,i/n);if(i<n-1){const q=q0+i*2;I.push(q,q+1,q+2,q+1,q+3,q+2);}}};
  const jag=(a,b,n,am)=>{const L=[a.clone()];for(let i=1;i<n;i++){const q=a.clone().lerp(b,(i+rnd(-.25,.25))/n);q.x+=rnd(-am,am);q.y+=rnd(-am,am)*.6;q.z+=rnd(-am,am);L.push(q);}L.push(b.clone());return L;};
  const n=Math.max(4,Math.min(11,Math.round(L*2.2))),am=amp==null?Math.min(.34,L*.075):amp,m=jag(a,b,n,am);strip(m,w,w*.55);
  for(let i=0;i<(br==null?2:br);i++){const s=m[1+Math.floor(Math.random()*(n-1))],e=s.clone().addScaledVector(b.clone().sub(a),rnd(.12,.26)).add(V(rnd(-1,1),rnd(-.5,.5),rnd(-1,1)).multiplyScalar(L*.13));strip(jag(s,e,3,am*.5),w*.5,w*.1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g;}
function elBoltMesh(a,b,pal,w,amp,br){const m=new THREE.Mesh(elBoltGeo(a,b,w||.12,amp,br),elBoltMat(pal));m.frustumCulled=false;m.renderOrder=2;return m;}
/* 光っている あいだ、形を 何度も 変える */
function elBolt(a,b,o={}){if(ELG.tw&&!ELG.ok)return null;const m=elBoltMesh(a,b,o.p||'elec',o.w,o.amp,o.br);battleScene.add(m);let jt=0;const L=o.life||.2;B.parts.push({o:m,v:V(0,0,0),life:L,max:L,g:0,drag:0,fn:(p,k,bdt)=>{jt+=bdt;if(jt>.045){jt=0;m.geometry.dispose();m.geometry=elBoltGeo(a,b,(o.w||.12)*(1-k*.5)*rnd(.7,1.15),o.amp,o.br);}m.visible=k<.75||Math.random()<.5;},end:()=>m.geometry.dispose()});return m;}
/* 体の まわりを はう 電気 */
function elArcs(m,n,o={}){const h=Math.max(.8,monH(m)),r=o.r||.55;for(let i=0;i<n;i++){const a=rnd(0,6.28),b=a+rnd(.7,1.9),y=rnd(.1,h);elBolt(m.position.clone().add(V(Math.cos(a)*r,y,Math.sin(a)*r)),m.position.clone().add(V(Math.cos(b)*r,Math.max(.05,y+rnd(-.5,.5)),Math.sin(b)*r)),{p:o.p,w:o.w||.055,life:rnd(.08,.18),br:1,amp:.12});}}

/* ---------- 斬った あと（三日月の 帯が すばやく 走る） ---------- */
function elSlash(pos,o={}){const r=o.r||.9,A=o.arc||2.5,N=20,P=[],U=[],I=[],w=(o.w||.24)*r;for(let i=0;i<=N;i++){const v=i/N,a=-A/2+A*v,t=Math.pow(Math.sin(v*Math.PI),.8)*w,q=r-t*.75,R2=r+t*.25;P.push(Math.cos(a)*q,Math.sin(a)*q,0,Math.cos(a)*R2,Math.sin(a)*R2,0);U.push(0,v,1,v);if(i<N){const j=i*2;I.push(j,j+1,j+2,j+1,j+3,j+2);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);const p=elPal(o.p||'white');const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{h:{value:0},tl:{value:-.3},eL:{value:p.l},eM:{value:p.m},eH:{value:p.h},eW:{value:p.w},eD:{value:0},eA:{value:.95}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 u;uniform float h,tl;'+EL_FV+EL_FR+'void main(){if(u.y>h)discard;float b=smoothstep(tl,tl+.35,u.y);float ev=.16+.95*pow(u.x,1.3)*mix(.6,1.,b);float ea=smoothstep(.0,.22,u.x)*b;gl_FragColor=vec4(elRamp(ev),ea);\n#include <encodings_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*gl_FragColor.a,gl_FragColor.a*eA);}'}));
  m.position.copy(pos);m.renderOrder=3;const c=B.lastPos&&B.lastPos.lengthSq()>0?B.lastPos:bcam.position;m.lookAt(c);m.rotateX(rnd(-.35,.35));m.rotateY(rnd(-.35,.35));m.rotateZ(o.rot==null?rnd(0,6.28):o.rot);if(o.fw!==0)m.position.addScaledVector(c.clone().sub(pos).normalize(),o.fw||.35);battleScene.add(m);const L=o.life||.34,s=o.grow||1.15;
  B.parts.push({o:m,v:V(0,0,0),life:L,max:L,g:0,drag:0,fn:(q,k)=>{m.material.uniforms.h.value=Math.min(1.01,k*3.4);m.material.uniforms.tl.value=-.35+Math.max(0,k-.18)*1.75;m.scale.setScalar(1+(s-1)*k);},end:()=>{g.dispose();m.material.dispose();}});return m;}

/* ---------- 地面に 広がる 衝撃の 輪・ひび ---------- */
function elGround(pos,bit,pal,s0,s1,life,o={}){const m=new THREE.Mesh(elPlane(bit),elMeshMat(bit,pal));m.rotation.x=-Math.PI/2;m.rotation.z=rnd(0,6.28);m.position.copy(pos);m.position.y=pos.y+(o.y||.06);m.scale.setScalar(s0);m.renderOrder=o.ro||-1;battleScene.add(m);const op=o.op==null?1:o.op;if(o.a!=null)m.material.userData.u.eA.value=o.a;
  B.parts.push({o:m,v:V(0,0,0),life,max:life,g:0,drag:0,fn:(p,k)=>{m.scale.setScalar(s0+(s1-s0)*(o.lin?k:ezo(k)));m.material.opacity=op*(k<(o.hold||.35)?1:1-(k-(o.hold||.35))/(1-(o.hold||.35)));},end:()=>m.material.dispose()});return m;}

/* ---------- 背景を 暗くする ---------- */
const ELD={k:0,tg:0,b:null};
function elDim(v){ELD.tg=EL_OLD?0:v;}
function elDimReset(){ELD.k=ELD.tg=0;ELD.b=null;battleSky.material.uniforms.dm.value=1;}/* 場所を 変えたとき（光が 元の 値に なったあと） */
/* 演出の カメラが 大きな モンスターの 体の 中に 入ったら、その あいだだけ 消す */
function elClear(m){if(!m)return;const h=m.userData.hh||1,p=bcam.position,q=m.elAct;const dx=p.x-m.position.x,dz=p.z-m.position.z,on=!EL_OLD&&B.cam.w>.05&&h>1.2&&p.y<m.position.y+h*1.05&&dx*dx+dz*dz<Math.pow(.22+h*.42,2);if(on||q&&q.hide){elRig(m).hide=on;}}
function elFrame(dt){elClear(B.pm);elClear(B.em);ELU.t.value+=dt*(typeof bspd==='function'?bspd():1);const d=ELD.tg-ELD.k;if(Math.abs(d)<.004&&ELD.k===ELD.tg)return;if(!ELD.b){ELD.b={s:bLights.sun.intensity,h:bLights.hemi.intensity,f:battleScene.fog?battleScene.fog.color.clone():null};}
  ELD.k=Math.abs(d)<.012?ELD.tg:ELD.k+d*(1-Math.exp(-(d>0?11:6)*dt));const k=ELD.k,b=ELD.b;bLights.sun.intensity=b.s*(1-k);bLights.hemi.intensity=b.h*(1-k*.88);if(b.f&&battleScene.fog)battleScene.fog.color.copy(b.f).multiplyScalar(1-k*.9);battleSky.material.uniforms.dm.value=1-k*.88;if(k===0)ELD.b=null;}

/* ---------- 体の 動き（いまの 位置や 向きに 重ねる。ほかの 動きと ぶつからない） ---------- */
const _am=new THREE.Matrix4(),_aq=new THREE.Quaternion(),_ae=new THREE.Euler(),_ap=new THREE.Vector3(),_as=new THREE.Vector3();
function elRig(m){if(!m.elAct){m.elAct={x:0,y:0,z:0,rx:0,ry:0,rz:0,s:0,w:1};m.updateMatrix=function(){THREE.Object3D.prototype.updateMatrix.call(this);const q=this.elAct;if(q&&q.hide){this.matrix.scale(_as.set(.001,.001,.001));return;}if(!q||!q.w)return;const w=q.w;if(!(q.x||q.y||q.z||q.rx||q.ry||q.rz||q.s))return;_am.compose(_ap.set(q.x*w,q.y*w,q.z*w),_aq.setFromEuler(_ae.set(q.rx*w,q.ry*w,q.rz*w)),_as.set(1-q.s*w*.55,1+q.s*w,1-q.s*w*.55));this.matrix.multiply(_am);};}return m.elAct;}
/* 攻撃する 側：ためて（のけぞる・しゃがむ）→ 放つ（前へ つき出す）→ もどる。突進する 技では、体が 動いた ぶんだけ 弱める */
const EL_ACT={fire:'breath',water:'breath',ice:'breath',dragon:'breath',poison:'breath',flying:'flap',rock:'stomp',fighting:'stomp',grass:'spin',bug:'shake',elec:'burst',normal:'burst',psychic:'float',ghost:'float',dark:'float'};
function elBody(c,mv){const m=c.aM,q=elRig(m),o=m.position.clone(),st={rel:false,done:false};if(q.busy)return st;q.busy=true;const kind=mv.p>0?(EL_ACT[mv.t]||'burst'):(mv.self||mv.heal?'power':'glare');const h=Math.max(.8,monH(m)),k0=Math.min(1,1.3/h);/* 大きい 体は ひかえめに */
  const run=async()=>{const set=(f)=>k=>{q.w=Math.max(0,1-m.position.distanceTo(o)/.35);f(k);};
    try{
      if(kind==='power'){await tween(.28,set(k=>{q.s=-.16*ez(k);}));await tween(.22,set(k=>{q.s=-.16+.30*ezo(k);q.y=.10*Math.sin(k*Math.PI);}));await tween(.5,set(k=>{q.s=.14*(1-k)+Math.sin(k*50)*.018*(1-k);q.rz=Math.sin(k*46)*.02*(1-k);}));}
      else if(kind==='glare'){await tween(.35,set(k=>{q.rx=.16*k0*ez(k);q.z=.16*ez(k);q.s=.05*k;}));await tween(.7,set(k=>{q.rz=Math.sin(k*34)*.016;}));await tween(.3,set(k=>{q.rx=.16*k0*(1-k);q.z=.16*(1-k);q.s=.05*(1-k);}));}
      else{let t=0;/* ため：放つ 合図（カメラが 相手へ 移る）まで */
        await tween(.30,set(k=>{const e=ez(k);if(kind==='float'){q.y=.22*e;q.rx=-.10*e*k0;}else if(kind==='stomp'){q.s=-.18*e;}else if(kind==='spin'){q.s=-.10*e;q.ry=-.5*e;}else if(kind==='flap'){q.y=.26*e;q.rx=-.22*e*k0;}else{q.rx=-.26*e*k0;q.z=-.14*e;q.s=.05*e;}}));const b={y:q.y,rx:q.rx,s:q.s,z:q.z,ry:q.ry};
        while(!st.rel&&!st.done&&t<1.5){t+=.1;await tween(.1,set(()=>{q.rz=(Math.random()-.5)*.035;q.x=(Math.random()-.5)*.02;}));}q.rz=q.x=0;
        await tween(.09,set(k=>{const e=ezo(k);q.rx=b.rx+(.26*k0-b.rx)*e;q.z=b.z+(.20-b.z)*e;q.y=b.y*(1-e);q.s=b.s+(-.05-b.s)*e;q.ry=kind==='spin'?b.ry+(6.283-b.ry)*e:0;}));if(kind==='spin')q.ry=0;if(kind==='stomp'){B.shake=Math.max(B.shake||0,.12);}
        await tween(.30,set(k=>{q.x=Math.sin(k*60)*.022*(1-k);}));q.x=0;await tween(.28,set(k=>{const e=1-ez(k);q.rx=.26*k0*e;q.z=.20*e;q.s=-.05*e;}));}
    }catch(e){}q.x=q.y=q.z=q.rx=q.ry=q.rz=q.s=0;q.w=1;q.busy=false;st.done=true;};run();return st;}
/* 受ける 側：のけぞって つぶれ、ぷるっと もどる */
function elHurt(m,pw){const q=elRig(m);const id=q.hid=(q.hid||0)+1;const A=.30*Math.min(1.5,pw)*Math.min(1,1.4/Math.max(.8,monH(m)));q.w=1;tween(.62,k=>{if(q.hid!==id)return;const d=Math.exp(-k*4.2);q.rx=-A*d*Math.cos(k*11);q.s=-.20*d*Math.cos(k*15)*Math.min(1.3,pw);if(k>=1)q.rx=q.s=0;});}

/* ---------- 音：タイプごとの「ボッ」「ザバッ」「バチッ」（作った 音だけ） ---------- */
function elSnd(t,pw){if(EL_OLD||!AC||muted||audioPageHidden)return;const n=AC.currentTime,v=Math.min(1,.55+.3*(pw||1)),q=(d,l,a,ty,f,to,Q)=>impactNoise(n+d,l,a*v,{type:ty,from:f,to,q:Q||.7});try{
  if(t==='fire'||t==='dragon'){q(0,.55,.34,'lowpass',260,1500);q(.05,.42,.20,'bandpass',900,260,.6);}
  else if(t==='water'){q(0,.38,.30,'bandpass',420,2400,.5);q(.12,.50,.24,'highpass',2600,900);}
  else if(t==='grass'||t==='flying'||t==='bug'){q(0,.20,.26,'bandpass',1500,5200,.9);q(.09,.22,.22,'bandpass',5600,1900,.9);}
  else if(t==='elec'){for(let i=0;i<5;i++)q(i*.045+Math.random()*.02,.03,.55,'highpass',2400,5200);q(0,.34,.26,'lowpass',500,90);note(38,n,.22,'sawtooth',.05);}
  else if(t==='ice'){[91,96,103].forEach((m,i)=>note(m,n+i*.045,.22,'triangle',.045));q(0,.16,.22,'highpass',5200,8200);}
  else if(t==='rock'||t==='fighting'||t==='normal'){q(0,.26,.46,'lowpass',420,60);}
  else if(t==='poison'){for(let i=0;i<3;i++)q(i*.09,.09,.26,'bandpass',300+i*160,900+i*260,3);}
  else{note(45,n,.5,'sine',.07);q(0,.5,.14,'bandpass',380,140,1.4);}}catch(e){}}

/* ---------- 当たった とき：タイプごとの はっきりした 形 ---------- */
const elDirs=(n,f)=>{for(let i=0;i<n;i++)f(i/n*6.2832+rnd(-.2,.2),i);};
const EL_HIT={
  fire:(p,g,m,w,h)=>{elSp({k:'boom',p:'fire',pos:p,life:.62,s0:1.5*w,s1:2.1*w,pop:1,fw:.7,rot:rnd(0,6.28),hold:.9,now:1});for(let i=0;i<9;i++){const a=rnd(0,6.28),r=rnd(.2,.62);elSp({k:'flame',p:'fire',pos:g.clone().add(V(Math.cos(a)*r,rnd(.15,h*.5),Math.sin(a)*r)),vel:V(Math.cos(a)*.5,rnd(.8,1.9),Math.sin(a)*.5),life:rnd(.5,.95),s0:rnd(.5,.8)*w,s1:.35,dis:1,fw:.35});}},
  water:(p,g,m,w,h)=>{elSp({k:'splash',p:'water',pos:g.clone().add(V(0,.95*w,0)),life:.85,s0:2.3*w,s1:2.7*w,fw:.55,hold:.95,now:1});elSp({k:'splash',p:'water',pos:p,life:.6,s0:1.5*w,s1:1.8*w,fw:.75,rot:rnd(-.9,.9),hold:.95,now:1});elDirs(12,a=>elSp({k:'drop',p:'water',pos:p.clone(),vel:V(Math.cos(a)*rnd(1.4,3.4),rnd(1.8,4.6),Math.sin(a)*rnd(1.4,3.4)),g:-10,life:rnd(.5,.85),s0:rnd(.12,.24),dir:1,rot:Math.PI,fw:.3}));elGround(g,'ring','water',.4,3.2*w,.6);},
  grass:(p,g,m,w)=>{elSlash(p,{p:'grass',r:.95*w,rot:.6});setTimeout(()=>elSlash(p,{p:'grass',r:.95*w,rot:-2.2}),70);elDirs(13,(a,i)=>elSp({k:i%3?'leaf':'blade',p:'grass',pos:p.clone().add(V(Math.cos(a)*.35,rnd(-.3,.4),Math.sin(a)*.35)),vel:V(Math.cos(a)*rnd(2.2,4.6),rnd(.8,3.4),Math.sin(a)*rnd(2.2,4.6)),g:-3.4,drag:1.6,life:rnd(.7,1.15),s0:rnd(.24,.40),s1:.2,rot:rnd(0,6),rs:rnd(-9,9),fw:.35,hold:.7}));},
  elec:(p,g,m,w,h)=>{elDirs(5,a=>elBolt(p.clone(),p.clone().add(V(Math.cos(a)*1.25*w,Math.sin(a*1.7)*.8*w,Math.sin(a)*1.25*w)),{w:.085*w,life:.24,br:1}));for(let i=0;i<5;i++)setTimeout(()=>{if(B.on)elArcs(m,3);},60+i*85);elDirs(6,a=>elSp({k:'zap',p:'elec',pos:p.clone(),vel:V(Math.cos(a)*3,Math.sin(a)*2.4+.8,rnd(-1,1)),drag:3,life:.42,s0:.42,s1:.25,rot:rnd(-1,1),fw:.5}));},
  ice:(p,g,m,w,h)=>{for(let i=0;i<8;i++){const a=i/8*6.28,c=elIce(rnd(.16,.28)*w);c.position.copy(g).add(V(Math.cos(a)*.6,0,Math.sin(a)*.6));c.rotation.set(Math.sin(a)*.45,0,-Math.cos(a)*.45);elGrow(c,.95,rnd(.8,1.3)*w,g.y);}elDirs(12,a=>elSp({k:Math.random()<.5?'ice':'flake',p:'ice',pos:p.clone(),vel:V(Math.cos(a)*rnd(1.4,3),rnd(.6,3),Math.sin(a)*rnd(1.4,3)),g:-5,life:rnd(.5,.9),s0:rnd(.16,.32),rot:rnd(0,6),rs:rnd(-7,7),fw:.4}));elSp({k:'smoke',p:'snow',pos:g.clone().add(V(0,.35,0)),life:.8,s0:1.2,s1:2.2*w,op:.55,fw:.3});},
  rock:(p,g,m,w)=>{elDirs(3,a=>elSp({k:'smoke',p:'dust',pos:g.clone().add(V(Math.cos(a)*.45,.3,Math.sin(a)*.45)),vel:V(Math.cos(a)*.8,.35,Math.sin(a)*.8),life:.95,s0:1,s1:1.7*w,fw:.25,rot:rnd(-1,1),op:.95}));elDirs(11,a=>elSp({k:'rock',p:'rock',pos:p.clone(),vel:V(Math.cos(a)*rnd(1.6,3.6),rnd(1.6,4.4),Math.sin(a)*rnd(1.6,3.6)),g:-12,life:rnd(.55,.85),s0:rnd(.14,.34),rot:rnd(0,6),rs:rnd(-12,12),fw:.4}));elGround(g,'crack','ash',.8,2.3*w,1.5,{op:.85,hold:.6});},
  poison:(p,g,m,w,h)=>{elSp({k:'splash',p:'poison',pos:g.clone().add(V(0,.8*w,0)),life:.8,s0:2*w,s1:2.3*w,fw:.55,hold:.95,now:1});elDirs(9,a=>elSp({k:'bubble',p:'poison',pos:g.clone().add(V(Math.cos(a)*.6,rnd(.05,.4),Math.sin(a)*.6)),vel:V(rnd(-.2,.2),rnd(.7,1.6),rnd(-.2,.2)),life:rnd(.6,1.1),s0:.08,s1:rnd(.2,.42),fw:.4,hold:.85}));},
  ghost:(p,g,m,w,h)=>{elDirs(6,(a,i)=>elSp({k:'wisp',p:'ghost',pos:p.clone().add(V(Math.cos(a)*.5,rnd(-.3,.3),Math.sin(a)*.5)),vel:V(Math.cos(a)*.8,rnd(.8,1.7),Math.sin(a)*.8),life:rnd(.7,1.05),s0:.25,s1:rnd(.45,.75)*w,pop:1,fw:.45}));elSp({k:'boom',p:'ghost',pos:p,life:.6,s0:1.3*w,s1:1.8*w,fw:.6,rot:rnd(0,6),hold:.9,now:1});},
  dark:(p,g,m,w)=>{elSp({k:'claw',p:'dark',pos:p,life:.34,s0:1.3*w,s1:1.9*w,fw:.75,rot:rnd(-.5,.3),now:1});elDirs(8,a=>elSp({k:'flame',p:'dark',pos:g.clone().add(V(Math.cos(a)*.5,rnd(.15,.7),Math.sin(a)*.5)),vel:V(Math.cos(a)*.5,rnd(.9,1.8),Math.sin(a)*.5),life:rnd(.5,.85),s0:rnd(.5,.85)*w,s1:.4,dis:1,fw:.35}));},
  psychic:(p,g,m,w)=>{for(let i=0;i<3;i++)setTimeout(()=>elSp({k:'ring',p:i%2?0xa050ff:'psychic',pos:p,life:.45,s0:.3,s1:(1.9+i*.5)*w,fw:.5,now:1}),i*80);elDirs(9,a=>elSp({k:'glint',p:'psychic',pos:p.clone(),vel:V(Math.cos(a)*2,Math.sin(a)*2,rnd(-1,1)),drag:2.5,life:.6,s0:.5,s1:.12,fw:.4,rs:3}));},
  dragon:(p,g,m,w,h)=>{elSp({k:'boom',p:'dragon',pos:p,life:.62,s0:1.6*w,s1:2.2*w,fw:.7,rot:rnd(0,6.28),hold:.9,now:1});elDirs(9,a=>elSp({k:'flame',p:'dragon',pos:g.clone().add(V(Math.cos(a)*.5,rnd(.2,h*.5),Math.sin(a)*.5)),vel:V(Math.cos(a)*.7,rnd(1,2.2),Math.sin(a)*.7),life:rnd(.5,.9),s0:rnd(.5,.9)*w,s1:.35,dis:1,fw:.35}));},
  flying:(p,g,m,w)=>{for(let i=0;i<3;i++)setTimeout(()=>elSlash(p,{p:'flying',r:rnd(.8,1.1)*w,w:.32}),i*65);elDirs(7,a=>elSp({k:'feather',p:'white',pos:p.clone(),vel:V(Math.cos(a)*rnd(1.2,2.6),rnd(.6,2.2),Math.sin(a)*rnd(1.2,2.6)),g:-1.6,drag:1.8,life:rnd(.8,1.3),s0:rnd(.26,.40),rot:rnd(0,6),rs:rnd(-5,5),fw:.35}));elDirs(5,a=>elSp({k:'smear',p:'flying',pos:p.clone().add(V(Math.cos(a)*.6,rnd(-.3,.4),Math.sin(a)*.6)),vel:V(-Math.sin(a)*3.4,.5,Math.cos(a)*3.4),life:.4,s0:.7,s1:1.2,dir:1,rot:Math.PI/2,fw:.3}));},
  fighting:(p,g,m,w)=>{elSp({k:'hit',p:'fighting',pos:p,life:.26,s0:.9*w,s1:1.95*w,pop:2.6,fw:.8,rot:rnd(0,6),now:1,hold:.65});setTimeout(()=>elSp({k:'hit',p:'elec',pos:p.clone().add(V(rnd(-.25,.25),rnd(-.1,.3),0)),life:.22,s0:.6*w,s1:1.6*w,pop:2.6,fw:.85,rot:rnd(0,6),now:1,hold:.65}),80);elSp({k:'smoke',p:'dust',pos:g.clone().add(V(0,.25,0)),life:.7,s0:1,s1:1.9*w,op:.8,fw:.15});},
  bug:(p,g,m,w)=>{elSp({k:'hit',p:'bug',pos:p,life:.26,s0:.8*w,s1:1.6*w,pop:2.6,fw:.75,rot:rnd(0,6),now:1,hold:.6});elDirs(9,(a,i)=>elSp({k:i%2?'glint':'blade',p:'bug',pos:p.clone(),vel:V(Math.cos(a)*rnd(1.6,3),rnd(.5,2.4),Math.sin(a)*rnd(1.6,3)),g:-3,drag:1.5,life:rnd(.5,.8),s0:rnd(.2,.36),s1:.1,rs:rnd(-8,8),fw:.35}));},
  normal:(p,g,m,w)=>{elSp({k:'hit',p:'normal',pos:p,life:.26,s0:.8*w,s1:1.65*w,pop:2.6,fw:.75,rot:rnd(0,6),now:1,hold:.6});elDirs(6,a=>elSp({k:'star',p:'normal',pos:p.clone(),vel:V(Math.cos(a)*rnd(1.6,2.8),rnd(1,3),Math.sin(a)*rnd(1.6,2.8)),g:-6,life:rnd(.5,.75),s0:rnd(.2,.34),rs:rnd(-8,8),fw:.4}));elSp({k:'smoke',p:'dust',pos:g.clone().add(V(0,.2,0)),life:.65,s0:.8,s1:1.7*w,op:.75,fw:.1});}};
/* 地面から のびて、しばらく して 割れる（氷の とげ など） */
function elGrow(o,life,sy,gy){const s=o.scale.clone();o.scale.set(s.x,.01,s.z);battleScene.add(o);B.parts.push({o,v:V(0,0,0),life,max:life,g:0,drag:0,fn:(p,k)=>{const e=k<.2?ezo(k/.2):k>.75?1-(k-.75)/.25:1;o.scale.set(s.x*(.6+.4*e),Math.max(.01,s.y*sy*e),s.z*(.6+.4*e));if(B.lastPos){const dx=o.position.x-B.lastPos.x,dz=o.position.z-B.lastPos.z;o.visible=dx*dx+dz*dz>(o.userData.near||.8);const W=o.userData.clear;if(W){/* カメラと モンスターの あいだに 立つ 木は ひっこむ */let hit=false;for(const m of W){const ex=m.position.x-B.lastPos.x,ez=m.position.z-B.lastPos.z,L=ex*ex+ez*ez||1,u=(dx*ex+dz*ez)/L;if(u>0&&u<.97&&Math.hypot(dx-ex*u,dz-ez*u)<(o.userData.wide||.9)){hit=true;break;}}const q=o.userData.q==null?1:o.userData.q,nq=o.userData.q=hit?Math.max(0,q-.14):Math.min(1,q+.06);if(nq<.03)o.visible=false;else if(nq<1)o.scale.multiplyScalar(nq);}}},end:()=>o.traverse(q=>{if(q.isMesh){q.geometry.dispose();q.material.dispose();}})});return o;}
/* 氷の 結晶（面ごとに 明るさが 変わる 六角の 柱。根もとが 下） */
function elIce(r,h){const g=new THREE.CylinderGeometry(0,r*.42,(h||1)*.42,6,1),g2=new THREE.CylinderGeometry(r*.42,r*.34,(h||1)*.58,6,1);g.translate(0,(h||1)*.79,0);g2.translate(0,(h||1)*.29,0);const mt=fxStd({color:0xbfeaff,emissive:0x3aa0e8,emissiveIntensity:.55,transparent:true,opacity:.94,roughness:.08,metalness:.1,flatShading:true});const G=new THREE.Group();G.add(new THREE.Mesh(g,mt),new THREE.Mesh(g2,mt));G.children.forEach(m=>m.castShadow=true);return G;}

/* 岩：ふぞろいな 角（同じ 形が ならばない） */
function elRock(s,col){const g=new THREE.IcosahedronGeometry(s,1),p=g.attributes.position,sx=rnd(.8,1.25),sy=rnd(.72,1.05),sz=rnd(.8,1.2),q=rnd(0,99);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=Math.sin(Math.round(x/s*50)*12.9+Math.round(y/s*50)*78.2+Math.round(z/s*50)*37.7+q)*43758.5,k=.80+.38*(h-Math.floor(h));p.setXYZ(i,x*k*sx,y*k*sy,z*k*sz);}g.computeVertexNormals();const m=new THREE.Mesh(g,fxStd({color:col||0x8a7c6a,roughness:.95,flatShading:true}));m.castShadow=true;return m;}

/* ---------- いままでの 部品を 入れ替える ---------- */
const elType=()=>B.fxT||'normal';/* 技の あいだだけ タイプが 入る */
/* 色が その タイプの 色に 近ければ、タイプの 色の 組を 使う（うすい 黄色の 炎 → 赤・オレンジ・黄 の 炎） */
const EL_HUE={fire:[-.04,.17],water:[.48,.68],grass:[.18,.45],elec:[.10,.19],ice:[.46,.64],poison:[.70,.88],ghost:[.64,.86],dark:[.72,1.02],psychic:[.80,.99],dragon:[.52,.78],bug:[.13,.33],fighting:[-.03,.16],normal:[.06,.18],rock:[.05,.14],flying:[.35,.62]};
function elHue(c){const s={};(c&&c.isColor?c:new THREE.Color(c==null?0xffffff:c)).getHSL(s);return s;}
function elPalT(c,t){t=t||elType();const s=elHue(c),r=EL_HUE[t];if(t!=='fire'&&t!=='fighting'&&t!=='normal'&&t!=='elec'&&s.s>.8&&s.l<.75&&(s.h>.965||s.h<.125))return s.h>.965||s.h<.03?EPAL.blood:EPAL.fire;if(r&&s.s>.18&&((s.h>=r[0]&&s.h<=r[1])||(s.h-1>=r[0]&&s.h-1<=r[1])||(s.h+1<=r[1])))return EPAL[t];return elPal(c);}
if(!EL_OLD){
  const _spE=sp,_impE=impact,_fmE=flashMon,_sfE=scrFlash;
  /* 光の 粒 → タイプの 形。raw:1 なら そのまま */
  sp=function(o){if(!ELT.ok||o.raw||!B.fxT)return _spE(o);const t=B.fxT,tex=o.tex||'glow',s=elHue(o.color),sz=Math.max(o.s0==null?.3:o.s0,o.s1==null?0:o.s1),spd=o.vel?o.vel.length():0,life=o.life||.6,w=s.l>.93||s.s<.12;const E=q=>elSp(Object.assign({pos:o.pos,vel:o.vel,g:o.g,drag:o.drag,life},q));
    if(tex==='ring')return E({k:'ring',p:elPalT(o.color),s0:o.s0,s1:o.s1,op:Math.min(1,(o.op==null?1:o.op)*1.1),now:1,hold:.3});
    if(tex==='star')return sz>1.4?E({k:'glint',p:w?'white':elPalT(o.color),s0:o.s0*1.3,s1:o.s1*.9,rot:.4,now:1,fw:.6}):E({k:t==='elec'&&!w&&Math.random()<.6?'zap':t==='ice'&&Math.random()<.5?'flake':'glint',p:w?'white':elPalT(o.color),s0:(o.s0==null?.3:o.s0)*1.25,s1:(o.s1==null?.3:o.s1)*1.25,rs:o.rot,rot:rnd(-.5,.5)});
    if(tex==='soft'){if(o.add===false&&s.l<.8){/* 煙・砂ぼこり・やみ */if(sz<.12)return _spE(o);if(Math.random()<.35)return elDummy;const dk=s.l<.2;return E({k:'smoke',p:dk&&(t==='fire'||t==='dragon'||t==='normal')?'ash':t==='rock'||t==='normal'||t==='fighting'?(s.l<.25?'ash':'dust'):elPal(o.color),s0:(o.s0==null?.3:o.s0)*1.5,s1:(o.s1==null?.3:o.s1)*1.45,rot:rnd(-1.2,1.2),op:Math.min(1,(o.op==null?1:o.op)*1.35),hold:.7});}
      if(t==='water'&&sz>.22&&!w&&Math.random()<.4)return E({k:'foam',p:'water',s0:(o.s0||.3)*1.1,s1:(o.s1||.3)*1.1,rot:rnd(0,6)});if(t==='flying'&&spd>1.5&&Math.random()<.3)return E({k:'smear',p:'flying',s0:.5,s1:.8,dir:1,rot:Math.PI/2});return _spE(o);}
    if(tex!=='glow')return _spE(o);
    if(w&&t!=='water'&&t!=='ice')return _spE(o);
    const warm=EL_HUE[t]&&elPalT(o.color,t)===EPAL[t],P=warm?EPAL[t]:elPal(o.color);
    if(t==='fire'||t==='dragon'||t==='dark'){if(!warm&&t!=='dark')return _spE(o);if(sz<.15)return _spE(Object.assign({},o,{color:P.hi}));if(Math.random()<.42)return elDummy;const S=Math.min(1.5,Math.max(.42,sz*2.0));const v=(o.vel||V(0,0,0)).clone();const fast=spd>3;if(!fast)v.y+=.5;return elSp({k:'flame',p:o.c1===0x2060ff||s.h>.5&&t==='fire'?'bfire':P,pos:o.pos,vel:v,drag:o.drag,life:life*1.15+.08,s0:S*.72,s1:S*(o.s1>(o.s0||.3)?1.15:.62),ax:.9,dis:1,dir:fast?1:0,rot:fast?0:rnd(-.3,.3)});}
    if(t==='water'){if(sz<.09&&spd<.5)return _spE(o);const big=sz>.42;return E({k:big?'foam':(o.g||0)<-1||spd>1.6?'drop':Math.random()<.5?'bubble':'ball',p:'water',s0:Math.max(.10,(o.s0==null?.3:o.s0)*1.1),s1:Math.max(.05,(o.s1==null?.3:o.s1)*1.1),dir:!big&&spd>.8?1:0,rot:!big&&spd>.8?Math.PI:rnd(0,6)});}
    if(t==='ice')return sz<.08?_spE(o):E({k:spd>2.4?'ice':'flake',p:'ice',s0:Math.max(.12,(o.s0==null?.3:o.s0)*1.25),s1:Math.max(.06,(o.s1==null?.3:o.s1)*1.25),dir:spd>2.4?1:0,rot:spd>2.4?0:rnd(0,6),rs:spd>2.4?0:rnd(-4,4)});
    if(t==='grass'&&warm){if(sz<.1||Math.random()<.35)return _spE(Object.assign({},o,{color:P.hex}));return E({k:['leaf','blade','leaf2'][Math.floor(Math.random()*3)],p:'grass',s0:Math.max(.20,(o.s0==null?.3:o.s0)*1.35),s1:Math.max(.12,(o.s1==null?.3:o.s1)*1.35),rot:rnd(0,6),rs:rnd(-8,8),hold:.75});}
    if(t==='elec'&&warm)return Math.random()<.5?E({k:'zap',p:'elec',s0:Math.max(.22,(o.s0==null?.3:o.s0)*1.5),s1:Math.max(.12,(o.s1==null?.3:o.s1)*1.5),rot:rnd(-1,1),jit:1}):E({k:'glint',p:'elec',s0:Math.max(.2,(o.s0==null?.3:o.s0)*1.5),s1:.06,rot:rnd(0,3)});
    if(t==='poison'&&warm)return E({k:(o.g||0)<-1||spd>2.5?'drop':'bubble',p:'poison',s0:Math.max(.10,(o.s0==null?.3:o.s0)*1.2),s1:Math.max(.14,(o.s1==null?.3:o.s1)*1.2),dir:spd>2.5?1:0,rot:spd>2.5?Math.PI:0,hold:.8});
    if(t==='ghost'&&warm&&sz>.12)return E({k:'wisp',p:'ghost',s0:Math.max(.24,(o.s0==null?.3:o.s0)*1.5),s1:Math.max(.1,(o.s1==null?.3:o.s1)*1.5),rot:rnd(-.3,.3)});
    if(t==='psychic'&&warm)return E({k:'glint',p:'psychic',s0:Math.max(.2,(o.s0==null?.3:o.s0)*1.7),s1:.06,rs:rnd(-3,3)});
    return _spE(Object.assign({},o,{color:P.hex}));};
  /* 白く ぬりつぶさず、その 色に 光らせる（形が 見えるように） */
  flashMon=function(m,col,dur,it){_fmE(m,col,dur);const k=it==null?.52:it;m.traverse(o=>{if(o.isMesh&&o.material&&o.material.userData&&o.material.userData.e0)o.material.emissiveIntensity=k;});};
  scrFlash=function(op,ms){_sfE(op*.5,Math.min(ms,90));};
  impact=async function(dM,pos,col,pow,n,eff){if(!ELT.ok||!B.fxT||eff===0)return _impE(dM,pos,col,pow,n,eff);const t=B.fxT,ov=col&&col.m?{t,p:col}:null,w=Math.max(.7,Math.min(1.7,.62+.42*(pow||1)))*Math.min(1.5,Math.max(1,monH(dM)*.75)),g=V(pos.x,fxGroundY(dM),pos.z),P=ov?ov.p:EPAL[t],h=Math.max(.8,monH(dM)),p=pos.clone();battleImpactSound(eff);elSnd(t,pow);B.freeze=.07+.045*pow;B.shake=.34*pow;flashL(P.hex,5.2*Math.min(1.5,pow),pos,4.5);
    elSp({k:'glint',p:'white',pos:p,life:.15,s0:.7*w,s1:(1.0+.55*pow)*w,rot:rnd(0,1.5),fw:.9,now:1});elSp({k:'ring',p:P,pos:p,life:.32,s0:.4,s1:2.9*w,fw:.55,now:1,hold:.25});
    /* 集中線 */const N=Math.round(7+3*pow);for(let i=0;i<N;i++){const a=i/N*6.283+rnd(-.2,.2),L=rnd(.7,1.25)*w;const cd=_ea.copy(B.lastPos).sub(p).normalize().clone(),rt=V(0,1,0).cross(cd).normalize(),up=cd.clone().cross(rt),v=rt.multiplyScalar(Math.cos(a)).addScaledVector(up,Math.sin(a));elSp({k:'line',p:i%2?'white':P,pos:p.clone().addScaledVector(v,.55*w),vel:v.clone().multiplyScalar(3.4*w),drag:3,life:rnd(.16,.27),s0:L,s1:L*.8,ax:.42,dir:1,rot:0,fw:.5,now:1,hold:.4});}
    elOv=ov;try{(EL_HIT[t]||EL_HIT.normal)(p,g,dM,w,h);if(FX_RES[t]&&t!=='elec'&&t!=='water')FX_RES[t](p.clone(),g);}catch(e){errLog(e,'当たった 演出 '+t);}finally{elOv=null;}
    flashMon(dM,P.hi,.13,.9);painFace(dM,.8);elHurt(dM,pow);knock(dM,n,.38*pow);};
  groundRing=function(pos,col,size,life){if(!ELT.ok)return;elGround(pos,'ring',B.fxT?elPalT(col):col,size*.5,size*2.15,life||.6,{y:.10,a:.9,hold:.25});};
  slash=function(pos,col){if(!ELT.ok)return;elSlash(pos,{p:B.fxT?elPalT(col):col,r:.85});};
  bigSlash=function(pos,col,r,rot){return ELT.ok?elSlash(pos,{p:B.fxT?elPalT(col):col,r:(r||1.1)*1.1,w:.30,rot:rot?rot[2]:null,life:.42}):new THREE.Object3D();};
  bolt=function(a,b,col,life){if(!ELT.ok)return;const L=a.distanceTo(b);elBolt(a,b,{p:B.fxT==='elec'?elPalT(col||0xfff080):col||'elec',w:Math.min(.24,.035+L*.028),life:Math.max(.12,(life||.2)*1.1),br:L>1.2?2:0});};
  pillar=function(pos,col,h,life,r){if(!ELT.ok)return;const R0=(r||.7);const j=elTube({from:pos.clone(),to:pos.clone().add(V(0,h,0)),r:()=>R0,seg:8,rad:20,kind:'pillar',pal:B.fxT?elPalT(col):col,wob:.1});j.u.op.value=0;tween(life,k=>{j.u.op.value=(k<.15?k/.15:Math.min(1,(1-k)/.45));j.mesh.position.set(0,0,0);}).then(()=>j.rm());const t=B.fxT;if(t==='fire')emit(life*.75,34,()=>{const a=rnd(0,6.28);elSp({k:'flame',p:elPalT(col),pos:pos.clone().add(V(Math.cos(a)*R0*rnd(.3,1),rnd(0,.4),Math.sin(a)*R0*rnd(.3,1))),vel:V(0,rnd(2.4,4.4)*Math.min(1.4,h/4),0),life:rnd(.45,.75),s0:rnd(.8,1.2)*Math.max(.7,R0),s1:.5,dis:1});});};
  boom=function(pos,col,c1,n,pw){if(!ELT.ok)return;const p=B.fxT?elPalT(col):elPal(col),w=(pw||1);elSp({k:'boom',p,pos:pos.clone(),life:.85,s0:2.4*w,s1:3.4*w,fw:.8,rot:rnd(0,6),hold:.92,now:1});for(let i=0;i<4;i++)setTimeout(()=>{if(B.on)elSp({k:'boom',p,pos:pos.clone().add(V(rnd(-.9,.9),rnd(-.3,.9),rnd(-.9,.9)).multiplyScalar(w)),life:rnd(.55,.8),s0:1.1*w,s1:1.8*w,fw:.6,rot:rnd(0,6),hold:.9,now:1});},40+i*70);
    const m=Math.min(16,Math.round((n||30)*.4));for(let i=0;i<m;i++)elSp({k:B.fxT==='fire'||B.fxT==='dragon'?'flame':'streak',p,pos:pos.clone(),vel:V(rnd(-1,1),rnd(-.2,1.2),rnd(-1,1)).normalize().multiplyScalar(rnd(3,6.5)*w),drag:2.6,life:rnd(.4,.7),s0:rnd(.4,.75)*w,s1:.2,dir:1,rot:B.fxT==='fire'||B.fxT==='dragon'?0:-Math.PI/2,dis:1});for(let i=0;i<2;i++)setTimeout(()=>groundRing(pos,col,1.6+i*1.1,.55),i*100);};
  smoke=function(pos,col,n){if(!ELT.ok)return;const s=elHue(col||0x3a3030),p=s.l<.3?(s.s>.35?elPal(col):'ash'):s.s<.4?'dust':elPal(col);for(let i=0;i<Math.max(4,Math.round((n||14)*.45));i++)elSp({k:'smoke',p,pos:pos.clone().add(V(rnd(-.7,.7),rnd(0,.7),rnd(-.7,.7))),vel:V(rnd(-1,1),rnd(.5,1.4),rnd(-1,1)),drag:1,life:rnd(1,1.5),s0:.9,s1:rnd(1.6,2.4),rot:rnd(-1.5,1.5),op:.95,hold:.7});};
  flameAt=function(pos,col,c1,s){if(!ELT.ok)return;elSp({k:'flame',p:elPalT(col),pos:pos.clone().add(V(rnd(-.05,.05),.04,rnd(-.05,.05))),vel:V(0,rnd(.7,1.3),0),life:.42,s0:(s||.3)*1.9,s1:(s||.3)*.9,dis:1,rot:rnd(-.2,.2)});};
  splash=function(pos,col,n,v){if(!ELT.ok)return;const p=B.fxT==='poison'?'poison':col?elPal(col):'water';elSp({k:'splash',p,pos:pos.clone().add(V(0,.35,0)),life:.7,s0:1.2,s1:1.6,fw:.4,hold:.95,now:1,rot:rnd(-.3,.3)});for(let i=0;i<Math.min(10,n||10);i++)elSp({k:'drop',p,pos:pos.clone(),vel:V(rnd(-1,1),rnd(.5,1.5),rnd(-1,1)).multiplyScalar(v||2.5),g:-9,life:.6,s0:rnd(.1,.2),dir:1,rot:Math.PI});};
  bubbleUp=function(pos,col,r,dur){if(!ELT.ok)return emit(dur||.8,1,()=>{});return emit(dur||.8,26,()=>elSp({k:'bubble',p:B.fxT==='poison'?'poison':col||'water',pos:pos.clone().add(V(rnd(-r,r),.1,rnd(-r,r))),vel:V(rnd(-.15,.15),rnd(.7,1.6),rnd(-.15,.15)),life:rnd(.6,1),s0:.08,s1:rnd(.18,.36),hold:.85}));};
  beam=async function(c,o){const st=o.from||c.a.clone().addScaledVector(c.n,.5),t=B.fxT,kind=t==='fire'||t==='dragon'&&!o.core?'fire':t==='water'?'water':'beam';const p=elPalT(o.col),w=(o.w||.1);const j=elTube({from:st,to:c.d.clone(),r:k=>w*(1.5+1.4*k),kind,pal:p});j.u.head.value=0;const L=st.distanceTo(c.d),dr=c.d.clone().sub(st).normalize();try{await tween(o.dur||.5,k=>{j.u.head.value=Math.min(1.02,k*3.2);j.u.op.value=k>.82?(1-k)/.18:1;if(o.each)o.each(k,st,dr,L);if(k>.3&&Math.random()<.5)elSp({k:'hit',p,pos:c.d.clone(),life:.12,s0:.5,s1:1+w*4,fw:.6,rot:rnd(0,6),now:1});});}finally{j.rm();}};
  serpent=async function(path,o){const w=o.w||.3,p=elPalT(o.col),t=B.fxT,kind=t==='water'||t==='ice'?'water':t==='elec'||t==='psychic'?'beam':'fire';const j=elTube({path,seg:46,r:k=>w*(.55+.75*Math.sin(Math.min(1,k*1.15)*Math.PI*.5)),kind,pal:p,wob:.7});j.u.head.value=0;let prev=path(0);const hd=new THREE.Group();battleScene.add(hd);const mk=(g,c,x,y,z,rx)=>{const m=new THREE.Mesh(g,c);m.position.set(x,y,z);if(rx)m.rotation.x=rx;hd.add(m);return m;};
    const M1=fxStd({color:p.hex,emissive:p.hex,emissiveIntensity:.75,flatShading:true,roughness:.4}),M2=fxStd({color:p.hi,emissive:p.hi,emissiveIntensity:.9,flatShading:true}),M3=fxBasic({color:0xffffff});/* 竜の 頭：鼻先・あご・角・目 */
    const sk=mk(new THREE.OctahedronGeometry(.78,1),M1,0,.10,0);sk.scale.set(.92,.72,1.05);const sn=mk(new THREE.CylinderGeometry(.24,.56,1.25,6),M1,0,.02,.98,1.5708);sn.scale.set(1.05,1,.62);const nz=mk(new THREE.OctahedronGeometry(.27,0),M2,0,.10,1.60);nz.scale.set(1.2,.6,.7);const jw=mk(new THREE.CylinderGeometry(.14,.40,1.15,6),M1,0,-.40,.72,1.5708+.30);jw.scale.set(1.05,1,.45);[-1,1].forEach(s=>{const h1=mk(new THREE.ConeGeometry(.15,1.5,5),M2,s*.38,.72,-.62,-1.05);h1.rotation.z=-s*.25;const h2=mk(new THREE.ConeGeometry(.10,.8,5),M2,s*.62,.22,-.55,-1.35);h2.rotation.z=-s*.7;mk(new THREE.OctahedronGeometry(.13,0),M3,s*.42,.34,.42);for(let i=0;i<3;i++)mk(new THREE.ConeGeometry(.055,.24,4),M3,s*(.34-.05*i),-.16,.72+.32*i,Math.PI);});for(let i=0;i<4;i++)mk(new THREE.ConeGeometry(.16-.02*i,.62,4),M2,0,.62-.06*i,-.25-.34*i,-.75);hd.scale.setScalar(w*1.35);
    try{await tween(o.dur||.8,k=>{const q=path(k);const dr=q.clone().sub(prev);hd.position.copy(q);if(dr.lengthSq()>1e-6)hd.lookAt(q.clone().add(dr));hd.scale.setScalar(w*1.35*Math.min(1,k*7+.01));j.u.head.value=k*1.0;j.u.tail.value=Math.max(-.1,k*1.35-.62);if(o.each)o.each(q,k);if(Math.random()<.5)sp({tex:o.tex2||'glow',color:o.col2||o.col,pos:q.clone().add(V(rnd(-.3,.3),rnd(-.3,.3),rnd(-.3,.3))),vel:V(rnd(-.8,.8),rnd(-.2,1),rnd(-.8,.8)),life:.5,s0:.24,s1:.05});prev=q;});battleScene.remove(hd);await tween(.16,k=>{j.u.tail.value=.73+k*.4;j.u.op.value=1-k;});}finally{battleScene.remove(hd);hd.traverse(m=>{if(m.isMesh)m.geometry.dispose();});[M1,M2,M3].forEach(m=>m.dispose());j.rm();}};
}
