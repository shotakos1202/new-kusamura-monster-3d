// fx5.js：技の専用エフェクト（第4弾：かくとう・どく・むし・あく＋各タイプの補助・回復技）。部品は fx2〜fx4 のものを使う

/* ---------- このファイルの共通部品 ---------- */
// どろの玉
const sludgeMesh=(s,col)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(s||0.2,12,10),new THREE.MeshStandardMaterial({color:col||0x8a40b0,emissive:0x401060,emissiveIntensity:0.4,roughness:0.25}));m.scale.set(1,0.85,1);return m;};
// しぶき（どく・水など）
function splash(pos,col,n,sp0){for(let i=0;i<(n||10);i++){const m=sludgeMesh(rnd(0.04,0.08),col);meshP(m,{pos:pos.clone(),vel:V(rnd(-1,1),rnd(0.5,1.5),rnd(-1,1)).multiplyScalar(sp0||2.5),life:0.6,s0:1,s1:0.4,g:-9});}}
// あわ（下から浮かぶ）
function bubbleUp(pos,col,r,dur){return emit(dur||0.8,40,()=>sp({tex:'ring',color:col,pos:pos.clone().add(V(rnd(-r,r),0.1,rnd(-r,r))),vel:V(0,rnd(0.6,1.4),0),life:0.6,s0:0.08,s1:0.22,op:0.8}));}
// 小さな虫（羽音を立てて飛ぶ点）
const bugMesh=(col)=>{const g=new THREE.Group();const b=new THREE.Mesh(new THREE.SphereGeometry(0.05,8,6),new THREE.MeshStandardMaterial({color:col||0x6a8a30}));b.scale.set(1,0.8,1.5);g.add(b);for(const s of [1,-1]){const w=new THREE.Mesh(new THREE.CircleGeometry(0.05,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.5,side:THREE.DoubleSide}));w.position.set(s*0.05,0.03,0);w.rotation.x=Math.PI/2;g.add(w);}return g;};
// 力をためる（体のまわりに粒が集まる）
function charge(pos,col,dur,r){return emit(dur||0.4,60,()=>{const q=pos.clone().add(V(rnd(-r||-1,r||1),rnd(-0.3,1.4),rnd(-r||-1,r||1)));sp({tex:'glow',color:col,pos:q,vel:pos.clone().add(V(0,0.5,0)).sub(q).multiplyScalar(2.3),life:0.4,s0:0.16,s1:0.03});});}
// ふりつける殻や炎の小さなヘルパー
function fistMesh(col){const m=new THREE.Mesh(new THREE.SphereGeometry(0.22,12,10),new THREE.MeshBasicMaterial({color:col||0xffb040,transparent:true,opacity:0.85,blending:THREE.AdditiveBlending,depthWrite:false}));m.scale.set(1,0.85,1.1);return m;}

/* ---------- かくとう ---------- */
// せいけんづき（まっすぐな正拳と衝撃の輪）
NFX.straightpunch=async c=>{await lunge(c,async()=>{const {d,dM,n}=c;meshP(fistMesh(0xffc060),{pos:d.clone().addScaledVector(n,-0.4),life:0.25,s0:0.8,s1:1.8});for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(0.4,0.04,6,32),new THREE.MeshBasicMaterial({color:0xffe0a0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));r.lookAt(n);meshP(r,{pos:d.clone().addScaledVector(n,i*0.3),vel:n.clone().multiplyScalar(2),life:0.3,s0:0.6+i*0.3,s1:1.8+i*0.4});}
  knockFx(c,0.5,0.3);await c.impact(dM,d,0xffb040,1.3,n);},0.4);};
