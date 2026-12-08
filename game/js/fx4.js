// fx4.js：技の専用エフェクト（第3弾：ひこう・エスパー・ゴースト・ドラゴン）。部品は fx2.js・fx3.js のものを使う

/* ---------- このファイルの共通部品 ---------- */
// 光線（始点→相手）
async function beam(c,o){const st=o.from||c.a.clone().addScaledVector(c.n,0.5);const d=c.d;const dir=d.clone().sub(st).normalize(),L=st.distanceTo(d);const w=o.w||0.1;
  const m=new THREE.Mesh(new THREE.CylinderGeometry(w,w,1,10,1,true),new THREE.MeshBasicMaterial({color:o.col,transparent:true,opacity:0.9,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.quaternion.setFromUnitVectors(V(0,1,0),dir);battleScene.add(m);
  let core=null;if(o.core){core=new THREE.Mesh(new THREE.CylinderGeometry(w*0.4,w*0.4,1,8),new THREE.MeshBasicMaterial({color:o.core,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));core.quaternion.copy(m.quaternion);battleScene.add(core);}
  await tween(o.dur||0.5,k=>{const len=L*Math.min(1,k*3),pul=1+Math.sin(k*45)*(o.wob||0.25);[m,core].forEach(x=>{if(!x)return;x.scale.set(pul,len,pul);x.position.copy(st).addScaledVector(dir,len/2);});if(o.each)o.each(k,st,dir,L);if(Math.random()<0.5)sp({tex:'glow',color:o.col,pos:d.clone(),life:0.2,s0:0.3,s1:0.8});});
  battleScene.remove(m);if(core)battleScene.remove(core);}
// 羽根
const featherMesh=(col,s)=>{const g=new THREE.Group();const v=new THREE.Mesh(new THREE.CircleGeometry(0.1*(s||1),8),new THREE.MeshStandardMaterial({color:col||0xf4f0e8,side:THREE.DoubleSide,roughness:0.7}));v.scale.set(0.45,1.6,1);g.add(v);const q=new THREE.Mesh(new THREE.CylinderGeometry(0.006,0.006,0.34*(s||1),4),new THREE.MeshBasicMaterial({color:0x999080}));g.add(q);return g;};
// 星形
const starMesh=(col,s)=>{const sh=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?0.45:1,a=i/10*Math.PI*2-Math.PI/2;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?sh.lineTo(x,y):sh.moveTo(x,y);}const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.scale.setScalar(s||0.15);return m;};
// 手裏剣
const shurikenMesh=(col)=>{const sh=new THREE.Shape();for(let i=0;i<8;i++){const r=i%2?0.25:1,a=i/8*Math.PI*2;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?sh.lineTo(x,y):sh.moveTo(x,y);}const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshStandardMaterial({color:col||0xc8c8e0,emissive:0x6050c0,emissiveIntensity:0.5,side:THREE.DoubleSide,metalness:0.6,roughness:0.3}));m.scale.setScalar(0.18);return m;};
// おばけの手
const handMesh=(col)=>{const g=new THREE.Group();const mt=new THREE.MeshBasicMaterial({color:col||0xa080ff,transparent:true,opacity:0.75,blending:THREE.AdditiveBlending,depthWrite:false});const p=new THREE.Mesh(new THREE.SphereGeometry(0.16,10,8),mt);p.scale.set(1,1.1,0.5);g.add(p);
  for(let i=0;i<4;i++){const f=new THREE.Mesh(new THREE.CapsuleGeometry?new THREE.CylinderGeometry(0.035,0.03,0.22,6):new THREE.CylinderGeometry(0.035,0.03,0.22,6),mt);f.position.set(-0.1+i*0.067,0.24,0);f.rotation.z=(1.5-i)*0.12;g.add(f);}const t=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.03,0.18,6),mt);t.position.set(0.16,0.06,0);t.rotation.z=-0.9;g.add(t);return g;};
