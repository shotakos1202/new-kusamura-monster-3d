// fx6.js：強い技（威力100以上）の溜め演出と、専用技の最上級演出。部品は fx2〜fx5 のものを使う

/* ---------- カメラ・空・魔法陣などの演出部品 ---------- */
// カメラを対象のまわりで回す（look を見たまま）
async function camOrbit(center,r,h,a0,a1,dur,look){const L=(look||center).clone();const P=a=>center.clone().add(V(Math.cos(a)*r,h,Math.sin(a)*r));camGo(P(a0),L,Math.min(0.3,dur*0.3));
  await tween(dur,k=>{const [p,l]=camFit(P(a0+(a1-a0)*ez(k)),L.clone());B.cam.tp.copy(p);B.cam.tl.copy(l);});}
const angOf=v=>Math.atan2(v.z,v.x);
// 色つきの空（返り値で戻す）
async function tintSky(col,op,dur){const s=new THREE.Mesh(new THREE.SphereGeometry(30,24,16),new THREE.MeshBasicMaterial({color:col,side:THREE.BackSide,transparent:true,opacity:0,depthWrite:false}));s.renderOrder=-1;battleScene.add(s);await tween(dur||0.4,k=>s.material.opacity=k*op);
  const back=async(d2)=>{await tween(d2||0.4,k=>s.material.opacity=op*(1-k));battleScene.remove(s);};back.mesh=s;return back;}
// 星空（宇宙のような背景の粒）
function starField(center,n,col){const ms=[];for(let i=0;i<(n||60);i++){const a=rnd(0,6.28),e=rnd(0.05,1.2),r=rnd(10,16);ms.push(sp({tex:'star',color:col||0xffffff,pos:center.clone().add(V(Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,Math.sin(a)*Math.cos(e)*r)),life:3,s0:rnd(0.1,0.3),s1:0.05,op:0.8}));}return ms;}
// 魔法陣（地面や空に平らに置く。返り値の stop() で消す）
function magicCircle(pos,col,r,flat){const g=new THREE.Group();const mt=()=>new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  for(const [r0,r1] of [[0.92,1],[0.72,0.76],[0.36,0.4]]){const m=new THREE.Mesh(new THREE.RingGeometry(r0,r1,64),mt());g.add(m);}
  for(let t=0;t<2;t++){const pts=[];for(let i=0;i<=3;i++){const a=i/3*Math.PI*2+t*Math.PI/3+Math.PI/2;pts.push(V(Math.cos(a)*0.72,Math.sin(a)*0.72,0));}const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:col,transparent:true,opacity:0,blending:THREE.AdditiveBlending}));g.add(l);}
  for(let i=0;i<12;i++){const a=i/12*6.28;const m=new THREE.Mesh(new THREE.CircleGeometry(0.05,6),mt());m.position.set(Math.cos(a)*0.84,Math.sin(a)*0.84,0);g.add(m);}
  if(flat!==false)g.rotation.x=-Math.PI/2;g.position.copy(pos);g.scale.setScalar(r||1.5);battleScene.add(g);let op=0,tgt=0.85,alive=true;
  const iv=setInterval(()=>{if(!alive)return;g.rotateZ(0.02);g.children.forEach((m,i)=>{op+=(tgt-op)*0.02;if(m.material)m.material.opacity=op*(i<3?1:0.8);if(i===1)m.rotation.z-=0.05;});},16);
  return {g,show:()=>tgt=0.85,stop:async()=>{tgt=0;await wait(450);alive=false;clearInterval(iv);battleScene.remove(g);}};}
// 竜（粒の帯が path(k) に沿って進む）
async function serpent(path,o){const L=o.dur||0.8,head=new THREE.Mesh(new THREE.ConeGeometry((o.w||0.3)*0.9,(o.w||0.3)*2.4,8),new THREE.MeshBasicMaterial({color:o.head||o.col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));battleScene.add(head);let prev=path(0);
  await tween(L,k=>{const p=path(k);const dir=p.clone().sub(prev);if(dir.lengthSq()>1e-6)head.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());head.position.copy(p);
    for(let i=0;i<4;i++){const q=prev.clone().lerp(p,i/4);sp({tex:'glow',color:o.col,c1:o.c1,pos:q,life:o.life||0.45,s0:(o.w||0.3)*1.6,s1:0.04});}if(o.each)o.each(p,k);if(Math.random()<0.4)sp({tex:o.tex2||'glow',color:o.col2||o.col,pos:p.clone().add(V(rnd(-0.3,0.3),rnd(-0.3,0.3),rnd(-0.3,0.3))),vel:V(rnd(-0.6,0.6),rnd(-0.2,0.8),rnd(-0.6,0.6)),life:0.5,s0:0.15,s1:0.02});prev=p;});battleScene.remove(head);}
// らせんの道（中心のまわりをまわりながら上がる）
const helix=(cen,r,h,turns,a0)=>k=>cen.clone().add(V(Math.cos((a0||0)+k*turns*6.28)*r,k*h,Math.sin((a0||0)+k*turns*6.28)*r));
// 放物線の道（a→b、高さ h）
const arcPath=(a,b,h)=>k=>a.clone().lerp(b,k).add(V(0,Math.sin(k*Math.PI)*h,0));
// 残像（モンスターの光る影を置いて消す）
function afterimage(m,col,pos,life,op){let g=null;try{g=m.clone(true);}catch(e){return;}if(!g)return;silhouette(g,true,col);g.traverse(o=>{if(o.isMesh&&o.material){o.material.opacity=op||0.6;o.material.blending=THREE.AdditiveBlending;o.material.depthWrite=false;}});if(pos)g.position.copy(pos);battleScene.add(g);
  tween(life||0.5,k=>g.traverse(o=>{if(o.isMesh&&o.material)o.material.opacity=(op||0.6)*(1-k);})).then(()=>battleScene.remove(g));return g;}