// がんさいけん（岩もくだく拳）
NFX.rockfist=async c=>{await lunge(c,async()=>{const {d,dM,n}=c;meshP(fistMesh(0xffa040),{pos:d.clone().addScaledVector(n,-0.4),life:0.25,s0:0.8,s1:1.8});debris(d.clone(),0x8d8578,14,0.1);B.shake=0.35;scrFlash(0.3,60);await c.impact(dM,d,0xffa040,1.4,n);},0.45);};
// れんぞくげり（すばやいけりを何度も）
NFX.multikick=async c=>{await lunge(c,async()=>{const {d,dM,n,side}=c;for(let i=0;i<4;i++){const p=d.clone().addScaledVector(side,rnd(-0.4,0.4)).add(V(0,rnd(-0.3,0.4),0));sp({tex:'star',color:0xffd080,pos:p,life:0.2,s0:0.3,s1:1.1});slash(p,0xffd080);battleImpactSound(1);flashMon(dM,0xffffff,0.06);await wait(90);}await c.impact(dM,d,0xffb040,1.1,n);},0.3);};
// ひっさつのいちげき（気をためて、渾身の一撃）
NFX.finisher=async c=>{const {aM}=c;c.camA();const back=await dimSky(0.5);flashMon(aM,0xff6020,0.9);await Promise.all([charge(aM.position.clone(),0xffa040,0.6,1.2),swirl(aM.position.clone(),0xff6020,0.6,0.9,1.8)]);B.shake=0.2;
  await lunge(c,async()=>{const {d,dM,n}=c;meshP(fistMesh(0xffe0a0),{pos:d.clone().addScaledVector(n,-0.4),life:0.35,s0:1,s1:3});scrFlash(0.9,140);for(let i=0;i<30;i++)sp({tex:'glow',color:i%2?0xffa040:0xffffff,pos:d.clone(),vel:V(rnd(-1,1),rnd(-0.3,1.2),rnd(-1,1)).normalize().multiplyScalar(rnd(3,7)),life:0.5,s0:0.4,s1:0.04,drag:3});quakeFx(dM.position,0xffa040,1);knockFx(c,0.8,0.4);await c.impact(dM,d,0xffa040,2,n);},0.6);await back();};
