// gfx
/* ---------- autumn-free grass shader ---------- */
const gUni={time:{value:0},gpt:{value:[0,1,2,3,4,5].map(()=>new THREE.Vector4(0,0,0,-10))},gpon:{value:0}};
function swayMat(mat,amt){mat.lkKey='sway'+amt;mat.lkPrev=s=>{s.uniforms.gtime=gUni.time;s.uniforms.gpt=gUni.gpt;s.uniforms.gpon=gUni.gpon;s.vertexShader='uniform float gtime;\nuniform vec4 gpt[6];\nuniform float gpon;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat hg=max(position.y,0.0);\nvec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);\ntransformed.x+=sin(gtime*1.8+ip.x*0.6+ip.z*0.4)*'+amt+'*hg;\ntransformed.z+=cos(gtime*1.3+ip.x*0.3)*'+(amt/2)+'*hg;\n// 押し分け・揺れ戻し：gpt＝(x,z,半径,時刻)。時刻<0 は今いる人（外へ倒す）、>=0 は通ったあと（ゆらゆら戻る）\nvec3 wp=(modelMatrix*ip).xyz;vec2 bd=vec2(0.);\nfor(int i=0;i<6;i++){vec4 P=gpt[i];if(P.z<=0.0)continue;vec2 dd=wp.xz-P.xy;float r=length(dd);if(r>=P.z)continue;float k=1.0-r/P.z;k=k*k*(3.0-2.0*k);vec2 dir=r>0.0001?dd/r:vec2(0.,1.);\n  if(P.w<0.0)bd+=dir*k*1.0;else{float a=gtime-P.w;if(a<1.8)bd+=dir*k*sin(a*10.0)*exp(-a*2.6)*0.45;}}\nbd*=gpon;float bl=length(bd);if(bl>0.95)bd*=0.95/bl;\nif(bl>0.001){float s2=max(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),1e-4),hw=hg*sqrt(s2),lim=min(hw,0.9);vec3 W=vec3(bd.x,0.,bd.y)*lim;W.y=-dot(W,W)/(2.0*max(hw,0.05))*0.9;\n  transformed+=vec3(dot(instanceMatrix[0].xyz,W),dot(instanceMatrix[1].xyz,W),dot(instanceMatrix[2].xyz,W))/s2;}');};return lkFx(mat,'blade');}
function bladeGeo(h,r,c0,c1){const g=CO(r,h,3);g.translate(0,h/2,0);const cs=[],p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)/h;cs.push(c0[0]+(c1[0]-c0[0])*t,c0[1]+(c1[1]-c0[1])*t,c0[2]+(c1[2]-c0[2])*t);}g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));return g;}
const shortBlade=bladeGeo(0.42,0.035,[0.16,0.38,0.1],[0.52,0.8,0.32]),tallBlade=bladeGeo(0.95,0.05,[0.07,0.24,0.05],[0.50,0.92,0.26]),deepBlade=bladeGeo(1.65,0.07,[0.05,0.18,0.08],[0.32,0.6,0.3]);
const deepM=swayMat(M(0xffffff,{vertexColors:true,flatShading:false,roughness:0.9}),0.12),shortM=swayMat(M(0xffffff,{vertexColors:true,flatShading:false,roughness:0.9}),0.14),tallM=swayMat(M(0xffffff,{vertexColors:true,flatShading:false,roughness:0.9}),0.2);
const d3=new THREE.Object3D(),cc=new THREE.Color();