// 炎の点（たましいの火・ちょうちん火）
function flameAt(pos,col,c1,s){sp({tex:'glow',color:col,c1:c1,pos:pos.clone().add(V(rnd(-0.05,0.05),0,rnd(-0.05,0.05))),vel:V(0,rnd(0.8,1.4),0),life:0.35,s0:s||0.3,s1:0.03});}
// 大きな水の壁（from→to に進んで、最後に前へ倒れる）
async function waterWall(c,o){const {n,side}=c;const W=o.w||5,H=o.h||3;const g=new THREE.Group();const wall=new THREE.Mesh(new THREE.BoxGeometry(W,H,0.5),new THREE.MeshStandardMaterial({color:o.col||0x3a8ad8,emissive:0x1050a0,emissiveIntensity:0.35,transparent:true,opacity:0.75,roughness:0.05}));wall.position.y=H/2;g.add(wall);
  g.position.copy(o.from);g.lookAt(o.from.clone().add(n));battleScene.add(g);g.scale.set(1,0.01,1);
  await tween(o.rise||0.5,k=>{g.scale.y=Math.max(0.01,ezo(k));for(let i=0;i<3;i++)sp({tex:'soft',color:0xffffff,pos:g.position.clone().addScaledVector(side,rnd(-W/2,W/2)).add(V(0,H*g.scale.y,0)),vel:V(0,rnd(0.5,1.5),0),life:0.4,s0:0.3,s1:0.6,op:0.8});});
  await tween(o.dur||0.7,k=>{g.position.lerpVectors(o.from,o.to,k);g.rotation.x=0;g.lookAt(g.position.clone().add(n));g.rotateX(k>0.6?(k-0.6)/0.4*1.1:0);for(let i=0;i<4;i++)sp({tex:'soft',color:0xffffff,pos:g.position.clone().addScaledVector(side,rnd(-W/2,W/2)).add(V(0,H*Math.cos(g.rotation.x)*0.95,0)).addScaledVector(n,H*0.4*Math.max(0,k-0.6)),vel:n.clone().multiplyScalar(2).add(V(0,1,0)),life:0.4,s0:0.35,s1:0.7,op:0.8});});
  battleScene.remove(g);for(let i=0;i<50;i++)sp({tex:i%3?'soft':'glow',color:i%2?0xffffff:0x80c8ff,pos:o.to.clone().addScaledVector(side,rnd(-W/2,W/2)).add(V(0,rnd(0,1),0)),vel:V(rnd(-3,3),rnd(1,5),rnd(-3,3)),life:0.8,s0:0.3,s1:0.9,op:0.85,g:-6});}
// 竜の牙（上下から閉じる大きな牙）
async function jaws(pos,col,s){const ms=[];for(const sg of [1,-1])for(let i=-1;i<=1;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(0.14*s,0.7*s,6),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0.9,blending:THREE.AdditiveBlending}));m.rotation.z=sg>0?Math.PI:0;m.userData.o=V(i*0.32*s,sg*1.1*s,0);battleScene.add(m);ms.push(m);}
  await tween(0.25,k=>ms.forEach(m=>{m.position.copy(pos).add(V(m.userData.o.x,m.userData.o.y*(1-ez(k)*0.7),0));}));await wait(60);ms.forEach(m=>battleScene.remove(m));}

/* ---------- 強い技（威力100以上）の溜めと余韻 ---------- */
// 空が少し暗くなり、カメラが攻撃側をあおりで回りこみ、足もとの陣に力が集まる
async function cineIn(c){const {aM,n}=c;const col=c.col||0xffffff;const back=await tintSky(0x05060c,0.35,0.3);const h=Math.max(1,monH(aM));const a0=angOf(n);
  const orb=camOrbit(aM.position.clone().add(V(0,0.2,0)),2.6+h*0.6,0.35,a0+0.9,a0+0.25,1.1,aM.position.clone().add(V(0,h*0.55,0)));const mc=magicCircle(aM.position.clone().add(V(0,0.08,0)),col,1.1);
  flashL(col,4,aM.position.clone().add(V(0,0.6,0)),2);await wait(250);flashMon(aM,col,0.8);await Promise.all([charge(aM.position.clone(),col,0.7,1.6),emit(0.7,40,()=>sp({tex:'glow',color:col,pos:aM.position.clone().add(V(rnd(-0.9,0.9),0.05,rnd(-0.9,0.9))),vel:V(0,rnd(2,4),0),life:0.5,s0:0.2,s1:0.03}))]);
  await orb;for(let i=0;i<2;i++){sp({tex:'ring',color:col,pos:aM.position.clone().add(V(0,h*0.5,0)),life:0.35,s0:0.4,s1:2.6,op:0.8});B.shake=0.18;await wait(110);}mc.stop();
  return async()=>{c.camD();const p=c.dM.position.clone();for(let i=0;i<3;i++)setTimeout(()=>groundRing(p,col,1.6+i*0.9,0.6),i*110);await emit(0.6,40,()=>sp({tex:'glow',color:col,pos:p.clone().add(V(rnd(-0.9,0.9),rnd(0,0.4),rnd(-0.9,0.9))),vel:V(0,rnd(0.6,1.6),0),life:0.7,s0:0.18,s1:0.02}));await back(0.5);await camBack(0.4);};}
// 専用技（最上級演出）と強い技用に作り直したものの名前
const SIG_FX=new Set(['oceanking','kokuen','yamishio','shidenryuga','karyuzan','genryujin','baikasenkou','shakunetsu','genei','utsuro','kourin','tamabi','reioukan']);
const STRONG_SELF=new Set(['tsunami','demonclaw','absolutezero','daikaishou','earthrage','senba','crabhammer']);

/* ---------- 強い技の作り直し ---------- */
// つなみ・だいかいしょう（大きな水の壁が押しよせる）
NFX.tsunami=async c=>{const {aM,dM,d,n}=c;c.camA();await swirl(aM.position.clone(),0x80c8ff,0.5,1,2,0x2060ff);const from=aM.position.clone().addScaledVector(n,-1.5),to=dM.position.clone().addScaledVector(n,0.3);
  camGo(aM.position.clone().addScaledVector(c.side,4).addScaledVector(n,1).add(V(0,1.8,0)),aM.position.clone().lerp(dM.position,0.5),0.4);await waterWall(c,{from,to,w:5,h:3,rise:0.5,dur:0.8});B.shake=0.5;await c.impact(dM,d,0x60b0ff,1.7,n);await bubbleUp(dM.position.clone(),0xc0e8ff,1.2,0.5);};
// まおうのつめ（赤黒い巨大な爪あと）
NFX.demonclaw=async c=>{const {aM}=c;c.camA();const back=await tintSky(0x200008,0.5,0.3);flashMon(aM,0xff2040,0.6);await emit(0.4,50,()=>sp({tex:'soft',color:0x300010,add:false,pos:aM.position.clone().add(V(rnd(-0.7,0.7),rnd(0,1.2),rnd(-0.7,0.7))),vel:V(0,1.4,0),life:0.6,s0:0.3,s1:0.7,op:0.7}));
  await lunge(c,async()=>{const {d,dM,n,side}=c;for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(0.07,2.6,0.07),new THREE.MeshBasicMaterial({color:i%2?0xff3050:0xffa0b0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.copy(d).addScaledVector(side,(i-2)*0.28);m.lookAt(m.position.clone().add(n));m.rotateX(Math.PI/2);m.rotateZ(0.55);meshP(m,{pos:m.position.clone(),life:0.5,s0:0.2,s1:1.2});await wait(25);}
    scrFlash(0.6,90);B.shake=0.4;await c.impact(dM,d,0xff3050,1.7,n);},0.45);await back();};
// ごっかんのいぶき（凍える息で氷に閉じこめ、砕く）
NFX.absolutezero=async c=>{const {a,d,n,dM}=c;c.camA();const back=await tintSky(0x60a0d0,0.3,0.3);flashL(0xa0e0ff,4,a,1.5);await wait(150);c.camD();const L=a.distanceTo(d);
  await emit(0.8,140,()=>{const q=a.clone().addScaledVector(n,0.45);const v=n.clone().multiplyScalar(L/0.45).add(V(rnd(-0.6,0.6),rnd(-0.3,0.6),rnd(-0.6,0.6)));if(Math.random()<0.2)meshP(iceMesh(0.06),{pos:q,vel:v,life:0.45,s0:1,s1:0.6,spin:10});else sp({tex:'soft',color:0xd8f6ff,pos:q,vel:v,life:0.45,s0:0.2,s1:0.9,op:0.7});});
  const h=Math.max(1,monH(dM));const ice=new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshStandardMaterial({color:0xd8f6ff,emissive:0x60c8ff,emissiveIntensity:0.4,transparent:true,opacity:0.7,roughness:0.05,flatShading:true}));ice.position.copy(dM.position).add(V(0,h*0.5,0));ice.scale.set(0.01,0.01,0.01);battleScene.add(ice);
  await tween(0.45,k=>ice.scale.set(h*0.8*ezo(k)+0.01,h*0.75*ezo(k)+0.01,h*0.8*ezo(k)+0.01));for(let i=0;i<10;i++)sp({tex:'star',color:0xffffff,pos:ice.position.clone().add(V(rnd(-0.6,0.6),rnd(-0.6,0.6),rnd(-0.6,0.6))),life:0.4,s0:0.1,s1:0.5});await wait(450);
  battleScene.remove(ice);scrFlash(0.6,90);for(let i=0;i<26;i++)meshP(iceMesh(rnd(0.06,0.14)),{pos:dM.position.clone().add(V(rnd(-0.4,0.4),rnd(0.2,h),rnd(-0.4,0.4))),vel:V(rnd(-3.5,3.5),rnd(1,4.5),rnd(-3.5,3.5)),life:0.8,s0:1,s1:0.5,g:-9,spin:10});await c.impact(dM,d,0xbfe8ff,1.8,n);await back();};