// こころをととのえる・かまえ（静かに気をととのえる）
NFX.focus=async c=>{const {aM}=c;c.camA();const h=Math.max(1,monH(aM));for(let i=0;i<3;i++){groundRing(aM.position,0xffa040,1.2+i*0.5,0.6);await wait(120);}await emit(0.7,60,()=>sp({tex:'glow',color:0xffc060,c1:0xff4000,pos:aM.position.clone().add(V(rnd(-0.6,0.6),rnd(0,0.3),rnd(-0.6,0.6))),vel:V(0,h*1.6,0),life:0.6,s0:0.25,s1:0.03}));flashMon(aM,0xffa040,0.5);B.shake=0.12;await camBack(0.3);};
// うけながし（受けの円をえがく）
NFX.parry=async c=>{const {aM,n}=c;c.camA();const r=new THREE.Mesh(new THREE.TorusGeometry(0.75,0.04,6,40,Math.PI*1.6),new THREE.MeshBasicMaterial({color:0xffe0a0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));r.position.copy(aM.position).addScaledVector(n,0.5).add(V(0,0.7,0));r.lookAt(r.position.clone().add(n));battleScene.add(r);
  sfx('heal');await tween(0.7,k=>{r.rotation.z=k*Math.PI*2;r.material.opacity=k<0.8?1:(1-k)*5;});battleScene.remove(r);flashMon(aM,0xffe0a0,0.3);await camBack(0.3);};

/* ---------- どく ---------- */
// どろどく（どろの玉がとんではじける）
NFX.sludge=async c=>{c.camA();await wait(100);c.camD();await shot(c,{mesh:sludgeMesh(0.2),col:0xb060e0,size:0.2,dur:0.4,arc:0.7,tcol:0x8a40b0});splash(c.d.clone(),0x8a40b0,12);groundRing(c.dM.position,0x8a40b0,1.3,0.5);await c.impact(c.dM,c.d,0xb060e0,1.1,c.n);};
// もうどくのきば（かみついて毒がしたたる）
NFX.toxicfang=async c=>{await lunge(c,async()=>{const {d,dM,n}=c;for(const s of [1,-1]){const m=new THREE.Mesh(new THREE.ConeGeometry(0.11,0.4,6),new THREE.MeshBasicMaterial({color:0xe0b0ff}));m.position.copy(d).add(V(0,s*0.5,0));m.rotation.z=s>0?Math.PI:0;battleScene.add(m);tween(0.13,k=>m.position.y=d.y+s*0.5*(1-k)).then(()=>battleScene.remove(m));}await wait(130);splash(d.clone(),0x9a40d0,10,2);flashMon(dM,0xb060e0,0.4);await c.impact(dM,d,0xb060e0,1.2,n);},0.3);};
// どくのぬま（相手の足もとに毒の沼）
NFX.toxicswamp=async c=>{const {dM,d,n}=c;c.camD();const m=new THREE.Mesh(new THREE.CircleGeometry(1.3,32),new THREE.MeshBasicMaterial({color:0x6a2090,transparent:true,opacity:0.75,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.copy(dM.position).add(V(0,0.12,0));m.scale.setScalar(0.01);battleScene.add(m);
  await tween(0.35,k=>m.scale.setScalar(Math.max(0.01,ezo(k))));await bubbleUp(dM.position.clone(),0xc080ff,1,0.7);await c.impact(dM,d,0xb060e0,1.3,n);splash(dM.position.clone().add(V(0,0.2,0)),0x8a40b0,10,2);await tween(0.35,k=>m.material.opacity=0.75*(1-k));battleScene.remove(m);};
// どくのたいほう（大きな毒のかたまりが爆発）
NFX.toxiccannon=async c=>{const {a,n}=c;c.camA();const b=sludgeMesh(0.15);b.position.copy(a).addScaledVector(n,0.6).add(V(0,0.3,0));battleScene.add(b);await tween(0.4,k=>b.scale.setScalar(1+k*1.6));battleScene.remove(b);c.camD();
  await shot(c,{mesh:sludgeMesh(0.38),col:0xb060e0,size:0.38,dur:0.4,arc:0.5,tcol:0x8a40b0,tl:0.35});scrFlash(0.5,90);splash(c.d.clone(),0x8a40b0,22,3.5);for(let i=0;i<14;i++)sp({tex:'soft',color:0x9a50c0,pos:c.d.clone(),vel:V(rnd(-2,2),rnd(0,2),rnd(-2,2)),life:0.7,s0:0.3,s1:1,op:0.6});groundRing(c.dM.position,0x8a40b0,2,0.6);await c.impact(c.dM,c.d,0xb060e0,1.6,n);};
// すいどく（毒の光を吸い取る）
NFX.toxicdrain=async c=>{const {aM,dM,d,n}=c;c.camD();bubbleUp(dM.position.clone(),0xc080ff,0.6,0.4);await c.impact(dM,d,0xb060e0,0.9,n);c.camA();await emit(0.7,55,()=>{const st=dM.position.clone().add(V(rnd(-0.5,0.5),rnd(0.2,1),rnd(-0.5,0.5)));sp({tex:'glow',color:0xc080ff,pos:st,vel:aM.position.clone().add(V(0,0.6,0)).sub(st).multiplyScalar(1.7),life:0.6,s0:0.2,s1:0.05});});flashMon(aM,0xc080ff,0.35);await camBack(0.3);};
// むらさきのきり（相手を紫の霧がつつむ）
NFX.purplemist=async c=>{const {dM}=c;c.camD();await emit(1.0,60,()=>sp({tex:'soft',color:0x9a60c0,add:false,pos:dM.position.clone().add(V(rnd(-1.2,1.2),rnd(0,1.4),rnd(-1.2,1.2))),vel:V(rnd(-0.3,0.3),0.2,rnd(-0.3,0.3)),life:1.1,s0:0.5,s1:1.2,op:0.45}));flashMon(dM,0x9a60c0,0.4);await camBack(0.3);};

/* ---------- むし ---------- */
// むしのむれ・せみしぐれの部品：虫が飛びまわって集まる
async function swarmAt(c,n0,col){const {a,dM}=c;const bs=[];for(let i=0;i<n0;i++){const b=bugMesh(col);battleScene.add(b);bs.push({b,ph:rnd(0,6.28),r:rnd(0.3,0.9),y:rnd(0.2,1.4),dl:rnd(0,0.3)});}
  await tween(0.9,k=>bs.forEach(o=>{const kk=Math.max(0,Math.min(1,(k-o.dl)*1.6));const cen=a.clone().lerp(dM.position,ez(kk));const ang=o.ph+k*18;o.b.position.copy(cen).add(V(Math.cos(ang)*o.r,o.y+Math.sin(k*30+o.ph)*0.1,Math.sin(ang)*o.r));o.b.lookAt(cen.clone().add(V(0,o.y,0)));o.b.children.forEach((w,j)=>{if(j)w.rotation.y=Math.sin(k*120)*0.8;});}));bs.forEach(o=>battleScene.remove(o.b));}
NFX.bugswarm=async c=>{c.camD();await swarmAt(c,14,0x6a8a30);await c.impact(c.dM,c.d,0x9ac850,1.1,c.n);};
// せみしぐれ（虫の大群と音の輪）
NFX.cicada=async c=>{const {a,d,n,dM}=c;c.camD();const p=swarmAt(c,18,0x5a5030);for(let i=0;i<6;i++){const st=a.clone().addScaledVector(n,0.4);tween(0.4,k=>sp({tex:'ring',color:0xc8e080,pos:st.clone().lerp(d,k),life:0.1,s0:0.5+k,s1:0.6+k,op:0.7}));await wait(120);}await p;B.shake=0.25;await c.impact(dM,d,0x9ac850,1.4,n);for(let i=0;i<3;i++)groundRing(dM.position,0xc8e080,1.4+i*0.7,0.5);};
// むしのとつげき（緑の気をまとって突っこむ）
NFX.bugcharge=async c=>{const {aM}=c;const iv=setInterval(()=>sp({tex:'glow',color:0x9ac850,pos:aM.position.clone().add(V(rnd(-0.4,0.4),rnd(0.2,0.9),rnd(-0.4,0.4))),life:0.3,s0:0.35,s1:0.05}),30);await lunge(c,async()=>{clearInterval(iv);for(let i=0;i<14;i++)sp({tex:'glow',color:0xc8f080,pos:c.d.clone(),vel:V(rnd(-3,3),rnd(0,3),rnd(-3,3)),life:0.4,s0:0.3,s1:0.04,drag:3});knockFx(c,0.5,0.3);await c.impact(c.dM,c.d,0x9ac850,1.3,c.n);},0.45);clearInterval(iv);};
// かぶとわり（飛び上がって角をたたきつける）
NFX.hornsmash=async c=>{await leapStrike(c,0x9ac850,async()=>{const m=new THREE.Mesh(new THREE.ConeGeometry(0.25,1,8),new THREE.MeshBasicMaterial({color:0xe0ffc0,transparent:true,blending:THREE.AdditiveBlending}));m.rotation.x=Math.PI;meshP(m,{pos:c.d.clone().add(V(0,0.5,0)),life:0.3,s0:1,s1:1.8});quakeFx(c.dM.position,0x9ac850,1);debris(c.dM.position.clone(),0x7a6448,10,0.09);scrFlash(0.5,90);await c.impact(c.dM,c.d,0x9ac850,1.7,c.n);});};
// りんぷんのまい（きらめく粉をまいて舞う）
NFX.scaledance=async c=>{const {aM}=c;c.camA();const o=aM.rotation.y;const h=Math.max(1,monH(aM));const s=emit(0.9,90,k=>{const a=k*20,r=0.9;sp({tex:'star',color:[0xfff0a0,0xa0e0ff,0xffb0e0][Math.floor(rnd(0,3))],pos:aM.position.clone().add(V(Math.cos(a)*r,k*h*1.3,Math.sin(a)*r)),vel:V(0,-0.3,0),life:0.6,s0:0.12,s1:0.04});});await tween(0.9,k=>aM.rotation.y=o+k*Math.PI*2);aM.rotation.y=o;await s;flashMon(aM,0xfff0a0,0.4);await camBack(0.3);};

/* ---------- あく ---------- */
// すりとる（影の手がかすめとる）
NFX.steal=async c=>{const {aM,dM,d,n,side}=c;c.camD();const h=handMesh(0x504070);h.children.forEach(x=>{x.material=x.material.clone();x.material.blending=THREE.NormalBlending;x.material.color.set(0x302040);});const st=d.clone().addScaledVector(side,-1.2).add(V(0,0.3,0)),en=d.clone().addScaledVector(side,1.2).add(V(0,0.5,0));h.position.copy(st);battleScene.add(h);
  await tween(0.3,k=>{h.position.lerpVectors(st,en,k);h.lookAt(d);});battleScene.remove(h);slash(d.clone(),0x8060c0);await c.impact(dM,d,0x8060c0,1,n);c.camA();await emit(0.5,50,()=>{const s0=dM.position.clone().add(V(rnd(-0.4,0.4),rnd(0.3,1),rnd(-0.4,0.4)));sp({tex:'glow',color:0xa080ff,pos:s0,vel:aM.position.clone().add(V(0,0.6,0)).sub(s0).multiplyScalar(2),life:0.5,s0:0.18,s1:0.05});});flashMon(aM,0xa080ff,0.3);await camBack(0.3);};
// くらやみぎり（暗くなって十字に斬る）
NFX.darkslash=async c=>{const back=await dimSky(0.45,0.2);await dashThrough(c,0x6040a0,async()=>{bigSlash(c.d,0x9070ff,1,[0.2,0.4,0.8]);await wait(60);bigSlash(c.d,0x9070ff,1,[0.2,-0.4,-0.8]);await c.impact(c.dM,c.d,0x8060c0,1.3,c.n);},p=>sp({tex:'soft',color:0x201830,add:false,pos:p,life:0.4,s0:0.5,s1:0.9,op:0.7}));await back();};
// くろいきば（黒い牙）
NFX.darkfang=async c=>{await lunge(c,async()=>{const {d,dM,n}=c;for(const s of [1,-1]){const m=new THREE.Mesh(new THREE.ConeGeometry(0.13,0.45,6),new THREE.MeshBasicMaterial({color:0x302040}));m.position.copy(d).add(V(0,s*0.55,0));m.rotation.z=s>0?Math.PI:0;battleScene.add(m);tween(0.12,k=>m.position.y=d.y+s*0.55*(1-k)).then(()=>battleScene.remove(m));}await wait(120);for(let i=0;i<10;i++)sp({tex:'soft',color:0x201830,add:false,pos:d.clone(),vel:V(rnd(-2,2),rnd(0,2),rnd(-2,2)),life:0.5,s0:0.25,s1:0.6,op:0.7});await c.impact(dM,d,0x8060c0,1.2,n);},0.3);};
// やみのうず（黒いうずが相手をのみこむ）
NFX.darkvortex=async c=>{const {dM,d,n}=c;c.camD();const p=dM.position.clone();await emit(0.8,120,k=>{const a=k*30+rnd(0,6.28),r=1.6*(1-k)+0.3;sp({tex:'soft',color:Math.random()<0.6?0x201830:0x6040a0,add:Math.random()<0.4,pos:p.clone().add(V(Math.cos(a)*r,0.2+rnd(0,1.4),Math.sin(a)*r)),vel:V(-Math.sin(a)*3,0,Math.cos(a)*3),life:0.35,s0:0.3,s1:0.6,op:0.7});});await c.impact(dM,d,0x8060c0,1.3,n);};
// げっかのつめ（月の光をうけた爪）
NFX.moonclaw=async c=>{const {aM}=c;c.camA();const back=await dimSky(0.45,0.25);const moon=new THREE.Mesh(new THREE.SphereGeometry(0.3,18,12),new THREE.MeshBasicMaterial({color:0xfff0d0,transparent:true,opacity:0}));moon.position.copy(aM.position).add(V(0,3,0));battleScene.add(moon);await tween(0.3,k=>moon.material.opacity=k);
  await lunge(c,async()=>{const {d,dM,n,side}=c;for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(0.05,1.4,0.05),new THREE.MeshBasicMaterial({color:0xe8e0ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.copy(d).addScaledVector(side,(i-1)*0.25);m.lookAt(m.position.clone().add(n));m.rotateX(Math.PI/2);m.rotateZ(-0.5);meshP(m,{pos:m.position.clone(),life:0.35,s0:0.3,s1:1.3});}await c.impact(dM,d,0xc0b0ff,1.4,n);},0.35);
  await tween(0.3,k=>moon.material.opacity=1-k);battleScene.remove(moon);await back();};
// しっこくのあらし（漆黒の嵐）
NFX.darkstorm=async c=>{const {dM,d,n}=c;c.camD();const back=await dimSky(0.7);const p=dM.position.clone();await emit(1.0,180,k=>{const a=rnd(0,6.28),y=rnd(0,3),r=0.4+y*0.4;sp({tex:'soft',color:Math.random()<0.7?0x100810:0x7050c0,add:Math.random()<0.3,pos:p.clone().add(V(Math.cos(a)*r,y,Math.sin(a)*r)),vel:V(-Math.sin(a)*5,0.5,Math.cos(a)*5),life:0.3,s0:0.3,s1:0.7,op:0.7});if(Math.random()<0.04)bolt(p.clone().add(V(rnd(-1,1),3,rnd(-1,1))),p.clone().add(V(0,0.5,0)),0xb090ff,0.12);});
  scrFlash(0.5,100);await c.impact(dM,d,0x8060c0,1.7,n);for(let i=0;i<3;i++)groundRing(p,0x6040a0,1.5+i,0.5);await back();};
// おどす・こわいかお（背後に大きな影と赤い目）
NFX.intimidate=async c=>{const {aM,dM}=c;c.camD();const h=Math.max(1,monH(aM));const sh=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:0x100810,transparent:true,opacity:0,depthWrite:false}));sh.scale.set(h*0.9,h*1.3,0.3);sh.position.copy(aM.position).add(V(0,h*1.1,0)).addScaledVector(c.n,-0.6);battleScene.add(sh);
  const eyes=[];for(const s of [-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(0.09*h,8,6),new THREE.MeshBasicMaterial({color:0xff2030,transparent:true,opacity:0}));e.position.copy(sh.position).add(V(-c.n.z*s*0.3*h,0.3*h,c.n.x*s*0.3*h)).addScaledVector(c.n,0.32);battleScene.add(e);eyes.push(e);}
  await tween(0.4,k=>{sh.material.opacity=0.7*k;sh.scale.y=h*1.3*(0.7+0.3*k);});await tween(0.2,k=>eyes.forEach(e=>e.material.opacity=k));B.shake=0.2;flashMon(dM,0x6040a0,0.4);await wait(400);await tween(0.3,k=>{sh.material.opacity=0.7*(1-k);eyes.forEach(e=>e.material.opacity=1-k);});battleScene.remove(sh);eyes.forEach(e=>battleScene.remove(e));await camBack(0.3);};
// たくらむ（黒いもやと怪しいきらめき）
NFX.scheme=async c=>{const {aM}=c;c.camA();const h=Math.max(1,monH(aM));await emit(0.7,60,()=>sp({tex:'soft',color:0x201830,add:false,pos:aM.position.clone().add(V(rnd(-0.7,0.7),rnd(0,h),rnd(-0.7,0.7))),vel:V(0,0.6,0),life:0.7,s0:0.3,s1:0.7,op:0.6}));
  for(let i=0;i<3;i++){sp({tex:'star',color:0xc0a0ff,pos:aM.position.clone().add(V(rnd(-0.4,0.4),h+0.3+i*0.15,rnd(-0.4,0.4))),life:0.4,s0:0.1,s1:0.5});await wait(120);}flashMon(aM,0x8060c0,0.5);await camBack(0.3);};

/* ---------- 各タイプの補助・回復技 ---------- */
// かげろう（ゆらめく熱気と残像）
NFX.heathaze=async c=>{const {aM}=c;c.camA();const o=aM.position.clone();await Promise.all([emit(0.8,60,()=>sp({tex:'soft',color:0xffa060,pos:o.clone().add(V(rnd(-0.7,0.7),rnd(0,1.4),rnd(-0.7,0.7))),vel:V(0,1,0),life:0.6,s0:0.3,s1:0.7,op:0.3})),tween(0.8,k=>aM.position.x=o.x+Math.sin(k*50)*0.05*(1-k))]);aM.position.copy(o);flashMon(aM,0xffa060,0.3);await camBack(0.3);};
// いやしのしずく（しずくが落ちて波紋）
NFX.healdrop=async c=>{const {aM}=c;c.camA();const h=Math.max(1,monH(aM));const dr=new THREE.Mesh(new THREE.SphereGeometry(0.14,14,10),new THREE.MeshStandardMaterial({color:0xa8e0ff,emissive:0x4090ff,emissiveIntensity:0.6,transparent:true,opacity:0.9,roughness:0.05}));dr.scale.set(1,1.3,1);const st=aM.position.clone().add(V(0,h+2,0)),en=aM.position.clone().add(V(0,h*0.6,0));dr.position.copy(st);battleScene.add(dr);
  await tween(0.45,k=>dr.position.lerpVectors(st,en,k*k));battleScene.remove(dr);for(let i=0;i<3;i++)setTimeout(()=>groundRing(aM.position,0x80d0ff,1+i*0.6,0.6),i*120);sfx('heal');await emit(0.6,40,()=>sp({tex:'glow',color:0x9ad8ff,pos:aM.position.clone().add(V(rnd(-0.6,0.6),rnd(0,1),rnd(-0.6,0.6))),vel:V(0,1.2,0),life:0.6,s0:0.18,s1:0.03}));flashMon(aM,0x80d0ff,0.4);await camBack(0.3);};
// でんこうのはね（火花をちらして身軽に）
NFX.sparkaura=async c=>{const {aM}=c;c.camA();const h=Math.max(1,monH(aM));await emit(0.8,30,()=>{const p=aM.position.clone().add(V(rnd(-0.6,0.6),rnd(0.2,h),rnd(-0.6,0.6)));bolt(p,p.clone().add(V(rnd(-0.5,0.5),rnd(-0.4,0.4),rnd(-0.5,0.5))),0xfff080,0.12);});groundRing(aM.position,0xffe040,1.6,0.5);flashMon(aM,0xffe040,0.4);await camBack(0.3);};
// ほむらのよろい（炎の殻）
NFX.flamearmor=async c=>{await selfAura(c,{col:0xff7a30,op:0.35,parts:(p,h)=>{emit(0.8,60,()=>{const a=rnd(0,6.28);sp({tex:'glow',color:0xffa040,c1:0xff2000,pos:p.clone().add(V(Math.cos(a)*0.85,rnd(0,h),Math.sin(a)*0.85)),vel:V(0,1.5,0),life:0.45,s0:0.3,s1:0.04});});}});};
// ほむらのまい（炎をまとって舞う）
NFX.flamedance=async c=>{const {aM}=c;c.camA();const o=aM.rotation.y;const h=Math.max(1,monH(aM));const s=swirl(aM.position.clone(),0xffb040,0.8,0.9,h+0.5,0xff2000);await tween(0.8,k=>aM.rotation.y=o+k*Math.PI*4);aM.rotation.y=o;await s;flashMon(aM,0xff7a30,0.4);await camBack(0.3);};
// しおみち（潮がみちて体をつつむ）
NFX.tide=async c=>{const {aM}=c;c.camA();const m=new THREE.Mesh(new THREE.CylinderGeometry(1,1.1,1,28,1,true),new THREE.MeshBasicMaterial({color:0x60b0ff,transparent:true,opacity:0.45,side:THREE.DoubleSide,depthWrite:false}));m.position.copy(aM.position);m.scale.set(1,0.01,1);battleScene.add(m);
  await tween(0.5,k=>{m.scale.y=Math.max(0.01,k*1.2);m.position.y=aM.position.y+k*0.6;});sfx('heal');await bubbleUp(aM.position.clone(),0xc0e8ff,0.8,0.5);await tween(0.3,k=>m.material.opacity=0.45*(1-k));battleScene.remove(m);flashMon(aM,0x80d0ff,0.4);await camBack(0.3);};
// しんかいのいのり（深い海の底でねむる）
NFX.deepprayer=async c=>{const {aM}=c;c.camA();const back=await dimSky(0.55,0.35);pillar(aM.position.clone(),0x3060c0,3.5,1.2,0.9);await bubbleUp(aM.position.clone(),0xa0d0ff,1,0.9);sfx('heal');flashMon(aM,0x80b0ff,0.5);
  for(let i=0;i<3;i++){sp({tex:'soft',color:0xa0c0ff,pos:aM.position.clone().add(V(0.3+i*0.2,monH(aM)+0.2+i*0.25,0)),vel:V(0.2,0.4,0),life:0.9,s0:0.15+i*0.07,s1:0.25,op:0.8});await wait(150);}await back();await camBack(0.3);};
// ぽんぽこおどり（葉っぱを散らしてはねる）
NFX.tanukidance=async c=>{const {aM}=c;c.camA();const o=aM.position.clone();for(let i=0;i<3;i++){await tween(0.18,k=>aM.position.y=o.y+Math.sin(k*Math.PI)*0.4);groundRing(o,0xc8a060,1,0.4);for(let j=0;j<4;j++)meshP(leafMesh(0x7ab850),{pos:o.clone().add(V(0,0.3,0)),vel:V(rnd(-2,2),rnd(1.5,3),rnd(-2,2)),life:0.7,s0:1,s1:0.6,g:-5,spin:8});}aM.position.copy(o);flashMon(aM,0xffc060,0.4);await camBack(0.3);};
// がまのあぶら（てかてか光る油で回復）
NFX.toadoil=async c=>{const {aM}=c;c.camA();const h=Math.max(1,monH(aM));for(let i=0;i<8;i++)meshP(sludgeMesh(0.06,0xd8c060),{pos:aM.position.clone().add(V(rnd(-0.5,0.5),h+rnd(0.2,0.6),rnd(-0.5,0.5))),vel:V(0,-1.6,0),life:0.6,s0:1,s1:0.6});await wait(400);sfx('heal');
  for(let i=0;i<12;i++)sp({tex:'star',color:0xfff0a0,pos:aM.position.clone().add(V(rnd(-0.6,0.6),rnd(0.1,h),rnd(-0.6,0.6))),life:0.5,s0:0.1,s1:0.35});flashMon(aM,0xfff0a0,0.4);await wait(300);await camBack(0.3);};
// リブート（光の線が体を走査して元どおり）
NFX.reboot=async c=>{const {aM}=c;c.camA();const h=Math.max(1,monH(aM));const pl=new THREE.Mesh(new THREE.RingGeometry(0.2,1,32),new THREE.MeshBasicMaterial({color:0x60ffd0,transparent:true,opacity:0.6,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}));pl.rotation.x=-Math.PI/2;battleScene.add(pl);
  for(let r=0;r<2;r++)await tween(0.45,k=>{const kk=r?1-k:k;pl.position.copy(aM.position).add(V(0,kk*(h+0.2),0));if(Math.random()<0.5){const m=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.07,0.07),new THREE.MeshBasicMaterial({color:0x60ffd0}));meshP(m,{pos:pl.position.clone().add(V(rnd(-0.8,0.8),0,rnd(-0.8,0.8))),vel:V(0,0.5,0),life:0.4,s0:1,s1:0.2});}});
  battleScene.remove(pl);sfx('heal');flashMon(aM,0x60ffd0,0.5);await camBack(0.3);};
