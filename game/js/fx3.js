// fx3.js：技の専用エフェクト（第2弾：くさ・でんき・いわ・こおり）。部品は fx2.js のものを使う

/* ---------- このファイルの共通部品 ---------- */
// 空から降ってくる（岩・雪・つらら）
async function skyDrop(c,o){const {dM,d,n}=c;c.camD();const ps=[];for(let i=0;i<(o.n||5);i++){const m=o.make();const tx=dM.position.clone().add(V(rnd(-0.7,0.7),0.1,rnd(-0.7,0.7)));const st=tx.clone().add(V(rnd(-0.5,0.5),5+rnd(0,1.5),0));m.position.copy(st);battleScene.add(m);
  ps.push(tween(0.35+rnd(0,0.1),k=>{m.position.lerpVectors(st,tx,k*k);m.rotation.x+=0.15;}).then(()=>{battleScene.remove(m);if(o.land)o.land(tx);}));await wait(o.gap||80);}await Promise.all(ps);await c.impact(dM,d,o.col,o.pow||1.2,n);}
// 地面から突き出る（とげ・根・木）
async function groundSpikes(c,o){const {dM,d,n}=c;c.camD();const g=dM.position.clone();const ms=[];for(let i=0;i<(o.n||6);i++){const a=i/(o.n||6)*6.28+rnd(-0.2,0.2),r=o.r||0.7;const m=o.make();m.position.copy(g).add(V(Math.cos(a)*r,-0.6,Math.sin(a)*r));m.rotation.set(Math.sin(a)*0.35,0,-Math.cos(a)*0.35);battleScene.add(m);ms.push(m);}
  await tween(0.25,k=>ms.forEach(m=>m.position.y=g.y-0.6+ezo(k)*0.9));quakeFx(g,o.col,0.4);await c.impact(dM,d,o.col,o.pow||1.1,n);await wait(250);await tween(0.3,k=>ms.forEach(m=>m.position.y=g.y+0.3-k*1.2));ms.forEach(m=>battleScene.remove(m));}
// 弾をいくつも続けて
async function volley(c,o){c.camA();await wait(100);c.camD();const ps=[];for(let i=0;i<(o.n||5);i++){ps.push(shot(c,Object.assign({off:V(rnd(-0.35,0.35),rnd(-0.2,0.3),rnd(-0.35,0.35)),arc:rnd(0.1,0.6)},o.shot,o.make?{mesh:o.make()}:{})));await wait(o.gap||70);}await Promise.all(ps);await c.impact(c.dM,c.d,o.col,o.pow||1,c.n);}
// 能力アップの殻・光（自分を包む）
async function selfAura(c,o){const {aM}=c;c.camA();const h=Math.max(1,monH(aM));const m=o.make?o.make(h):new THREE.Mesh(new THREE.SphereGeometry(1,20,14),fxStd({color:o.col,transparent:true,opacity:0,emissive:o.col,emissiveIntensity:0.4,depthWrite:false,flatShading:!!o.flat}));
  m.position.copy(aM.position).add(V(0,h*0.5,0));m.scale.setScalar(h*0.75);battleScene.add(m);sfx('heal');if(o.parts)o.parts(aM.position.clone(),h);
  await tween(0.4,k=>{if(m.material)m.material.opacity=(o.op||0.35)*k;m.scale.setScalar(h*0.75*(0.6+0.4*ezo(k)));});await wait(o.hold||450);await tween(0.35,k=>{if(m.material)m.material.opacity=(o.op||0.35)*(1-k);});battleScene.remove(m);await camBack(0.3);}