/* ---------- 専用技：最上級の演出 ---------- */
// おおうなばら（さざなみ）：海が満ちて、大波が飲みこむ
NFX.oceanking=async c=>{const {aM,dM,d,n,side}=c;const back=await tintSky(0x061a3a,0.5,0.4);const a0=angOf(n),h=Math.max(1,monH(aM));
  const orb=camOrbit(aM.position.clone(),3+h*0.5,0.5,a0+1.2,a0-0.3,1.6,aM.position.clone().add(V(0,h*0.5,0)));await Promise.all([swirl(aM.position.clone(),0x80d8ff,1.4,1.1,h+1.6,0x2060ff),swirl(aM.position.clone(),0xffffff,1.4,0.7,h+1,0x60b0ff),orb]);
  flashMon(aM,0x60c0ff,0.8);const mid=aM.position.clone().lerp(dM.position,0.5);camGo(mid.clone().addScaledVector(side,6).add(V(0,3.2,0)),mid,0.5);
  const sea=new THREE.Mesh(new THREE.CircleGeometry(9,48),new THREE.MeshStandardMaterial({color:0x2a70c0,emissive:0x0a3070,emissiveIntensity:0.4,transparent:true,opacity:0.7,roughness:0.05,depthWrite:false}));sea.rotation.x=-Math.PI/2;sea.position.copy(mid).add(V(0,-0.4,0));sea.position.y=aM.position.y-0.4;battleScene.add(sea);
  await Promise.all([tween(0.7,k=>sea.position.y=aM.position.y-0.4+k*0.55),bubbleUp(mid.clone(),0xc0e8ff,4,0.7)]);
  for(let i=0;i<3;i++){sp({tex:'glow',color:0xd0f0ff,pos:aM.position.clone().add(V(0,0.4,0)),life:0.4,s0:0.4,s1:2.5,op:0.6});await wait(90);}
  await waterWall(c,{from:aM.position.clone().addScaledVector(n,-2),to:dM.position.clone().addScaledVector(n,0.4),w:7,h:4.2,rise:0.6,dur:1.0,col:0x2a80e0});scrFlash(0.7,140);B.shake=0.6;
  await c.impact(dM,d,0x60c0ff,2,n);await swirl(dM.position.clone(),0x80d8ff,0.6,1.3,2.4,0x2060ff);await tween(0.5,k=>{sea.position.y-=0.012;sea.material.opacity=0.7*(1-k);});battleScene.remove(sea);await back(0.5);await camBack(0.4);};
// こくえんは（ミネゾーウ）：黒い炎が噴きあがり、黒炎の竜が襲いかかる
NFX.kokuen=async c=>{const {aM,dM,d,n,side}=c;const back=await tintSky(0x1a0004,0.6,0.4);const a0=angOf(n),h=Math.max(1,monH(aM));const orb=camOrbit(aM.position.clone(),2.6+h*0.6,0.3,a0+0.8,a0+0.1,1.4,aM.position.clone().add(V(0,h*0.6,0)));
  await Promise.all([orb,emit(1.4,110,k=>{const a=rnd(0,6.28),r=0.9+k*0.6;const p=aM.position.clone().add(V(Math.cos(a)*r,0.05,Math.sin(a)*r));if(Math.random()<0.55)sp({tex:'soft',color:0x140408,add:false,pos:p,vel:V(0,rnd(2,3.5),0),life:0.6,s0:0.35,s1:0.8,op:0.8});else sp({tex:'glow',color:0xff3010,c1:0x400000,pos:p,vel:V(0,rnd(2,4),0),life:0.5,s0:0.35,s1:0.04});})]);
  for(let i=0;i<3;i++){sp({tex:'ring',color:0xff3010,pos:aM.position.clone().add(V(0,h*0.6,0)),life:0.4,s0:0.5,s1:3.4,op:0.8});B.shake=0.35;scrFlash(0.25,50);await wait(120);}
  const st=aM.position.clone().add(V(0,h*0.7,0)),en=dM.position.clone().add(V(0,0.6,0));camGo(st.clone().lerp(en,0.5).addScaledVector(side,5.5).add(V(0,2.6,0)),st.clone().lerp(en,0.5),0.4);
  await serpent(k=>arcPath(st,en,2.6)(k).addScaledVector(side,Math.sin(k*Math.PI*2)*0.8),{dur:1.0,col:0xff3010,c1:0x200000,w:0.42,head:0xff6040,col2:0x200008,tex2:'soft'});c.camD();
  scrFlash(0.7,120);pillar(dM.position.clone(),0x200008,4,1.1,0.9);pillar(dM.position.clone(),0xff3010,4.5,1,0.6);
  await Promise.all([c.impact(dM,d,0xff3010,2,n),emit(1.0,120,()=>{const a=rnd(0,6.28),r=rnd(0.3,1);const p=dM.position.clone().add(V(Math.cos(a)*r,rnd(0,0.3),Math.sin(a)*r));if(Math.random()<0.5)sp({tex:'soft',color:0x140408,add:false,pos:p,vel:V(0,rnd(2,4),0),life:0.6,s0:0.35,s1:0.9,op:0.8});else sp({tex:'glow',color:0xff4020,c1:0x500000,pos:p,vel:V(0,rnd(2,4),0),life:0.55,s0:0.4,s1:0.04});})]);
  await emit(0.6,30,()=>sp({tex:'glow',color:0xff6030,pos:dM.position.clone().add(V(rnd(-1,1),rnd(2,3),rnd(-1,1))),vel:V(0,-1.5,0),life:0.8,s0:0.1,s1:0.02}));await back(0.5);await camBack(0.4);};
