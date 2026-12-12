// fx9.js：ユイラ（150・幻）の専用技15種と、タイプが変わる演出。部品は fx2〜fx8 のものを使う

/* ---------- タイプが変わる演出（額の宝石としっぽの種の光の色も変わる） ---------- */
const YU_BASE=0xff9918;
const yuCol=t=>t==='normal'?YU_BASE:new THREE.Color(typeColInt(t)).lerp(new THREE.Color(0xffffff),0.22).getHex();
// モデルの中の光る部品（マテリアル名 TypeLight）の色を変える。dur 秒かけて変える
function setTypeLight(m,col,dur){const mats=[];m.traverse(o=>{if(o.isMesh&&o.material&&/typelight/i.test(o.material.name||''))mats.push(o.material);});if(!mats.length)return Promise.resolve(false);
  const to=new THREE.Color(col),fr=mats.map(mt=>mt.color.clone());// flashMon（光らせる演出）は元の発光色を覚えて戻すので、その覚えている色も新しい色にする（しないと次に光ったとき元の色に戻ってしまう）
  return tween(dur||0.01,k=>mats.forEach((mt,i)=>{mt.color.copy(fr[i]).lerp(to,k);if(mt.emissive){mt.emissive.copy(fr[i]).lerp(to,k);if(mt.userData.e0)mt.userData.e0.c.copy(mt.emissive);}})).then(()=>true);}
async function shiftFx(aM,t){const col=yuCol(t),h=Math.max(1,monH(aM));const lit=setTypeLight(aM,col,0.45);flashMon(aM,col,0.35);
  for(let i=0;i<3;i++)setTimeout(()=>groundRing(aM.position,col,1+i*0.5,0.5),i*90);await emit(0.45,60,k=>{const a=k*22;sp({tex:'star',color:col,pos:aM.position.clone().add(V(Math.cos(a)*0.8,k*(h+0.4),Math.sin(a)*0.8)),life:0.4,s0:0.14,s1:0.03});});await lit;}

/* ---------- 共通の部品：ねがいの星 ---------- */
// 溜め：空が暗くなり、頭上にねがいの星が育つ。返り値 {back,star,top,h}
async function wishIn(c,col,o={}){const {aM,n}=c;const back=await tintSky(o.sky||0x06061a,o.op==null?0.6:o.op,0.4);const h=Math.max(1,monH(aM)),a0=angOf(n);const top=aM.position.clone().add(V(0,h+0.9,0));
  const star=starMesh(col,0.01);star.position.copy(top);battleScene.add(star);const mc=magicCircle(aM.position.clone().add(V(0,0.08,0)),col,1.3);setTypeLight(aM,col,0.3);
  await Promise.all([camOrbit(aM.position.clone(),3+h*0.5,o.camH==null?0.5:o.camH,a0+(o.a0==null?1.1:o.a0),a0+(o.a1==null?0.1:o.a1),1.4,top.clone().add(V(0,-0.6,0))),
    tween(1.3,k=>{star.scale.setScalar(0.01+ezo(k)*0.55);star.rotation.y+=0.06;star.rotation.z+=0.02;if(Math.random()<0.5)sp({tex:'star',color:col,pos:top.clone().add(V(rnd(-0.8,0.8),rnd(-0.8,0.8),rnd(-0.8,0.8))),life:0.4,s0:0.12,s1:0.03});}),charge(aM.position.clone(),col,1.1,1.6)]);
  flashMon(aM,col,0.6);mc.stop();return {back,star,top,h};}
const rmv=(...ms)=>ms.forEach(m=>m&&battleScene.remove(m));

/* ---------- ノーマル：ほしの ねがい ---------- */
// 星が天へのぼって流れ星の雨にくだけ、最後に大きな星が落ちて新星のようにはじける
NFX.yu_normal=async c=>{const {dM,d,n}=c;const col=0xfff0c0;const W=await wishIn(c,YU_BASE,{sky:0x04041a});const sky=dM.position.clone().add(V(0,6,0));
  await tween(0.4,k=>{W.star.position.lerpVectors(W.top,sky,ez(k));W.star.rotation.y+=0.2;});rmv(W.star);starField(dM.position.clone(),60,0xfff0c0);tgtCam(c,5.5,1.5,0.6,2.6,0.4);
  const ps=[];for(let i=0;i<16;i++){const s=starMesh(i%2?0xfff0c0:YU_BASE,0.16);const tg=dM.position.clone().add(V(rnd(-1.6,1.6),0.1,rnd(-1.6,1.6)));const st=tg.clone().add(V(rnd(-2,2),6,rnd(-2,-0.5)));s.position.copy(st);battleScene.add(s);
    ps.push(tween(0.4,k=>{s.position.lerpVectors(st,tg,k);s.rotation.z+=0.3;sp({tex:'glow',color:0xfff0c0,pos:s.position.clone(),life:0.3,s0:0.2,s1:0.03});}).then(()=>{rmv(s);sp({tex:'star',color:0xffffff,pos:tg,life:0.3,s0:0.3,s1:1});groundRing(tg,YU_BASE,0.6,0.4);}));await wait(55);}await Promise.all(ps);
  const big=starMesh(0xffffff,0.6);const st=dM.position.clone().add(V(0,7,0));big.position.copy(st);battleScene.add(big);tgtCam(c,4.5,2,1,1,0.2);await tween(0.35,k=>{big.position.lerpVectors(st,d,k*k);big.rotation.z+=0.4;sp({tex:'glow',color:YU_BASE,pos:big.position.clone(),life:0.4,s0:0.6,s1:0.05});});rmv(big);
  scrFlash(1,180);boom(d,0xfff0c0,YU_BASE,50,1.4);for(let i=0;i<24;i++){const s=starMesh(i%2?0xfff0c0:YU_BASE,0.1);meshP(s,{pos:d.clone(),vel:V(rnd(-1,1),rnd(-0.2,1.2),rnd(-1,1)).normalize().multiplyScalar(rnd(3,6)),life:0.8,s0:1,s1:0.3,drag:2,spin:8});}quakeFx(dM.position,YU_BASE,1.1);await c.impact(dM,d,0xfff0c0,2,n);await finish(W.back);};