const rockMesh=(s,col)=>{if(typeof elRock==='function'&&!EL_OLD)return elRock(s,col);const m=new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),fxStd({color:col||0x8d8578,roughness:0.9}));m.castShadow=true;return m;};
const iceMesh=(s)=>{if(typeof elIce==='function'&&!EL_OLD){const g=elIce(s*1.25,s*4.4);g.children.forEach(m=>m.geometry.translate(0,-s*2.2,0));Object.defineProperty(g,'material',{get:()=>g.children[0].material});Object.defineProperty(g,'geometry',{get:()=>g.children[0].geometry});return g;}const m=new THREE.Mesh(new THREE.OctahedronGeometry(s,0),fxStd({color:0xd8f6ff,emissive:0x60c8ff,emissiveIntensity:0.5,transparent:true,opacity:0.9,roughness:0.1,flatShading:true}));return m;};
// 木の葉・花びら：先の とがった 葉の 形（まん中で 少し 折れている）
const LEAF_G=()=>{const P=[],pt=[[0,-0.17,0],[0.062,-0.05,0.02],[0.055,0.06,0.02],[0,0.18,0],[-0.055,0.06,0.02],[-0.062,-0.05,0.02]];for(let i=1;i<=6;i++){const a=pt[i-1],b=pt[i%6];P.push(0,0,0,...a,...b);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g;};
const leafMesh=(col)=>{if(typeof elCard==='function'&&ELT.ok&&!EL_OLD){const s=elHue(col||0x5ac850),pk=s.h>.85||s.h<.04;return elCard(pk?'petal':Math.random()<.6?'leaf':'blade',pk?(s.l>.8?'petal':elPal(col)):s.h>.17&&s.h<.45?'grass':elPal(col),pk?.26:.42);}const m=new THREE.Mesh(LEAF_G(),fxStd({color:col||0x5ac850,emissive:col||0x5ac850,emissiveIntensity:0.45,side:THREE.DoubleSide,roughness:0.6}));m.scale.set(0.6,1.2,1);return m;};
// 稲妻（ジグザグの線）
function bolt(a,b,col,life){const pts=[];const N=9;for(let i=0;i<=N;i++){const p=a.clone().lerp(b,i/N);if(i>0&&i<N)p.add(V(rnd(-0.25,0.25),rnd(-0.25,0.25),rnd(-0.25,0.25)));pts.push(p);}
  const g=new THREE.BufferGeometry().setFromPoints(pts);const l=new THREE.Line(g,fxLine({color:col||0xfff080,transparent:true,blending:FX_ADD}));battleScene.add(l);pts.forEach(p=>sp({tex:'glow',color:col||0xfff080,pos:p,life:life||0.2,s0:0.3,s1:0.05}));
  setTimeout(()=>{battleScene.remove(l);g.dispose();},(life||0.2)*1000);}

/* ---------- くさ ---------- */
// 相手から緑の光を吸い取る（すいとる・おおすいとり）
NFX.absorb=async c=>{const {aM,dM,d,n}=c;c.camD();await c.impact(dM,d,0x7dff9a,0.8,n);c.camA();await emit(0.8,60,()=>{const st=dM.position.clone().add(V(rnd(-0.5,0.5),rnd(0.2,1),rnd(-0.5,0.5)));sp({tex:'glow',color:0x9aff70,pos:st,vel:aM.position.clone().add(V(0,0.6,0)).sub(st).multiplyScalar(1.6),life:0.6,s0:0.2,s1:0.06});});flashMon(aM,0x7dff9a,0.4);groundRing(aM.position,0x7dff9a,1.6,0.6);await camBack(0.3);};
// 花びらが舞う（はなふぶき・さくらふぶき）
NFX.petals=async c=>{const {a,d,n,side,dM}=c;const col=c.col===0xff9ac8?0xff9ac8:0xffa8d8;c.camA();await wait(120);c.camD();await emit(0.9,90,k=>{const q=a.clone().addScaledVector(n,0.4).addScaledVector(side,rnd(-0.8,0.8));const m=leafMesh(Math.random()<0.5?0xffc0e0:0xff8ac0);meshP(m,{pos:q,vel:n.clone().multiplyScalar(rnd(4,6)).add(V(rnd(-0.8,0.8),rnd(-0.3,0.8),rnd(-0.8,0.8))),life:0.7,s0:1,s1:0.6,spin:rnd(4,9)});});
  await swirl(dM.position.clone(),0xffb0d8,0.5,0.9,1.6);await c.impact(dM,d,0xff9ac8,1.1,n);};
// あまいかおり（相手を包む桃色のうず）
NFX.aroma=async c=>{const {dM}=c;c.camD();await swirl(dM.position.clone(),0xffa8d0,0.9,0.9,1.8);await emit(0.5,30,()=>sp({tex:'soft',color:0xffc0e0,pos:dM.position.clone().add(V(rnd(-0.8,0.8),rnd(0.2,1.4),rnd(-0.8,0.8))),life:0.8,s0:0.3,s1:0.7,op:0.5}));flashMon(dM,0xffa8d0,0.4);await camBack(0.3);};
// かふん（色つきの粉が降りかかる）
NFX.pollen=async c=>{const {a,dM,n}=c;const col=c.col||0xffe040;c.camA();await emit(0.4,40,()=>sp({tex:'glow',color:col,pos:a.clone().add(V(rnd(-0.5,0.5),rnd(0,0.6),rnd(-0.5,0.5))),vel:V(0,1.2,0),life:0.5,s0:0.15,s1:0.04}));c.camD();
  await emit(1.0,80,()=>sp({tex:'glow',color:col,pos:dM.position.clone().add(V(rnd(-1,1),rnd(1.5,2.5),rnd(-1,1))),vel:V(rnd(-0.3,0.3),rnd(-1.6,-0.8),rnd(-0.3,0.3)),life:1.0,s0:0.14,s1:0.05}));flashMon(dM,col,0.45);await camBack(0.3);};
// つるでたたく
NFX.vine=async c=>{const {a,d,n,side,dM}=c;c.camD();for(const s of [1,-1]){const pts=[];const st=a.clone().addScaledVector(n,0.3);for(let i=0;i<=12;i++){const k=i/12;pts.push(st.clone().lerp(d,k).addScaledVector(side,s*Math.sin(k*Math.PI)*0.6).add(V(0,Math.sin(k*Math.PI)*0.6,0)));}
  const cur=new THREE.CatmullRomCurve3(pts);const tube=new THREE.Mesh(new THREE.TubeGeometry(cur,24,0.05,6),fxStd({color:0x3f9e44,roughness:0.6}));tube.scale.setScalar(0.01);battleScene.add(tube);
  await tween(0.16,k=>tube.scale.setScalar(Math.max(0.01,k)));battleImpactSound(1);flashMon(dM,0xffffff,0.1);slash(d.clone(),0x9aff70);setTimeout(()=>battleScene.remove(tube),250);await wait(80);}await c.impact(dM,d,0x7ad860,1,n);};
// 日なたぼっこ（光が降りそそいで回復）
NFX.sunbath=async c=>{const {aM}=c;c.camA();pillar(aM.position.clone(),0xfff0a0,4,1.2,0.9);await emit(0.9,60,()=>sp({tex:'glow',color:0xffe880,pos:aM.position.clone().add(V(rnd(-0.8,0.8),rnd(2,3),rnd(-0.8,0.8))),vel:V(0,-2,0),life:0.8,s0:0.2,s1:0.05}));flashMon(aM,0xffe880,0.4);sfx('heal');await camBack(0.3);};
// 根がからみつく
NFX.roots=async c=>{await groundSpikes(c,{n:7,r:0.75,col:0x8a6a3a,pow:0.6,make:()=>{const m=new THREE.Mesh(new THREE.ConeGeometry(0.08,1.2,5),fxStd({color:0x7a5a32,roughness:0.9}));return m;}});};
// 森のいぶき（葉をまじえた緑の息）
NFX.forestbreath=async c=>{const {a,d,n,dM}=c;c.camA();await wait(150);c.camD();const L=a.distanceTo(d);await emit(0.65,120,()=>{const q=a.clone().addScaledVector(n,0.45);const v=n.clone().multiplyScalar(L/0.4).add(V(rnd(-0.6,0.6),rnd(-0.3,0.6),rnd(-0.6,0.6)));if(Math.random()<0.25)meshP(leafMesh(),{pos:q,vel:v,life:0.45,s0:1,s1:0.6,spin:8});else sp({tex:'soft',color:0x9aff70,pos:q,vel:v,life:0.4,s0:0.2,s1:0.8,op:0.6});});await c.impact(dM,d,0x7ad860,1.3,n);};
// 葉の刃（はっぱぎり・せんばぎり）
NFX.leafblade=async c=>{await lunge(c,async()=>{const {d,dM,n}=c;for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(0.75,0.05,6,28,Math.PI*0.85),fxBasic({color:0x8aff60,transparent:true,blending:FX_ADD,depthWrite:false}));m.rotation.set(0.2,0.3,-1+i*0.7);meshP(m,{pos:d.clone(),life:0.28,s0:0.6,s1:1.5});for(let j=0;j<4;j++)meshP(leafMesh(),{pos:d.clone(),vel:V(rnd(-2,2),rnd(0,2),rnd(-2,2)),life:0.5,s0:1,s1:0.4,spin:8});await wait(70);}await c.impact(dM,d,0x7ad860,1.1,n);},0.25);};
// かおりのベール・はなのかんむり（花の光で自分を包む）
NFX.flowerveil=async c=>{await selfAura(c,{col:0xffb0d8,parts:(p,h)=>{for(let i=0;i<16;i++){const a=i/16*6.28;meshP(leafMesh(i%2?0xffc0e0:0xffffff),{pos:p.clone().add(V(Math.cos(a)*0.9,h*0.9,Math.sin(a)*0.9)),vel:V(-Math.sin(a)*1.5,-0.4,Math.cos(a)*1.5),life:1,s0:1,s1:0.6,spin:4});}}});};
// ねむりのうた（音符がただよう）
NFX.song=async c=>{const {a,d,n,dM}=c;c.camA();const notes=[];for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(0.07,8,6),fxBasic({color:i%2?0xc0a0ff:0xa0d0ff}));const st=new THREE.Mesh(new THREE.BoxGeometry(0.02,0.22,0.02),m.material);st.position.set(0.06,0.11,0);m.add(st);battleScene.add(m);notes.push(m);}
  c.camD();await tween(1.1,k=>notes.forEach((m,i)=>{const kk=Math.max(0,Math.min(1,k*1.4-i*0.08));m.position.copy(a).lerp(d,kk).add(V(Math.sin(kk*8+i)*0.3,Math.sin(kk*Math.PI)*0.8+Math.sin(kk*12+i)*0.1,0));}));notes.forEach(m=>battleScene.remove(m));flashMon(dM,0xc0a0ff,0.5);
  for(let i=0;i<3;i++)sp({tex:'soft',color:0xc0a0ff,pos:dM.position.clone().add(V(0.3+i*0.2,1.2+i*0.25,0)),vel:V(0.2,0.4,0),life:0.9,s0:0.2+i*0.08,s1:0.3,op:0.7});await camBack(0.3);};