// やみしお（ウミボウズ）：黒い海から大入道の影が立ちあがり、黒い潮を浴びせる
NFX.yamishio=async c=>{const {aM,dM,d,n,side}=c;const back=await tintSky(0x08061a,0.6,0.4);const p=dM.position.clone();c.camA();
  const sea=new THREE.Mesh(new THREE.CircleGeometry(6,40),new THREE.MeshStandardMaterial({color:0x1a1030,emissive:0x100830,emissiveIntensity:0.4,transparent:true,opacity:0,roughness:0.1,depthWrite:false}));sea.rotation.x=-Math.PI/2;sea.position.copy(aM.position.clone().lerp(p,0.5)).add(V(0,0.12,0));battleScene.add(sea);
  await Promise.all([tween(0.6,k=>sea.material.opacity=0.75*k),emit(0.8,50,()=>sp({tex:'soft',color:0x403060,add:false,pos:sea.position.clone().add(V(rnd(-4,4),0.1,rnd(-4,4))),vel:V(0,0.4,0),life:1,s0:0.6,s1:1.4,op:0.4}))]);
  const H=Math.max(2.4,monH(dM)*2.2);const ghost=new THREE.Group();const body=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),new THREE.MeshBasicMaterial({color:0x0a0614,transparent:true,opacity:0.88,depthWrite:false}));body.scale.set(H*0.45,H*0.6,H*0.35);ghost.add(body);
  const eyes=[];for(const s of [-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(H*0.06,10,8),new THREE.MeshBasicMaterial({color:0x9ad8ff,transparent:true,opacity:0}));e.position.set(s*H*0.15,H*0.18,H*0.33);ghost.add(e);eyes.push(e);}
  ghost.position.copy(p).addScaledVector(n,1.6).add(V(0,-H*0.7,0));ghost.lookAt(ghost.position.clone().addScaledVector(n,-1));battleScene.add(ghost);
  camGo(p.clone().addScaledVector(n,-4.5).addScaledVector(side,1.5).add(V(0,0.4,0)),p.clone().add(V(0,H*0.6,0)),0.5,false);
  await tween(1.1,k=>{ghost.position.y=p.y-H*0.7+ezo(k)*H*0.85;});await tween(0.25,k=>eyes.forEach(e=>e.material.opacity=k));B.shake=0.25;await wait(450);
  c.camD();for(let i=0;i<40;i++)sp({tex:'soft',color:i%3?0x2a1a50:0x7090d0,add:!(i%3),pos:ghost.position.clone().add(V(rnd(-1,1),H*0.5,rnd(-1,1))),vel:n.clone().multiplyScalar(-rnd(2,4)).add(V(rnd(-1,1),rnd(-2,0.5),rnd(-1,1))),life:0.7,s0:0.4,s1:0.9,op:0.8});
  await c.impact(dM,d,0x7060c0,1.4,n);await tween(0.6,k=>{ghost.position.y-=0.06;body.material.opacity=0.88*(1-k);eyes.forEach(e=>e.material.opacity=1-k);});battleScene.remove(ghost);
  c.camA();flashMon(aM,0x7060c0,0.6);await swirl(aM.position.clone(),0x8070d0,0.6,0.8,1.8);await tween(0.4,k=>sea.material.opacity=0.75*(1-k));battleScene.remove(sea);await back(0.4);await camBack(0.4);};
// しでんりゅうが（コウメ）：紫電の竜が天へ昇り、牙となって食らいつく
NFX.shidenryuga=async c=>{const {aM,dM,d,n,side}=c;const back=await tintSky(0x0c0418,0.65,0.4);const h=Math.max(1,monH(aM)),a0=angOf(n);
  const orb=camOrbit(aM.position.clone(),3.2+h*0.5,0.6,a0+1,a0+2.2,1.6,aM.position.clone().add(V(0,h+0.5,0)));
  const strikes=(async()=>{for(let i=0;i<5;i++){const q=aM.position.clone().add(V(rnd(-1.6,1.6),0,rnd(-1.6,1.6)));bolt(q.clone().add(V(0,6,0)),q,0xd0a0ff,0.18);groundRing(q,0xb070ff,0.8,0.4);scrFlash(0.2,40);await wait(150);}})();
  await Promise.all([orb,strikes,serpent(helix(aM.position.clone(),1,h+2.6,2.2),{dur:1.5,col:0xb070ff,c1:0x4020ff,w:0.3,head:0xe0c0ff,each:p=>{if(Math.random()<0.25)bolt(p,p.clone().add(V(rnd(-0.6,0.6),rnd(-0.6,0.6),rnd(-0.6,0.6))),0xe0c0ff,0.1);}})]);
  const top=aM.position.clone().add(V(0,h+2.6,0)),en=dM.position.clone().add(V(0,0.6,0));camGo(top.clone().lerp(en,0.5).addScaledVector(side,5).add(V(0,1.5,0)),top.clone().lerp(en,0.6),0.35);
  await serpent(k=>top.clone().lerp(en,ez(k)).add(V(0,Math.sin(k*Math.PI)*1.2,0)).addScaledVector(side,Math.sin(k*Math.PI*3)*0.5),{dur:0.6,col:0xb070ff,c1:0x4020ff,w:0.38,head:0xe0c0ff});c.camD();
  await jaws(en,0xe0c0ff,1.4);scrFlash(0.9,140);for(let i=0;i<10;i++)bolt(en.clone(),en.clone().add(V(rnd(-1.8,1.8),rnd(-0.6,2),rnd(-1.8,1.8))),0xd0a0ff,0.3);quakeFx(dM.position,0xb070ff,0.8);
  await c.impact(dM,d,0xb070ff,2,n);for(let i=0;i<4;i++){bolt(dM.position.clone().add(V(rnd(-0.6,0.6),5,rnd(-0.6,0.6))),dM.position.clone().add(V(0,0.4,0)),0xd0a0ff,0.15);await wait(80);}await back(0.5);await camBack(0.4);};