/* ---------- ほのお：ほむらの ねがい ---------- */
// 星が炎の鳥になって天へ舞い、炎の翼をひろげて急降下、炎の輪が相手をかこむ
NFX.yu_fire=async c=>{const {dM,d,n,side}=c;const col=0xff7a30;const W=await wishIn(c,col,{sky:0x1a0600,op:0.55});const sky=W.top.clone().add(V(0,4,0));rmv(W.star);
  camGo(c.aM.position.clone().addScaledVector(n,-3).add(V(0,0.4,0)),sky.clone().add(V(0,-1,0)),0.4,false);await serpent(helix(W.top.clone(),0.8,4,1.5),{dur:0.9,col:0xffa040,c1:0xff2000,w:0.35,head:0xffe0a0,each:p=>{for(const s of [1,-1])sp({tex:'glow',color:0xffa040,c1:0xff2000,pos:p.clone().addScaledVector(side,s*rnd(0.3,1.4)).add(V(0,rnd(-0.3,0.3),0)),life:0.3,s0:0.3,s1:0.04});}});
  tgtCam(c,5.5,2,0.8,1.6,0.3);const hit=d.clone();await serpent(k=>sky.clone().lerp(hit,ez(k)).add(V(0,Math.sin(k*Math.PI)*1.5,0)),{dur:0.5,col:0xffa040,c1:0xff2000,w:0.5,head:0xfff0c0,each:p=>{for(const s of [1,-1])for(let i=0;i<2;i++)sp({tex:'glow',color:0xff7a30,c1:0x800000,pos:p.clone().addScaledVector(side,s*rnd(0.4,1.8)).add(V(0,rnd(0,0.6),0)),life:0.3,s0:0.35,s1:0.04});}});
  scrFlash(0.9,140);boom(d,0xffa040,0xff2000,40,1.3);const p=dM.position.clone();for(let i=0;i<10;i++){const a=i/10*6.28;pillar(p.clone().add(V(Math.cos(a)*1.6,0,Math.sin(a)*1.6)),0xff6020,2.4,0.8,0.22);}pillar(p.clone(),0xffa040,5,0.9,0.8);
  await Promise.all([c.impact(dM,d,col,2,n),emit(0.9,60,()=>sp({tex:'glow',color:0xffa040,pos:p.clone().add(V(rnd(-1.6,1.6),rnd(2,3),rnd(-1.6,1.6))),vel:V(0,-1.6,0),life:0.8,s0:0.12,s1:0.02}))]);smoke(p,0x3a2a20,10);await finish(W.back);};

/* ---------- みず：うしおの ねがい ---------- */
// 足もとが海になり、水の竜が相手をめぐって水柱となり、星のしずくの雨がふる
NFX.yu_water=async c=>{const {dM,d,n}=c;const col=0x60b0ff;const W=await wishIn(c,col,{sky:0x041030});rmv(W.star);const p=dM.position.clone();tgtCam(c,5.5,2.6,1.4,1,0.4);
  const sea=new THREE.Mesh(new THREE.CircleGeometry(3,40),new THREE.MeshStandardMaterial({color:0x2a70c0,emissive:0x0a3070,emissiveIntensity:0.4,transparent:true,opacity:0,roughness:0.05,depthWrite:false}));sea.rotation.x=-Math.PI/2;sea.position.copy(p).add(V(0,0.13,0));battleScene.add(sea);await tween(0.35,k=>sea.material.opacity=0.7*k);
  await serpent(helix(p.clone(),1.3,2.6,2.2),{dur:1.3,col:0x80c8ff,c1:0x2060ff,w:0.32,head:0xe0f4ff,each:q=>{if(Math.random()<0.4)sp({tex:'soft',color:0xffffff,pos:q.clone(),vel:V(rnd(-1,1),rnd(-0.5,0.5),rnd(-1,1)),life:0.4,s0:0.2,s1:0.5,op:0.7});}});
  scrFlash(0.7,110);pillar(p.clone(),0x80c8ff,5.5,0.9,0.9);for(let i=0;i<40;i++)sp({tex:'soft',color:i%2?0xffffff:0x80c8ff,pos:p.clone().add(V(rnd(-0.6,0.6),rnd(0,1),rnd(-0.6,0.6))),vel:V(rnd(-2,2),rnd(4,7),rnd(-2,2)),life:0.9,s0:0.3,s1:0.8,op:0.85,g:-8});
  await Promise.all([c.impact(dM,d,col,2,n),emit(1.0,50,()=>{const s=starMesh(0xa0e0ff,0.06);meshP(s,{pos:p.clone().add(V(rnd(-2.5,2.5),rnd(3,4),rnd(-2.5,2.5))),vel:V(0,-5,0),life:0.7,s0:1,s1:0.6,spin:6});})]);await tween(0.4,k=>sea.material.opacity=0.7*(1-k));rmv(sea);await finish(W.back);};