// 大地の恵み（足もとから光の粒がわき上がる）
NFX.earthgift=async c=>{const {dM,d,n}=c;c.camD();const g=dM.position.clone();await emit(0.6,80,()=>{const a=rnd(0,6.28),r=rnd(0,1);sp({tex:'glow',color:Math.random()<0.5?0xc8a060:0x9aff70,pos:g.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),vel:V(0,rnd(2,4),0),life:0.6,s0:0.25,s1:0.04});});quakeFx(g,0xc8a060,0.4);await c.impact(dM,d,0x9ad860,1.2,n);};
// 命の花・こけのしずく（花がひらいて回復）
NFX.bloom=async c=>{const {aM}=c;c.camA();const g=new THREE.Group();for(let i=0;i<8;i++){const p=leafMesh(i%2?0xff8ac0:0xffc0e0);p.scale.set(1.6,3,1);p.position.set(Math.cos(i/8*6.28)*0.25,0,Math.sin(i/8*6.28)*0.25);p.rotation.set(-Math.PI/2+0.4,0,i/8*6.28);g.add(p);}g.position.copy(aM.position).add(V(0,0.05,0));g.scale.setScalar(0.01);battleScene.add(g);
  await tween(0.4,k=>g.scale.setScalar(Math.max(0.01,ezo(k)*1.6)));sfx('heal');await emit(0.7,50,t=>{const a=t*14;sp({tex:'glow',color:0xffb0d8,pos:aM.position.clone().add(V(Math.cos(a)*0.6,t*1.5,Math.sin(a)*0.6)),vel:V(0,0.5,0),life:0.6,s0:0.17,s1:0.03});});flashMon(aM,0x7dff9a,0.4);await tween(0.3,k=>g.scale.setScalar(Math.max(0.01,1.6*(1-k))));battleScene.remove(g);await camBack(0.3);};