// 人魂（ふわふわ光る玉）
function soulOrb(col){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.SphereGeometry(0.1,12,10),new THREE.MeshBasicMaterial({color:col||0xbfd8ff,transparent:true,opacity:0.9,blending:THREE.AdditiveBlending,depthWrite:false}));g.add(m);return g;}
// うろこ
const scaleMesh=(col)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(0.1,6),new THREE.MeshStandardMaterial({color:col||0x50c890,emissive:col||0x50c890,emissiveIntensity:0.35,metalness:0.4,roughness:0.3,side:THREE.DoubleSide,flatShading:true}));m.scale.set(1,1.3,1);return m;};
// 三日月の刃（飛ぶ斬撃）
function crescent(col,r){const m=new THREE.Mesh(new THREE.TorusGeometry(r||0.45,0.05,6,24,Math.PI),new THREE.MeshBasicMaterial({color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));return m;}
// 暗くする（返り値で戻す）
async function dimSky(op,dur){const dome=darkDome();await tween(dur||0.3,k=>dome.material.opacity=k*(op||0.55));return async()=>{await tween(0.3,k=>dome.material.opacity=(op||0.55)*(1-k));battleScene.remove(dome);};}
// 大きな斬撃（相手の位置に）
function bigSlash(pos,col,r,rot){const m=new THREE.Mesh(new THREE.TorusGeometry(r||1.1,0.07,6,36,Math.PI*0.9),new THREE.MeshBasicMaterial({color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.set(rot?rot[0]:0.2,rot?rot[1]:0.3,rot?rot[2]:-0.8);meshP(m,{pos:pos.clone(),life:0.35,s0:0.5,s1:1.4});return m;}
// 突き抜けて戻る突進
async function dashThrough(c,col,onHit,trail){const {aM,d,n}=c;const o=aM.position.clone();c.camD();const far=d.clone().addScaledVector(n,1.6);far.y=o.y;await tween(0.13,k=>{aM.position.lerpVectors(o,far,k);if(trail)trail(aM.position.clone().add(V(0,0.5,0)));else sp({tex:'glow',color:col,pos:aM.position.clone().add(V(0,0.5,0)),life:0.35,s0:0.5,s1:0.1});});
  await onHit();await tween(0.3,k=>aM.position.lerpVectors(far,o,ez(k)));aM.position.copy(o);}
// 飛び上がって振り下ろす
async function leapStrike(c,col,onHit){const {aM,d,n}=c;const o=aM.position.clone();c.camA();const top=o.clone().add(V(0,3,0));await tween(0.25,k=>{aM.position.lerpVectors(o,top,ezo(k));sp({tex:'glow',color:col,pos:aM.position.clone(),life:0.3,s0:0.4,s1:0.1});});await wait(120);c.camD();
  const hit=d.clone().addScaledVector(n,-0.5);hit.y=o.y+0.6;await tween(0.13,k=>{aM.position.lerpVectors(top,hit,k*k);sp({tex:'glow',color:col,pos:aM.position.clone().add(V(0,0.4,0)),life:0.35,s0:0.5,s1:0.1});});await onHit();await tween(0.3,k=>aM.position.lerpVectors(hit,o,ez(k)));aM.position.copy(o);}

/* ---------- ひこう ---------- */
// かぜきりばね（鋭い羽根が一直線に）
NFX.featherdart=async c=>{const {n}=c;c.camA();await wait(100);c.camD();const ps=[];for(let i=0;i<3;i++){const f=featherMesh(0xffffff,1.4);ps.push(shot(c,{mesh:f,col:0xe8fff4,size:0.08,dur:0.28,off:V(0,(i-1)*0.18,0),each:m=>{m.quaternion.setFromUnitVectors(V(0,1,0),n);sp({tex:'soft',color:0xe8fff4,pos:m.position.clone(),life:0.25,s0:0.15,s1:0.05,op:0.6});}}));await wait(60);}await Promise.all(ps);slash(c.d.clone(),0xe8fff4);await c.impact(c.dM,c.d,0xe8fff4,1,n);};
// ひとやすみ（羽根がふわりと降りて回復）
NFX.restwing=async c=>{const {aM}=c;c.camA();for(let i=0;i<10;i++)meshP(featherMesh(0xffffff),{pos:aM.position.clone().add(V(rnd(-0.9,0.9),rnd(2,3),rnd(-0.9,0.9))),vel:V(rnd(-0.3,0.3),-1.4,rnd(-0.3,0.3)),life:1.4,s0:1,s1:0.7,spin:rnd(2,4)});await wait(500);flashMon(aM,0x9affc0,0.5);sfx('heal');await emit(0.6,40,()=>sp({tex:'glow',color:0x9affc0,pos:aM.position.clone().add(V(rnd(-0.6,0.6),rnd(0,1),rnd(-0.6,0.6))),vel:V(0,1.2,0),life:0.6,s0:0.18,s1:0.03}));await camBack(0.3);};
// かぜにのる（風の筋が自分をめぐる）
NFX.tailwind=async c=>{const {aM}=c;c.camA();const h=Math.max(1,monH(aM));await emit(0.9,90,k=>{const a=k*26,r=0.9;sp({tex:'soft',color:0xe8fff4,pos:aM.position.clone().add(V(Math.cos(a)*r,0.2+k*h*1.2,Math.sin(a)*r)),vel:V(-Math.sin(a)*3,0.5,Math.cos(a)*3),life:0.35,s0:0.15,s1:0.4,op:0.6});});groundRing(aM.position,0xe8fff4,1.6,0.5);flashMon(aM,0xe8fff4,0.3);await camBack(0.3);};
// かぜのやいば（三日月の風の刃）
NFX.airslash=async c=>{const {n}=c;c.camA();await wait(100);c.camD();const ps=[];for(let i=0;i<2;i++){const m=crescent(0xe8fff4,0.5);m.rotation.z=i?0.6:-0.6;ps.push(shot(c,{mesh:m,col:0xe8fff4,size:0.1,dur:0.3,off:V(0,i*0.2,0),each:mm=>{mm.lookAt(mm.position.clone().add(n));mm.rotateZ(i?0.6:-0.6);}}));await wait(90);}await Promise.all(ps);bigSlash(c.d,0xe8fff4,0.9);await c.impact(c.dM,c.d,0xe8fff4,1.1,n);};
// とっぷう（強い風で吹き飛ばす）
NFX.gust=async c=>{const {a,d,n,side,dM}=c;c.camA();flashL(0xe8fff4,2,a,1.2);await wait(120);c.camD();await emit(0.6,140,()=>{const q=a.clone().addScaledVector(n,0.4).addScaledVector(side,rnd(-1,1)).add(V(0,rnd(0,1.2),0));sp({tex:'soft',color:0xf0fff8,pos:q,vel:n.clone().multiplyScalar(rnd(8,11)),life:0.35,s0:0.1,s1:0.5,op:0.5});if(Math.random()<0.1)meshP(leafMesh(0x8ac850),{pos:q,vel:n.clone().multiplyScalar(9),life:0.4,s0:1,s1:0.6,spin:12});});
  knock(c,0.6,0.4);await c.impact(dM,d,0xe8fff4,1.2,n);};
// はねふぶき（羽根を連射）
NFX.featherstorm=async c=>{await volley(c,{n:8,col:0xe8fff4,gap:45,make:()=>featherMesh(0xffffff),shot:{col:0xe8fff4,size:0.08,dur:0.32,spin:0.3,tl:0.2}});};
// おおたつまき（相手を竜巻が包む）
NFX.tornado=async c=>{const {dM,d,n}=c;c.camD();const p=dM.position.clone();await emit(1.1,160,k=>{const a=k*40+rnd(0,6.28),y=rnd(0,2.6),r=0.3+y*0.35;sp({tex:'soft',color:0xe8fff4,pos:p.clone().add(V(Math.cos(a)*r,y,Math.sin(a)*r)),vel:V(-Math.sin(a)*4,1,Math.cos(a)*4),life:0.3,s0:0.2,s1:0.5,op:0.5});});await c.impact(dM,d,0xe8fff4,1.4,n);await swirl(p,0xe8fff4,0.4,1,2.5);};
// きゅうけつ（かみついて赤い光を吸う）
NFX.drainbite=async c=>{await lunge(c,async()=>{const {d,dM,n}=c;for(const s of [1,-1]){const m=new THREE.Mesh(new THREE.ConeGeometry(0.08,0.3,6),new THREE.MeshBasicMaterial({color:0xffffff}));m.position.copy(d).add(V(0,s*0.4,0));m.rotation.z=s>0?Math.PI:0;battleScene.add(m);tween(0.12,k=>m.position.y=d.y+s*0.4*(1-k)).then(()=>battleScene.remove(m));}await wait(120);await c.impact(dM,d,0xff5070,0.9,n);},0.3);
  const {aM,dM}=c;await emit(0.6,50,()=>{const st=dM.position.clone().add(V(rnd(-0.4,0.4),rnd(0.3,1),rnd(-0.4,0.4)));sp({tex:'glow',color:0xff5070,pos:st,vel:aM.position.clone().add(V(0,0.6,0)).sub(st).multiplyScalar(1.8),life:0.55,s0:0.18,s1:0.05});});flashMon(aM,0xff8090,0.3);};
// あやしいそよかぜ（紫がかった妖しい風）
NFX.eeriebreeze=async c=>{const {a,d,n,side,dM}=c;c.camD();await emit(0.7,100,k=>{const q=a.clone().addScaledVector(n,0.4).addScaledVector(side,Math.sin(k*20)*0.5).add(V(0,0.4+Math.cos(k*14)*0.3,0));sp({tex:'soft',color:Math.random()<0.5?0xc8a0ff:0xa0ffd8,pos:q,vel:n.clone().multiplyScalar(5).add(V(0,rnd(-0.3,0.3),0)),life:0.5,s0:0.15,s1:0.6,op:0.55});});await c.impact(dM,d,0xc8a0ff,1,n);};
// しんえんのはね（暗い空から黒い羽根が降りそそぐ）
NFX.abyssfeather=async c=>{const {aM,dM,d,n}=c;c.camA();const back=await dimSky(0.6);await emit(0.5,40,()=>sp({tex:'glow',color:0x6040a0,pos:aM.position.clone().add(V(rnd(-1,1),rnd(0,1.5),rnd(-1,1))),vel:V(0,2,0),life:0.5,s0:0.25,s1:0.05}));c.camD();
  const ps=[];for(let i=0;i<12;i++){const f=featherMesh(0x302040,2.2);const tx=dM.position.clone().add(V(rnd(-0.8,0.8),rnd(0,1),rnd(-0.8,0.8)));const st=tx.clone().add(V(rnd(-1,1),5,rnd(-1,1)));f.position.copy(st);battleScene.add(f);f.quaternion.setFromUnitVectors(V(0,1,0),st.clone().sub(tx).normalize());
    ps.push(tween(0.3,k=>f.position.lerpVectors(st,tx,k*k)).then(()=>{battleScene.remove(f);sp({tex:'glow',color:0x8060ff,pos:tx,life:0.3,s0:0.4,s1:0.05});}));await wait(40);}await Promise.all(ps);scrFlash(0.4,80);await c.impact(dM,d,0x8060ff,1.6,n);await back();};
// てんくうざん（空高くから斬り下ろす）
NFX.skyslash=async c=>{await leapStrike(c,0xe8fff4,async()=>{bigSlash(c.d,0xe8fff4,1.2,[0.2,0.3,1.4]);await c.impact(c.dM,c.d,0xe8fff4,1.4,c.n);});};
// くもきり（雲を裂いて斬りぬける）
NFX.cloudcut=async c=>{const {dM}=c;c.camD();for(let i=0;i<14;i++)sp({tex:'soft',color:0xffffff,add:false,pos:dM.position.clone().add(V(rnd(-1.2,1.2),rnd(0.3,1.6),rnd(-1.2,1.2))),life:0.9,s0:0.5,s1:0.8,op:0.7});await wait(200);
  await dashThrough(c,0xe8fff4,async()=>{bigSlash(c.d,0xffffff,1.1);await c.impact(c.dM,c.d,0xe8fff4,1.2,c.n);});};

/* ---------- エスパー ---------- */
// さいみんじゅつ（うずまきの輪が届く）
NFX.hypnosis=async c=>{const {a,d,n,dM}=c;c.camA();for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(0.3,0.02,6,32),new THREE.MeshBasicMaterial({color:i%2?0xff9ad8:0xc8a0ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));battleScene.add(m);const st=a.clone().addScaledVector(n,0.5);
  tween(0.6,k=>{m.position.lerpVectors(st,d,k);m.lookAt(d);m.scale.setScalar(0.6+k*1.4);m.rotation.z+=0.3;}).then(()=>battleScene.remove(m));await wait(90);}c.camD();await wait(500);flashMon(dM,0xc8a0ff,0.5);
  for(let i=0;i<3;i++)sp({tex:'soft',color:0xc8a0ff,pos:dM.position.clone().add(V(0.3+i*0.2,1.2+i*0.25,0)),vel:V(0.2,0.4,0),life:0.9,s0:0.2+i*0.08,s1:0.3,op:0.7});await camBack(0.3);};
// めいそう（静かな光の輪が上がる）
NFX.meditate=async c=>{const {aM}=c;c.camA();const h=Math.max(1,monH(aM));for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(0.8,0.025,6,40),new THREE.MeshBasicMaterial({color:0xd8b0ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));r.rotation.x=Math.PI/2;
  meshP(r,{pos:aM.position.clone().add(V(0,0.1,0)),vel:V(0,h*1.4,0),life:0.8,s0:1.2,s1:0.6});await wait(150);}flashMon(aM,0xd8b0ff,0.4);await wait(300);await camBack(0.3);};
// バリアー（六角形の光の壁）
NFX.barrier=async c=>{const {aM,n}=c;c.camA();const g=new THREE.Group();const sideV=V(-n.z,0,n.x);for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){const hx=new THREE.Mesh(new THREE.CircleGeometry(0.28,6),new THREE.MeshBasicMaterial({color:0xa0d8ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
  hx.position.copy(sideV).multiplyScalar(i*0.5+(j%2?0.25:0)).add(V(0,0.3+j*0.45,0));hx.lookAt(hx.position.clone().add(n));g.add(hx);}g.position.copy(aM.position).addScaledVector(n,0.9);battleScene.add(g);sfx('heal');
  await tween(0.5,k=>g.children.forEach((hx,i)=>hx.material.opacity=Math.max(0,Math.min(1,k*2.5-i*0.12))*0.55));await wait(450);await tween(0.3,k=>g.children.forEach(hx=>hx.material.opacity=0.55*(1-k)));battleScene.remove(g);await camBack(0.3);};
// サイケビーム（虹色の輪が連なる光線）
NFX.psybeam=async c=>{const {a,d,n,dM}=c;c.camA();await wait(120);c.camD();const cols=[0xff6aa8,0xffd060,0x80ff9a,0x60c8ff,0xc890ff];await emit(0.6,40,k=>{const st=a.clone().addScaledVector(n,0.5);const col=cols[Math.floor(k*25)%5];const m=new THREE.Mesh(new THREE.TorusGeometry(0.22,0.03,6,24),new THREE.MeshBasicMaterial({color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.lookAt(n);meshP(m,{pos:st,vel:n.clone().multiplyScalar(a.distanceTo(d)/0.3),life:0.3,s0:0.8,s1:1.6});});
  await c.impact(dM,d,0xff9ad8,1.2,n);};
// ゆめたべ（夢のあぶくを吸い取る）
NFX.dreameater=async c=>{const {aM,dM,d,n}=c;c.camD();for(let i=0;i<6;i++)sp({tex:'soft',color:i%2?0xffc0f0:0xc0d0ff,pos:dM.position.clone().add(V(rnd(-0.6,0.6),rnd(0.8,1.6),rnd(-0.6,0.6))),life:0.7,s0:0.2,s1:0.45,op:0.8});await wait(300);await c.impact(dM,d,0xc8a0ff,1,n);c.camA();
  await emit(0.8,40,()=>{const st=dM.position.clone().add(V(rnd(-0.5,0.5),rnd(0.5,1.4),rnd(-0.5,0.5)));sp({tex:'soft',color:Math.random()<0.5?0xffc0f0:0xc0d0ff,pos:st,vel:aM.position.clone().add(V(0,0.8,0)).sub(st).multiplyScalar(1.5),life:0.65,s0:0.25,s1:0.08,op:0.8});});flashMon(aM,0xffc0f0,0.4);await camBack(0.3);};
// つきのひかり（月の光が降りそそぐ）
NFX.moonlight=async c=>{const {aM}=c;c.camA();const back=await dimSky(0.45,0.3);const moon=new THREE.Mesh(new THREE.SphereGeometry(0.35,20,14),new THREE.MeshBasicMaterial({color:0xfff8d8,transparent:true,opacity:0}));moon.position.copy(aM.position).add(V(0,3.2,0));battleScene.add(moon);
  await tween(0.4,k=>moon.material.opacity=k);pillar(aM.position.clone(),0xfff8d8,3.4,1,0.8);sfx('heal');await emit(0.8,50,()=>sp({tex:'star',color:0xfff8d8,pos:aM.position.clone().add(V(rnd(-0.8,0.8),rnd(1.5,3),rnd(-0.8,0.8))),vel:V(0,-1.6,0),life:0.8,s0:0.12,s1:0.05}));flashMon(aM,0xfff8d8,0.4);
  await tween(0.3,k=>moon.material.opacity=1-k);battleScene.remove(moon);await back();await camBack(0.3);};
// ほしふり（星がいくつも降ってくる）
NFX.starfall=async c=>{await skyDrop(c,{n:5,col:0xfff080,pow:1,gap:100,make:()=>{const m=starMesh(0xfff080,0.22);return m;},land:p=>{for(let i=0;i<6;i++)sp({tex:'star',color:0xfff080,pos:p.clone().add(V(0,0.4,0)),vel:V(rnd(-2,2),rnd(0,2),rnd(-2,2)),life:0.4,s0:0.15,s1:0.04});}});};
// サイコキネシス（相手を浮かせてゆさぶり、たたきつける）
NFX.psychokinesis=async c=>{const {aM,dM,d,n}=c;c.camA();flashMon(aM,0xff6ad8,0.8);await emit(0.3,40,()=>sp({tex:'ring',color:0xff6ad8,pos:aM.position.clone().add(V(0,0.8,0)),life:0.3,s0:0.3,s1:1.4,op:0.6}));c.camD();const o=dM.position.clone();flashMon(dM,0xff6ad8,1);
  const rings=[];for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(0.8,0.03,6,36),new THREE.MeshBasicMaterial({color:0xff6ad8,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));r.position.copy(o).add(V(0,0.3+i*0.5,0));r.rotation.x=Math.PI/2;battleScene.add(r);rings.push(r);}
  await tween(0.6,k=>{dM.position.copy(o).add(V(Math.sin(k*40)*0.06,ezo(Math.min(1,k*2))*0.8,0));rings.forEach((r,i)=>{r.rotation.z+=0.1;r.position.y=dM.position.y+0.3+i*0.5;});});
  await tween(0.1,k=>dM.position.y=o.y+0.8*(1-k));dM.position.copy(o);rings.forEach(r=>battleScene.remove(r));quakeFx(o,0xff6ad8,0.6);await c.impact(dM,d,0xff6ad8,1.4,n);};
// むげんのゆめ（暗やみに色とりどりの光がうずまく）
NFX.infinitedream=async c=>{const {dM,d,n}=c;c.camD();const back=await dimSky(0.6);const p=dM.position.clone();const cols=[0xff9ad8,0xc8a0ff,0x9ad8ff,0xfff09a];
  await emit(1.1,120,k=>{const a=k*30+rnd(0,6.28),r=2.2*(1-k)+0.3;sp({tex:'glow',color:cols[Math.floor(rnd(0,4))],pos:p.clone().add(V(Math.cos(a)*r,0.6+Math.sin(a*2)*0.5,Math.sin(a)*r)),life:0.4,s0:0.25,s1:0.04});});scrFlash(0.6,100);await c.impact(dM,d,0xff9ad8,1.6,n);for(let i=0;i<3;i++)groundRing(p,cols[i],1.5+i,0.5);await back();};
// サイコバースト（念の球をためて爆発させる）
NFX.psyburst=async c=>{const {a,n}=c;c.camA();const ball=new THREE.Mesh(new THREE.SphereGeometry(0.25,16,12),new THREE.MeshBasicMaterial({color:0xff6ad8,transparent:true,opacity:0.85,blending:THREE.AdditiveBlending}));ball.position.copy(a).addScaledVector(n,0.6).add(V(0,0.3,0));battleScene.add(ball);
  await emit(0.5,60,()=>{const q=ball.position.clone().add(V(rnd(-1,1),rnd(-1,1),rnd(-1,1)));sp({tex:'glow',color:0xff9ad8,pos:q,vel:ball.position.clone().sub(q).multiplyScalar(2.2),life:0.45,s0:0.15,s1:0.04});ball.scale.multiplyScalar(1.012);});battleScene.remove(ball);
  c.camD();await shot(c,{mesh:ball,col:0xff6ad8,size:0.3,dur:0.35,tl:0.3});scrFlash(0.7,110);for(let i=0;i<34;i++)sp({tex:'glow',color:i%2?0xff6ad8:0xffffff,pos:c.d.clone(),vel:V(rnd(-1,1),rnd(-0.4,1.2),rnd(-1,1)).normalize().multiplyScalar(rnd(3,6)),life:0.5,s0:0.4,s1:0.05,drag:3});for(let i=0;i<3;i++)groundRing(c.dM.position,0xff6ad8,1.5+i*0.9,0.5);await c.impact(c.dM,c.d,0xff6ad8,1.7,n);};
// かがみうつし（鏡が自分をとりかこむ）
NFX.mirror=async c=>{const {aM}=c;c.camA();const g=new THREE.Group();for(let i=0;i<5;i++){const a=i/5*6.28;const m=new THREE.Mesh(new THREE.PlaneGeometry(0.35,0.6),new THREE.MeshStandardMaterial({color:0xe8f4ff,emissive:0x8090c0,emissiveIntensity:0.5,metalness:0.9,roughness:0.05,transparent:true,opacity:0.85,side:THREE.DoubleSide}));m.position.set(Math.cos(a)*1,0.7,Math.sin(a)*1);m.lookAt(0,0.7,0);g.add(m);}g.position.copy(aM.position);g.scale.setScalar(0.01);battleScene.add(g);
  await tween(0.4,k=>{g.scale.setScalar(Math.max(0.01,ezo(k)));g.rotation.y+=0.08;});sfx('heal');for(let i=0;i<10;i++)sp({tex:'star',color:0xffffff,pos:aM.position.clone().add(V(rnd(-1,1),rnd(0.3,1.2),rnd(-1,1))),life:0.4,s0:0.1,s1:0.4});await tween(0.6,()=>g.rotation.y+=0.08);await tween(0.3,k=>g.scale.setScalar(Math.max(0.01,1-k)));battleScene.remove(g);await camBack(0.3);};
// ひかりのかがみ（鏡で光をはね返して当てる）
NFX.mirrorlight=async c=>{const {a,n,side}=c;c.camA();const mp=a.clone().addScaledVector(n,0.8).addScaledVector(side,0.9).add(V(0,0.8,0));const m=new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.8),new THREE.MeshStandardMaterial({color:0xe8f4ff,emissive:0xa0b0ff,emissiveIntensity:0.6,metalness:0.9,roughness:0.05,side:THREE.DoubleSide}));m.position.copy(mp);m.lookAt(c.d);battleScene.add(m);
  await tween(0.25,k=>m.scale.setScalar(Math.max(0.01,k)));const sky=mp.clone().add(V(0,3,0));await tween(0.2,k=>sp({tex:'glow',color:0xffffff,pos:sky.clone().lerp(mp,k),life:0.2,s0:0.3,s1:0.1}));c.camD();await beam(c,{from:mp,col:0xfff0ff,core:0xffffff,w:0.08,dur:0.4});battleScene.remove(m);await c.impact(c.dM,c.d,0xffd0ff,1.3,n);};
// げんえいしゅりけん（幻の手裏剣がいくつも分かれて飛ぶ）
NFX.phantomshuriken=async c=>{const {n,side}=c;c.camA();await wait(100);c.camD();const ps=[];for(let i=0;i<5;i++){const m=shurikenMesh();if(i)m.material=m.material.clone(),m.material.transparent=true,m.material.opacity=0.45;ps.push(shot(c,{mesh:m,col:0xb0a0ff,size:0.1,dur:0.35,off:side.clone().multiplyScalar((i-2)*0.25),arc:Math.abs(i-2)*0.15,each:mm=>{mm.lookAt(mm.position.clone().add(V(0,1,0)));mm.rotation.z+=0.6;},tl:0.2}));await wait(30);}await Promise.all(ps);for(let i=0;i<3;i++)slash(c.d.clone(),0xb0a0ff);await c.impact(c.dM,c.d,0xb0a0ff,1.4,n);};
// こうりんのさばき（天から光の柱がおりる）
NFX.judgment=async c=>{const {aM,dM,d,n}=c;c.camA();const back=await dimSky(0.5);pillar(aM.position.clone(),0xffe8a0,4,0.8,0.6);await wait(300);c.camD();const p=dM.position.clone();
  for(let i=0;i<6;i++){const a=i/6*6.28;const q=p.clone().add(V(Math.cos(a)*1.2,0,Math.sin(a)*1.2));pillar(q,0xffe8a0,5,0.6,0.18);await wait(60);}await wait(150);scrFlash(0.9,140);pillar(p,0xffffff,7,0.7,0.9);for(let i=0;i<20;i++)sp({tex:'star',color:0xffe8a0,pos:p.clone().add(V(0,rnd(0,3),0)),vel:V(rnd(-3,3),rnd(-1,2),rnd(-3,3)),life:0.6,s0:0.2,s1:0.05});
  await c.impact(dM,d,0xffe8a0,1.8,n);await back();};

/* ---------- ゴースト ---------- */
// かげのつばさ（影の翼で斬りぬける）
NFX.shadowwing=async c=>{await dashThrough(c,0x7050c0,async()=>{for(const s of [1,-1])bigSlash(c.d,0x8060ff,1,[0.2,s*0.4,s*0.9]);await c.impact(c.dM,c.d,0x8060ff,1.1,c.n);},p=>sp({tex:'soft',color:0x403060,add:false,pos:p,life:0.4,s0:0.5,s1:0.9,op:0.7}));};
// やみのはどう（黒い波動の輪）
NFX.darkpulse=async c=>{const {a,d,n,dM}=c;c.camA();flashMon(c.aM,0x6040a0,0.4);for(let i=0;i<5;i++){const st=a.clone().addScaledVector(n,0.4);tween(0.4,k=>sp({tex:'ring',color:i%2?0x6040a0:0x9070ff,pos:st.clone().lerp(d,k),life:0.1,s0:0.6+k*1.2,s1:0.7+k*1.4,op:0.85}));await wait(70);}c.camD();await wait(380);await c.impact(dM,d,0x8060ff,1.3,n);for(let i=0;i<3;i++)groundRing(dM.position,0x6040a0,1.4+i*0.7,0.5);};
// ひやりタッチ（すうっと現れた手がふれる）
NFX.chilltouch=async c=>{const {dM,d,n,side}=c;c.camD();const h=handMesh(0xa0c0ff);const st=d.clone().addScaledVector(side,1.2).add(V(0,0.4,0));h.position.copy(st);h.lookAt(d);battleScene.add(h);await tween(0.4,k=>{h.position.lerpVectors(st,d,ez(k)*0.85);});flashMon(dM,0xa0c0ff,0.4);await c.impact(dM,d,0xa0c0ff,0.8,n);
  await tween(0.3,k=>{h.children.forEach(x=>x.material.opacity=0.75*(1-k));});battleScene.remove(h);for(let i=0;i<8;i++)sp({tex:'soft',color:0xc0e0ff,pos:d.clone(),vel:V(rnd(-0.6,0.6),rnd(0.3,1),rnd(-0.6,0.6)),life:0.6,s0:0.15,s1:0.4,op:0.6});};
// うらめしや（相手の足もとから黒いもやと目）
NFX.grudge=async c=>{const {dM}=c;c.camD();const p=dM.position.clone();await emit(0.8,60,()=>sp({tex:'soft',color:0x302040,add:false,pos:p.clone().add(V(rnd(-0.8,0.8),0.1,rnd(-0.8,0.8))),vel:V(0,rnd(0.8,1.6),0),life:0.8,s0:0.3,s1:0.8,op:0.6}));
  for(const s of [-1,1])sp({tex:'glow',color:0xff3050,pos:p.clone().add(V(s*0.18,monH(dM)+0.4,0)),life:0.6,s0:0.15,s1:0.1});flashMon(dM,0x6040a0,0.5);await wait(400);await camBack(0.3);};
// かげつなぎ（影の帯が相手をしばる）
NFX.shadowbind=async c=>{const {aM,dM,d,n}=c;c.camD();const st=aM.position.clone(),en=dM.position.clone();await emit(0.4,40,k=>sp({tex:'soft',color:0x201830,add:false,pos:st.clone().lerp(en,k).add(V(0,0.05,0)),life:0.6,s0:0.4,s1:0.3,op:0.8}));
  const bands=[];for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(0.6,0.05,6,32),new THREE.MeshBasicMaterial({color:0x403060,transparent:true,opacity:0.85}));r.rotation.x=Math.PI/2;r.position.copy(en).add(V(0,0.1,0));battleScene.add(r);bands.push(r);}
  await tween(0.4,k=>bands.forEach((r,i)=>{r.position.y=en.y+0.1+k*(0.3+i*0.4);r.scale.setScalar(1-k*0.25);}));await c.impact(dM,d,0x8060ff,1,n);await wait(200);await tween(0.3,k=>bands.forEach(r=>r.material.opacity=0.85*(1-k)));bands.forEach(r=>battleScene.remove(r));};
// あやかしのて（左右から手がつかむ）
NFX.phantomhand=async c=>{const {dM,d,n,side}=c;c.camD();const hs=[];for(const s of [1,-1]){const h=handMesh(0xb080ff);h.scale.setScalar(1.6);h.userData.st=d.clone().addScaledVector(side,s*1.6).add(V(0,0.5,0));h.position.copy(h.userData.st);h.lookAt(d);battleScene.add(h);hs.push(h);}
  await tween(0.3,k=>hs.forEach(h=>h.position.lerpVectors(h.userData.st,d,ez(k)*0.8)));slash(d.clone(),0xb080ff);flashMon(dM,0xb080ff,0.3);await c.impact(dM,d,0xb080ff,1.2,n);await tween(0.3,k=>hs.forEach(h=>h.children.forEach(x=>x.material.opacity=0.75*(1-k))));hs.forEach(h=>battleScene.remove(h));};
// よみのかぜ（たましいをまじえた紫の風）
NFX.netherwind=async c=>{const {a,d,n,side,dM}=c;c.camA();const back=await dimSky(0.35,0.25);c.camD();await emit(0.8,120,()=>{const q=a.clone().addScaledVector(n,0.4).addScaledVector(side,rnd(-0.9,0.9)).add(V(0,rnd(0,1.2),0));const v=n.clone().multiplyScalar(rnd(5,7));if(Math.random()<0.15)meshP(soulOrb(0xbfd8ff),{pos:q,vel:v,life:0.6,s0:1,s1:0.4});else sp({tex:'soft',color:0x8060c0,pos:q,vel:v,life:0.45,s0:0.15,s1:0.7,op:0.5});});
  await c.impact(dM,d,0x9070ff,1.3,n);await back();};
// たまゆら（たましいの玉がめぐって当たる）
NFX.tamayura=async c=>{const {aM,dM,d,n}=c;c.camA();const os=[];for(let i=0;i<5;i++){const o=soulOrb(i%2?0xbfd8ff:0xd8bfff);battleScene.add(o);os.push(o);}
  await tween(0.6,k=>os.forEach((o,i)=>{const a=k*9+i/5*6.28;o.position.copy(aM.position).add(V(Math.cos(a)*0.9,0.7+Math.sin(k*6+i)*0.2,Math.sin(a)*0.9));sp({tex:'glow',color:0xbfd8ff,pos:o.position.clone(),life:0.25,s0:0.15,s1:0.03});}));c.camD();
  await Promise.all(os.map((o,i)=>{const st=o.position.clone();return wait(i*60).then(()=>tween(0.35,k=>{o.position.lerpVectors(st,d,k).add(V(0,Math.sin(k*Math.PI)*0.5,0));sp({tex:'glow',color:0xbfd8ff,pos:o.position.clone(),life:0.25,s0:0.15,s1:0.03});})).then(()=>battleScene.remove(o));}));
  await c.impact(dM,d,0xbfd8ff,1.4,n);};
// ひゃっきやこう（暗やみを影の行列が駆けぬける）
NFX.nightparade=async c=>{const {dM,d,n,side}=c;c.camD();const back=await dimSky(0.65);const p=dM.position.clone();const ps=[];
  for(let i=0;i<14;i++){const o=Math.random()<0.5?soulOrb(Math.random()<0.5?0xbfd8ff:0xff9a60):(()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(0.2,10,8),new THREE.MeshBasicMaterial({color:0x201830,transparent:true,opacity:0.85}));m.scale.set(1,1.4,1);return m;})();
    const st=p.clone().addScaledVector(side,3).add(V(rnd(-0.5,0.5),rnd(0.2,1.6),rnd(-0.8,0.8))),en=st.clone().addScaledVector(side,-6);o.position.copy(st);battleScene.add(o);ps.push(tween(0.6,k=>o.position.lerpVectors(st,en,k).add(V(0,Math.sin(k*12+i)*0.15,0))).then(()=>battleScene.remove(o)));await wait(45);}
  await Promise.all(ps);scrFlash(0.5,100);await c.impact(dM,d,0x9070ff,1.7,n);for(let i=0;i<3;i++)groundRing(p,0x9070ff,1.5+i,0.5);await back();};