/* ---------- くさ：こもれびの ねがい ---------- */
// 木もれ日の光の筋がさし、相手の足もとに大きな花がひらいて包み、命の光を持ち帰る
NFX.yu_grass=async c=>{const {aM,dM,d,n}=c;const col=0x7ad860;const W=await wishIn(c,col,{sky:0x061a08,op:0.5});rmv(W.star);const p=dM.position.clone();tgtCam(c,5,2.4,1.6,0.6,0.4);
  for(let i=0;i<7;i++){pillar(p.clone().add(V(rnd(-2,2),0,rnd(-2,2))),0xfff0a0,6,1.4,0.15);await wait(90);}await emit(0.6,40,()=>meshP(leafMesh(Math.random()<0.5?0x5ac850:0x9ae070),{pos:p.clone().add(V(rnd(-2,2),rnd(3,4),rnd(-2,2))),vel:V(rnd(-0.4,0.4),-1.8,rnd(-0.4,0.4)),life:1.2,s0:1,s1:0.6,spin:5}));
  const g=new THREE.Group();const pet=[];for(let i=0;i<10;i++){const pe=leafMesh(i%2?0xffc0e0:0xff80b8);pe.scale.set(4,7,1);const a=i/10*6.28;pe.position.set(Math.cos(a)*0.7,0,Math.sin(a)*0.7);pe.rotation.set(-Math.PI/2+0.2,0,a);g.add(pe);pet.push([pe,a]);}g.position.copy(p).add(V(0,0.08,0));g.scale.setScalar(0.01);battleScene.add(g);
  await tween(0.5,k=>g.scale.setScalar(Math.max(0.01,ezo(k))));await tween(0.35,k=>pet.forEach(([pe,a])=>{pe.rotation.x=-Math.PI/2+0.2+k*1.3;}));scrFlash(0.6,100);for(let i=0;i<20;i++)sp({tex:'glow',color:0xfff0a0,pos:p.clone().add(V(rnd(-0.6,0.6),rnd(0.2,1.4),rnd(-0.6,0.6))),vel:V(rnd(-2,2),rnd(1,3),rnd(-2,2)),life:0.6,s0:0.25,s1:0.04});
  await c.impact(dM,d,col,2,n);await tween(0.3,k=>pet.forEach(([pe])=>pe.rotation.x=-Math.PI/2+1.5-k*1.7));for(let i=0;i<14;i++)meshP(leafMesh(0xffc0e0),{pos:p.clone().add(V(0,0.8,0)),vel:V(rnd(-3,3),rnd(1,3),rnd(-3,3)),life:0.8,s0:1,s1:0.5,g:-4,spin:8});rmv(g);
  c.camA();await emit(0.7,50,()=>{const st=p.clone().add(V(rnd(-0.5,0.5),rnd(0.3,1.2),rnd(-0.5,0.5)));sp({tex:'glow',color:0x9aff70,pos:st,vel:aM.position.clone().add(V(0,0.7,0)).sub(st).multiplyScalar(1.7),life:0.6,s0:0.2,s1:0.05});});flashMon(aM,0x9aff70,0.4);sfx('heal');await finish(W.back);};

/* ---------- でんき：いなびかりの ねがい ---------- */
// 星に雷がたまり、相手のまわりに雷が星の形をえがいて走り、中心へ大きな雷が落ちる
NFX.yu_elec=async c=>{const {dM,d,n}=c;const col=0xffe040;const W=await wishIn(c,col,{sky:0x0a0a14,op:0.65});for(let i=0;i<8;i++){bolt(W.top.clone().add(V(rnd(-1.5,1.5),rnd(-1,1.5),rnd(-1.5,1.5))),W.top.clone(),0xfff080,0.15);await wait(60);}
  const sky=dM.position.clone().add(V(0,5,0));tgtCam(c,5.5,1.8,2.6,0.6,0.3);await tween(0.3,k=>{W.star.position.lerpVectors(W.top,sky,ez(k));W.star.rotation.y+=0.3;});
  const p=dM.position.clone().add(V(0,0.12,0));const pts=[];for(let i=0;i<5;i++){const a=i/5*6.28-Math.PI/2;pts.push(p.clone().add(V(Math.cos(a)*1.8,0,Math.sin(a)*1.8)));}
  for(let i=0;i<5;i++){const a=pts[i],b=pts[(i+2)%5];bolt(sky.clone(),a,0xfff6c0,0.2);await tween(0.12,k=>{const q=a.clone().lerp(b,k);sp({tex:'glow',color:0xfff080,pos:q,life:0.9,s0:0.3,s1:0.12});});battleImpactSound(0.6);scrFlash(0.25,40);}
  await wait(250);rmv(W.star);tgtCam(c,4.5,1.6,1,1.2,0.15);scrFlash(1,180);for(let i=0;i<4;i++)bolt(sky.clone().add(V(rnd(-0.3,0.3),3,rnd(-0.3,0.3))),p.clone().add(V(0,0.5,0)),0xffffff,0.3);pillar(p.clone(),0xfff6a0,8,0.6,0.8);
  for(let i=0;i<10;i++)bolt(p.clone().add(V(0,0.4,0)),p.clone().add(V(rnd(-2,2),rnd(0,1.5),rnd(-2,2))),0xfff080,0.25);quakeFx(p,col,1.1);await c.impact(dM,d,col,2,n);await finish(W.back);};

