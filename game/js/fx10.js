// fx10.js：同じ演出を使い回していた技に、それぞれ専用の演出をつける（2026-12-20）
// 部品は fx〜fx9 のもの（sp・meshP・emit・tween・shot・volley・skyDrop・lunge・selfAura・serpent・waterWall など）を使う
const fx10M=(col,o)=>fxBasic(Object.assign({color:col,transparent:true,blending:FX_ADD,depthWrite:false},o||{}));
// 相手の まわりを ぐるりと 回る 点
const fx10Ring=(p,r,a,y)=>p.clone().add(V(Math.cos(a)*r,y,Math.sin(a)*r));

// 風の 筋・波の 筋（透ける 模様）
const fx10Tex=(kind=>{const mkT=k=>{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');for(let i=0;i<(k==='wind'?26:16);i++){const y=Math.random()*128,x=Math.random()*256,l=60+Math.random()*150;for(const o of [-256,0,256]){g.strokeStyle='rgba(255,255,255,'+(k==='wind'?0.25+Math.random()*0.6:0.12+Math.random()*0.25)+')';g.lineWidth=k==='wind'?1+Math.random()*4:3+Math.random()*5;g.lineCap='round';g.beginPath();for(let q=0;q<=l;q+=8)g.lineTo(x+o+q,y-(k==='wind'?q*0.16:0)+Math.sin(q/16+i)*(k==='wind'?0:4));g.stroke();}}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};const o={};return k=>o[k]||(o[k]=mkT(k));})();

/* ---------- ノーマル ---------- */
// つむじかぜ：小さな たつまきが 地面を すべって 相手を 巻きこむ
NFX.tsumuji=async c=>{const {a,d,dM,n}=c;c.camA();const st=a.clone().addScaledVector(n,0.6);st.y=0.05;const to=dM.position.clone();to.y=0.05;c.camD();
  const tw=new THREE.Mesh(new THREE.CylinderGeometry(0.75,0.14,1.9,28,1,true),fx10M(0xe8f8ff,{map:fx10Tex('wind'),opacity:0.85,side:THREE.DoubleSide}));battleScene.add(tw);
  await tween(0.55,k=>{const p=st.clone().lerp(to,k);tw.position.copy(p).add(V(0,0.95,0));tw.rotation.y+=0.5;for(let j=0;j<4;j++){const h=rnd(0,1.6),ang=k*40+j*1.6+h*3,r=0.15+h*0.35;sp({tex:'soft',color:0xe8f4ff,add:false,pos:p.clone().add(V(Math.cos(ang)*r,h,Math.sin(ang)*r)),vel:V(-Math.sin(ang)*2,0.6,Math.cos(ang)*2),life:0.3,s0:0.18,s1:0.05,op:0.6});}});
  const o=dM.position.clone(),r0=dM.rotation.y;await tween(0.45,k=>{dM.position.y=o.y+Math.sin(k*Math.PI)*0.5;dM.rotation.y=r0+k*Math.PI*4;for(let j=0;j<3;j++){const h=rnd(0,1.8),ang=k*50+j*2;sp({tex:'soft',color:0xffffff,add:false,pos:o.clone().add(V(Math.cos(ang)*(0.3+h*0.4),h,Math.sin(ang)*(0.3+h*0.4))),life:0.25,s0:0.2,s1:0.05,op:0.5});}
  tw.position.copy(o).add(V(0,0.95,0));tw.rotation.y+=0.6;tw.material.opacity=0.85*(1-k);});battleScene.remove(tw);dM.position.copy(o);dM.rotation.y=r0;await c.impact(dM,d,0xe8f4ff,1,n);};
// ずつき：大きく のけぞってから 頭から つっこむ。頭の高さで ゴツン
NFX.zutsuki=async c=>{const {aM,dM,d,n}=c;const o=aM.position.clone(),rx=aM.rotation.x;c.camA();
  await tween(0.22,k=>{aM.rotation.x=rx-0.35*k;aM.position.copy(o).addScaledVector(n,-0.3*k);});await wait(80);c.camD();
  const t=dM.position.clone().addScaledVector(n,-0.7);t.y=o.y;await tween(0.12,k=>{aM.position.lerpVectors(o,t,k);aM.rotation.x=rx-0.35+0.75*k;});
  const hp=d.clone().add(V(0,0.25,0));for(let i=0;i<6;i++)sp({tex:'star',color:0xfff0a0,pos:hp.clone(),vel:V(rnd(-1,1),rnd(0.3,1.4),rnd(-1,1)).multiplyScalar(2.2),life:0.4,s0:0.3,s1:0.1});
  const rg=meshP(new THREE.Mesh(new THREE.RingGeometry(0.3,0.42,24),fx10M(0xffffff,{side:THREE.DoubleSide})),{pos:hp,life:0.3,s0:0.6,s1:2.2});rg.lookAt(aM.position);
  dM.scale.set(1.15,0.85,1.15);setTimeout(()=>dM.scale.setScalar(1),180);await c.impact(dM,d,0xfff0a0,1.1,n);
  await tween(0.2,k=>{aM.position.lerpVectors(t,o,k);aM.rotation.x=rx+0.4*(1-k);});aM.rotation.x=rx;};
// すばやいひっかき：残像を 残して 一瞬で 近づき、小さな ×の 傷を 2回
NFX.quickscratch=async c=>{const {aM,dM,d,n,side}=c;const o=aM.position.clone();c.camD();const t=dM.position.clone().addScaledVector(n,-0.9);t.y=o.y;
  for(let i=0;i<4;i++)afterimage(aM,0xffffff,o.clone().lerp(t,i/4),0.3,0.4);await tween(0.08,k=>aM.position.lerpVectors(o,t,k));
  for(const s of [1,-1]){for(const r of [0.8,-0.8]){const m=new THREE.Mesh(new THREE.PlaneGeometry(0.7,0.06),fx10M(0xffffff,{side:THREE.DoubleSide}));m.rotation.z=r;meshP(m,{pos:d.clone().addScaledVector(side,s*0.12).add(V(0,s*0.08,0)).addScaledVector(n,-0.4),life:0.22,s0:0.4,s1:1.2});m.lookAt(aM.position);m.rotateZ(r);}sfx('slash');flashMon(dM,0xffffff,0.06);await wait(90);}
  await c.impact(dM,d,0xffffff,0.8,n);await tween(0.1,k=>aM.position.lerpVectors(t,o,k));};
// つつきまくる：左右から 小きざみに 8回 つつく
NFX.tsutsukimakuru=async c=>{const {aM,n,d,dM,side}=c;const o=aM.position.clone();c.camD();
  for(let i=0;i<8;i++){const s=i%2?1:-1,t=dM.position.clone().addScaledVector(n,-0.75).addScaledVector(side,s*0.25);t.y=o.y;await tween(0.045,k=>aM.position.lerpVectors(o,t,k));
    sp({tex:'star',color:i%2?0xffe0a0:0xffffff,pos:d.clone().addScaledVector(side,s*0.2).add(V(0,rnd(-0.2,0.3),0)),life:0.12,s0:0.12,s1:0.45});if(i%2)battleImpactSound(0.6);flashMon(dM,0xffffff,0.04);await tween(0.045,k=>aM.position.lerpVectors(t,o,k));}
  for(let i=0;i<10;i++)sp({tex:'glow',color:0xffffff,pos:d.clone(),vel:V(rnd(-1,1),rnd(-0.5,1),rnd(-1,1)).multiplyScalar(3),life:0.3,s0:0.15,s1:0.03});await c.impact(dM,d,0xffffff,0.9,n);};
// にらみおろす：自分が 大きく 見え、相手を 上から 見下ろす（下から あおる カメラ）
NFX.niramioro=async c=>{const {aM,dM,n}=c;const h=Math.max(1,monH(aM)),s0=aM.scale.x;camGo(dM.position.clone().add(V(0,0.3,0)).addScaledVector(n,0.4).addScaledVector(c.side,-0.8),aM.position.clone().add(V(0,h*1.1,0)),0.3);
  const back=await dimSky(0.5,0.25);await tween(0.35,k=>aM.scale.setScalar(s0*(1+0.25*ezo(k))));const eyes=findEyes(aM);
  eyes.forEach(e=>{const p=e.o.parent.localToWorld(e.c.clone());sp({tex:'star',color:0xff3a3a,pos:p,life:0.5,s0:0.1,s1:0.6});});flashL(0xff3030,3,aM.position.clone().add(V(0,h,0)),2);sfx('bump');
  for(let i=0;i<10;i++)sp({tex:'soft',color:0x200810,add:false,pos:dM.position.clone().add(V(rnd(-0.6,0.6),rnd(1.4,2),rnd(-0.6,0.6))),vel:V(0,-2.2,0),life:0.5,s0:0.6,s1:0.2,op:0.6});
  const o=dM.scale.x;await tween(0.3,k=>dM.scale.setScalar(o*(1-0.12*Math.sin(k*Math.PI))));await statArrows(dM,[0xff6060]);await tween(0.25,k=>aM.scale.setScalar(s0*(1.25-0.25*k)));aM.scale.setScalar(s0);await back();await camBack(0.35);};
// つめたい まなざし：青い 目の 光、相手の まわりに 霜が 張り、体が 青白く
NFX.coldgaze=async c=>{const {aM,dM,a,n}=c;c.camA();const eyes=findEyes(aM);eyes.forEach(e=>{const p=e.o.parent.localToWorld(e.c.clone());sp({tex:'star',color:0x9ae0ff,pos:p,life:0.6,s0:0.1,s1:0.5});});
  await emit(0.35,40,()=>sp({tex:'soft',color:0xd8f4ff,pos:a.clone().addScaledVector(n,0.4).add(V(rnd(-0.1,0.1),rnd(-0.1,0.1),0)),vel:n.clone().multiplyScalar(rnd(1.5,2.5)).add(V(rnd(-0.3,0.3),rnd(0,0.3),rnd(-0.3,0.3))),life:0.7,s0:0.1,s1:0.5,op:0.5}));
  c.camD();const g=dM.position.clone();for(let i=0;i<10;i++){const ang=i/10*6.28,m=iceMesh(rnd(0.07,0.13));meshP(m,{pos:fx10Ring(g,0.7,ang,0.05),life:1,s0:0.2,s1:1});}groundRing(g,0xbfe8ff,1.8,0.8);
  flashMon(dM,0x9ae0ff,0.6);await wait(250);await statArrows(dM,[0x9ae0ff]);await camBack(0.35);};
// ホロスラッシュ：虹色の 残像が 相手を 取り囲み、4方向から 切りつける
NFX.holoslash=async c=>{const {aM,dM,d,n}=c;const o=aM.position.clone();c.camD();const g=dM.position.clone(),cols=[0x60f0ff,0xff60e0,0xfff060,0x80ff90];
  for(let i=0;i<4;i++){const ang=i/4*6.28+0.4;afterimage(aM,cols[i],fx10Ring(g,1.3,ang,0),0.7,0.55);}await wait(150);
  for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(0.85,0.045,6,30,Math.PI*0.9),fx10M(cols[i]));m.rotation.set(rnd(-0.3,0.3),i/4*Math.PI,-1+i*0.55);meshP(m,{pos:d.clone(),life:0.3,s0:0.5,s1:1.6});
    for(let j=0;j<5;j++)sp({tex:'star',color:cols[i],pos:d.clone(),vel:V(rnd(-1,1),rnd(-0.5,1),rnd(-1,1)).multiplyScalar(2.5),life:0.35,s0:0.15,s1:0.03});sfx('slash');flashMon(dM,cols[i],0.07);await wait(85);}
  await c.impact(dM,d,0xffffff,1.2,n);aM.position.copy(o);};
// ひびきごえ：自分から 全方向に 音の 輪が 広がり、相手の 体が ふるえる
NFX.resonate=async c=>{const {aM,dM,a}=c;c.camA();const col=0xfff0c0;aM.scale.set(1.06,1.1,1.06);setTimeout(()=>aM.scale.setScalar(1),500);
  for(let i=0;i<4;i++){groundRing(aM.position,col,3+i*0.6,0.7);const m=new THREE.Mesh(new THREE.TorusGeometry(0.5,0.03,6,40),fx10M(col));m.rotation.y=i*0.8;meshP(m,{pos:a.clone(),life:0.6,s0:0.6,s1:3.5});sfx('sel');await wait(140);}
  c.camD();const o=dM.position.clone();await tween(0.5,k=>{dM.position.x=o.x+Math.sin(k*60)*0.04*(1-k);});dM.position.copy(o);await statArrows(dM,[0xfff0a0]);await camBack(0.35);};
// おおごえ：のけぞってから 大声。円すい形の 衝撃波が 相手を ふきとばす
NFX.roar=async c=>{const {aM,dM,a,d,n}=c;const o=aM.position.clone(),rx=aM.rotation.x;c.camA();await tween(0.25,k=>aM.rotation.x=rx-0.3*k);await wait(60);
  aM.rotation.x=rx+0.15;sfx('bump');B.shake=0.45;const cone=new THREE.Mesh(new THREE.ConeGeometry(1.2,a.distanceTo(d),24,1,true),fx10M(0xfff0c0,{opacity:0.35,side:THREE.DoubleSide}));
  cone.position.copy(a.clone().lerp(d,0.5));cone.quaternion.setFromUnitVectors(V(0,-1,0),n.clone());battleScene.add(cone);c.camD();
  for(let i=0;i<5;i++){const st=a.clone().addScaledVector(n,0.4);tween(0.35,k=>sp({tex:'ring',color:0xffffff,pos:st.clone().lerp(d,k),life:0.1,s0:0.6+k*2.6,s1:0.8+k*2.8,op:0.7})) ;await wait(60);}
  for(let i=0;i<14;i++)sp({tex:'soft',color:0xc8b898,add:false,pos:dM.position.clone().add(V(rnd(-0.6,0.6),0.1,rnd(-0.6,0.6))),vel:n.clone().multiplyScalar(rnd(2,4)).add(V(0,rnd(0.3,1),0)),life:0.7,s0:0.3,s1:0.9,op:0.6});
  await tween(0.25,k=>cone.material.opacity=0.35*(1-k));battleScene.remove(cone);aM.rotation.x=rx;await c.impact(dM,d,0xfff0c0,1.3,n);};
// まるくなる：体を まるめて ころん。かたく なる 矢印
NFX.curlup=async c=>{const {aM}=c;c.camA();const s=aM.scale.clone(),rx=aM.rotation.x,o=aM.position.clone();
  await tween(0.3,k=>{aM.scale.set(s.x*(1+0.15*k),s.y*(1-0.35*k),s.z*(1+0.15*k));});await tween(0.4,k=>{aM.rotation.x=rx+k*Math.PI*2;aM.position.y=o.y+Math.sin(k*Math.PI)*0.25;});aM.rotation.x=rx;aM.position.copy(o);
  groundRing(o,0xffffff,1.4,0.5);await tween(0.25,k=>aM.scale.set(s.x*(1.15-0.15*k),s.y*(0.65+0.35*k),s.z*(1.15-0.15*k)));aM.scale.copy(s);await statArrows(aM,[0x80b0ff]);await camBack(0.3);};

/* ---------- くさ ---------- */
// おおすいとり：地面から 根が 相手を つかみ、太い 光の 流れで 吸い取る。最後に 自分が 光の 柱で 回復
NFX.oosuitori=async c=>{const {aM,dM,d,n}=c;c.camD();const g=dM.position.clone();
  const roots=await spikeRing(g,6,0.6,()=>{const m=new THREE.Mesh(new THREE.ConeGeometry(0.07,1,5),fxStd({color:0x5a7a3a}));m.rotation.z=rnd(-0.4,0.4);return m;},0.5,0x5a7a3a);
  await c.impact(dM,d,0x7dff9a,1,n);c.camA();const to=aM.position.clone().add(V(0,0.6,0));
  await emit(1,110,k=>{const st=g.clone().add(V(rnd(-0.3,0.3),rnd(0.3,1),rnd(-0.3,0.3)));sp({tex:'glow',color:k<0.5?0x9aff70:0xd8ff80,pos:st,vel:to.clone().sub(st).multiplyScalar(1.4),life:0.7,s0:0.32,s1:0.08});});
  roots.forEach(m=>battleScene.remove(m));pillar(aM.position,0x9aff70,2.6,0.8,0.6);flashMon(aM,0x9aff70,0.5);for(let i=0;i<10;i++)sp({tex:'star',color:0xd8ff80,pos:aM.position.clone().add(V(rnd(-0.5,0.5),rnd(0,1.4),rnd(-0.5,0.5))),vel:V(0,1.2,0),life:0.6,s0:0.2,s1:0.05});await camBack(0.35);};
// さくらふぶき：空が 桃色に。相手を 中心に 花びらの たつまきが 上から 下りてくる
NFX.sakura=async c=>{const {dM,d,n}=c;const back=await tintSky(0xffb8d8,0.35,0.3);c.camD();const g=dM.position.clone();
  await emit(1.1,120,k=>{const ang=rnd(0,6.28),h=3.2-k*2.6+rnd(-0.3,0.3),r=0.5+h*0.25;const m=leafMesh(Math.random()<0.6?0xff9cc8:0xffd0e4);meshP(m,{pos:fx10Ring(g,r,ang,h),vel:V(-Math.sin(ang)*3,-1.5,Math.cos(ang)*3),life:0.6,s0:1,s1:0.5,spin:rnd(5,10)});});
  for(let i=0;i<30;i++)meshP(leafMesh(i%2?0xff9cc8:0xff9ac8),{pos:d.clone(),vel:V(rnd(-1,1),rnd(0,1.5),rnd(-1,1)).multiplyScalar(4),life:0.8,s0:1,s1:0.3,spin:8,g:-3});
  await c.impact(dM,d,0xff9ac8,1.4,n);await back();};
// せんばぎり：千の 葉が 自分の 上で 大きな 刃に まとまり、8回 切りきざみ、最後に 大きく 一閃
NFX.senba=async c=>{const {aM,dM,a,d,n}=c;c.camA();const h=Math.max(1,monH(aM)),top=aM.position.clone().add(V(0,h+1.2,0));
  await emit(0.6,120,()=>{const st=top.clone().add(V(rnd(-2,2),rnd(-1.5,1),rnd(-2,2)));meshP(leafMesh(0x7ad860),{pos:st,vel:top.clone().sub(st).multiplyScalar(2.2),life:0.45,s0:1,s1:0.4,spin:8});});
  const blade=new THREE.Mesh(new THREE.ConeGeometry(0.3,2.2,4),fxStd({color:0x8aff60,emissive:0x3a9a20,emissiveIntensity:0.6,flatShading:true}));blade.position.copy(top);blade.rotation.z=Math.PI/2;battleScene.add(blade);await tween(0.3,k=>blade.rotation.y=k*Math.PI*2);
  c.camD();for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(0.8,0.04,6,28,Math.PI*0.8),fx10M(i%2?0xb8ff90:0x6ad840));m.rotation.set(rnd(-0.5,0.5),rnd(0,3),rnd(0,6.28));meshP(m,{pos:d.clone(),life:0.2,s0:0.6,s1:1.4});
    for(let j=0;j<3;j++)meshP(leafMesh(),{pos:d.clone(),vel:V(rnd(-2,2),rnd(0,2),rnd(-2,2)),life:0.4,s0:1,s1:0.3,spin:9});sfx('slash');flashMon(dM,0x8aff60,0.05);await wait(55);}
  await tween(0.15,k=>blade.position.lerpVectors(top,d,k));battleScene.remove(blade);bigSlash(d,0x8aff60,1.5,[0.2,0.3,-0.9]);B.shake=0.35;await c.impact(dM,d,0x7ad860,1.5,n);};