// やみしお（黒い潮が押しよせる）
NFX.darktide=async c=>{const {a,d,n,side,dM}=c;c.camD();await emit(0.6,120,k=>{const q=a.clone().addScaledVector(n,0.3+k*a.distanceTo(d)).addScaledVector(side,rnd(-1,1)).add(V(0,Math.sin(k*Math.PI)*0.8+rnd(0,0.3),0));sp({tex:'soft',color:Math.random()<0.6?0x302050:0x6080c0,add:Math.random()<0.3,pos:q,vel:n.clone().multiplyScalar(3).add(V(0,rnd(0,1),0)),life:0.4,s0:0.3,s1:0.7,op:0.7});});
  await c.impact(dM,d,0x7060c0,1.1,n);flashMon(c.aM,0x7060c0,0.3);};
// たまびのしるべ（青白い炎がみちびき、命を吸う）
NFX.soulguide=async c=>{const {aM,dM,d,n}=c;c.camA();const fl=[];for(let i=0;i<4;i++){const o=soulOrb(0x9ad8ff);o.scale.setScalar(1.4);battleScene.add(o);fl.push(o);}
  c.camD();await tween(0.7,k=>fl.forEach((o,i)=>{const kk=Math.max(0,Math.min(1,k*1.5-i*0.15));o.position.copy(aM.position).lerp(dM.position,kk).add(V((i-1.5)*0.25,1+Math.sin(kk*Math.PI)*0.6,0));sp({tex:'glow',color:0x9ad8ff,c1:0x4060ff,pos:o.position.clone(),vel:V(0,0.8,0),life:0.35,s0:0.25,s1:0.03});}));
  fl.forEach(o=>battleScene.remove(o));pillar(dM.position.clone(),0x9ad8ff,3,0.6,0.7);await c.impact(dM,d,0x9ad8ff,1.4,n);c.camA();await emit(0.6,50,()=>{const st=dM.position.clone().add(V(rnd(-0.4,0.4),rnd(0.3,1),rnd(-0.4,0.4)));sp({tex:'glow',color:0x9ad8ff,pos:st,vel:aM.position.clone().add(V(0,0.7,0)).sub(st).multiplyScalar(1.8),life:0.55,s0:0.2,s1:0.05});});flashMon(aM,0x9ad8ff,0.4);await camBack(0.3);};