/* ---------- こおり：ぎんせつの ねがい ---------- */
// 雪の結晶の陣が空にひらき、ダイヤモンドダストがふって、星の形の氷が相手を閉じこめて砕ける
NFX.yu_ice=async c=>{const {dM,d,n}=c;const col=0xa0e0ff;const W=await wishIn(c,col,{sky:0x203850,op:0.55});rmv(W.star);const p=dM.position.clone();tgtCam(c,5,1.6,0.6,2.4,0.4);const mc=magicCircle(p.clone().add(V(0,4.2,0)),0xd8f6ff,2);
  await emit(1.1,70,()=>sp({tex:'star',color:0xffffff,pos:p.clone().add(V(rnd(-2.2,2.2),rnd(1.5,4),rnd(-2.2,2.2))),vel:V(rnd(-0.3,0.3),-1.4,rnd(-0.3,0.3)),life:1,s0:0.1,s1:0.04}));tgtCam(c,4.8,2,1.4,0.9,0.3);
  const arms=[];for(let i=0;i<6;i++){const m=iceMesh(0.3);m.scale.set(0.6,0.01,0.6);const a=i/6*6.28;m.position.copy(p).add(V(0,0.8,0));m.rotation.z=a;m.userData.a=a;battleScene.add(m);arms.push(m);}
  await tween(0.45,k=>arms.forEach(m=>{m.scale.set(0.6,ezo(k)*4.5,0.6);}));const core=iceMesh(0.5);core.position.copy(p).add(V(0,0.8,0));core.scale.setScalar(0.01);battleScene.add(core);await tween(0.3,k=>core.scale.setScalar(Math.max(0.01,ezo(k)*2)));
  for(let i=0;i<14;i++)sp({tex:'star',color:0xffffff,pos:p.clone().add(V(rnd(-1,1),rnd(0.2,1.6),rnd(-1,1))),life:0.5,s0:0.1,s1:0.5});await wait(500);rmv(core,...arms);await mc.stop();scrFlash(0.9,150);
  for(let i=0;i<40;i++)meshP(iceMesh(rnd(0.06,0.16)),{pos:p.clone().add(V(rnd(-0.5,0.5),rnd(0.3,1.4),rnd(-0.5,0.5))),vel:V(rnd(-4,4),rnd(1,5),rnd(-4,4)),life:0.9,s0:1,s1:0.5,g:-9,spin:10});quakeFx(p,col,1);await c.impact(dM,d,col,2,n);await finish(W.back);};

/* ---------- かくとう：こぶしの ねがい ---------- */
// 星が光の拳になり、目にもとまらぬ連打の星がはじけ、最後の一撃で衝撃波が広がる
NFX.yu_fight=async c=>{const {aM,dM,d,n,side}=c;const col=0xff8050;const W=await wishIn(c,col,{sky:0x1a0600,op:0.5,a0:0.6,a1:-0.2});rmv(W.star);
  await lunge(c,async()=>{tgtCam(c,4,1.8,1,0.8,0.15);for(let i=0;i<8;i++){const q=d.clone().addScaledVector(side,rnd(-0.5,0.5)).add(V(0,rnd(-0.3,0.5),0)).addScaledVector(n,-0.4);meshP(fistMesh(i%2?0xffc080:0xffffff),{pos:q,life:0.15,s0:0.6,s1:1.3});const s=starMesh(0xffe0a0,0.12);meshP(s,{pos:q.clone(),vel:V(rnd(-2,2),rnd(0,2),rnd(-2,2)),life:0.4,s0:1,s1:0.3,spin:8});battleImpactSound(0.8);flashMon(dM,0xffffff,0.04);B.shake=0.12;await wait(65);}
    await wait(150);camGo(aM.position.clone().addScaledVector(side,2.5).add(V(0,0.6,0)),d,0.12,false);scrFlash(1,90);await wait(250);tgtCam(c,4,1.5,0.8,0.8,0.1);
    const big=fistMesh(0xffe0a0);big.scale.setScalar(2.4);meshP(big,{pos:d.clone().addScaledVector(n,-0.4),life:0.4,s0:1,s1:2.4});scrFlash(1,170);for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(1,0.06,6,48),new THREE.MeshBasicMaterial({color:i%2?col:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));r.rotation.x=Math.PI/2;meshP(r,{pos:dM.position.clone().add(V(0,0.4+i*0.2,0)),life:0.6,s0:0.5,s1:4+i});}
    boom(d,0xffc080,0xff4010,40,1.4);quakeFx(dM.position,col,1.3);knockFx(c,0.9,0.45);await c.impact(dM,d,col,2,n);},0.55);await finish(W.back);};