/* ---------- people ---------- */
// 人物：look.model があれば外部の .glb（assets/models/npc/<名前>.glb）に見た目を差し替える。読み込むまではコードで組んだ人を仮に出す
function makePerson(o){const c=makePersonBase(o);if(o&&o.model)npcSwap(c,o.model,o);return c;}
const NPC_M={},NPC_P={},NPC_S=0.70,NPC_SC={mob_boy:0.705,mob_girl:0.705,mob_staff:0.59,mob_nurse:0.59};/* NPC_SC：モブは従来のNPCと同じ背（大人で約1.45）にする倍率。子どもは look の scale（0.7〜0.82）がさらに掛かって約1.0〜1.2になる */// NPC_S：主人公（HERO.S）と同じ倍率で大きさをそろえる
/* 人物の質感：基本カクカク（面ごとの陰影）。主要人物（主人公・タツヤなど）は顔だけ滑らかにする。モブは顔もカクカク */
const FACE_RE=/(^|[_ ])(skin|ear|iris|eyes?|eye ?white|white|pupil|catchlight|smile|grin|mouth|lips?|nose|cheek|teeth|tooth)$/i;
function personLook(scene,smoothFace){const done=new Map();const inHead=o=>{for(let p=o.parent;p;p=p.parent){if(p.name==='Head')return true;}return false;};
  scene.traverse(o=>{if(!o.isMesh||!o.material)return;const m=o.material;const face=smoothFace&&inHead(o)&&FACE_RE.test(m.name||'');const key=m.uuid+(face?'|f':'');
    if(!done.has(key)){let mm=m;if(face){mm=m.clone();mm.name=m.name;mm.flatShading=false;}else m.flatShading=true;mm.needsUpdate=true;done.set(key,mm);}o.material=rimFx(done.get(key));});}
function npcLoad(name){if(NPC_M[name])return Promise.resolve(NPC_M[name]);if(NPC_P[name])return NPC_P[name];if(typeof THREE.GLTFLoader!=='function')return Promise.resolve(null);
  return NPC_P[name]=new Promise(ok=>{try{new THREE.GLTFLoader().load('models/npc_'+name+'.gltf.json'+(typeof DATA_V==='string'?DATA_V:''),gl=>{const warm=new THREE.Color(0.70,0.40,0.26),done=new Set();
    // 肌：主人公と同じく、ゲームの光で白っぽく見えないよう少し肌色に寄せる
    gl.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;const m=o.material;if(m&&!done.has(m)){done.add(m);if(/^(M_)?(Skin|Ear)$/.test(m.name))m.color.lerp(warm,/Ear$/.test(m.name)?0.6:0.85);}}});
    personLook(gl.scene,!NPC_SC[name]);NPC_M[name]=gl.scene;ok(gl.scene);},undefined,e=>{console.warn('人物モデルの読み込み失敗',name,e);ok(null);});}catch(e){ok(null);}});}
/* モブの色替え：look の色（服・髪・エプロン）をモデルにのせる。昔の明るい色は少し落ち着かせる */
const MOB_MAT={};
function mobCol(hex){const c=new THREE.Color(hex),h={};c.getHSL(h);return new THREE.Color().setHSL(h.h,h.s*0.8,Math.min(0.66,Math.max(0.26,h.l))).convertSRGBToLinear();}/* glb の色（リニア）に合わせて sRGB→リニアに直す */
const NURSE_RE=/^M_(Pink|PinkLight|PinkDeep|Tops|Bottoms|Accent)$/;
function mobTint(s,o,name){if(name==='mob_nurse'){/* センターのお姉さん：制服のピンク系を、エプロンの色の色相に変える（明るさはモデルのまま） */
    const t={};if(o.apron!=null)new THREE.Color(o.apron).getHSL(t);
    s.traverse(m=>{if(!m.isMesh||!m.material)return;const n=m.material.name;let v=null;
      if(n==='M_Hair'&&o.hair!=null)v='h';else if(o.apron!=null&&NURSE_RE.test(n))v='u';if(!v)return;const k=m.material.uuid+'|'+v+(v==='h'?o.hair:o.apron);
      if(!MOB_MAT[k]){const mm=rimFx(m.material.clone());mm.name=n;if(v==='h')mm.color.copy(mobCol(o.hair));else{const h={};mm.color.getHSL(h);mm.color.setHSL(t.h,h.s,h.l);}MOB_MAT[k]=mm;}m.material=MOB_MAT[k];});return;}
  const map={};const W=v=>v!=null&&v!==0xffffff&&v!==0xffd2a8;
  if(W(o.top))map.M_Tops=o.top;if(o.hair!=null)map.M_Hair=o.hair;if(W(o.apron))map.M_Accent=o.apron;
  if(o.dress){if(W(o.topD))map.M_Bottoms=o.topD;}else if(W(o.pants))map.M_Bottoms=o.pants;
  s.traverse(m=>{if(!m.isMesh||!m.material)return;const v=map[m.material.name];if(v==null)return;const k=m.material.uuid+'|'+v;
    if(!MOB_MAT[k]){const mm=rimFx(m.material.clone());mm.name=m.material.name;mm.color.copy(mobCol(v));MOB_MAT[k]=mm;}m.material=MOB_MAT[k];});}