// れいおうのかんむり（頭上に炎の冠）
NFX.ghostcrown=async c=>{const {aM}=c;c.camA();const h=Math.max(1,monH(aM));const top=aM.position.clone().add(V(0,h+0.3,0));const back=await dimSky(0.35,0.25);
  await emit(1.0,80,k=>{const a=k*20+rnd(0,0.2);const r=0.45;for(let i=0;i<2;i++){const aa=a+i*Math.PI;sp({tex:'glow',color:0x9ad8ff,c1:0x6040ff,pos:top.clone().add(V(Math.cos(aa)*r,0,Math.sin(aa)*r)),vel:V(0,1.2,0),life:0.4,s0:0.25,s1:0.03});}});
  pillar(aM.position.clone(),0x8060ff,h+1.5,0.8,0.8);flashMon(aM,0x9ad8ff,0.5);sfx('heal');await back();await camBack(0.3);};
// まどわしのひかり（ちらつく光が相手のまわりを回る）
NFX.confuselight=async c=>{const {dM}=c;c.camD();const p=dM.position.clone();const cols=[0xff9ad8,0x9ad8ff,0xfff09a,0x9affc0];await emit(1.0,60,k=>{const a=k*25+rnd(0,6.28);sp({tex:'glow',color:cols[Math.floor(rnd(0,4))],pos:p.clone().add(V(Math.cos(a)*0.8,0.6+Math.sin(k*30)*0.4,Math.sin(a)*0.8)),life:0.25,s0:0.25,s1:0.05});});
  for(let i=0;i<3;i++)sp({tex:'star',color:0xfff09a,pos:p.clone().add(V(Math.cos(i*2.1)*0.3,monH(dM)+0.3,Math.sin(i*2.1)*0.3)),life:0.8,s0:0.15,s1:0.15});flashMon(dM,0xc8a0ff,0.4);await wait(300);await camBack(0.3);};