// かりゅうざん（コタロー）：炎の竜をまとい、天から大きく斬りおろす
NFX.karyuzan=async c=>{const {aM,dM,d,n,side}=c;const back=await tintSky(0x1a0800,0.5,0.4);const h=Math.max(1,monH(aM)),a0=angOf(n);const o=aM.position.clone();
  const orb=camOrbit(o.clone(),3+h*0.5,0.4,a0-1,a0+0.4,1.5,o.clone().add(V(0,h*0.6,0)));await Promise.all([orb,serpent(helix(o.clone(),1,h+1.4,2),{dur:1.4,col:0xff7a30,c1:0xff2000,w:0.3,head:0xffd080}),charge(o.clone(),0xffa040,1.2,1.4)]);
  flashMon(aM,0xff7a30,0.6);B.shake=0.2;c.camA();const top=o.clone().add(V(0,4,0));await tween(0.35,k=>{aM.position.lerpVectors(o,top,ezo(k));flameAt(aM.position,0xffa040,0xff2000,0.5);});
  camGo(dM.position.clone().addScaledVector(n,-3.5).addScaledVector(side,2.5).add(V(0,1,0)),dM.position.clone().add(V(0,1.6,0)),0.3);await wait(250);
  const hit=dM.position.clone().addScaledVector(n,-0.6);hit.y=o.y+0.8;await tween(0.16,k=>{aM.position.lerpVectors(top,hit,k*k);for(let i=0;i<3;i++)flameAt(aM.position.clone().add(V(rnd(-0.3,0.3),rnd(0,0.6),rnd(-0.3,0.3))),0xffa040,0xff2000,0.55);});
  bigSlash(c.d,0xff7a30,2,[0.1,0.3,1.45]);await wait(70);bigSlash(c.d,0xffd080,1.6,[0.1,-0.3,-1.4]);scrFlash(0.85,130);
  for(let i=0;i<4;i++){const a=i/4*6.28+0.78;pillar(dM.position.clone().add(V(Math.cos(a)*0.9,0,Math.sin(a)*0.9)),0xff6020,3.2,0.7,0.35);}pillar(dM.position.clone(),0xffa040,4,0.8,0.7);
  for(let i=0;i<30;i++)sp({tex:'glow',color:0xffa040,c1:0xff2000,pos:c.d.clone(),vel:V(rnd(-1,1),rnd(-0.2,1.3),rnd(-1,1)).normalize().multiplyScalar(rnd(3,6)),life:0.6,s0:0.4,s1:0.04,drag:3});quakeFx(dM.position,0xff6020,0.9);
  await c.impact(dM,d,0xff7a30,2,n);await tween(0.35,k=>aM.position.lerpVectors(hit,o,ez(k)));aM.position.copy(o);await emit(0.6,30,()=>sp({tex:'glow',color:0xffa040,pos:dM.position.clone().add(V(rnd(-1,1),rnd(2,3),rnd(-1,1))),vel:V(0,-1.5,0),life:0.8,s0:0.1,s1:0.02}));await back(0.5);await camBack(0.4);};
// げんりゅうじん（サスケ）：分身が四方から斬りぬけ、幻の竜とともに十字に断つ
NFX.genryujin=async c=>{const {aM,dM,d,n,side}=c;const back=await tintSky(0x0a0618,0.6,0.4);const o=aM.position.clone(),p=dM.position.clone(),h=Math.max(1,monH(aM));c.camA();
  for(let i=0;i<3;i++){afterimage(aM,0x9a7aff,o.clone().addScaledVector(side,(i-1)*0.8),0.6,0.5);await wait(100);}flashMon(aM,0x9a7aff,0.5);aM.visible=false;
  camOrbit(p.clone(),4,1.6,angOf(n)+Math.PI,angOf(n)+Math.PI+2.4,2.2,p.clone().add(V(0,0.7,0)));const sv=serpent(helix(p.clone(),1.4,2.4,1.6),{dur:2.0,col:0x9a7aff,c1:0x5030ff,w:0.28,head:0xd0c0ff});
  for(let i=0;i<7;i++){const a=i/7*6.28*1.3+0.3;const st=p.clone().add(V(Math.cos(a)*2.2,0,Math.sin(a)*2.2)),en=p.clone().add(V(-Math.cos(a)*2.2,0,-Math.sin(a)*2.2));afterimage(aM,0x9a7aff,st,0.25,0.7);
    await tween(0.08,k=>sp({tex:'glow',color:0xb0a0ff,pos:st.clone().lerp(en,k).add(V(0,0.6,0)),life:0.3,s0:0.4,s1:0.05}));afterimage(aM,0xb0a0ff,en,0.3,0.5);bigSlash(d,0xb0a0ff,0.9,[rnd(-0.5,0.5),a,rnd(0,3)]);battleImpactSound(1);flashMon(dM,0xffffff,0.06);B.shake=0.12;await wait(90);}
  await sv;c.camD();aM.position.copy(p).addScaledVector(n,-1);aM.visible=true;afterimage(aM,0xffffff,null,0.3,0.8);await wait(200);
  const m1=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.06,4),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,blending:THREE.AdditiveBlending}));const m2=m1.clone();[[m1,0.7],[m2,-0.7]].forEach(([m,r])=>{m.position.copy(d);m.lookAt(d.clone().add(side));m.rotateX(r);meshP(m,{pos:d.clone(),life:0.5,s0:0.3,s1:1.2});});
  scrFlash(0.9,150);quakeFx(p,0x9a7aff,0.9);await c.impact(dM,d,0x9a7aff,2,n);const cur=aM.position.clone();await tween(0.35,k=>aM.position.lerpVectors(cur,o,ez(k)));aM.position.copy(o);await back(0.5);await camBack(0.4);};
// ばいかせんこう（コウメ）：梅の花の陣に、花びらごとに雷が落ちる
NFX.baikasenkou=async c=>{const {aM,dM,d,n,side}=c;const back=await tintSky(0x14060e,0.55,0.4);const p=dM.position.clone(),h=Math.max(1,monH(aM));
  const orb=camOrbit(aM.position.clone(),2.8+h*0.5,0.5,angOf(n)+0.9,angOf(n)+0.2,1.2,aM.position.clone().add(V(0,h*0.6,0)));await Promise.all([orb,emit(1.2,70,k=>{const a=k*16,r=1;meshP(leafMesh(Math.random()<0.5?0xffb0d0:0xff80b0),{pos:aM.position.clone().add(V(Math.cos(a)*r,0.2+k*h*1.4,Math.sin(a)*r)),vel:V(-Math.sin(a)*1.5,0.3,Math.cos(a)*1.5),life:0.8,s0:1,s1:0.6,spin:6});if(Math.random()<0.2){const q=aM.position.clone().add(V(rnd(-0.6,0.6),rnd(0.2,h),rnd(-0.6,0.6)));bolt(q,q.clone().add(V(rnd(-0.4,0.4),rnd(-0.4,0.4),0)),0xfff080,0.1);}})]);
  camGo(p.clone().addScaledVector(n,-3.8).addScaledVector(side,2.2).add(V(0,3.2,0)),p.clone(),0.5,false);const petals=[];for(let i=0;i<5;i++){const a=i/5*6.28-Math.PI/2;const q=p.clone().add(V(Math.cos(a)*1.25,0.1,Math.sin(a)*1.25));const mc=magicCircle(q,0xff9ad0,0.55);petals.push([q,mc]);await wait(90);}
  const center=magicCircle(p.clone().add(V(0,0.12,0)),0xfff080,0.6);await emit(0.6,60,()=>meshP(leafMesh(0xffb0d0),{pos:p.clone().add(V(rnd(-2,2),rnd(2.5,3.5),rnd(-2,2))),vel:V(rnd(-0.5,0.5),-1.8,rnd(-0.5,0.5)),life:1,s0:1,s1:0.6,spin:5}));
  for(const [q] of petals){bolt(q.clone().add(V(rnd(-0.3,0.3),6,rnd(-0.3,0.3))),q,0xfff6c0,0.25);pillar(q,0xfff080,3,0.4,0.25);scrFlash(0.3,50);B.shake=0.2;battleImpactSound(1);await wait(130);}
  await wait(150);for(let i=0;i<3;i++)bolt(p.clone().add(V(rnd(-0.2,0.2),8,rnd(-0.2,0.2))),p.clone().add(V(0,0.5,0)),0xffffff,0.3);pillar(p.clone(),0xfff6c0,6,0.7,0.8);scrFlash(1,160);
  for(let i=0;i<24;i++)meshP(leafMesh(i%2?0xffb0d0:0xffffff),{pos:p.clone().add(V(0,0.6,0)),vel:V(rnd(-3,3),rnd(1,4),rnd(-3,3)),life:0.9,s0:1.2,s1:0.6,g:-4,spin:9});c.camD();await c.impact(dM,d,0xffe080,2,n);petals.forEach(([q,mc])=>mc.stop());await center.stop();await back(0.5);await camBack(0.4);};