// ねむりかふん：青むらさきの 粉が ふわふわ 降り、相手が ゆらゆら ねむそうに
NFX.sleeppowder=async c=>{const {aM,dM,a}=c;c.camA();await emit(0.4,40,()=>sp({tex:'glow',color:0xa8a0ff,pos:a.clone().add(V(rnd(-0.4,0.4),rnd(0.2,0.8),rnd(-0.4,0.4))),vel:V(0,1.6,0),life:0.6,s0:0.14,s1:0.04}));
  c.camD();const g=dM.position.clone();await emit(1,60,()=>sp({tex:'glow',color:Math.random()<0.5?0xa8a0ff:0xd0c8ff,pos:g.clone().add(V(rnd(-0.9,0.9),rnd(2,2.6),rnd(-0.9,0.9))),vel:V(rnd(-0.2,0.2),-1.3,rnd(-0.2,0.2)),life:1.6,s0:0.12,s1:0.06}));
  const rz=dM.rotation.z;await tween(0.9,k=>dM.rotation.z=rz+Math.sin(k*Math.PI*3)*0.12);dM.rotation.z=rz;
  for(let i=0;i<3;i++){sp({tex:'ring',color:0xd0c8ff,pos:g.clone().add(V(0.4+i*0.15,1.4+i*0.25,0)),vel:V(0.3,0.5,0),life:0.8,s0:0.1+i*0.05,s1:0.25+i*0.05,op:0.8});await wait(180);}await camBack(0.35);};