// みどりいっせん（一直線に斬りぬける緑の光）
NFX.greenflash=async c=>{const {aM,dM,d,n}=c;const o=aM.position.clone();c.camD();const far=d.clone().addScaledVector(n,1.6);far.y=o.y;await tween(0.12,k=>{aM.position.lerpVectors(o,far,k);sp({tex:'glow',color:0x9aff70,pos:aM.position.clone().add(V(0,0.5,0)),life:0.35,s0:0.5,s1:0.1});});
  const ln=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.06,a2(o,far)),fxBasic({color:0xc8ffb0,transparent:true,blending:FX_ADD}));ln.position.copy(o.clone().lerp(far,0.5)).add(V(0,0.55,0));ln.lookAt(far.clone().add(V(0,0.55,0)));meshP(ln,{pos:ln.position.clone(),life:0.35,s0:1,s1:1.3});
  await wait(150);await c.impact(dM,d,0x7ad860,1.4,n);await tween(0.3,k=>aM.position.lerpVectors(far,o,ez(k)));aM.position.copy(o);};
function a2(p,q){return p.distanceTo(q);}
// 森の鼓動（緑の波動が広がる）
NFX.forestpulse=async c=>{const {a,d,n,dM}=c;c.camA();for(let i=0;i<3;i++){groundRing(c.aM.position,0x7ad860,1.5+i,0.5);await wait(100);}c.camD();for(let i=0;i<5;i++){const st=a.clone().addScaledVector(n,0.4);tween(0.4,k=>sp({tex:'ring',color:0x9aff70,pos:st.clone().lerp(d,k),life:0.1,s0:0.6+k*1.2,s1:0.7+k*1.4,op:0.8}));await wait(80);}await wait(350);await c.impact(dM,d,0x7ad860,1.3,n);};
// 森林の怒り（大きな木のとげが突き上げる）
NFX.forestwrath=async c=>{await groundSpikes(c,{n:8,r:0.6,col:0x5a9a3a,pow:1.5,make:()=>{const m=new THREE.Mesh(new THREE.ConeGeometry(0.16,1.8,6),fxStd({color:0x4a7a2a,roughness:0.8}));return m;}});scrFlash(0.3,80);};
// こけなだれ（苔むした岩がなだれ落ちる）
NFX.mossslide=async c=>{await skyDrop(c,{n:7,col:0x6a9a4a,pow:1.4,make:()=>rockMesh(rnd(0.18,0.3),0x5a7a4a),land:p=>{debris(p,0x5a7a4a,3,0.07);groundRing(p,0x7ad860,1,0.4);}});};

/* ---------- でんき ---------- */
// 雷の牙
NFX.thunderfang=async c=>{await lunge(c,async()=>{const {d,dM,n}=c;for(const s of [1,-1]){const m=new THREE.Mesh(new THREE.ConeGeometry(0.12,0.4,6),fxBasic({color:0xfff6c0}));m.position.copy(d).add(V(0,s*0.5,0));m.rotation.z=s>0?Math.PI:0;battleScene.add(m);tween(0.14,k=>m.position.y=d.y+s*0.5*(1-k)).then(()=>battleScene.remove(m));}await wait(140);for(let i=0;i<4;i++)bolt(d.clone(),d.clone().add(V(rnd(-1,1),rnd(-0.5,1),rnd(-1,1))),0xfff080,0.2);await c.impact(dM,d,0xffe040,1.1,n);},0.3);};
// でんじは（黄色い輪が相手をしびれさせる）
NFX.thunderwave=async c=>{const {a,d,n,dM}=c;c.camA();for(let i=0;i<5;i++){const st=a.clone().addScaledVector(n,0.4);tween(0.4,k=>sp({tex:'ring',color:0xffe040,pos:st.clone().lerp(d,k),life:0.1,s0:0.4+k,s1:0.5+k,op:0.8}));await wait(80);}c.camD();await wait(350);
  for(let i=0;i<5;i++){bolt(dM.position.clone().add(V(rnd(-0.6,0.6),rnd(0,1),rnd(-0.6,0.6))),dM.position.clone().add(V(rnd(-0.6,0.6),rnd(0,1),rnd(-0.6,0.6))),0xfff080,0.15);await wait(60);}flashMon(dM,0xffe040,0.4);await camBack(0.3);};