// しゃくねつまい（コタロー）：舞うたびに炎の輪が広がり、炎の竜巻が相手を包む
NFX.shakunetsu=async c=>{const {aM,dM,d,n}=c;const back=await tintSky(0x1a0600,0.5,0.4);const o=aM.rotation.y,h=Math.max(1,monH(aM)),a0=angOf(n);
  const orb=camOrbit(aM.position.clone(),3+h*0.5,0.5,a0+0.6,a0+2.6,1.6,aM.position.clone().add(V(0,h*0.5,0)));
  const rings=(async()=>{for(let i=0;i<4;i++){groundRing(aM.position,0xff7a30,2+i*0.8,0.6);await wait(350);}})();
  await Promise.all([orb,rings,tween(1.5,k=>aM.rotation.y=o+ez(k)*Math.PI*6),swirl(aM.position.clone(),0xffb040,1.5,1.1,h+1.2,0xff2000)]);aM.rotation.y=o;flashMon(aM,0xff7a30,0.6);
  c.camD();const p=dM.position.clone();camGo(p.clone().addScaledVector(n,-4).addScaledVector(c.side,2).add(V(0,1.4,0)),p.clone().add(V(0,1.2,0)),0.4);
  await emit(1.3,200,k=>{const a=rnd(0,6.28),y=rnd(0,3.2*Math.min(1,k*2)),r=0.3+y*0.35+(1-k)*0.4;sp({tex:'glow',color:Math.random()<0.5?0xffb040:0xff5010,c1:0xff2000,pos:p.clone().add(V(Math.cos(a)*r,y,Math.sin(a)*r)),vel:V(-Math.sin(a)*4,1.5,Math.cos(a)*4),life:0.35,s0:0.35,s1:0.04});if(Math.random()<0.1)meshP(leafMesh(0xff8030),{pos:p.clone().add(V(Math.cos(a)*1.2,y,Math.sin(a)*1.2)),vel:V(-Math.sin(a)*3,1,Math.cos(a)*3),life:0.5,s0:1,s1:0.5,spin:8});});
  scrFlash(0.8,130);pillar(p.clone(),0xffa040,5,0.7,0.9);for(let i=0;i<30;i++)sp({tex:'glow',color:0xffc040,c1:0xff2000,pos:p.clone().add(V(0,rnd(0.5,2.5),0)),vel:V(rnd(-4,4),rnd(1,4),rnd(-4,4)),life:0.6,s0:0.35,s1:0.04,drag:3});quakeFx(p,0xff6020,0.7);await c.impact(dM,d,0xff7a30,1.9,n);await back(0.5);await camBack(0.4);};
// げんえいしゅりけん（サスケ）：大きな手裏剣が幻に分かれ、四方から降りそそぐ
NFX.genei=async c=>{const {aM,dM,d,n,side}=c;const back=await tintSky(0x0a0618,0.55,0.4);const h=Math.max(1,monH(aM));const top=aM.position.clone().add(V(0,h+1.4,0));
  const big=shurikenMesh(0xd8d0ff);big.scale.setScalar(0.01);big.position.copy(top);battleScene.add(big);camGo(aM.position.clone().addScaledVector(n,-3).addScaledVector(side,1.5).add(V(0,0.4,0)),top,0.4,false);
  await tween(0.9,k=>{big.scale.setScalar(Math.max(0.01,ezo(k)*0.9));big.rotation.z+=0.35;big.lookAt(big.position.clone().add(n));big.rotateZ(k*40);sp({tex:'glow',color:0xb0a0ff,pos:top.clone().add(V(rnd(-0.8,0.8),rnd(-0.8,0.8),0)),life:0.3,s0:0.3,s1:0.05});});
  scrFlash(0.4,70);battleScene.remove(big);const ss=[];for(let i=0;i<8;i++){const m=shurikenMesh(i%2?0xd8d0ff:0xb0a0ff);m.material=m.material.clone();m.material.transparent=true;m.material.opacity=0.8;m.scale.setScalar(0.24);battleScene.add(m);ss.push(m);}
  await tween(0.6,k=>ss.forEach((m,i)=>{const a=i/8*6.28+k*6;m.position.copy(top).add(V(Math.cos(a)*1.6*ezo(k),Math.sin(a)*0.5,Math.sin(a)*1.6*ezo(k)));m.rotation.z+=0.5;}));
  const p=dM.position.clone().add(V(0,0.6,0));camGo(p.clone().addScaledVector(n,-4.5).addScaledVector(side,3).add(V(0,2.2,0)),p,0.35);
  for(let i=0;i<ss.length;i++){const m=ss[i],st=m.position.clone(),tg=p.clone().add(V(rnd(-0.3,0.3),rnd(-0.2,0.3),rnd(-0.3,0.3)));tween(0.28,k=>{m.position.lerpVectors(st,tg,k).add(V(0,Math.sin(k*Math.PI)*0.8,0));m.rotation.z+=0.6;}).then(()=>{battleScene.remove(m);slash(tg,0xb0a0ff);sp({tex:'star',color:0xd8d0ff,pos:tg,life:0.25,s0:0.3,s1:1});battleImpactSound(1);flashMon(dM,0xffffff,0.05);});await wait(110);}
  await wait(300);const fin=shurikenMesh(0xffffff);fin.scale.setScalar(0.5);c.camA();await shot(c,{mesh:fin,col:0xd8d0ff,size:0.4,dur:0.35,tl:0.4,each:m=>m.rotation.z+=0.7});c.camD();scrFlash(0.85,130);
  for(let i=0;i<4;i++)bigSlash(d,0xb0a0ff,1.2,[rnd(-0.5,0.5),i*0.8,rnd(0,3)]);quakeFx(dM.position,0xb0a0ff,0.7);await c.impact(dM,d,0xb0a0ff,1.9,n);await back(0.5);await camBack(0.4);};