// はなのかんむり：頭の 上に 花の 輪が できて、きらきら 光りながら ゆっくり 下りる
NFX.crown=async c=>{const {aM}=c;c.camA();const h=Math.max(1,monH(aM)),g=new THREE.Group();for(let i=0;i<10;i++){const ang=i/10*6.28,f=leafMesh(i%2?0xffc0e0:0xfff080);f.position.set(Math.cos(ang)*0.42,0,Math.sin(ang)*0.42);f.rotation.x=-Math.PI/2;g.add(f);}
  g.position.copy(aM.position).add(V(0,h+0.9,0));battleScene.add(g);const y0=g.position.y;await tween(0.8,k=>{g.position.y=y0-0.5*ezo(k);g.rotation.y=k*3;if(Math.random()<0.5)sp({tex:'star',color:0xfff0a0,pos:g.position.clone().add(V(rnd(-0.5,0.5),0,rnd(-0.5,0.5))),life:0.4,s0:0.15,s1:0.03});});
  flashMon(aM,0xffd0e8,0.4);await statArrows(aM,[0xffb0d8,0xfff080]);await tween(0.3,k=>g.scale.setScalar(1-k));battleScene.remove(g);await camBack(0.3);};

/* ---------- いわ ---------- */
// いわのあめ：相手の 上に 黒い 雲。小石が 広い はんいに 雨のように 降りそそぐ
NFX.iwanoame=async c=>{const {dM,d,n}=c;c.camD();cloudsAt(dM.position,0x3a3430,18,1.6);await wait(300);const g=dM.position.clone();
  await emit(0.8,50,()=>{const st=g.clone().add(V(rnd(-1.4,1.4),3.4,rnd(-1.4,1.4)));const m=rockMesh(rnd(0.05,0.09));meshP(m,{pos:st,vel:V(0,-8,0),life:0.42,s0:1,s1:1,spin:6});setTimeout(()=>debris(V(st.x,0.05,st.z),0x8d8578,1,0.04),420);});
  for(let i=0;i<4;i++){flashMon(dM,0xd8d0b8,0.05);battleImpactSound(0.6);await wait(90);}await c.impact(dM,d,0xb0a890,0.9,n);};