// 電気の糸
NFX.elecweb=async c=>{const {a,d,n,dM}=c;c.camD();for(let i=0;i<4;i++){bolt(a.clone().addScaledVector(n,0.4),d.clone().add(V(rnd(-0.4,0.4),rnd(-0.3,0.4),rnd(-0.4,0.4))),0xfff6a0,0.3);await wait(70);}const net=new THREE.Mesh(new THREE.TorusGeometry(0.7,0.02,4,6),fxBasic({color:0xffe040,transparent:true,blending:FX_ADD}));net.lookAt(n);meshP(net,{pos:d.clone(),life:0.6,s0:0.5,s1:1.4});await c.impact(dM,d,0xffe040,0.9,n);};
// 電気をまとって突っこむ
NFX.volttackle=async c=>{const {aM}=c;const iv=setInterval(()=>{const p=aM.position.clone().add(V(0,0.5,0));bolt(p,p.clone().add(V(rnd(-0.8,0.8),rnd(-0.5,0.8),rnd(-0.8,0.8))),0xfff080,0.1);},45);await lunge(c,async()=>{clearInterval(iv);for(let i=0;i<5;i++)bolt(c.d.clone(),c.d.clone().add(V(rnd(-1.2,1.2),rnd(-0.5,1.2),rnd(-1.2,1.2))),0xfff080,0.25);await c.impact(c.dM,c.d,0xffe040,1.3,c.n);},0.4);clearInterval(iv);};
// りんぷんスパーク（光る粉がはじける）
NFX.sparkdust=async c=>{const {a,d,n,dM}=c;c.camA();await emit(0.5,60,()=>sp({tex:'glow',color:0xfff6a0,pos:a.clone().add(V(rnd(-0.6,0.6),rnd(0,0.8),rnd(-0.6,0.6))),vel:n.clone().multiplyScalar(rnd(4,6)).add(V(rnd(-0.5,0.5),rnd(0,0.6),rnd(-0.5,0.5))),life:0.6,s0:0.12,s1:0.04}));c.camD();await wait(200);
  for(let i=0;i<8;i++){const p=dM.position.clone().add(V(rnd(-0.7,0.7),rnd(0.2,1.2),rnd(-0.7,0.7)));sp({tex:'star',color:0xffe040,pos:p,life:0.2,s0:0.2,s1:0.8});if(i%2)bolt(p,p.clone().add(V(rnd(-0.4,0.4),rnd(-0.4,0.4),0)),0xfff080,0.12);await wait(40);}await c.impact(dM,d,0xffe040,1,n);};
// 雷の翼（すり抜けて放電）
NFX.thunderwing=async c=>{const {aM,dM,d,n}=c;const o=aM.position.clone();c.camD();const far=d.clone().addScaledVector(n,1.5);far.y=o.y;await tween(0.2,k=>{aM.position.lerpVectors(o,far,k);const p=aM.position.clone().add(V(0,0.5,0));bolt(p,p.clone().add(V(rnd(-0.7,0.7),rnd(-0.4,0.7),rnd(-0.7,0.7))),0xfff080,0.1);});
  for(let i=0;i<3;i++)bolt(d.clone().add(V(0,1.5,0)),d.clone(),0xfff080,0.2);await c.impact(dM,d,0xffe040,1.1,n);await tween(0.3,k=>aM.position.lerpVectors(far,o,ez(k)));aM.position.copy(o);};
// 雷鳴（とどろく音と稲光）
NFX.thunderclap=async c=>{const {dM,d,n}=c;c.camD();scrFlash(0.6,70);for(let i=0;i<3;i++){bolt(d.clone().add(V(rnd(-1,1),4,rnd(-1,1))),d.clone().add(V(rnd(-0.4,0.4),0,0)),0xffffff,0.15);B.shake=0.3;await wait(90);}for(let i=0;i<3;i++)groundRing(dM.position,0xffe040,1.6+i*0.8,0.5);await c.impact(dM,d,0xffe040,1.3,n);};
// いかずち（空から大きな雷が落ちる）
NFX.lightning=async c=>{const {dM,d,n}=c;c.camD();const dome=darkDome();await tween(0.25,k=>dome.material.opacity=k*0.5);await wait(150);scrFlash(0.9,120);
  for(let i=0;i<3;i++){bolt(dM.position.clone().add(V(rnd(-0.3,0.3),8,rnd(-0.3,0.3))),dM.position.clone().add(V(0,0.4,0)),0xffffff,0.25);await wait(40);}pillar(dM.position.clone(),0xfff6a0,6,0.5,0.5);await c.impact(dM,d,0xffe040,1.7,n);quakeFx(dM.position,0xffe040,0.6);await tween(0.3,k=>dome.material.opacity=0.5*(1-k));battleScene.remove(dome);};