// うつろのかくほう（ヴォイドレム）：宇宙のような闇に虚ろの球が生まれ、すべてを撃ちぬく
NFX.utsuro=async c=>{const {a,aM,dM,d,n,side}=c;const back=await tintSky(0x020008,0.8,0.5);const mid=aM.position.clone().lerp(dM.position,0.5);starField(mid,70,0xd0c0ff);const h=Math.max(1,monH(aM)),a0=angOf(n);
  const core=new THREE.Mesh(new THREE.SphereGeometry(0.3,20,14),new THREE.MeshBasicMaterial({color:0x000000}));core.position.copy(a).addScaledVector(n,1).add(V(0,0.5,0));core.scale.setScalar(0.01);battleScene.add(core);
  const disks=[];for(let i=0;i<2;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(0.6+i*0.25,0.035,6,48),new THREE.MeshBasicMaterial({color:i?0xff60c0:0xb090ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));r.position.copy(core.position);r.rotation.set(1.2+i*0.3,0.3*i,0);r.scale.setScalar(0.01);battleScene.add(r);disks.push(r);}
  const orb=camOrbit(core.position.clone(),3.6+h*0.4,0.2,a0+2.2,a0+0.9,2.0,core.position.clone());
  await Promise.all([orb,emit(2.0,110,k=>{core.scale.setScalar(0.01+ezo(k)*1.5);disks.forEach((r,i)=>{r.scale.setScalar(0.01+ezo(k)*1.6);r.rotation.z+=0.12*(i?-1:1);});const q=core.position.clone().add(V(rnd(-2.5,2.5),rnd(-1.5,2.5),rnd(-2.5,2.5)));if(Math.random()<0.15)meshP(rockMesh(rnd(0.04,0.09),0x302838),{pos:q,vel:core.position.clone().sub(q).multiplyScalar(1.8),life:0.55,s0:1,s1:0.2,spin:6});else sp({tex:'glow',color:Math.random()<0.5?0x8060ff:0xff60c0,pos:q,vel:core.position.clone().sub(q).multiplyScalar(2),life:0.48,s0:0.18,s1:0.02});if(k>0.5)B.shake=0.1+k*0.25;})]);
  for(let i=0;i<3;i++){sp({tex:'ring',color:0xd0b0ff,pos:core.position.clone(),life:0.4,s0:3.2,s1:0.3,op:0.8});await wait(120);}scrFlash(0.5,80);
  camGo(core.position.clone().addScaledVector(side,5.5).addScaledVector(n,1).add(V(0,1.6,0)),mid,0.3);
  await beam(c,{from:core.position.clone(),col:0x8060ff,core:0x100020,w:0.55,dur:1.3,wob:0.35,each:(k,st,dir)=>{const L=st.distanceTo(d);for(let i=0;i<2;i++){const t=rnd(0,L),a=k*30+t*3;sp({tex:'glow',color:i?0xff60c0:0xb090ff,pos:st.clone().addScaledVector(dir,t).addScaledVector(side,Math.cos(a)*0.7).add(V(0,Math.sin(a)*0.7,0)),life:0.25,s0:0.2,s1:0.03});}B.shake=0.35;}});
  battleScene.remove(core);disks.forEach(r=>battleScene.remove(r));c.camD();const bh=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.92}));bh.position.copy(d);bh.scale.setScalar(0.01);battleScene.add(bh);
  await tween(0.4,k=>bh.scale.setScalar(0.01+ezo(k)*1.6*Math.max(1,monH(dM)*0.7)));await wait(150);await tween(0.15,k=>bh.scale.multiplyScalar(0.8));battleScene.remove(bh);scrFlash(1,220);quakeFx(dM.position,0x8060ff,1.3);
  for(let i=0;i<5;i++)groundRing(dM.position,i%2?0xff60c0:0x8060ff,1.5+i*0.9,0.7);for(let i=0;i<40;i++)sp({tex:'glow',color:i%2?0xb090ff:0xffffff,pos:d.clone(),vel:V(rnd(-1,1),rnd(-0.3,1.2),rnd(-1,1)).normalize().multiplyScalar(rnd(4,8)),life:0.6,s0:0.5,s1:0.04,drag:3});
  await c.impact(dM,d,0x8060ff,2.2,n);await wait(300);await back(0.6);await camBack(0.4);};
// こうりんのさばき（リンシオン）：天に光の陣がひらき、裁きの光柱がおりる
NFX.kourin=async c=>{const {aM,dM,d,n,side}=c;const back=await tintSky(0x1a1404,0.5,0.4);const p=dM.position.clone(),h=Math.max(1,monH(aM)),a0=angOf(n);
  const orb=camOrbit(aM.position.clone(),3+h*0.5,0.4,a0+1,a0+0.2,1.3,aM.position.clone().add(V(0,h*0.7,0)));const halo=magicCircle(aM.position.clone().add(V(0,h+0.4,0)),0xffe8a0,0.6);
  await Promise.all([orb,pillar(aM.position.clone(),0xffe8a0,h+3,1.2,0.7),emit(1.2,50,()=>sp({tex:'star',color:0xffe8a0,pos:aM.position.clone().add(V(rnd(-1,1),rnd(0,h+1),rnd(-1,1))),vel:V(0,1,0),life:0.6,s0:0.12,s1:0.04}))]);
  const sky=magicCircle(p.clone().add(V(0,4.2,0)),0xffe8a0,2.2);const gr=magicCircle(p.clone().add(V(0,0.1,0)),0xffd070,1.8);camGo(p.clone().addScaledVector(n,-5).addScaledVector(side,2.5).add(V(0,0.3,0)),p.clone().add(V(0,2.4,0)),0.6,false);
  await emit(1.0,50,()=>meshP(featherMesh(0xfff8e0),{pos:p.clone().add(V(rnd(-2,2),rnd(3.5,4.2),rnd(-2,2))),vel:V(rnd(-0.3,0.3),-1.6,rnd(-0.3,0.3)),life:1.4,s0:1,s1:0.7,spin:3}));
  for(let i=0;i<8;i++){const a=i/8*6.28;pillar(p.clone().add(V(Math.cos(a)*1.6,0,Math.sin(a)*1.6)),0xffe8a0,4.4,0.7,0.16);battleImpactSound(0.5);await wait(80);}
  await wait(250);c.camD();scrFlash(1,220);pillar(p.clone(),0xffffff,9,1,1.1);pillar(p.clone(),0xffe8a0,9,1.1,1.5);for(let i=0;i<34;i++)sp({tex:'star',color:0xffe8a0,pos:p.clone().add(V(0,rnd(0,4),0)),vel:V(rnd(-4,4),rnd(-1,2),rnd(-4,4)),life:0.7,s0:0.22,s1:0.05});quakeFx(p,0xffe8a0,0.9);
  await c.impact(dM,d,0xffe8a0,2,n);sky.stop();gr.stop();c.camA();await emit(0.7,50,()=>{const st=p.clone().add(V(rnd(-0.6,0.6),rnd(0.3,1.4),rnd(-0.6,0.6)));sp({tex:'glow',color:0xffe8a0,pos:st,vel:aM.position.clone().add(V(0,0.8,0)).sub(st).multiplyScalar(1.6),life:0.6,s0:0.2,s1:0.05});});
  flashMon(aM,0xffe8a0,0.5);sfx('heal');await halo.stop();await back(0.5);await camBack(0.4);};