// ストーンシード：石の たねを 相手の 足もとに まき、地面から 石の 芽が つぎつぎ はじける
NFX.stoneseed=async c=>{const {a,dM,d,n}=c;c.camA();const g=dM.position.clone();const seeds=[];for(let i=0;i<5;i++){const ang=i/5*6.28,to=fx10Ring(g,0.65,ang,0.05);const m=rockMesh(0.07,0xa8a080);m.scale.set(0.8,1.3,0.8);m.position.copy(a);battleScene.add(m);seeds.push([m,to]);}
  c.camD();await tween(0.4,k=>seeds.forEach(([m,to])=>{m.position.lerpVectors(a,to,k);m.position.y=a.y*(1-k)+Math.sin(k*Math.PI)*1.2+to.y*k;}));await wait(150);
  for(const [m,to] of seeds){battleScene.remove(m);const sp0=new THREE.Mesh(new THREE.ConeGeometry(0.16,0.8,5),fxStd({color:0xb0a890,flatShading:true}));sp0.position.copy(to);battleScene.add(sp0);
    tween(0.15,k=>sp0.position.y=to.y+k*0.4).then(()=>setTimeout(()=>battleScene.remove(sp0),300));debris(to.clone().add(V(0,0.3,0)),0xb0a890,4,0.06);battleImpactSound(0.6);await wait(70);}
  await c.impact(dM,d,0xb0a890,1.1,n);};