/* ---------- どく：むらさきの ねがい ---------- */
// 紫の星から毒のしずくがふり、相手の足もとに毒の花がひらいて、毒の霧が渦をまく
NFX.yu_poison=async c=>{const {dM,d,n}=c;const col=0xc070f0;const W=await wishIn(c,col,{sky:0x12041a,op:0.6});const p=dM.position.clone();const sky=p.clone().add(V(0,4.5,0));tgtCam(c,5.5,2,0.6,2.2,0.4);
  await tween(0.35,k=>{W.star.position.lerpVectors(W.top,sky,ez(k));W.star.rotation.y+=0.2;});await emit(0.8,60,()=>meshP(sludgeMesh(rnd(0.05,0.09)),{pos:sky.clone().add(V(rnd(-0.6,0.6),0,rnd(-0.6,0.6))),vel:V(rnd(-1.4,1.4),-4,rnd(-1.4,1.4)),life:0.9,s0:1,s1:0.6}));rmv(W.star);
  tgtCam(c,4.8,2.4,1.6,0.6,0.3);const sw=new THREE.Mesh(new THREE.CircleGeometry(2,40),new THREE.MeshBasicMaterial({color:0x5a1880,transparent:true,opacity:0.8,depthWrite:false}));sw.rotation.x=-Math.PI/2;sw.position.copy(p).add(V(0,0.12,0));sw.scale.setScalar(0.01);battleScene.add(sw);await tween(0.4,k=>sw.scale.setScalar(Math.max(0.01,ezo(k))));
  const g=new THREE.Group();for(let i=0;i<8;i++){const pe=leafMesh(i%2?0xb060e0:0x7a30b0);pe.scale.set(4,6,1);const a=i/8*6.28;pe.position.set(Math.cos(a)*0.6,0,Math.sin(a)*0.6);pe.rotation.set(-Math.PI/2+0.5,0,a);g.add(pe);}g.position.copy(p).add(V(0,0.14,0));g.scale.setScalar(0.01);battleScene.add(g);await tween(0.4,k=>g.scale.setScalar(Math.max(0.01,ezo(k))));
  await bubbleUp(p.clone(),0xc080ff,1.6,0.6);scrFlash(0.6,100);splash(d.clone(),0x8a40b0,26,3.5);await Promise.all([c.impact(dM,d,col,2,n),emit(1.0,100,k=>{const a=k*26+rnd(0,6.28),r=rnd(0.5,2);sp({tex:'soft',color:Math.random()<0.5?0x9a50c0:0x6a2090,add:false,pos:p.clone().add(V(Math.cos(a)*r,rnd(0.2,1.8),Math.sin(a)*r)),vel:V(-Math.sin(a)*3,0.3,Math.cos(a)*3),life:0.6,s0:0.5,s1:1.1,op:0.5});})]);
  rmv(g);await tween(0.35,k=>sw.material.opacity=0.8*(1-k));rmv(sw);await finish(W.back);};

/* ---------- ひこう：おおぞらの ねがい ---------- */
// 星を追って大空へ飛びたち、星のわを描いて宙返り、流れ星になって相手をつらぬく（先制技なので短めに鋭く）
NFX.yu_flying=async c=>{const {aM,dM,d,n,side}=c;const col=0xc0b0ff;const back=await tintSky(0x0a1830,0.45,0.3);setTypeLight(aM,col,0.2);const o=aM.position.clone(),h=Math.max(1,monH(aM));
  camGo(o.clone().addScaledVector(n,-3).addScaledVector(side,2).add(V(0,0.5,0)),o.clone().add(V(0,3,0)),0.3,false);const loop=o.clone().add(V(0,4,0));
  await serpent(k=>{const a=k*Math.PI*2;return loop.clone().addScaledVector(n,Math.sin(a)*1.6).add(V(0,-Math.cos(a)*1.6+(k<0.15?-(0.15-k)*15:0),0));},{dur:0.9,col:0xe0e8ff,c1:0x8090ff,w:0.26,head:0xffffff,each:p=>{aM.position.copy(p).add(V(0,-0.5,0));if(Math.random()<0.5)sp({tex:'star',color:col,pos:p.clone(),life:0.5,s0:0.15,s1:0.04});}});
  tgtCam(c,5,2,0.8,1,0.25);const st=aM.position.clone(),hit=d.clone().addScaledVector(n,-0.3);await tween(0.18,k=>{aM.position.lerpVectors(st,hit,k*k);for(let i=0;i<3;i++)sp({tex:'glow',color:i?0xffffff:col,pos:aM.position.clone().add(V(rnd(-0.3,0.3),rnd(0,0.8),rnd(-0.3,0.3))),life:0.35,s0:0.5,s1:0.05});});
  bigSlash(d,0xffffff,1.6,[0.1,0.3,1.45]);scrFlash(0.8,120);for(let i=0;i<20;i++){const s=starMesh(i%2?0xffffff:col,0.09);meshP(s,{pos:d.clone(),vel:V(rnd(-4,4),rnd(0,3),rnd(-4,4)),life:0.6,s0:1,s1:0.3,spin:8});}await c.impact(dM,d,col,1.9,n);await tween(0.35,k=>aM.position.lerpVectors(hit,o,ez(k)));aM.position.copy(o);await finish(back);};