/* ---------- ドラゴン ---------- */
// ひすいのいぶき（うろこをまじえた翡翠色の息）
NFX.jadebreath=async c=>{const {a,d,n,dM}=c;c.camA();flashL(0x50e0a0,4,a,1.5);await wait(150);c.camD();const L=a.distanceTo(d);await emit(0.65,120,()=>{const q=a.clone().addScaledVector(n,0.45);const v=n.clone().multiplyScalar(L/0.4).add(V(rnd(-0.6,0.6),rnd(-0.3,0.6),rnd(-0.6,0.6)));if(Math.random()<0.2)meshP(scaleMesh(0x60e0a0),{pos:q,vel:v,life:0.45,s0:1,s1:0.6,spin:10});else sp({tex:'glow',color:0x50e0a0,c1:0x2060ff,pos:q,vel:v,life:0.4,s0:0.25,s1:0.7,op:0.7});});await c.impact(dM,d,0x50e0a0,1.2,n);};
// うろこのよろい（うろこが集まって身を包む）
NFX.scalearmor=async c=>{const {aM}=c;c.camA();const h=Math.max(1,monH(aM));const ps=[];for(let i=0;i<18;i++){const m=scaleMesh(0x50c890);const a=i/18*6.28,y=0.2+(i%6)/6*h;const st=aM.position.clone().add(V(Math.cos(a)*2.2,y+1,Math.sin(a)*2.2)),en=aM.position.clone().add(V(Math.cos(a)*0.65,y,Math.sin(a)*0.65));m.position.copy(st);m.lookAt(aM.position.clone().add(V(0,y,0)));battleScene.add(m);
  ps.push(tween(0.45,k=>m.position.lerpVectors(st,en,ez(k))).then(()=>wait(300)).then(()=>tween(0.25,k=>m.scale.setScalar(1-k))).then(()=>battleScene.remove(m)));}await wait(450);flashMon(aM,0x50c890,0.4);sfx('heal');await Promise.all(ps);await camBack(0.3);};