// おおいわおとし：空が 暗く なり、影が だんだん 大きく。巨大な 岩が ゆっくり 落ちて 割れる
NFX.ooiwa=async c=>{const {dM,d,n}=c;const back=await dimSky(0.4,0.3);c.camD();const tx=dM.position.clone().add(V(0,0.9,0)),st=tx.clone().add(V(0,9,0));const m=rockMesh(1.4);m.position.copy(st);battleScene.add(m);
  const sh=new THREE.Mesh(new THREE.CircleGeometry(1,24),fxBasic({color:0x000000,transparent:true,opacity:0,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.copy(dM.position).add(V(0,0.03,0));battleScene.add(sh);
  await tween(0.8,k=>{m.position.lerpVectors(st,tx,k*k);m.rotation.x+=0.02;sh.scale.setScalar(0.4+k*1.4);sh.material.opacity=0.5*k;});
  B.shake=0.7;sfx('bump');battleScene.remove(m);battleScene.remove(sh);for(let i=0;i<8;i++)meshP(rockMesh(rnd(0.25,0.45)),{pos:tx.clone(),vel:V(rnd(-1,1),rnd(0.5,1.5),rnd(-1,1)).multiplyScalar(4),life:0.8,s0:1,s1:0.6,g:-9,spin:4});
  quakeFx(dM.position,0x8d8578,1.2);smoke(dM.position,0x8d8578,18);await c.impact(dM,d,0xa89878,1.6,n);await back();};
// かたくなる：体に 金属の ような 光が さっと 走る
NFX.harden=async c=>{const {aM}=c;c.camA();const h=Math.max(1,monH(aM)),s=aM.scale.clone();await tween(0.2,k=>aM.scale.set(s.x*(1+0.06*k),s.y*(1-0.06*k),s.z*(1+0.06*k)));
  const bar=new THREE.Mesh(new THREE.PlaneGeometry(1.8,0.25),fx10M(0xffffff,{opacity:0.8,side:THREE.DoubleSide}));bar.rotation.z=0.6;battleScene.add(bar);
  await tween(0.35,k=>{bar.position.copy(aM.position).add(V(0,h*(1.2-k*1.3),0.5));});battleScene.remove(bar);flashMon(aM,0xc8ccd8,0.3);sfx('reveal');
  for(let i=0;i<6;i++)sp({tex:'star',color:0xffffff,pos:aM.position.clone().add(V(rnd(-0.6,0.6),rnd(0.2,h),rnd(-0.6,0.6))),life:0.35,s0:0.1,s1:0.5});aM.scale.copy(s);await statArrows(aM,[0xc8ccd8]);await camBack(0.3);};

/* ---------- じめん・ノーマル ---------- */
// だいちのいかり：地面に ひびが 放射状に 走り、すき間から 光。相手の まわりから 岩の 柱が 突き上がる
NFX.earthrage=async c=>{const {aM,dM,d,n}=c;c.camA();const o=aM.position.clone();await tween(0.25,k=>aM.position.y=o.y+Math.sin(k*Math.PI)*0.8);aM.position.copy(o);B.shake=0.4;
  c.camD();const g=dM.position.clone();const cracks=[];for(let i=0;i<8;i++){const ang=i/8*6.28,m=new THREE.Mesh(new THREE.PlaneGeometry(0.12,2.4),fxBasic({color:0xff9a40,transparent:true,opacity:0.9}));m.rotation.x=-Math.PI/2;m.rotation.z=ang;m.position.copy(g).add(V(Math.sin(ang)*-1.2,0.04,Math.cos(ang)*-1.2));m.scale.y=0.01;battleScene.add(m);cracks.push(m);}
  await tween(0.3,k=>cracks.forEach(m=>m.scale.y=k));flashL(0xff8030,5,g,3);
  const ps=await spikeRing(g,8,1.1,()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.32,1.6,6),fxStd({color:0x8a7458,flatShading:true}));return m;},1.6,0x8a7458);
  B.shake=0.6;quakeFx(g,0xc8a878,1.2);await c.impact(dM,d,0xc8a878,1.5,n);await sinkAll(ps.concat(cracks),1.6);};