/* 表情：モデルの Face_normal / angry / sad / smile / surprise / shut を 切りかえ、Eyes を たてに 縮める。まばたきも ここ */
const FACE_EYE={normal:1,angry:0.78,sad:0.86,smile:0.9,surprise:1.16,shut:0.02};
function faceFind(s){const f={n:{},eyes:null,cur:'normal',bt:2+Math.random()*3,b:0};s.traverse(o=>{const m=/^Face_([a-z]+)$/.exec(o.name||'');if(m){f.n[m[1]]=o;o.visible=m[1]==='normal';}else if(o.name==='Eyes')f.eyes=o;});return f.eyes&&f.n.normal?f:null;}
function setFace(c,k){const f=c&&(c.face||(c.hero&&c.hero.face));if(c)c.faceWant=k||'normal';if(!f)return;k=f.n[k]?k:'normal';if(f.cur===k)return;f.cur=k;Object.keys(f.n).forEach(q=>f.n[q].visible=q===k);f.eyes.visible=k!=='shut';f.eyes.scale.y=FACE_EYE[k]||1;}
function faceTick(c,dt){const f=c.face||(c.hero&&c.hero.face);if(!f)return;if(c.faceWant&&c.faceWant!==f.cur&&f.n[c.faceWant])setFace(c,c.faceWant);if(f.cur==='shut')return;f.bt-=dt;if(f.bt<0){f.bt=2.2+Math.random()*3.6;f.b=0.14;}
  if(f.b>0){f.b-=dt;const k=Math.abs(f.b-0.07)/0.07;f.eyes.scale.y=(FACE_EYE[f.cur]||1)*Math.max(0.06,Math.min(1,k));}else f.eyes.scale.y=FACE_EYE[f.cur]||1;}
/* 外せる部品：kamen の Mask、anokata の Hood（外すと Bare と HoodDown が 出る） */
function setPart(c,name,on){c.parts=c.parts||{};c.parts[name]=on;if(!c.glbModel)return;c.grp.traverse(o=>{if(o.name===name)o.visible=on;if(name==='Hood'&&(o.name==='Bare'||o.name==='HoodDown'))o.visible=!on;});}
function npcSwap(c,name,look){const go=sc=>{if(!sc)return;const s=sc.clone(true),N0={};s.traverse(o=>{if(o.name)N0[o.name]=N0[o.name]||o;});if(look&&/^mob_/.test(name))mobTint(s,look,name);
  const N=k=>N0[k]||N0[THREE.PropertyBinding.sanitizeNodeName(k)];const root=new THREE.Group();root.scale.setScalar(NPC_SC[name]||NPC_S);root.add(s);
  while(c.inner.children.length)c.inner.remove(c.inner.children[0]);c.inner.add(root);
  // 歩き・腕振り・顔向けは今までと同じ動き（animRig）で動かす。体の上下・前傾は root で
  c.rig={legL:N('Leg.L'),legR:N('Leg.R'),armL:N('Arm.L'),armR:N('Arm.R'),body:root,head:N('Head')};c.glbModel=name;s.traverse(o=>{if(o.name==='Bare'||o.name==='HoodDown')o.visible=false;});c.face=faceFind(s);if(c.faceWant)setFace(c,c.faceWant);Object.entries(c.parts||{}).forEach(([k,v])=>setPart(c,k,v));};
  if(NPC_M[name])go(NPC_M[name]);else npcLoad(name).then(go);}