// たまびのしるべ（レイオウ）：青い魂火が道をしるし、魂を連れて相手をつつみ、命を持ち帰る
NFX.tamabi=async c=>{const {aM,dM,d,n,side}=c;const back=await tintSky(0x020614,0.7,0.5);const st=aM.position.clone(),en=dM.position.clone(),h=Math.max(1,monH(aM));const mid=st.clone().lerp(en,0.5);
  camGo(mid.clone().addScaledVector(side,5.5).add(V(0,2.6,0)),mid,0.5,false);const lamps=[];for(let i=0;i<7;i++){const k=(i+0.5)/7;for(const s of [-1,1])lamps.push(st.clone().lerp(en,k).addScaledVector(side,s*0.9).add(V(0,0.6,0)));}
  const lit=[];const iv=setInterval(()=>lit.forEach(q=>flameAt(q,0x9ad8ff,0x3050ff,0.28)),45);for(let i=0;i<lamps.length;i+=2){lit.push(lamps[i],lamps[i+1]);sfx&&battleImpactSound(0.3);await wait(140);}
  await serpent(k=>st.clone().lerp(en,k).add(V(0,0.9+Math.sin(k*Math.PI*4)*0.25,0)),{dur:1.0,col:0x9ad8ff,c1:0x3050ff,w:0.22,head:0xd0f0ff,each:(p)=>{if(Math.random()<0.2)meshP(soulOrb(0xbfe0ff),{pos:p.clone(),vel:V(rnd(-0.4,0.4),0.6,rnd(-0.4,0.4)),life:0.7,s0:1,s1:0.4});}});
  c.camD();await serpent(helix(en.clone(),1.1,2.6,2),{dur:1.0,col:0x9ad8ff,c1:0x3050ff,w:0.3,head:0xd0f0ff});scrFlash(0.7,120);pillar(en.clone(),0x9ad8ff,5,0.9,0.8);for(let i=0;i<3;i++)groundRing(en,0x6080ff,1.4+i*0.8,0.6);await c.impact(dM,d,0x9ad8ff,1.9,n);
  clearInterval(iv);camGo(mid.clone().addScaledVector(side,5.5).add(V(0,2.6,0)),mid,0.4,false);const souls=[];for(let i=0;i<6;i++){const o=soulOrb(0xbfe0ff);o.position.copy(en).add(V(rnd(-0.5,0.5),rnd(0.4,1.4),rnd(-0.5,0.5)));battleScene.add(o);souls.push([o,o.position.clone(),rnd(0,0.3)]);}
  await tween(1.0,k=>souls.forEach(([o,s0,dl],i)=>{const kk=Math.max(0,Math.min(1,(k-dl)/0.7));o.position.copy(s0).lerp(st.clone().add(V(0,h*0.6,0)),ez(kk)).add(V(0,Math.sin(kk*Math.PI)*1.2,0));flameAt(o.position,0xbfe0ff,0x3050ff,0.18);}));souls.forEach(([o])=>battleScene.remove(o));
  c.camA();flashMon(aM,0x9ad8ff,0.6);sfx('heal');await swirl(st.clone(),0x9ad8ff,0.5,0.8,h+0.5,0x3050ff);await back(0.5);await camBack(0.4);};
// れいおうのかんむり（レイオウ）：魂火が集まって冠となり、王が目ざめる
NFX.reioukan=async c=>{const {aM,n,side}=c;const back=await tintSky(0x020614,0.7,0.5);const h=Math.max(1,monH(aM));const top=aM.position.clone().add(V(0,h+1.4,0)),head=aM.position.clone().add(V(0,h+0.25,0));const a0=angOf(n);
  const orb=camOrbit(aM.position.clone(),3.2+h*0.5,0.3,a0+0.7,a0-0.7,2.6,aM.position.clone().add(V(0,h*0.75,0)));
  const fl=[];for(let i=0;i<14;i++){const a=rnd(0,6.28),r=rnd(2.5,4);fl.push([aM.position.clone().add(V(Math.cos(a)*r,rnd(0.3,2.5),Math.sin(a)*r)),i]);}
  await tween(1.1,k=>fl.forEach(([s0,i])=>{const kk=Math.max(0,Math.min(1,k*1.4-i*0.03));const tg=top.clone().add(V(Math.cos(i/14*6.28)*0.55,0,Math.sin(i/14*6.28)*0.55));flameAt(s0.clone().lerp(tg,ez(kk)),0x9ad8ff,0x3050ff,0.3);}));
  const crown=new THREE.Group();const ring=new THREE.Mesh(new THREE.TorusGeometry(0.5,0.05,8,40),new THREE.MeshBasicMaterial({color:0x9ad8ff,transparent:true,blending:THREE.AdditiveBlending}));ring.rotation.x=Math.PI/2;crown.add(ring);
  for(let i=0;i<7;i++){const a=i/7*6.28;const sp0=new THREE.Mesh(new THREE.ConeGeometry(0.07,0.35,6),new THREE.MeshBasicMaterial({color:0xd0f0ff,transparent:true,blending:THREE.AdditiveBlending}));sp0.position.set(Math.cos(a)*0.5,0.17,Math.sin(a)*0.5);crown.add(sp0);}crown.position.copy(top);battleScene.add(crown);
  const iv=setInterval(()=>{for(let i=0;i<7;i++){const a=i/7*6.28+crown.rotation.y;flameAt(crown.position.clone().add(V(Math.cos(a)*0.5,0.35,Math.sin(a)*0.5)),0x9ad8ff,0x3050ff,0.22);}},40);
  await tween(0.8,k=>{crown.rotation.y+=0.05;crown.scale.setScalar(0.6+0.4*ezo(k));});await tween(0.5,k=>{crown.position.lerpVectors(top,head,ez(k));crown.rotation.y+=0.05;});await orb;
  scrFlash(0.6,110);B.shake=0.3;flashMon(aM,0x9ad8ff,0.9);pillar(aM.position.clone(),0x6080ff,h+4,1.2,1);groundRing(aM.position,0x9ad8ff,2.6,0.7);sfx('heal');
  for(let r=0;r<3;r++){for(let i=0;i<3;i++){const q=aM.position.clone().add(V((i-1)*0.6,0.3,0)).addScaledVector(side,0);const m=new THREE.Mesh(new THREE.ConeGeometry(0.12,0.3,3),new THREE.MeshBasicMaterial({color:[0xff9a60,0x9ad8ff,0xfff080][r],transparent:true,blending:THREE.AdditiveBlending}));meshP(m,{pos:q.clone().addScaledVector(side,(i-1)*0.6),vel:V(0,2.4,0),life:0.6,s0:1,s1:0.6});}await wait(160);}
  await tween(0.8,()=>crown.rotation.y+=0.05);clearInterval(iv);await tween(0.3,k=>crown.scale.setScalar(1-k));battleScene.remove(crown);await back(0.5);await camBack(0.4);};