/* ---------- ほのお ---------- */
// ようがんタックル：体が 溶岩に おおわれて 黒く 赤く 光り、溶岩の あとを 残して 体当たり
NFX.lavatackle=async c=>{const {aM,dM,d,n}=c;const o=aM.position.clone();c.camA();flashMon(aM,0xff3a00,0.7);await emit(0.35,50,()=>{const p=aM.position.clone().add(V(rnd(-0.5,0.5),rnd(0,0.9),rnd(-0.5,0.5)));sp({tex:'glow',color:0xff6a10,c1:0x401000,pos:p,vel:V(0,-0.8,0),life:0.4,s0:0.3,s1:0.08});});
  c.camD();const t=dM.position.clone().addScaledVector(n,-0.7);t.y=o.y;let last=0;await tween(0.22,k=>{aM.position.lerpVectors(o,t,k);if(k-last>0.2){last=k;const p=aM.position.clone();p.y=0.03;const pd=new THREE.Mesh(new THREE.CircleGeometry(0.35,12),fxBasic({color:0xff5a10,transparent:true,opacity:0.9}));pd.rotation.x=-Math.PI/2;pd.position.copy(p);battleScene.add(pd);tween(1,q=>pd.material.opacity=0.9*(1-q)).then(()=>battleScene.remove(pd));smoke(p,0x3a3030,3);}});
  for(let i=0;i<12;i++)meshP(sludgeMesh(rnd(0.06,0.12),0xff6a10),{pos:d.clone(),vel:V(rnd(-1,1),rnd(0.5,1.5),rnd(-1,1)).multiplyScalar(3),life:0.7,s0:1,s1:0.5,g:-9});B.shake=0.4;
  await c.impact(dM,d,0xff6a10,1.3,n);await tween(0.22,k=>aM.position.lerpVectors(t,o,k));};
// ともしび：小さな ろうそくの 火が ふわりと ただよい、あたたかい 光で 相手を つつむ
NFX.tomoshibi=async c=>{const {a,dM,n}=c;c.camA();const f=new THREE.Mesh(new THREE.SphereGeometry(0.12,10,8),fx10M(0xffc060));f.scale.set(1,1.6,1);const st=a.clone().addScaledVector(n,0.5);f.position.copy(st);battleScene.add(f);
  const L=new THREE.PointLight(0xffa040,1.2,4,2);f.add(L);const to=dM.position.clone().add(V(0,1.2,0));c.camD();
  await tween(1.1,k=>{f.position.lerpVectors(st,to,k);f.position.y+=Math.sin(k*12)*0.12;f.position.x+=Math.sin(k*7)*0.1;flameAt(f.position.clone(),0xffd080,0xff6020,0.2);if(Math.random()<0.2)sp({tex:'glow',color:0xffa040,pos:f.position.clone(),vel:V(0,-0.6,0),life:0.5,s0:0.06,s1:0.02});});
  flashMon(dM,0xffa040,0.5);groundRing(dM.position,0xffa040,1.4,0.6);await tween(0.3,k=>f.scale.setScalar(1-k));battleScene.remove(f);await camBack(0.35);};