/* ---------- エスパー：ゆめみの ねがい ---------- */
// 夢の世界に変わり、相手を大きな夢のあぶくに閉じこめて浮かせ、星くずになってはじける
NFX.yu_psychic=async c=>{const {dM,d,n}=c;const col=0xff8ad8;const W=await wishIn(c,col,{sky:0x10041a,op:0.65});rmv(W.star);const p=dM.position.clone();starField(p,50,0xffd0f0);
  const moon=new THREE.Mesh(new THREE.SphereGeometry(0.9,20,14),new THREE.MeshBasicMaterial({color:0xfff4d8,transparent:true,opacity:0}));moon.position.copy(p).addScaledVector(n,5).add(V(0,4,0));battleScene.add(moon);tgtCam(c,5.5,1.4,0.6,1.8,0.4);await tween(0.5,k=>moon.material.opacity=k*0.9);
  const hD=Math.max(1,monH(dM));const bub=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),new THREE.MeshStandardMaterial({color:0xffd0f0,transparent:true,opacity:0.35,roughness:0.05,emissive:0x804080,emissiveIntensity:0.3,depthWrite:false}));bub.position.copy(p).add(V(0,hD*0.5,0));bub.scale.setScalar(0.01);battleScene.add(bub);
  await tween(0.45,k=>bub.scale.setScalar(Math.max(0.01,ezo(k)*hD*0.85)));const o=dM.position.clone();await tween(1.0,k=>{const y=ezo(k)*1.4;dM.position.y=o.y+y;bub.position.y=o.y+hD*0.5+y;dM.rotation.z=Math.sin(k*8)*0.15;if(Math.random()<0.5)sp({tex:'soft',color:[0xff9ad8,0xc8a0ff,0x9ad8ff][Math.floor(rnd(0,3))],pos:bub.position.clone().add(V(rnd(-1.5,1.5),rnd(-1,1),rnd(-1.5,1.5))),vel:V(0,0.4,0),life:0.8,s0:0.2,s1:0.4,op:0.6});});
  scrFlash(0.9,150);rmv(bub);for(let i=0;i<30;i++){const s=starMesh([0xff9ad8,0xc8a0ff,0x9ad8ff,0xfff09a][i%4],0.09);meshP(s,{pos:bub.position.clone(),vel:V(rnd(-1,1),rnd(-0.5,1),rnd(-1,1)).normalize().multiplyScalar(rnd(3,6)),life:0.8,s0:1,s1:0.3,drag:2,spin:8});}
  const hit=c.impact(dM,d,col,2,n);await tween(0.3,k=>dM.position.y=o.y+1.4*(1-k*k));dM.position.copy(o);dM.rotation.z=0;quakeFx(o,col,0.8);await hit;await tween(0.3,k=>moon.material.opacity=0.9*(1-k));rmv(moon);await finish(W.back);};

/* ---------- むし：ほたるの ねがい ---------- */
// ほたるの光が集まって星座をえがき、光の群れが何度も相手に飛びこむ（連続技）
NFX.yu_bug=async c=>{const {aM,dM,d,n}=c;const col=0xd8ff60;const back=await tintSky(0x040a04,0.7,0.4);const h=Math.max(1,monH(aM)),a0=angOf(n);setTypeLight(aM,col,0.3);const top=aM.position.clone().add(V(0,h+1.2,0));
  const fs=[];for(let i=0;i<24;i++){const o=soulOrb(0xd8ff60);o.scale.setScalar(0.7);o.userData.st=aM.position.clone().add(V(rnd(-3,3),rnd(0,2.5),rnd(-3,3)));const a=i/24*6.28;const r=i%2?1.2:0.5;o.userData.tg=top.clone().add(V(Math.cos(a-Math.PI/2)*r,Math.sin(a-Math.PI/2)*r,0));o.position.copy(o.userData.st);battleScene.add(o);fs.push(o);}
  await Promise.all([camOrbit(aM.position.clone(),3.4+h*0.4,0.6,a0+1,a0+0.1,1.4,top.clone().add(V(0,-0.4,0))),tween(1.3,k=>fs.forEach((o,i)=>{o.position.copy(o.userData.st).lerp(o.userData.tg,ez(Math.min(1,k*1.3)));o.position.y+=Math.sin(k*10+i)*0.04;if(Math.random()<0.1)sp({tex:'glow',color:0xd8ff60,pos:o.position.clone(),life:0.3,s0:0.15,s1:0.03});}))]);
  for(let i=0;i<5;i++){const a=fs[i*2*2%24].position,b=fs[(i*2+4)*2%24].position;emit(0.3,30,k=>sp({tex:'glow',color:0xf0ffb0,pos:a.clone().lerp(b,k),life:0.6,s0:0.08,s1:0.03}));}await wait(400);
  sideCam(c,6,1.8,0.55,0.3);for(let w=0;w<3;w++){const grp=fs.slice(w*8,w*8+8);await Promise.all(grp.map((o,i)=>{const st=o.position.clone();return wait(i*25).then(()=>tween(0.35,k=>{o.position.lerpVectors(st,d,k).add(V(0,Math.sin(k*Math.PI)*0.6,0));sp({tex:'glow',color:0xd8ff60,pos:o.position.clone(),life:0.2,s0:0.12,s1:0.03});})).then(()=>rmv(o));}));
    sp({tex:'star',color:0xf0ffb0,pos:d.clone(),life:0.3,s0:0.4,s1:1.6});flashMon(dM,0xffffff,0.06);battleImpactSound(0.9);B.shake=0.2;await wait(100);}
  scrFlash(0.6,100);boom(d,0xd8ff60,0x60a000,30);await c.impact(dM,d,col,1.8,n);await finish(back);};