// ひすいれっぱ（翡翠のかけらが地面から吹き上がる）
NFX.jadeburst=async c=>{await groundSpikes(c,{n:7,r:0.6,col:0x50e0a0,pow:1.3,make:()=>{const m=new THREE.Mesh(new THREE.OctahedronGeometry(0.2,0),new THREE.MeshStandardMaterial({color:0x60e0a0,emissive:0x20a060,emissiveIntensity:0.6,roughness:0.15,flatShading:true}));m.scale.set(0.8,3,0.8);return m;}});for(let i=0;i<10;i++)sp({tex:'star',color:0x9affc8,pos:c.d.clone().add(V(rnd(-0.6,0.6),rnd(-0.3,0.8),rnd(-0.6,0.6))),life:0.4,s0:0.12,s1:0.4});};
// ひすいおうのほうこう（咆哮の輪と巨大な光線）
NFX.jaderoar=async c=>{const {a,aM,n,dM,d}=c;c.camA();const back=await dimSky(0.5);for(let i=0;i<4;i++){sp({tex:'ring',color:0x50e0a0,pos:a.clone().addScaledVector(n,0.5),life:0.4,s0:0.4,s1:3,op:0.8});B.shake=0.3;await wait(110);}
  await emit(0.4,60,()=>{const q=a.clone().addScaledVector(n,0.6).add(V(rnd(-1,1),rnd(-0.6,1),rnd(-1,1)));sp({tex:'glow',color:0x9affc8,pos:q,vel:a.clone().addScaledVector(n,0.6).sub(q).multiplyScalar(2.4),life:0.4,s0:0.2,s1:0.04});});c.camD();
  await beam(c,{col:0x50e0a0,core:0xe0fff0,w:0.32,dur:0.7,wob:0.3});scrFlash(0.8,130);quakeFx(dM.position,0x50e0a0,1);await c.impact(dM,d,0x50e0a0,2,n);await back();};