// ほたるび（光の玉がただよって当たる）
NFX.firefly=async c=>{await volley(c,{n:5,col:0xd8ff60,gap:110,shot:{col:0xd8ff60,size:0.1,dur:0.7,ease:ez,tl:0.4}});};
// いなずまの矢
NFX.boltarrow=async c=>{const {a,d,n,dM}=c;c.camA();await emit(0.3,30,k=>sp({tex:'glow',color:0xfff080,pos:a.clone().addScaledVector(n,0.5),life:0.2,s0:0.1+k*0.4,s1:0.05}));c.camD();
  await shot(c,{mesh:new THREE.Mesh(new THREE.ConeGeometry(0.08,0.6,6),fxBasic({color:0xfff6c0})),col:0xfff080,size:0.12,dur:0.22,each:(m)=>{m.quaternion.setFromUnitVectors(V(0,1,0),n);bolt(m.position.clone(),m.position.clone().addScaledVector(n,-0.6).add(V(rnd(-0.2,0.2),rnd(-0.2,0.2),0)),0xfff080,0.08);}});
  await c.impact(dM,d,0xffe040,1.3,n);for(let i=0;i<4;i++)bolt(d.clone(),d.clone().add(V(rnd(-1,1),rnd(-0.6,1),rnd(-1,1))),0xfff080,0.2);};
// ばいかせんこう（花の形に光がまたたく）
NFX.blossomflash=async c=>{const {dM,d,n}=c;c.camD();for(let i=0;i<5;i++){const a=i/5*6.28;const p=d.clone().add(V(Math.cos(a)*0.6,Math.sin(a)*0.6,0));sp({tex:'star',color:i%2?0xffb0d8:0xfff080,pos:p,life:0.3,s0:0.2,s1:1});bolt(p,d.clone(),0xfff080,0.15);await wait(70);}scrFlash(0.5,80);await c.impact(dM,d,0xffe080,1.4,n);};

/* ---------- いわ ---------- */
// いわなだれ・いわのあめ
NFX.rockslide=async c=>{await skyDrop(c,{n:7,col:0xa89878,pow:1.3,make:()=>rockMesh(rnd(0.2,0.34)),land:p=>{debris(p,0x8d8578,3,0.07);groundRing(p,0xc8b898,1,0.4);B.shake=0.2;}});};
// いしつぶて・ストーンシード（小石をいくつも）
NFX.pebbles=async c=>{await volley(c,{n:6,col:0xb0a890,gap:60,make:()=>rockMesh(0.09),shot:{col:0xb0a890,size:0.09,dur:0.38,spin:0.4,tl:0.2,tcol:0xd8d0b8}});};
// 大岩を落とす
NFX.boulderdrop=async c=>{const {dM,d,n}=c;c.camD();const m=rockMesh(0.8);const tx=dM.position.clone().add(V(0,0.6,0)),st=tx.clone().add(V(0,7,0));m.position.copy(st);battleScene.add(m);groundRing(dM.position,0x444444,2,0.5);await tween(0.45,k=>{m.position.lerpVectors(st,tx,k*k);m.rotation.y+=0.05;});
  scrFlash(0.3,70);quakeFx(dM.position,0xc8b898,1);debris(tx,0x8d8578,14,0.12);await c.impact(dM,d,0xc8b898,1.6,n);await tween(0.3,k=>{m.scale.setScalar(1-k);});battleScene.remove(m);};
// かたくなる・がんせきのよろい（岩の殻で包む）
NFX.rockshell=async c=>{await selfAura(c,{col:0xa89878,op:0.55,flat:true,make:(h)=>new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),fxStd({color:0xa89878,transparent:true,opacity:0,roughness:0.9,flatShading:true,depthWrite:false})),parts:(p)=>{debris(p.clone().add(V(0,1.5,0)),0x8d8578,8,0.08);}});};
// ごろごろ転がって体当たり
NFX.rollout=async c=>{const {aM}=c;const iv=setInterval(()=>{aM.rotation.x-=0.6;sp({tex:'soft',color:0xc8b898,add:false,pos:aM.position.clone().add(V(rnd(-0.4,0.4),0.05,rnd(-0.4,0.4))),vel:V(0,0.6,0),life:0.4,s0:0.2,s1:0.5,op:0.6});},30);await lunge(c,async()=>{clearInterval(iv);aM.rotation.x=0;quakeFx(c.dM.position,0xc8b898,0.5);await c.impact(c.dM,c.d,0xc8b898,1.2,c.n);},0.5);clearInterval(iv);aM.rotation.x=0;};
// 岩を砕く一撃
NFX.rocksmash=async c=>{await lunge(c,async()=>{const {d,dM,n}=c;await c.impact(dM,d,0xc8b898,1.2,n);debris(d.clone(),0x8d8578,14,0.1);for(let i=0;i<6;i++)sp({tex:'soft',color:0xc8b898,add:false,pos:d.clone(),vel:V(rnd(-2,2),rnd(0,2),rnd(-2,2)),life:0.6,s0:0.3,s1:0.8,op:0.6});},0.35);};
// がんせきだん（大きな岩を撃ち出す）
NFX.rockblast=async c=>{const {a,n}=c;c.camA();debris(c.aM.position.clone().add(V(0,0.2,0)),0x8d8578,6,0.07);await wait(150);c.camD();await shot(c,{mesh:rockMesh(0.32),col:0xc8b898,size:0.32,dur:0.42,arc:0.6,spin:0.25,tcol:0xd8d0b8,tl:0.35});debris(c.d.clone(),0x8d8578,12,0.1);await c.impact(c.dM,c.d,0xc8b898,1.5,n);};
// ばくれつがん（岩が爆発する）
NFX.rockburst=async c=>{const {dM,d,n}=c;c.camA();await shot(c,{mesh:rockMesh(0.28,0x9a6a4a),col:0xff8a40,size:0.28,dur:0.45,arc:0.8,spin:0.3,tcol:0xff8a40});c.camD();scrFlash(0.6,100);
  for(let i=0;i<30;i++)sp({tex:'glow',color:0xffa040,c1:0xff2000,pos:d.clone(),vel:V(rnd(-1,1),rnd(-0.3,1.2),rnd(-1,1)).normalize().multiplyScalar(rnd(3,6)),life:0.5,s0:0.4,s1:0.05,drag:3});debris(d.clone(),0x6a4a3a,16,0.1);await c.impact(dM,d,0xff8a40,1.6,n);quakeFx(dM.position,0xff8a40,0.7);};