/* ---------- ゴースト ---------- */
// まよいび：青白い 火の玉が いくつも 相手の まわりを ふらふら さまよい、最後に 集まって ぶつかる
NFX.mayoibi=async c=>{const {dM,d,n}=c;c.camD();const g=dM.position.clone(),fs=[];for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(0.1,10,8),fx10M(i%2?0xa0e0ff:0xe0f0ff));m.position.copy(fx10Ring(g,rnd(0.8,1.4),rnd(0,6.28),rnd(0.4,1.4)));battleScene.add(m);fs.push({m,v:V(rnd(-1,1),rnd(-0.5,0.5),rnd(-1,1))});}
  await tween(1,k=>fs.forEach(f=>{f.v.add(V(rnd(-0.6,0.6),rnd(-0.3,0.3),rnd(-0.6,0.6)));f.v.add(g.clone().add(V(0,0.8,0)).sub(f.m.position).multiplyScalar(0.08));f.v.clampLength(0,2);f.m.position.addScaledVector(f.v,0.025);sp({tex:'glow',color:0x80c0ff,pos:f.m.position.clone(),life:0.3,s0:0.12,s1:0.02});}));
  const to=d.clone();const p0=fs.map(f=>f.m.position.clone());await tween(0.2,k=>fs.forEach((f,i)=>f.m.position.lerpVectors(p0[i],to,k*k)));fs.forEach(f=>battleScene.remove(f.m));
  flashL(0x80c0ff,4,d,2);await c.impact(dM,d,0x80c0ff,1.1,n);};

/* ---------- みず ---------- */
// みずちしぶき：水の 竜が 空中を くねりながら 進み、相手に 巻きついて はじける
NFX.mizuchi=async c=>{const {a,d,dM,n,side}=c;c.camA();await wait(100);c.camD();const st=a.clone().addScaledVector(n,0.5),g=dM.position.clone().add(V(0,0.6,0));
  await serpent(k=>{if(k<0.6){const q=k/0.6;return st.clone().lerp(g,q).addScaledVector(side,Math.sin(q*Math.PI*2)*0.6).add(V(0,Math.sin(q*Math.PI)*1.2,0));}const q=(k-0.6)/0.4;return fx10Ring(g,0.7*(1-q*0.4),q*Math.PI*3,(1-q)*0.6-0.2);},{col:0x60b8ff,head:0xd8f4ff,w:0.32,dur:1.1});
  splash(d.clone(),0x60b8ff,20,3);await c.impact(dM,d,0x60b8ff,1.3,n);};
// カニハンマー：大きな ハサミが 頭上に ふり上がり、ハンマーのように たたきつける。水しぶきの 輪
NFX.crabhammer=async c=>{const {aM,dM,d,n}=c;c.camD();const cl=new THREE.Group(),cm=fxStd({color:0xe05a3a,flatShading:true});mk(BX(0.9,0.5,0.6),cm,0,0,0,cl);const up=mk(BX(0.8,0.22,0.5),cm,0.15,0.4,0,cl);up.rotation.z=0.35;
  const top=dM.position.clone().add(V(0,3.2,0)).addScaledVector(n,-0.4),hit=dM.position.clone().add(V(0,0.9,0));cl.position.copy(top);cl.rotation.z=-0.8;battleScene.add(cl);
  await tween(0.3,k=>cl.rotation.z=-0.8+k*0.4);await tween(0.14,k=>{cl.position.lerpVectors(top,hit,k*k);cl.rotation.z=-0.4+k*1.2;});battleScene.remove(cl);
  B.shake=0.6;for(let i=0;i<3;i++)setTimeout(()=>groundRing(dM.position,0x60b8ff,1.5+i*0.8,0.5),i*80);splash(dM.position.clone().add(V(0,0.2,0)),0x60b8ff,24,3.2);await c.impact(dM,d,0x60b8ff,1.6,n);};
// だいかいしょう：空が 深い 青に。両側から 海が せり上がり、相手の 足もとに うず、最後に 頭上から 大波
NFX.daikaishou=async c=>{const {dM,d,n,side}=c;const back=await tintSky(0x0a2a6a,0.5,0.35);c.camD();const g=dM.position.clone();
  const walls=[-1,1].map(s=>{const m=new THREE.Mesh(new THREE.BoxGeometry(4,3,0.4),fxStd({color:0x3a9ae8,emissive:0x60b0ff,emissiveMap:fx10Tex('wave'),emissiveIntensity:1.1,transparent:true,opacity:0.78,roughness:0.05}));m.position.copy(g).addScaledVector(side,s*2.4).add(V(0,-1.5,0));m.lookAt(g.clone().add(V(0,-1.5,0)));battleScene.add(m);return m;});
  await tween(0.5,k=>walls.forEach(m=>m.position.y=g.y-1.5+k*3));swirl(g.clone(),0x80c8ff,0.6,1.2,0.4,0x2060ff);await wait(300);
  await tween(0.25,k=>walls.forEach((m,i)=>m.position.copy(g).addScaledVector(side,(i?1:-1)*2.4*(1-k)).add(V(0,1.5,0))));walls.forEach(m=>battleScene.remove(m));
  B.shake=0.7;splash(g.clone().add(V(0,1,0)),0x80c8ff,30,4);for(let i=0;i<3;i++)setTimeout(()=>groundRing(g,0x60b8ff,2+i,0.6),i*90);await c.impact(dM,d,0x3a8ad8,1.7,n);await back();};