// ひすいのかくせい（翡翠色の光の柱がたちのぼる）
NFX.jadeawaken=async c=>{const {aM}=c;c.camA();const h=Math.max(1,monH(aM));groundRing(aM.position,0x50e0a0,2,0.6);pillar(aM.position.clone(),0x50e0a0,h+3,1.1,0.9);await swirl(aM.position.clone(),0x9affc8,0.7,1,h+1.5,0x50e0a0);flashMon(aM,0x50e0a0,0.6);B.shake=0.2;sfx('heal');await camBack(0.3);};
// りゅうじんのつめ（三本の大きな爪あと）
NFX.dragonclaw=async c=>{await lunge(c,async()=>{const {d,dM,n,side}=c;for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(0.06,1.5,0.06),new THREE.MeshBasicMaterial({color:0x9a7aff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.copy(d).addScaledVector(side,(i-1)*0.28);m.lookAt(m.position.clone().add(n));m.rotateX(Math.PI/2);m.rotateZ(0.5);meshP(m,{pos:m.position.clone(),life:0.35,s0:0.3,s1:1.3});}await c.impact(dM,d,0x9a7aff,1.2,n);},0.35);};
// りゅうのかまえ（竜の気が体をめぐる）
NFX.dragonstance=async c=>{const {aM}=c;c.camA();const h=Math.max(1,monH(aM));flashL(0x7a5aff,4,aM.position,1.5);await emit(0.9,100,k=>{const a=k*16,r=0.7+Math.sin(k*8)*0.15;sp({tex:'glow',color:0x9a7aff,c1:0xff5a8a,pos:aM.position.clone().add(V(Math.cos(a)*r,k*(h+0.8),Math.sin(a)*r)),life:0.45,s0:0.3,s1:0.04});});flashMon(aM,0x9a7aff,0.5);B.shake=0.15;await camBack(0.3);};
// ざんてつ（一閃の大きな銀の斬撃）
NFX.zantetsu=async c=>{await dashThrough(c,0xe0e8ff,async()=>{await wait(80);const m=new THREE.Mesh(new THREE.BoxGeometry(0.04,0.04,3),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,blending:THREE.AdditiveBlending}));m.position.copy(c.d);m.lookAt(c.d.clone().add(c.side));m.rotateX(0.5);meshP(m,{pos:c.d.clone(),life:0.4,s0:0.4,s1:1.3});scrFlash(0.5,70);await c.impact(c.dM,c.d,0xd0d8ff,1.4,c.n);});};
// てんりゅうざん（竜の光をまとって空から斬る）
NFX.skydragon=async c=>{await leapStrike(c,0x9a7aff,async()=>{bigSlash(c.d,0x9a7aff,1.4,[0.2,0.3,1.4]);bigSlash(c.d,0xff5a8a,1.1,[0.2,-0.3,1.6]);scrFlash(0.5,90);quakeFx(c.dM.position,0x9a7aff,0.8);await c.impact(c.dM,c.d,0x9a7aff,1.6,c.n);});};
// つのどっこう（つのを突き出して突進）
NFX.hornram=async c=>{const {aM,n}=c;const iv=setInterval(()=>sp({tex:'glow',color:0x9a7aff,pos:aM.position.clone().add(V(0,0.6,0)).addScaledVector(n,0.4),life:0.25,s0:0.4,s1:0.05}),35);await lunge(c,async()=>{clearInterval(iv);const m=new THREE.Mesh(new THREE.ConeGeometry(0.2,0.9,8),new THREE.MeshBasicMaterial({color:0xd0c0ff,transparent:true,blending:THREE.AdditiveBlending}));m.quaternion.setFromUnitVectors(V(0,1,0),n);meshP(m,{pos:c.d.clone().addScaledVector(n,-0.4),life:0.3,s0:1,s1:1.6});knock(c,0.5,0.35);await c.impact(c.dM,c.d,0x9a7aff,1.3,c.n);},0.5);clearInterval(iv);};
// りゅうじんは（うねる竜の形の波動）
NFX.dragonwave=async c=>{const {a,d,n,side,dM}=c;c.camA();flashL(0x7a5aff,5,a,2);await wait(150);c.camD();const st=a.clone().addScaledVector(n,0.5);
  await tween(0.6,k=>{for(let j=0;j<3;j++){const kk=Math.max(0,k-j*0.04);const p=st.clone().lerp(d,kk).addScaledVector(side,Math.sin(kk*12)*0.5*(1-kk)).add(V(0,Math.cos(kk*10)*0.35*(1-kk),0));sp({tex:'glow',color:j?0x9a7aff:0xff5a8a,pos:p,life:0.35,s0:0.5-j*0.1,s1:0.05});}});await c.impact(dM,d,0x9a7aff,1.5,n);for(let i=0;i<3;i++)groundRing(dM.position,0x9a7aff,1.4+i*0.8,0.5);};