// だいちわれ・ちていれっぱ（地面が裂けて吹き上がる）
NFX.fissure=async c=>{const {aM,dM,d,n}=c;c.camA();quakeFx(aM.position,0xc8b898,0.5);const st=aM.position.clone(),en=dM.position.clone();c.camD();
  await emit(0.5,50,k=>{const p=st.clone().lerp(en,k);debris(p.clone().add(V(0,-0.1,0)),0x7a6448,1,0.08);sp({tex:'soft',color:0xc8b898,add:false,pos:p,vel:V(0,rnd(1,2.5),0),life:0.5,s0:0.3,s1:0.7,op:0.7});});
  pillar(en,0xd8b878,3,0.6,0.8);debris(en.clone().add(V(0,0.3,0)),0x7a6448,14,0.12);await c.impact(dM,d,0xc8b898,1.6,n);quakeFx(en,0xc8b898,1);};
// ほりすすむ（地面にもぐって、下から突き上げる）
NFX.dig=async c=>{const {aM,dM,d,n}=c;const o=aM.position.clone();c.camA();debris(o.clone(),0x7a6448,8,0.08);await tween(0.3,k=>aM.position.y=o.y-k*1.6);aM.visible=false;c.camD();await emit(0.5,20,k=>{debris(o.clone().lerp(dM.position,k),0x7a6448,1,0.06);});
  const up=dM.position.clone().addScaledVector(n,-0.4);aM.position.copy(up).add(V(0,-1.4,0));aM.visible=true;quakeFx(dM.position,0xc8b898,0.7);await tween(0.18,k=>aM.position.y=up.y-1.4+k*1.8);debris(dM.position.clone(),0x7a6448,12,0.1);await c.impact(dM,d,0xc8b898,1.3,n);
  await tween(0.3,k=>{aM.position.lerpVectors(V(up.x,up.y+0.4,up.z),o,ez(k));});aM.position.copy(o);};
// いしのやり（地面から石のとげ）
NFX.stonespear=async c=>{await groundSpikes(c,{n:6,r:0.55,col:0xc8b898,pow:1.3,make:()=>{const m=new THREE.Mesh(new THREE.ConeGeometry(0.15,1.5,5),fxStd({color:0x9a9080,roughness:0.85,flatShading:true}));return m;}});};
// きらめきいし（宝石のかけらがきらめく）
NFX.glitter=async c=>{await volley(c,{n:6,col:0xd8f0ff,gap:60,make:()=>{const m=new THREE.Mesh(new THREE.OctahedronGeometry(0.09,0),fxStd({color:[0xff9ad8,0x9ad8ff,0xfff09a][Math.floor(rnd(0,3))],emissive:0x404060,roughness:0.1,flatShading:true}));return m;},shot:{col:0xffffff,size:0.09,dur:0.42,spin:0.4,tl:0.3}});for(let i=0;i<10;i++)sp({tex:'star',color:0xffffff,pos:c.d.clone().add(V(rnd(-0.5,0.5),rnd(-0.3,0.6),rnd(-0.5,0.5))),life:0.4,s0:0.1,s1:0.4});};
// すいしょうのかべ（水晶の壁が立つ）
NFX.crystalwall=async c=>{const {aM,n}=c;c.camA();const ws=[];for(let i=-1;i<=1;i++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(0.4,0),fxStd({color:0xd8f6ff,emissive:0x60c8ff,emissiveIntensity:0.6,transparent:true,opacity:0.8,roughness:0.05,flatShading:true}));m.scale.set(1,2.6,0.4);const sideV=V(-n.z,0,n.x);m.position.copy(aM.position).addScaledVector(n,0.9).addScaledVector(sideV,i*0.6).add(V(0,-1,0));battleScene.add(m);ws.push(m);}
  await tween(0.3,k=>ws.forEach(m=>m.position.y=aM.position.y-1+ezo(k)*2));sfx('heal');for(let i=0;i<10;i++)sp({tex:'star',color:0xbfe8ff,pos:ws[1].position.clone().add(V(rnd(-0.8,0.8),rnd(-0.6,0.6),0)),life:0.4,s0:0.1,s1:0.5});await wait(500);await tween(0.3,k=>ws.forEach(m=>m.material.opacity=0.8*(1-k)));ws.forEach(m=>battleScene.remove(m));await camBack(0.3);};