/* ---------- むし・どく・あく ---------- */
// あごばさみ：緑の 大あごが 左右から 2回 かみつく
NFX.jawpinch=async c=>{await lunge(c,async()=>{await chomp(c,{col:0x7ab040,tooth:0xe8f0c0,s:0.9});await chomp(c,{col:0x7ab040,tooth:0xe8f0c0,s:1.05});await c.impact(c.dM,c.d,0x9ac850,1.1,c.n);},0.25);};
// ちくり：細い 針で 一瞬 ちくっと。赤い 点が ぷくっと ふくらむ
NFX.chikuri=async c=>{const {aM,dM,d,n}=c;const o=aM.position.clone();c.camD();const t=dM.position.clone().addScaledVector(n,-0.9);t.y=o.y;await tween(0.09,k=>aM.position.lerpVectors(o,t,k));
  const nd=new THREE.Mesh(new THREE.CylinderGeometry(0.008,0.025,0.6,6),fxStd({color:0xe8e0c0}));nd.position.copy(d).addScaledVector(n,-0.5);nd.quaternion.setFromUnitVectors(V(0,1,0),n);battleScene.add(nd);
  await tween(0.07,k=>nd.position.copy(d).addScaledVector(n,-0.5+0.35*k));sfx('slash');const dot=new THREE.Mesh(new THREE.SphereGeometry(0.05,10,8),fx10M(0xff4040));dot.position.copy(d).addScaledVector(n,-0.2);battleScene.add(dot);
  tween(0.3,k=>dot.scale.setScalar(1+k*1.5)).then(()=>battleScene.remove(dot));battleScene.remove(nd);await c.impact(dM,d,0xff6060,0.8,n);await tween(0.1,k=>aM.position.lerpVectors(t,o,k));};
// ほうしを まく：自分の 頭から きのこの かさが ぽん。むらさきの 胞子の 雲が ぼふぼふ 広がる
NFX.spores=async c=>{const {aM,dM,a,n}=c;c.camA();const h=Math.max(1,monH(aM)),cap=new THREE.Mesh(new THREE.SphereGeometry(0.35,14,8,0,6.28,0,Math.PI/2),fxStd({color:0xb060c0}));cap.position.copy(aM.position).add(V(0,h,0));battleScene.add(cap);
  await tween(0.2,k=>cap.scale.setScalar(ezo(k)));for(let b=0;b<3;b++){for(let i=0;i<10;i++)sp({tex:'soft',color:b%2?0xc080e0:0x9a50c0,add:false,pos:cap.position.clone(),vel:n.clone().multiplyScalar(rnd(1.5,3)).add(V(rnd(-0.8,0.8),rnd(0,0.8),rnd(-0.8,0.8))),life:1.1,s0:0.2,s1:0.9,op:0.55});cap.scale.set(1.2,0.8,1.2);setTimeout(()=>cap.scale.setScalar(1),100);await wait(200);}
  c.camD();await wait(250);flashMon(dM,0xb060e0,0.4);await tween(0.2,k=>cap.scale.setScalar(1-k));battleScene.remove(cap);await camBack(0.35);};
// おどす：地面を ドンと ふみ鳴らし、とがった 黒い オーラ。相手の まわりに 衝撃の 線
NFX.odosu=async c=>{const {aM,dM,n}=c;c.camA();const o=aM.position.clone(),h=Math.max(1,monH(aM));await tween(0.15,k=>aM.position.copy(o).addScaledVector(n,0.4*k));B.shake=0.3;sfx('bump');groundRing(aM.position,0x3a1a4a,1.8,0.5);
  for(let i=0;i<10;i++){const ang=i/10*6.28,m=new THREE.Mesh(new THREE.ConeGeometry(0.12,0.9,4),fxBasic({color:0x2a0a3a,transparent:true,opacity:0.85}));m.position.copy(fx10Ring(aM.position,0.6,ang,h*0.3));m.rotation.z=-Math.cos(ang)*0.5;m.rotation.x=Math.sin(ang)*0.5;meshP(m,{pos:m.position.clone(),vel:V(0,1.2,0),life:0.5,s0:1,s1:0.4});}
  c.camD();for(let i=0;i<8;i++){const ang=i/8*6.28,ln=new THREE.Mesh(new THREE.PlaneGeometry(0.06,0.5),fx10M(0xffffff,{side:THREE.DoubleSide}));meshP(ln,{pos:fx10Ring(dM.position,0.9,ang,0.9),vel:V(Math.cos(ang),0,Math.sin(ang)).multiplyScalar(1.2),life:0.3,s0:1,s1:1.4});ln.lookAt(dM.position.clone().add(V(0,0.9,0)));}
  const s0=dM.scale.x;await tween(0.3,k=>dM.scale.setScalar(s0*(1-0.1*Math.sin(k*Math.PI))));await tween(0.15,k=>aM.position.copy(o).addScaledVector(n,0.4*(1-k)));await statArrows(dM,[0xa060c0]);await camBack(0.35);};