/* ---------- いわ：こはくの ねがい ---------- */
// 琥珀の結晶が星の輪になってめぐり、ひとつの大きな琥珀の流星になって落ちる
NFX.yu_rock=async c=>{const {aM,dM,d,n}=c;const col=0xffb040;const W=await wishIn(c,col,{sky:0x140a02,op:0.55});rmv(W.star);const amber=s=>{const m=new THREE.Mesh(new THREE.OctahedronGeometry(s,0),new THREE.MeshStandardMaterial({color:0xffb040,emissive:0xa05000,emissiveIntensity:0.6,transparent:true,opacity:0.9,roughness:0.1,flatShading:true}));m.scale.y=1.6;return m;};
  const cs=[];for(let i=0;i<10;i++){const m=amber(0.16);battleScene.add(m);cs.push(m);}await tween(1.0,k=>cs.forEach((m,i)=>{const a=i/10*6.28+k*6;m.position.copy(W.top).add(V(Math.cos(a)*1.2*ezo(Math.min(1,k*2)),Math.sin(a*2)*0.2,Math.sin(a)*1.2*ezo(Math.min(1,k*2))));m.rotation.y+=0.1;}));
  const big=amber(0.2);big.position.copy(W.top);battleScene.add(big);await tween(0.4,k=>{cs.forEach(m=>m.position.lerp(W.top,k*0.3));big.scale.set(1+k*2.5,(1+k*2.5)*1.6,1+k*2.5);});rmv(...cs);
  const st=dM.position.clone().add(V(0,7,0)).addScaledVector(n,-2);big.position.copy(st);tgtCam(c,5.5,2,0.6,2,0.3);await wait(150);await tween(0.4,k=>{big.position.lerpVectors(st,d,k*k);big.rotation.y+=0.2;sp({tex:'glow',color:0xffb040,c1:0xff4000,pos:big.position.clone(),life:0.4,s0:0.6,s1:0.05});});rmv(big);
  tgtCam(c,4.5,1.6,1.2,0.8,0.15);scrFlash(0.9,140);for(let i=0;i<26;i++)meshP(amber(rnd(0.05,0.12)),{pos:d.clone(),vel:V(rnd(-4,4),rnd(1,5),rnd(-4,4)),life:0.9,s0:1,s1:0.5,g:-9,spin:10});debris(dM.position.clone(),0x8d8578,14,0.12);quakeFx(dM.position,col,1.2);smoke(dM.position.clone(),0xc8b898,10);await c.impact(dM,d,col,2,n);await finish(W.back);};

/* ---------- ゴースト：たそがれの ねがい ---------- */
// 空がたそがれ色に染まり、魂の灯が星の形にならび、影の柱が相手をのみこむ
NFX.yu_ghost=async c=>{const {dM,d,n}=c;const col=0xa080ff;const W=await wishIn(c,col,{sky:0x2a0c20,op:0.55});rmv(W.star);const p=dM.position.clone();tgtCam(c,5.5,2,2.4,0.8,0.4);
  const pts=[];for(let i=0;i<10;i++){const a=i/10*6.28-Math.PI/2,r=i%2?0.8:1.9;pts.push(p.clone().add(V(Math.cos(a)*r,0.3,Math.sin(a)*r)));}const lit=[];const iv=setInterval(()=>lit.forEach(q=>flameAt(q,0xbfd8ff,0x6040ff,0.3)),45);
  for(const q of pts){lit.push(q);battleImpactSound(0.3);await wait(110);}for(let i=0;i<10;i++){const a=pts[i],b=pts[(i+1)%10];emit(0.3,25,k=>sp({tex:'glow',color:0xa080ff,pos:a.clone().lerp(b,k).add(V(0,-0.2,0)),life:0.9,s0:0.12,s1:0.05}));}await wait(400);
  const hs=[];for(let i=0;i<4;i++){const hm=handMesh(0x8060ff);hm.scale.setScalar(1.4);const a=i/4*6.28+0.4;hm.userData.st=p.clone().add(V(Math.cos(a)*1.4,-0.4,Math.sin(a)*1.4));hm.position.copy(hm.userData.st);hm.lookAt(p.clone().add(V(0,0.8,0)));battleScene.add(hm);hs.push(hm);}
  await tween(0.35,k=>hs.forEach(hm=>hm.position.lerpVectors(hm.userData.st,p.clone().add(V(0,0.7,0)),ez(k)*0.7)));clearInterval(iv);scrFlash(0.8,130);pillar(p.clone(),0x201030,5,1,1);pillar(p.clone(),0x8060ff,5.5,0.9,0.7);
  await c.impact(dM,d,col,2,n);await tween(0.3,k=>hs.forEach(hm=>hm.children.forEach(x=>x.material.opacity=0.75*(1-k))));rmv(...hs);await finish(W.back);};