// よく出る人物は先に読み込んでおく（バトルやイベントで仮の姿が見えないように）
addEventListener('load',()=>setTimeout(()=>['tatsuya','elder','mob_boy','mob_girl','mob_staff','mob_nurse'].forEach(npcLoad),1500));
function makePersonBase(o){o=Object.assign({skin:0xffd2a8,hair:0x8a4a1e,hair2:0xb5652a,style:'spiky',top:0x2f6fd1,topD:0x2457a8,pants:0x3b3b5c,boot:0x6b4422,cape:false,sword:false,band:false,scarf:false,apron:0,beard:false,dress:false,scale:1},o);
const F=c=>M(c,{roughness:0.8}),skin=F(o.skin),hairM=F(o.hair),hairL=F(o.hair2),top=F(o.top),topD=F(o.topD),pants=F(o.pants),boot=F(o.boot),bootD=F(0x4a2e16),gold=M(0xe6b84a,{metalness:0.6,roughness:0.35}),red=M(0xd23a3a,{side:THREE.DoubleSide}),redD=M(0xa82a2a,{side:THREE.DoubleSide}),dark=F(0x2a1d14),white=F(0xffffff);
const grp=new THREE.Group(),inner=new THREE.Group();grp.add(inner);
const P=(g,m,x,y,z,par)=>mk(g,m,x,y,z,par||inner);const piv=(x,y,z,par)=>{const g=new THREE.Group();g.position.set(x,y,z);(par||inner).add(g);return g;};
const legL=piv(-0.1,0.5,0),legR=piv(0.1,0.5,0);
[legL,legR].forEach(l=>{P(BX(0.13,0.34,0.14),pants,0,-0.17,0,l);P(BX(0.165,0.14,0.26),boot,0,-0.43,0.03,l);P(BX(0.175,0.05,0.27),bootD,0,-0.35,0.03,l);});
const body=piv(0,0,0);
P(CY(0.19,0.25,0.4),top,0,0.74,0,body);
if(o.dress)P(CY(0.24,0.36,0.42),topD,0,0.42,0,body);else P(CY(0.25,0.31,0.17),topD,0,0.5,0,body);
P(CY(0.258,0.258,0.06),F(0x5a3a1e),0,0.575,0,body);
if(!o.dress)P(BX(0.09,0.08,0.03),gold,0,0.575,0.255,body);
if(o.apron)P(BX(0.32,0.42,0.03),F(o.apron),0,0.55,0.27,body).rotation.x=-0.12;
let scarfT=null;if(o.scarf){const s=P(new THREE.TorusGeometry(0.14,0.055,6,10),red,0,0.95,0,body);s.rotation.x=Math.PI/2;scarfT=piv(0.06,0.93,-0.15,body);P(BX(0.09,0.3,0.03),red,0,-0.15,0,scarfT);}
const armL=piv(-0.27,0.9,0,body),armR=piv(0.27,0.9,0,body);
[armL,armR].forEach(a=>{P(SP(0.1,6,4),topD,0,0.01,0,a).scale.set(1,0.6,1);P(BX(0.12,0.28,0.13),top,0,-0.14,0,a);P(BX(0.135,0.09,0.145),o.cape?boot:top,0,-0.29,0,a);P(SP(0.068,6,5),skin,0,-0.37,0,a);});
const head=piv(0,1.2,0,body);
P(SP(0.25,10,8),skin,0,0,0,head).scale.set(1,0.95,0.95);
[-1,1].forEach(s=>{P(BX(0.055,o.beard?0.03:0.09,0.02),dark,s*0.085,-0.01,0.232,head);if(!o.beard)P(BX(0.02,0.025,0.01),white,s*0.085+0.012,0.018,0.244,head);P(BX(0.055,0.02,0.01),F(0xff9a9a),s*0.145,-0.075,0.212,head);P(BX(0.07,0.018,0.02),o.beard?white:hairM,s*0.085,0.075,0.228,head).rotation.z=-s*0.15;});
P(BX(0.05,0.016,0.01),F(0xc06050),0,-0.105,0.232,head);
const spike=(x,y,z,dx,dz,tilt,r,h,m)=>{const c=P(CO(r,h,5),m,x,y,z,head);c.rotation.x=dz*tilt;c.rotation.z=-dx*tilt;return c;};
if(o.style==='spiky'){P(SP(0.268,10,8),hairM,0,0.025,-0.025,head).scale.set(1,0.62,1);spike(0,0.3,-0.02,0,0,0,0.09,0.26,hairL);for(let i=0;i<8;i++){const a=Math.PI*0.35+i/7*Math.PI*1.3;spike(Math.sin(a)*0.17,0.17,Math.cos(a)*0.16-0.03,Math.sin(a),Math.cos(a),1.0,0.08,0.26,i%2?hairL:hairM);}for(let i=0;i<4;i++){const a=-Math.PI*0.3+i/3*Math.PI*0.6;spike(Math.sin(a)*0.16,0.2,Math.cos(a)*0.18-0.02,Math.sin(a),Math.cos(a),0.7,0.075,0.22,i%2?hairL:hairM);}[-0.13,-0.04,0.05,0.14].forEach((x,i)=>{const c=P(CO(0.06,0.17,4),i%2?hairL:hairM,x,0.13,0.2,head);c.rotation.x=Math.PI*0.78;c.rotation.z=x*1.4;});}
else if(o.style==='bun'){P(SP(0.272,10,8),hairM,0,0.03,-0.03,head).scale.set(1,0.7,1);P(SP(0.13,8,6),hairM,0,0.22,-0.2,head);[-0.12,0,0.12].forEach(x=>{const c=P(CO(0.08,0.16,4),hairM,x,0.14,0.2,head);c.rotation.x=Math.PI*0.75;});P(BX(0.06,0.3,0.12),hairM,-0.24,-0.05,-0.02,head);P(BX(0.06,0.3,0.12),hairM,0.24,-0.05,-0.02,head);}
else if(o.style==='short'){P(SP(0.27,10,8),hairM,0,0.04,-0.03,head).scale.set(1,0.68,1);[-0.14,-0.05,0.05,0.14].forEach(x=>{const c=P(CO(0.06,0.14,4),hairL,x,0.14,0.2,head);c.rotation.x=Math.PI*0.75;});}
else if(o.style==='bald'){[-1,1].forEach(s=>P(SP(0.09,6,5),white,s*0.22,0.02,-0.06,head));P(SP(0.11,6,5),white,0,0.02,-0.2,head);}
if(o.beard){const b=P(CO(0.16,0.34,6),white,0,-0.26,0.12,head);b.rotation.x=Math.PI+0.25;P(BX(0.2,0.04,0.04),white,0,-0.09,0.24,head);}
if(o.cap){P(SP(0.27,10,8),F(o.cap),0,0.08,-0.01,head).scale.set(1,0.55,1);P(BX(0.3,0.03,0.18),F(o.cap),0,0.07,0.24,head);}
let tails=null;if(o.band){P(CY(0.266,0.266,0.06,14).translate(0,0,0),red,0,0.07,0,head).geometry=new THREE.CylinderGeometry(0.266,0.266,0.06,14,1,true);P(BX(0.08,0.08,0.06),redD,0,0.07,-0.27,head);tails=piv(0,0.07,-0.29,head);[-1,1].forEach(s=>{P(BX(0.055,0.28,0.015),red,s*0.04,-0.13,0,tails).rotation.z=s*0.18;});}
let capeP=null,cape2=null;if(o.cape){capeP=piv(0,0.93,-0.16,body);P(BX(0.48,0.36,0.025),redD,0,-0.18,0,capeP);cape2=piv(0,-0.36,0,capeP);P(BX(0.52,0.34,0.025),redD,0,-0.17,0,cape2);P(BX(0.53,0.04,0.03),gold,0,-0.33,0,cape2);[-1,1].forEach(s=>P(SP(0.045,6,5),gold,s*0.18,0.92,0.1,body));}
if(o.sword){const sw=piv(-0.29,0.6,0.05,body);sw.rotation.set(0.45,0,0.12);P(BX(0.075,0.5,0.045),bootD,0,-0.24,0,sw);P(BX(0.22,0.045,0.06),gold,0,0.03,0,sw);P(CY(0.026,0.026,0.14,6),boot,0,0.12,0,sw);P(SP(0.042,6,5),gold,0,0.21,0,sw);}
grp.scale.setScalar(o.scale);
return{grp,inner,rig:{legL,legR,armL,armR,body,head,capeP,cape2,tails,scarfT},st:{},talking:false,walking:false};}
function E(o,p,t,r){o[p]+=(t-o[p])*r;}
function animRig(c,dt,t,spd,air,cr,dash){const r=c.rig,s=c.st,k=Math.min(1,dt*12);s.ph=(s.ph||0)+dt*(spd>0.2?(3+spd*2.3):0);const amp=air?0:Math.min(1.25,spd/3.4),w=Math.sin(s.ph);
E(r.legL.rotation,'x',air?-0.7:w*0.8*amp,k);E(r.legR.rotation,'x',air?0.4:-w*0.8*amp,k);
E(r.armL.rotation,'x',air?-2.5:(cr?-0.5:-w*0.85*amp),k);E(r.armR.rotation,'x',air?-2.5:(cr?-0.5:w*0.85*amp),k);
E(r.armL.rotation,'z',air?-0.35:-0.07,k);E(r.armR.rotation,'z',air?0.35:0.07,k);
r.body.position.y=Math.abs(w)*0.05*amp+Math.sin(t*2.2+(s.seed||0))*0.008;E(r.body.rotation,'x',amp*(dash?0.22:0.1)+(cr?0.25:0),k);E(r.head.rotation,'x',cr?-0.15:0,k);
const lift=Math.min(1,spd/6.2);if(r.capeP){E(r.capeP.rotation,'x',0.1+lift+(air?(s.vy>0?0.2:0.9):0)+Math.sin(t*2.5)*0.03,k*0.7);E(r.cape2.rotation,'x',0.08+lift*0.45+Math.sin(t*7)*0.07*(0.3+amp),k*0.7);}
if(r.tails)E(r.tails.rotation,'x',0.25+lift*1.1+Math.sin(t*9)*0.12,k*0.8);if(r.scarfT)E(r.scarfT.rotation,'x',0.3+lift*1.2+Math.sin(t*8+1)*0.1,k*0.8);}