// クリスタルレイ（水晶から光線）
NFX.crystalray=async c=>{const {a,d,n,dM}=c;c.camA();const cr=new THREE.Mesh(new THREE.OctahedronGeometry(0.25,0),fxStd({color:0xd8f6ff,emissive:0x60c8ff,emissiveIntensity:0.8,flatShading:true}));cr.position.copy(a).addScaledVector(n,0.6).add(V(0,0.4,0));battleScene.add(cr);await tween(0.35,k=>{cr.rotation.y+=0.2;cr.scale.setScalar(ezo(k));});
  c.camD();const L=cr.position.distanceTo(d);const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.08,1,8),fxBasic({color:0xbfe8ff,transparent:true,blending:FX_ADD}));battleScene.add(beam);
  await tween(0.5,k=>{const len=L*Math.min(1,k*3);beam.scale.set(1+Math.sin(k*40)*0.3,len,1+Math.sin(k*40)*0.3);beam.position.copy(cr.position).addScaledVector(d.clone().sub(cr.position).normalize(),len/2);beam.quaternion.setFromUnitVectors(V(0,1,0),d.clone().sub(cr.position).normalize());cr.rotation.y+=0.3;if(Math.random()<0.6)sp({tex:'star',color:0xffffff,pos:d.clone(),life:0.2,s0:0.2,s1:0.6});});
  battleScene.remove(beam);battleScene.remove(cr);await c.impact(dM,d,0xbfe8ff,1.4,n);};

/* ---------- こおり ---------- */
// こおりのつぶ（氷のつぶをいくつも）
NFX.icepellets=async c=>{await volley(c,{n:6,col:0xbfe8ff,gap:60,make:()=>iceMesh(0.08),shot:{col:0xbfe8ff,size:0.08,dur:0.38,spin:0.4,tl:0.25}});};
// つららなげ（大きなつららを投げる）
NFX.icicle=async c=>{const {a,n}=c;c.camA();const m=iceMesh(0.16);m.scale.set(0.6,3,0.6);await wait(120);c.camD();await shot(c,{mesh:m,col:0xbfe8ff,size:0.15,dur:0.32,each:(mm)=>mm.quaternion.setFromUnitVectors(V(0,1,0),n)});for(let i=0;i<10;i++)meshP(iceMesh(0.05),{pos:c.d.clone(),vel:V(rnd(-2.5,2.5),rnd(0.5,3),rnd(-2.5,2.5)),life:0.6,s0:1,s1:0.5,g:-8,spin:8});await c.impact(c.dM,c.d,0xbfe8ff,1.3,n);};
// ひょうがけん（氷のこぶし）
NFX.icepunch=async c=>{await lunge(c,async()=>{const {d,dM,n}=c;const f=iceMesh(0.3);meshP(f,{pos:d.clone().addScaledVector(n,-0.4),life:0.3,s0:0.6,s1:1.6});await c.impact(dM,d,0xbfe8ff,1.2,n);for(let i=0;i<12;i++)meshP(iceMesh(0.05),{pos:d.clone(),vel:V(rnd(-2.5,2.5),rnd(0.5,3),rnd(-2.5,2.5)),life:0.6,s0:1,s1:0.5,g:-8,spin:8});flashMon(dM,0xbfe8ff,0.35);},0.35);};
// ゆきなだれ（雪のかたまりが落ちる）
NFX.avalanche=async c=>{const {dM,d,n}=c;c.camD();await emit(0.4,40,()=>sp({tex:'soft',color:0xffffff,pos:dM.position.clone().add(V(rnd(-1.4,1.4),rnd(3,5),rnd(-1.4,1.4))),vel:V(0,-6,0),life:0.6,s0:0.4,s1:0.7,op:0.8}));await skyDrop(c,{n:5,col:0xe8f6ff,pow:1.5,gap:60,make:()=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(0.25,0.4),1),fxStd({color:0xf4faff,roughness:0.9}));return m;},land:p=>{for(let i=0;i<6;i++)sp({tex:'soft',color:0xffffff,pos:p.clone(),vel:V(rnd(-2,2),rnd(0.5,2),rnd(-2,2)),life:0.6,s0:0.3,s1:0.8,op:0.8});}});};
// しものかべ・ひょうへきのまい（氷の殻・氷の舞）
NFX.iceshell=async c=>{await selfAura(c,{col:0xbfe8ff,op:0.45,make:(h)=>new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),fxStd({color:0xd8f6ff,emissive:0x60c8ff,emissiveIntensity:0.4,transparent:true,opacity:0,roughness:0.05,flatShading:true,depthWrite:false})),parts:(p,h)=>{for(let i=0;i<14;i++){const a=i/14*6.28;meshP(iceMesh(0.06),{pos:p.clone().add(V(Math.cos(a)*1,h*0.5,Math.sin(a)*1)),vel:V(-Math.sin(a)*1.5,0.5,Math.cos(a)*1.5),life:0.9,s0:1,s1:0.4,spin:6});}}});};