// こくえんは（黒い炎の波）
NFX.blackflame=async c=>{const {a,d,n,side,dM}=c;c.camA();await emit(0.3,40,()=>sp({tex:'soft',color:0x200810,add:false,pos:a.clone().add(V(rnd(-0.5,0.5),rnd(0,0.8),rnd(-0.5,0.5))),vel:V(0,1.5,0),life:0.4,s0:0.3,s1:0.6,op:0.7}));c.camD();
  await emit(0.6,130,k=>{const q=a.clone().addScaledVector(n,0.4).addScaledVector(side,rnd(-0.7,0.7)).add(V(0,rnd(0,0.8),0));const v=n.clone().multiplyScalar(a.distanceTo(d)/0.4).add(V(0,rnd(0,1),0));if(Math.random()<0.5)sp({tex:'soft',color:0x180610,add:false,pos:q,vel:v,life:0.4,s0:0.3,s1:0.8,op:0.75});else sp({tex:'glow',color:0xff4020,c1:0x600000,pos:q,vel:v,life:0.4,s0:0.3,s1:0.05});});
  await c.impact(dM,d,0xff4020,1.6,n);pillar(dM.position.clone(),0xff3010,2.5,0.5,0.7);};
// れっかいっせん（燃えさかる一閃）
NFX.flashcut=async c=>{await dashThrough(c,0xff8a30,async()=>{await wait(60);bigSlash(c.d,0xff8a30,1.2);for(let i=0;i<14;i++)sp({tex:'glow',color:0xffa040,c1:0xff2000,pos:c.d.clone(),vel:V(rnd(-3,3),rnd(0,3),rnd(-3,3)),life:0.45,s0:0.3,s1:0.04,drag:3});scrFlash(0.4,70);await c.impact(c.dM,c.d,0xff8a30,1.5,c.n);});};
// しでんりゅうが（紫の雷の竜の牙）
NFX.shiden=async c=>{const {d,dM,n}=c;await lunge(c,async()=>{for(const s of [1,-1]){const m=new THREE.Mesh(new THREE.ConeGeometry(0.16,0.55,6),new THREE.MeshBasicMaterial({color:0xe0c0ff}));m.position.copy(d).add(V(0,s*0.6,0));m.rotation.z=s>0?Math.PI:0;battleScene.add(m);tween(0.13,k=>m.position.y=d.y+s*0.6*(1-k)).then(()=>battleScene.remove(m));}await wait(130);
  for(let i=0;i<6;i++)bolt(d.clone(),d.clone().add(V(rnd(-1.3,1.3),rnd(-0.5,1.5),rnd(-1.3,1.3))),0xc890ff,0.25);scrFlash(0.4,70);await c.impact(dM,d,0xb070ff,1.5,n);},0.35);};
// かりゅうざん（炎の竜をまとった斬撃）
NFX.karyu=async c=>{await leapStrike(c,0xff6a30,async()=>{bigSlash(c.d,0xff6a30,1.3,[0.2,0.3,1.4]);for(let i=0;i<24;i++)sp({tex:'glow',color:0xffa040,c1:0xff2000,pos:c.d.clone(),vel:V(rnd(-1,1),rnd(-0.2,1.3),rnd(-1,1)).normalize().multiplyScalar(rnd(2.5,5)),life:0.5,s0:0.35,s1:0.04,drag:3});pillar(c.dM.position.clone(),0xff6a30,2.6,0.5,0.6);await c.impact(c.dM,c.d,0xff6a30,1.5,c.n);});};
// げんりゅうじん（残像の竜が四方から斬る）
NFX.genryu=async c=>{const {aM,dM,d,n,side}=c;const o=aM.position.clone();c.camD();aM.visible=false;for(let i=0;i<4;i++){const a=i/4*6.28+0.4;const p=dM.position.clone().add(V(Math.cos(a)*1.2,0.5,Math.sin(a)*1.2));for(let j=0;j<6;j++)sp({tex:'soft',color:0x9a7aff,pos:p.clone().add(V(0,j*0.12,0)),life:0.35,s0:0.4,s1:0.2,op:0.5});bigSlash(d,0x9a7aff,0.9,[rnd(-0.5,0.5),a,rnd(0,3)]);battleImpactSound(1);flashMon(dM,0xffffff,0.08);await wait(110);}
  aM.visible=true;aM.position.copy(o);scrFlash(0.5,90);await c.impact(dM,d,0x9a7aff,1.5,n);};
// うつろのかくほう（虚ろの球をためて撃ちはなつ）
NFX.voidcannon=async c=>{const {a,n,dM,d}=c;c.camA();const back=await dimSky(0.7);const core=new THREE.Mesh(new THREE.SphereGeometry(0.3,20,14),new THREE.MeshBasicMaterial({color:0x000000}));core.position.copy(a).addScaledVector(n,0.8).add(V(0,0.3,0));battleScene.add(core);
  const halo=new THREE.Mesh(new THREE.TorusGeometry(0.45,0.04,6,40),new THREE.MeshBasicMaterial({color:0xb090ff,transparent:true,blending:THREE.AdditiveBlending}));halo.position.copy(core.position);halo.lookAt(core.position.clone().add(n));battleScene.add(halo);
  await emit(0.8,90,k=>{const q=core.position.clone().add(V(rnd(-1.5,1.5),rnd(-1,1.5),rnd(-1.5,1.5)));sp({tex:'glow',color:Math.random()<0.5?0x8060ff:0xff60c0,pos:q,vel:core.position.clone().sub(q).multiplyScalar(2),life:0.48,s0:0.18,s1:0.02});core.scale.setScalar(1+k*0.6);halo.scale.setScalar(1+k*0.8);halo.rotation.z+=0.15;});B.shake=0.3;
  c.camD();await beam(c,{from:core.position.clone(),col:0x8060ff,core:0x100020,w:0.4,dur:0.8,wob:0.35,each:(k,st,dir)=>{if(Math.random()<0.4)sp({tex:'glow',color:0xff60c0,pos:st.clone().addScaledVector(dir,rnd(0,st.distanceTo(d))).add(V(rnd(-0.4,0.4),rnd(-0.4,0.4),rnd(-0.4,0.4))),life:0.3,s0:0.2,s1:0.03});}});
  battleScene.remove(core);battleScene.remove(halo);scrFlash(1,160);quakeFx(dM.position,0x8060ff,1.2);for(let i=0;i<4;i++)groundRing(dM.position,0x8060ff,1.5+i,0.6);await c.impact(dM,d,0x8060ff,2.1,n);await back();};