/* ---------- props ---------- */
const leafMs=[0x2f8a3a,0x3f9e44,0x56b84e,0x2c7d34].map(c=>lkFx(M(c,{roughness:0.9}),'leaf')),trunkM=M(0x6b4422);
/* makeTree（木）は trees.js */
// 屋根がわら：1枚ずつ 明るさを 変え、下の ふちに 影・上に 光（くり返しは 8列×8段）
const roofT=tex(256,256,(g,w,h)=>{g.fillStyle='#6f6f74';g.fillRect(0,0,w,h);const n=8,s=w/n;for(let y=-1;y<=n;y++)for(let x=-1;x<=n;x++){const ox=((y%2+2)%2)*s/2,X=x*s+ox,Y=y*s;const v=Math.floor(206+((((x+n)%n)*37+((y+n)%n)*71)%50)-12);const gr=g.createLinearGradient(0,Y,0,Y+s);gr.addColorStop(0,'rgb('+(v-46)+','+(v-46)+','+(v-40)+')');gr.addColorStop(0.35,'rgb('+v+','+v+','+v+')');gr.addColorStop(1,'rgb('+Math.min(255,v+22)+','+Math.min(255,v+22)+','+Math.min(255,v+20)+')');g.fillStyle=gr;g.beginPath();g.moveTo(X+1.5,Y);g.lineTo(X+s-1.5,Y);g.lineTo(X+s-1.5,Y+s*0.72);g.quadraticCurveTo(X+s/2,Y+s*1.14,X+1.5,Y+s*0.72);g.closePath();g.fill();}});
// しっくいの 壁：うすい むらと 筆あと
const wallT=tex(256,256,(g,w,h)=>{g.fillStyle='#f4ead2';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){g.globalAlpha=0.12;g.fillStyle=i%2?'#e2d2ae':'#fffaf0';g.beginPath();g.ellipse(rnd(0,w),rnd(0,h),rnd(14,46),rnd(6,18),rnd(-0.4,0.4),0,7);g.fill();}for(let i=0;i<260;i++){g.globalAlpha=0.16;g.strokeStyle=i%2?'#d8c69e':'#ffffff';g.lineWidth=1;const x=rnd(0,w),y=rnd(0,h);g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(6,22),y+rnd(-3,3));g.stroke();}g.globalAlpha=1;});
function makeHouse(w,d,h,roofC,wallC){const g=new THREE.Group();const wm=M(wallC||0xffffff,{map:wallT,flatShading:false}),tim=M(0x7a5232),stone=M(0x9a958a);
mk(BX(w,h,d),wm,0,h/2,0,g);mk(BX(w+0.28,0.35,d+0.28),stone,0,0.17,0,g);/* 土台は柱・扉より少し外に（面が重なるとちらつく） */
[[-w/2,d/2],[w/2,d/2],[-w/2,-d/2],[w/2,-d/2]].forEach(([x,z])=>mk(BX(0.2,h,0.2),tim,x,h/2,z,g));mk(BX(w+0.1,0.16,d+0.1),tim,0,h-0.08,0,g);
mk(BX(1,1.7,0.12),M(0x8a5a32),0,0.85,d/2+0.04,g);mk(BX(1.2,0.12,0.16),tim,0,1.76,d/2+0.05,g);mk(SP(0.06),M(0xffd447,{metalness:0.6}),0.3,0.85,d/2+0.12,g);
const win=M(0x9fd8f5,{emissive:0x335566,emissiveIntensity:0.3,roughness:0.2});[-w/2+w*0.22,w/2-w*0.22].forEach(x=>{mk(BX(0.9,0.75,0.1),tim,x,h*0.58,d/2+0.03,g);mk(BX(0.72,0.58,0.12),win,x,h*0.58,d/2+0.04,g);mk(BX(0.9,0.12,0.25),M(0x6aa84f),x,h*0.58-0.44,d/2+0.12,g);});
const ov=0.45,rh=d*0.45,sh=new THREE.Shape();sh.moveTo(-d/2-ov,0);sh.lineTo(d/2+ov,0);sh.lineTo(0,rh);sh.lineTo(-d/2-ov,0);const geo=new THREE.ExtrudeGeometry(sh,{depth:w+ov*2,bevelEnabled:false});geo.translate(0,0,-(w+ov*2)/2);geo.rotateY(Math.PI/2);
const rt=roofT.clone();rt.needsUpdate=true;rt.repeat.set(0.6,0.6);mk(geo,M(roofC,{map:rt}),0,h,0,g);mk(BX(0.5,rh*0.9,0.5),stone,w*0.28,h+rh*0.55,-d*0.15,g);return g;}
function makeSign(l1,l2){const g=new THREE.Group();const wood=M(0x8a5a32);[-0.6,0.6].forEach(x=>mk(BX(0.12,1.5,0.12),wood,x,0.75,-0.11,g));const c=document.createElement('canvas');c.width=320;c.height=140;const k=c.getContext('2d');k.fillStyle='#c9965e';k.fillRect(0,0,320,140);k.strokeStyle='#6b4422';k.lineWidth=10;k.strokeRect(5,5,310,130);k.fillStyle='#3d2412';k.textAlign='center';k.textBaseline='middle';k.font='800 44px "M PLUS Rounded 1c",sans-serif';k.fillText(l1,160,l2?52:70);if(l2){k.font='800 28px "M PLUS Rounded 1c",sans-serif';k.fillText(l2,160,104);}const ft=new THREE.CanvasTexture(c);ft.encoding=THREE.sRGBEncoding;const e=M(0x7a4e2a);mk(BX(1.7,0.75,0.08),[e,e,e,e,new THREE.MeshStandardMaterial({map:ft,roughness:0.9}),e],0,1.15,0,g);return g;}
function makeFlowers(par,n,area,free){const pts=[];for(let i=0;i<n*4&&pts.length<n;i++){const x=rnd(area[0],area[1]),z=rnd(area[2],area[3]);if(free(x,z))pts.push([x,z]);}const st=new THREE.InstancedMesh(CY(0.012,0.016,1,4).translate(0,0.5,0),M(0x3f8a2c),pts.length),hd=new THREE.InstancedMesh(LK_FL.clone(),LK_FLM,pts.length);hd.castShadow=true;const fc=[0xff6b8a,0xffd447,0xffffff,0xb48cff,0xff9a4a];
pts.forEach(([x,z],i)=>{const h=rnd(0.3,0.45);d3.position.set(x,0,z);d3.rotation.set(0,0,0);d3.scale.set(1,h,1);d3.updateMatrix();st.setMatrixAt(i,d3.matrix);d3.position.y=h;d3.rotation.set(rnd(-0.3,0.3),rnd(0,6),rnd(-0.3,0.3));d3.scale.set(1,1,1);d3.updateMatrix();hd.setMatrixAt(i,d3.matrix);hd.setColorAt(i,cc.set(fc[i%5]).convertSRGBToLinear());});st.frustumCulled=hd.frustumCulled=false;par.add(st,hd);}