/* ---------- ドラゴン：りゅうせいの ねがい ---------- */
// 星空から竜の流星群がふりそそぎ、星をまとった竜がつらぬく
NFX.yu_dragon=async c=>{const {aM,dM,d,n,side}=c;const col=0x9a7aff;const W=await wishIn(c,col,{sky:0x04021a,op:0.75});const p=dM.position.clone();starField(p,70,0xd0c0ff);tgtCam(c,6,1.6,0.6,2.4,0.4);
  const ps=[];for(let i=0;i<12;i++){const tg=p.clone().add(V(rnd(-1.8,1.8),0.1,rnd(-1.8,1.8)));const st=tg.clone().add(V(rnd(-3,-1),7,rnd(-2,2)));const m=rockMesh(0.14,0x6040a0);m.material.emissive=new THREE.Color(0x8060ff);m.material.emissiveIntensity=0.7;m.position.copy(st);battleScene.add(m);
    ps.push(tween(0.45,k=>{m.position.lerpVectors(st,tg,k);sp({tex:'glow',color:i%2?0x9a7aff:0xff5a8a,pos:m.position.clone(),life:0.35,s0:0.35,s1:0.04});}).then(()=>{rmv(m);boom(tg,0x9a7aff,0x4020ff,8,0.6);B.shake=0.2;}));await wait(70);}await Promise.all(ps);
  const st=W.top.clone();rmv(W.star);sideCam(c,6.5,2.4,0.5,0.3);await serpent(k=>arcPath(st,d,2.4)(k).addScaledVector(side,Math.sin(k*Math.PI*2)*0.8),{dur:0.8,col:0x9a7aff,c1:0xff5a8a,w:0.45,head:0xe0d0ff,each:q=>{if(Math.random()<0.5)sp({tex:'star',color:0xffffff,pos:q.clone().add(V(rnd(-0.4,0.4),rnd(-0.4,0.4),rnd(-0.4,0.4))),life:0.5,s0:0.15,s1:0.04});}});
  tgtCam(c,4.5,1.8,1.2,0.8,0.15);scrFlash(1,180);boom(d,0x9a7aff,0xff5a8a,44,1.4);pillar(p.clone(),0x9a7aff,6,0.8,0.9);quakeFx(p,col,1.3);await c.impact(dM,d,col,2,n);await finish(W.back);};

/* ---------- あく：よぞらの ねがい ---------- */
// 夜空の星がひとつずつ消えて闇になり、黒い星が相手に落ち、銀の三日月が切りさく
NFX.yu_dark=async c=>{const {dM,d,n,side}=c;const col=0x8060c0;const W=await wishIn(c,col,{sky:0x020004,op:0.6});const p=dM.position.clone();const sf=[];for(let i=0;i<30;i++){const a=rnd(0,6.28),r=rnd(6,10);const s=starMesh(0xffffff,0.08);s.position.copy(p).add(V(Math.cos(a)*r,rnd(2,6),Math.sin(a)*r));battleScene.add(s);sf.push(s);}
  tgtCam(c,6,1.4,0.6,2.6,0.4);const back2=await tintSky(0x000000,0.5,0.2);for(let i=0;i<sf.length;i++){rmv(sf[i]);if(i%3===0)await wait(40);}
  const sky=p.clone().add(V(0,5,0));const bs=starMesh(0x100818,0.7);bs.material=new THREE.MeshBasicMaterial({color:0x100818,side:THREE.DoubleSide,transparent:true,opacity:0.95});bs.position.copy(W.top);rmv(W.star);battleScene.add(bs);
  await tween(0.4,k=>{bs.position.lerpVectors(W.top,sky,ez(k));bs.rotation.y+=0.15;});await wait(200);tgtCam(c,4.8,1.8,1,1,0.2);await tween(0.3,k=>{bs.position.lerpVectors(sky,d,k*k);bs.rotation.z+=0.3;sp({tex:'soft',color:0x201030,add:false,pos:bs.position.clone(),life:0.4,s0:0.6,s1:1,op:0.7});});rmv(bs);
  scrFlash(0.6,90);for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(1.4,0.06,6,36,Math.PI*0.9),new THREE.MeshBasicMaterial({color:0xe8e0ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.copy(d).addScaledVector(side,(i-1)*0.3);m.lookAt(m.position.clone().add(side));m.rotateZ(1.1+i*0.3);meshP(m,{pos:m.position.clone(),life:0.45,s0:0.4,s1:1.4});await wait(50);}
  for(let i=0;i<20;i++)sp({tex:'soft',color:0x100810,add:false,pos:d.clone(),vel:V(rnd(-3,3),rnd(0,2.5),rnd(-3,3)),life:0.7,s0:0.4,s1:1,op:0.7});quakeFx(p,col,1);await c.impact(dM,d,col,2,n);await back2(0.3);await finish(W.back);};

['yu_normal','yu_fire','yu_water','yu_grass','yu_elec','yu_ice','yu_fight','yu_poison','yu_flying','yu_psychic','yu_bug','yu_rock','yu_ghost','yu_dragon','yu_dark'].forEach(k=>SIG_FX.add(k));
