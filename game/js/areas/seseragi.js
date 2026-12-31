// areas/seseragi：3ばんどうろ（川ぞいの短い道）と セセラギシティ（水の町・ジム2 シズク）。道と町は1枚のマップ
// 座標：南端 z=0 が まよいの もり の北の門。z=-60 が町の門。町の北に運河（z -93〜-98）、その北にジム・民家。
// 東を川が流れて運河に合流する。

/* ---------- 3ばんどうろ ＋ セセラギシティ ---------- */
function buildSeseragi(){const mp=newMap();mp.area='セセラギシティ';mp.bounds=[-30,36,-132,0.6];mp.natureCap=40;groundPlane(mp,84,140,3,-66);const g=mp.g,F=G.flags;
  const C=(ax,az,bx,bz,w)=>({a:[ax,az],b:[bx,bz],w}),E=(x,z,rx,rz)=>({e:[x,z,rx,rz]});
  const water=M(0x3f8fe0,{transparent:true,opacity:0.86,roughness:0.08,metalness:0.1,flatShading:false,emissive:0x0a3a80,emissiveIntensity:0.25});
  const stoneM=M(0xb8b0a0),stoneD=M(0x8a8478),woodM=M(0x9a6e44),woodD=M(0x6b4422),rockM=M(0x8d8578);
  mp.zones=[{r:[-30,30,-60,0.6],area:'3ばんどうろ'}];
  /* ---------- 川と運河 ---------- */
  mp.water.push({r:[14,20,-93,0.6]},{r:[-30,20,-98,-93]});
  // 運河の岸を歩くと、ごくまれに 隠れた強キャラ ウミボウズ が水から出てくる（限られた水路だけ）
  mp.waterEnc=[{r:[-30,20,-93.6,-91.6],id:'umibouzu',lo:30,hi:33,rate:0.008,msg:'運河の 水面が ぬうっと もりあがった……！ 野生の ウミボウズが あらわれた！'},{r:[-30,20,-99.6,-97.6],id:'umibouzu',lo:30,hi:33,rate:0.008,msg:'運河の 水面が ぬうっと もりあがった……！ 野生の ウミボウズが あらわれた！'}];
  mk(BX(6,0.04,93.6),water,17,0.03,-46.2,g,false);mk(BX(50,0.04,5),water,-5,0.03,-95.5,g,false);
  // 運河の石の岸
  [[-5,-92.8,50,0.4],[-5,-98.2,50,0.4]].forEach(([x,z,w,d])=>mk(BX(w,0.3,d),stoneM,x,0.15,z,g));mk(BX(0.4,0.3,60),stoneD,13.8,0.15,-33,g);
  const flowT=[];
  /* ---------- 3ばんどうろ：川ぞいの道 ---------- */
  mp.trails.push(C(0,0.6,2,-12,1.35),C(2,-12,-4,-26,1.35),C(-4,-26,4,-40,1.35),C(4,-40,0,-58,1.35),C(4,-30,12.4,-30,0.8));addTrails(mp);
  // 釣りの桟橋（川へ突き出す）
  mp.solids.push({r:[12,17,-31,-29],top:0.3});mk(BX(5,0.12,2),woodM,14.5,0.3,-30,g);[[12.4,-30.9],[16.6,-30.9],[12.4,-29.1],[16.6,-29.1]].forEach(([x,z])=>mk(CY(0.1,0.1,0.8,6),woodD,x,0.1,z,g));
  // 飛び石で東の岸へ（どうぐ）
  [[14.9,-47.6],[16.5,-48],[18.1,-47.7],[19.7,-47.5]].forEach(([x,z])=>{mp.solids.push({c:[x,z,0.62],top:0.25});mk(CY(0.62,0.7,0.36,10),stoneD,x,0.1,z,g);});
  // 東の岸の草むらと、川上の小さな滝（岩の段）
  [[18,-2,1.1],[15,-1.5,0.9],[20.5,-3,1.0]].forEach(([x,z,s])=>{const r=mk(new THREE.DodecahedronGeometry(s,0),rockM,x,s*0.5,z,g);r.scale.y=0.7;});
  mp.tall.push(E(-14,-12,5,3.5),E(-16,-34,6,4),E(9.5,-20,2.6,6),E(25,-24,4,8),E(24,-50,4,5),E(-12,-50,5,3.4));
  mp.deep.push({a:E(25,-38,3,3),y:0});
  // 葦（川べり）
  {const reed=[];for(let i=0;i<160;i++){const z=rnd(-58,-2),x=rnd(12.6,13.8);if(z>-32.5&&z<-27.5)continue;reed.push({m:mtx(x,0,z,rnd(-0.1,0.1),rnd(0,6),rnd(-0.1,0.1),0.05,rnd(0.9,1.5),0.05),c:new THREE.Color().setHSL(0.2,0.45,rnd(0.35,0.5))});}chunkInst(g,TG.box,M(0xffffff),reed,false,10);}
  addTrainer(mp,'r3_tarou',16.2,-30,-Math.PI/2,6);addTrainer(mp,'r3_nana',-3.2,-44.5,Math.PI/2,5);
  addNPC(mp,{style:'short',hair:0x3a2a1a,top:0x3a7ad0,topD:0x2a5ab0,cap:0xd8c090},-4.4,-8.5,Math.PI/2,['この 川を くだると セセラギシティだよ。','町の まんなかには 運河が 流れているんだ。']);
  const sign=(x,z,ry,a,b,lines)=>{const s2=makeSign(a,b);s2.position.set(x,0,z);s2.rotation.y=ry;g.add(s2);mp.blocks.push([x-0.9,x+0.9,z-0.3,z+0.3]);mp.inter.push({x,z:z+0.6,fz:z,r:1.3,act:()=>say(lines)});};
  sign(3.4,-3.2,0,'3ばんどうろ','川ぞいの みち',['看板に書いてある。','「3ばんどうろ」 ↑セセラギシティ','↓まよいの もり']);
  sign(11.4,-44.5,0,'飛び石','東の岸へ',['看板に書いてある。','「飛び石を ジャンプで わたると、東の 岸へ 行けます」']);
  /* ---------- セセラギシティ ---------- */
  /* 街の 床：川と 運河の 石畳の 町。緑は 石の ふちで かこんだ 花の 庭に まとめる（city.js） */mp.seWM=twWaterM({a:0x0a5a8a,b:0x28b0c8,g:0xb8f0f4,f:[0.03,0.16]});mp.bldFn=seTower;cityGround(mp,{style:'aqua',moss:0.35,curb:0xb8ae9a,r:[[-27.2,33.2,-130.2,-61]],water:[[14,20,-93,0.6],[-30,20,-98,-93]],quay:[[14,-93,14,-61],[20,-93,20,-61]],quayC:0xb0a690,bitt:false,signal:false,
    parks:[{r:[-15.6,-9.4,-90.4,-78.4],t:[[-13.6,-88.2],[-11.4,-84.2],[-13.6,-80.4]],f:[0x5ab0ff,0xffffff,0xb0d8ff]},{r:[9.4,12.6,-90.4,-77.4],t:[[11,-87.8],[11,-80]],f:[0x5ab0ff,0xffffff]},{r:[-11.6,-3.0,-112.8,-104.6],t:[[-9.6,-110.8],[-5.0,-106.8]],f:[0xffffff,0xffd447,0xff8aa8]},{r:[3.0,11.6,-112.8,-106.0],t:[[9.6,-110.8],[5.0,-108.2]],f:[0xffffff,0xb48cff,0xff8aa8]},{r:[-26.6,-24.8,-81.6,-69.0],t:[[-25.7,-79],[-25.7,-72]],f:[0xffffff,0x5ab0ff]},{r:[-12.6,-6.6,-129.8,-126.2],t:[[-9.6,-128]]},{r:[6.6,12.6,-129.8,-126.2],t:[[9.6,-128]]}],
    trees:[[-20.6,-64],[-5.8,-63.6],[6.8,-63.6],[12.2,-64.6],[-4.6,-73.2],[3.8,-73.6],[31.4,-97.6],[26,-107.4],[31.6,-107.4],[26.4,-121],[31.6,-121],[-25.6,-108.6],[-25.4,-117],[-6.4,-116.4],[-10.6,-122],[10.6,-122]],
    props:[['cafe',4.6,-90.2,0.4],['cafe',-24.0+0.0,-104.6+0.0,1.2],['cafe',10.6,-104.4,0.9],['clong',-8.0,-64.2,0],['clong',3.9,-64.2,0],['clong',-10.8,-103.6,0],['cplant',-16.6,-68.6],['cplant',-9.6,-68.4+0.0],['cplant',-3.6,-114.0],['cplant',3.6,-114.0],['cring',26.8,-93.6],['cring',30.4,-113.6],['bike',-20.8,-70.6,0.3],['bike',6.2,-103.6,0.1],['bike',23.4,-95.0,1.4],['arch',-12.5,-91.4,0],['cbin',9.2,-92.0+0.4,0],['market',22.8,-105.0,0],['market',-7.0,-103.6+0.0,0],['cpost',12.0,-70.4],['topiary',-3.0,-115.6],['topiary',3.0,-115.6],['cring',23.0,-127.0],['clong',28.6,-128.9,0],['clong',-16.6,-129.0,0],['cplant',-21.4,-128.8],['clong',29.6,-88.4,0]]});
  /* 水の 都（2026-12-31）：床の もよう・水・ゴンドラは sese_city.js の seCity */seFloor(mp);
  entranceGate(mp,0,-60.4,0,'セセラギシティ','水の 町','3ばんどうろ','まよいの もり へ');
  paveRect(mp,[-1.4,1.4,-92.6,-60.6]);paveRect(mp,[-24,12,-67.6,-65.4]);cityPave(mp,[-8,8,-88,-76],'plaza');cityRing(mp,0,-82,[[3.4,3.7,0x6a90b0],[3.7,4.7,0xd8d0c0],[4.7,5.0,0x6a90b0]]);paveRect(mp,[-24,26,-102.6,-100.4]);paveRect(mp,[-1.4,1.4,-114,-102.6]);paveRect(mp,[-19,-17,-92.6,-67.6]);paveRect(mp,[-19.4,-16.6,-100.4,-98.6]);
  // 運河の橋（まん中と西）
  const bridge=(x)=>{mp.solids.push({r:[x-1.6,x+1.6,-98.6,-92.4],top:0.4},{r:[x-1.6,x+1.6,-92.4,-91.8],top:0.2},{r:[x-1.6,x+1.6,-99.2,-98.6],top:0.2});
    mk(BX(3.2,0.3,6.2),stoneM,x,0.25,-95.5,g);[[-92.1,0.2],[-98.9,0.2]].forEach(([z,t])=>mk(BX(3.2,t,0.6),stoneM,x,t/2,z,g));[x-1.6,x+1.6].forEach(px=>{mk(BX(0.25,0.6,6.2),stoneD,px,0.7,-95.5,g);});mp.blocks.push([x-1.9,x-1.45,-98.4,-92.6],[x+1.45,x+1.9,-98.4,-92.6]);};
  bridge(0);bridge(-18);
  // 噴水の広場
  spFountain(mp,0,-82);
  // 建物（入口はすべて南向き）
  const CT=townHouse(mp,{x:-12.5,z:-72,w:8,d:6,h:3.6,roof:0x3a8ad8,wall:0xf4f8ff,face:'s',label:'かいふくセンター',label2:'モンスターを 回復',go:()=>goMap('sesC','door')});
  const SH=townHouse(mp,{x:8.5,z:-72,w:6,d:5,h:3.2,roof:0x3ab0a0,wall:0xf3efe6,face:'s',label:'どうぐや',label2:'ボール・くすり',go:()=>goMap('sesS','door')});
  const GY=townHouse(mp,{x:0,z:-119,w:11,d:9,h:4.6,roof:0x2a6ab0,wall:0xe0ecf4,face:'s',model:'gym_water',label:'セセラギジム',label2:'リーダー シズク',go:()=>goMap('sesG','door')});
  const H1=townHouse(mp,{x:-23,z:-86.5,w:5,d:4,h:2.8,roof:0x5a8ad0,wall:0xf4f0e6,face:'s',go:()=>goMap('sesCanal','door')});
  const H2=townHouse(mp,{x:-16,z:-110,w:6,d:5,h:3,roof:0xd08a3a,wall:0xfff4e0,face:'s',label:'交換の家',label2:'モンスターを 交換',go:()=>goMap('sesTrade','door')});
  const H3=townHouse(mp,{x:15,z:-110,w:6,d:5,h:3,roof:0x7a6ab0,wall:0xf4ecf8,face:'s',go:()=>goMap('sesOld','door')});
  paveRect(mp,[-24,-22,-84.5,-67.6]);paveRect(mp,[-17,-15,-107.5,-102.6]);paveRect(mp,[14,16,-107.5,-102.6]);
  // 街のビル（低層5階・入れない背景の建物）。川の東岸と、町の北の奥に置いて「大きな町」に見せる（2026-12-07 試用）
  [[27.2,-70,0xe9e2d0,0],[27.2,-83.2,0xd6dee6,2],[-19,-122,0x86a8c4,1],[19,-122,0xdde4ea,0]].forEach(([x,z,wall,ty])=>cityBuilding(mp,x,z,{wall,ty,apron:1.5}));
  // ビルへの歩道：川の東岸は北の通りからの川ぞいの遊歩道、北の2棟は通りからの小道。ビルを置くため町の東の端を x=34 まで広げた（3ばんどうろは元のまま）
  paveRect(mp,[20.6,25.8,-100.4,-89.4],'#cbc6bb');paveRect(mp,[20.9,33.5,-77,-76.2],'#cbc6bb');paveRect(mp,[25.8,34,-102.6,-100.4]);paveRect(mp,[-24,-21.6,-115.8,-102.6],'#cbc6bb');paveRect(mp,[21.6,24,-115.8,-102.6],'#cbc6bb');
  [[21.2,-96],[21.2,-89]].forEach(([x,z])=>bench(mp,x,z,-Math.PI/2));
  // 運河ぞいの石段（落とし物のサブイベント）：岸から ジャンプで わたる 小さな 足場
  [[-25.4,-94.7]].forEach(([x,z])=>{mp.solids.push({c:[x,z,0.75],top:0.22});mk(CY(0.75,0.8,0.36,12),stoneD,x,0.04,z,g);});
  // 街灯・ベンチ・花壇・植木
  [[-2.2,-62],[2.2,-62],[-4.8,-68.4],[4.8,-68.4],[-8.6,-88.4],[8.6,-88.4],[-2.2,-91.6],[2.2,-91.6],[-2.2,-103.6],[2.2,-103.6],[-21,-99.6],[21,-99.6]].forEach(([x,z])=>lampPost(mp,x,z));
  bench(mp,-6,-79,Math.PI/2);bench(mp,6,-79,-Math.PI/2);bench(mp,-6,-85,Math.PI/2);bench(mp,6,-85,-Math.PI/2);
  flowerBed(mp,[-6.2,-3.6,-77.4,-76.4],[0x5ab0ff,0xffffff,0xb0d8ff]);flowerBed(mp,[3.6,6.2,-77.4,-76.4],[0xffffff,0x5ab0ff]);
  // 町の出口（どちらも工事中）
  entranceGate(mp,0,-130.4,0,'4ばんどうろ','この先','セセラギシティ','');
  mp.triggers.push({r:[-1.8,1.8,-132,-131.6],go:()=>goMap('mirai','south')});
  {const gw=entranceGate(mp,-29.4,-101.5,-Math.PI/2,'セセラギビーチ','この先 海','セセラギシティ','');}
  mp.triggers.push({r:[-30,-29.6,-103,-100],go:()=>goMap('beach','east')});mp.blocks.push([-30.5,-29.2,-106,-103.6],[-30.5,-29.2,-99.4,-97]);
  paveRect(mp,[-29.6,-24,-125.4,-122.6]);egGate(mp,{x:-28.6,z:-124,ry:-Math.PI/2,n:'9ばんどうろ',back:'セセラギシティ',r:[-30,-29.6,-126,-122],map:'route9',sp:'east',gx:-26.4,gz:-120.8,gry:0});mp.blocks.push([-30.5,-29.2,-131,-126.2],[-30.5,-29.2,-121.8,-119]);
  // 町の人
  addNPC(mp,{style:'bun',hair:0xd89a5a,top:0x5ab0ff,topD:0x3a90df,dress:true,pants:0xffd2a8},2.6,-63.2,-Math.PI/2,['ようこそ、セセラギシティへ！','この町は 運河が いっぱい。橋を わたって 移動するのよ。']);
  addNPC(mp,{style:'short',hair:0xdddddd,top:0x3a6a9a,topD:0x2a4a7a,beard:true,pants:0x4a4a3a},-4.4,-90.4,0,['ジムリーダーの シズクは、流れるような 戦い方じゃ。','くさや でんきの 技を 持っていくと よいぞ。'],(c,dt,t)=>{c.grp.rotation.y=Math.sin(t*0.3)*0.6;});
  addNPC(mp,{model:'mob_boy',style:'spiky',hair:0x2a1a12,top:0x4ab0e0,topD:0x2a90c0,scale:0.78},3.4,-82,0,['噴水の 水は、川から 引いているんだって！'],(c,dt)=>{c.st.a=(c.st.a||0)+dt*0.55;const r=3.4;c.grp.position.x=Math.cos(c.st.a)*r;c.grp.position.z=-82+Math.sin(c.st.a)*r;c.grp.rotation.y=Math.atan2(-Math.sin(c.st.a),Math.cos(c.st.a));c.walk=r*0.55;});
  addNPC(mp,{style:'short',hair:0x5a3a1e,top:0x5aa84a,topD:0x3a8a3a,pants:0x3b3b5c},6.6,-104,Math.PI,['みずの ジムに 挑むなら、くすりを 多めに 買っておこう。','ジムの中は、水の 高さで 通れる 道が 変わるらしいよ。']);
  // 落とし物の指輪（「水路の家」のサブイベント中だけ光る）
  const ring=new THREE.Group();{const r0=mk(new THREE.TorusGeometry(0.14,0.04,8,16),M(0xffd84a,{metalness:0.8,roughness:0.2,emissive:0x806010,emissiveIntensity:0.4}),0,0,0,ring,false);r0.rotation.x=Math.PI/2;mk(SP(0.06,8,6),M(0x9ae0ff,{emissive:0x4ab0ff,emissiveIntensity:0.8}),0,0.06,0.14,ring,false);
    const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:getDropTexture(),color:0xfff0a0,transparent:true,depthWrite:false}));glow.scale.set(0.8,0.8,1);ring.add(glow);}
  ring.position.set(-25.4,0.4,-94.7);g.add(ring);ring.visible=!!(F.scRingQ&&!F.scRingGot);
  mp.inter.push({x:-25.4,z:-94.7,y:0.22,r:1.1,act:async()=>{if(!F.scRingQ||F.scRingGot)return;F.scRingGot=1;ring.visible=false;sfx('get');await say(['石段の すき間に、青い 石の 指輪が 引っかかっていた！','指輪を 拾った。']);}});
  mp.ring=ring;
  /* ---------- 落ちている どうぐ ---------- */
  [['r3a',25.5,-44,0,'superpotion',1],['r3b',-21,-28,0,'ball',3],['r3c',24,-8,0,'ballplus',2],['ssa',-27,-125,0,'potion',3],['ssb',26.5,-90,0,'revive',1]].forEach(([id,x,z,y,kind,n])=>{if(F.items[id])return;const b=makeBall();b.scale.setScalar(1.5);b.position.set(x,y+0.25,z);b.rotation.y=rnd(0,6);g.add(b);mp.inter.push({x,z,y,r:1.2,act:async()=>{if(F.items[id])return;F.items[id]=1;b.visible=false;sfx('get');G.bag[kind]=(G.bag[kind]||0)+n;updHud();await say([ITEMS[kind].n+'を '+n+'個 見つけた！']);}});});
  /* ---------- 木・花・草 ---------- */
  const tp=[];for(let z=-1;z>-132;z-=2.3){if(z>-105||z<-98)tp.push([-28.6+rnd(-0.3,0.3),z]);tp.push([(z>-61?28.6:34.6)+rnd(-0.3,0.3),z]);}
  for(let x=-28;x<=28;x+=2.4){if(Math.abs(x)>5&&!(x>13&&x<21))tp.push([x,-59+rnd(-0.4,0.4)]);}
  [[-24,-6],[-22,-20],[-25,-42],[-20,-52],[-9,-40],[6,-8],[8,-52],[25,-10],[27,-56],[-26,-76],[24,-70],[26,-84],[-26,-118],[24,-124],[-8,-126],[8,-126],[22,-116],[-24,-108],[10,-66],[-6,-58]].forEach(q=>tp.push(q));
  const ft=tp.filter(([x,z])=>!inClear(mp,x,z)&&!inWaterM(mp,x,z,1.2)&&!onRoad(mp,x,z,1)&&!mp.blocks.some(b=>inR(b,x,z,0.8))).map(([x,z])=>[x,z,rnd(0.85,1.15)]);addForest(mp,ft,false);ft.forEach(([x,z,sc])=>mp.circles.push([x,z,0.7*sc]));
  mp.blocks.push([-31,-28.2,-133,-126],[-31,-28.2,-122,-103.6],[-31,-28.2,-99.4,1],[28.2,31,-60.6,1],[34.2,37,-133,-60.6]);
  // 町と道路の間は木と柵でしきる（門だけ通れる）
  for(let x=-28;x<=34;x+=1.5){if(Math.abs(x)<2.2||(x>13.2&&x<20.4))continue;fenceLine(mp,x,-60.2,Math.min(34,x+1.5),-60.2,0);}finishFences(mp,M(0xa07650));mp.blocks.push([-29,-1.8,-60.6,-59.8],[1.8,13.6,-60.6,-59.8],[20.2,35,-60.6,-59.8]);
  addTall(mp,null,18);addDeep(mp);
  makeFlowers(g,280,[-27,33,-129,-1],(x,z)=>!onRoad(mp,x,z,0.3)&&!blockedPt(mp,x,z,0.5)&&!mp.blocks.some(b=>inR(b,x,z,0.3))&&!mp.tall.some(a=>inA(a,x,z,0.3)));
  addGrass(mp,[-28,34,-60.8,0],6400);
  // 出入口
  mp.triggers.push({r:[-1.8,1.8,0.2,0.6],go:()=>goMap('forest','north')});
  mp.spawns={north:[0,-129.6,0],beach:[-27.8,-101.5,Math.PI/2],r9:[-26.6,-124,Math.PI/2],south:[0,-1.6,Math.PI],gate:[0,-57.4,Math.PI],center:CT.spawn,shop:SH.spawn,gym:GY.spawn,canal:H1.spawn,trade:H2.spawn,old:H3.spawn};
  mp.update=(dt,t)=>{flowT.forEach(f=>{const k=1+Math.sin(t*4)*0.15;f.scale.set(k,1/k,k);});if(ring.visible){ring.rotation.y=t*2;ring.position.y=0.42+Math.sin(t*3)*0.05;}if(G.mode==='field')bgm(mp.song);};
  Object.defineProperty(mp,'song',{get(){return areaAt(mp,player.grp.position.x,player.grp.position.z)==='3ばんどうろ'?'routeSea':'seseragi';},configurable:true});
  mp.camOff=[0,11,12];seCity(mp);CITY_ON='';{const u=mp.update;mp.update=(dt,t)=>{u(dt,t);twTick(mp);seGateEv(mp);};}return mp;}

/* ---------- かいふくセンター・どうぐや（ハナサキと同じつくり） ---------- */
function buildSesCenter(){return buildCenterFor({key:'sesC',area:'セセラギシティ',back:'seseragi',sp:'center',lines:['メニューの マップで、いままで 行った 場所が 見られるよ。','西の セセラギビーチには、海の家や 釣り場が あるんだ。']});}
function buildSesShop(){return buildShopFor({area:'セセラギシティ',back:'seseragi',sp:'shop',lines2:['みずタイプには、くさや でんきの 技が よく効くのよ。','バッジが 増えると、ここの 品ぞろえも 増えるわ。']});}
/* ---------- 民家1：水路の家（運河に落とした指輪をさがす） ---------- */
function buildSesCanal(){const mp=hmRoom({wall:0xeef4fb,back:'seseragi',sp:'canal',area:'セセラギシティ'});
  hmTable(mp,-1.8,-1.4,true);hmShelf(mp,3.3,-3.7,true);hmPlant(mp,4.1,2.9);hmRug(mp,1.6,1.2,1.4,0x5a8ad0);
  const N='水路の家の お姉さん';const w=addNPC(mp,{style:'bun',hair:0x3a2a1a,top:0x5ab0d0,topD:0x3a90b0,dress:true,pants:0xffd2a8},1.9,-1.2,0,null,(c,dt)=>turnTo(c,0,dt,3));
  w.onTalk=async()=>{const F=G.flags;
    if(F.scRingDone){await say(['この 指輪、おばあちゃんの 形見なの。','見つけてくれて、ほんとうに ありがとう。'],N);return;}
    if(F.scRingGot){await say(['あっ……！ その 青い 石の 指輪！','まちがいない、わたしの 指輪だわ！','ほんとうに ありがとう！ これ、お礼に 受け取って。'],N);F.scRingDone=1;await hmGive('superpotion',3);await hmGive('ballplus',3);return;}
    if(F.scRingQ){await say(['指輪は、運河の 西の はしの ほうで 落としたの。','岸から 石段に 飛びうつれたら、見つかるかも……'],N);return;}
    F.scRingQ=1;await say(['はあ……どうしよう。','運河の そばで 洗い物を していたら、指輪を 落としちゃったの。','西の はしの ほう……水の 中じゃなくて、石の 上に 落ちた 気がするんだけど。','わたしは 跳ぶのが にがてで……もし 見つけたら、持ってきて くれない？'],N);};
  addNPC(mp,{model:'mob_boy',style:'short',hair:0x5a3a1e,top:0x3a7ad0,topD:0x2a5ab0,scale:0.8},-2.6,1.2,Math.PI/2,['お姉ちゃん、ずっと 窓の 外を 見てるんだ。']);
  return mp;}
/* ---------- 民家2：交換の家（デンムシ → ハサガニ「チョッキン」） ---------- */
function buildSesTrade(){const mp=hmRoom({wall:0xfff1dc,back:'seseragi',sp:'trade',area:'セセラギシティ'});
  hmTable(mp,-1.8,-1.4,true);hmShelf(mp,3.3,-3.7,true);hmKitchen(mp,-2.9,-3.75);hmPlant(mp,4.1,2.9);hmRug(mp,1.6,1.2,1.4,0xd08a3a);
  addNPC(mp,{style:'short',hair:0x2a2a2a,top:0xc05a3a,topD:0xa04020,pants:0x3a3a4a},1.9,-1.2,0,null,(c,dt)=>turnTo(c,0,dt,3)).onTalk=()=>npcTrade({key:'sesChokkin',N:'虫好きの お兄さん',want:'denmushi',give:'hasagani',nick:'チョッキン',lv:13,
    ask:['きみ、デンムシって 持ってない？','ピカピカ 光る しっぽ、ずっと 見ていたいんだよね……','ぼくの ハサガニの「チョッキン」と 交換しない？'],
    none:['デンムシは 1ばんどうろや 2ばんどうろの 草むらに いるよ。','つかまえたら また 来てね！'],decline:['そっか……。気が 変わったら 言ってね。'],
    thanks:['やった！ ずっと 光ってて きれいだなあ……！','チョッキンは はさみが 自慢なんだ。かわいがってね！'],
    after:['デンムシ、夜に なると 部屋が 明るいんだ。','チョッキンは 元気に してる？']});
  return mp;}
/* ---------- 民家3：昔話の家（森の神さまの話・ウッピーに会っていると お礼） ---------- */
function buildSesOld(){const mp=hmRoom({wall:0xf6ead0,back:'seseragi',sp:'old',area:'セセラギシティ'});
  hmTable(mp,-1.8,-1.4,true);hmShelf(mp,3.3,-3.7,true);hmPlant(mp,-4.1,2.9);hmRug(mp,1.6,1.2,1.4,0x7a6ab0);
  const N='おじいさん';addNPC(mp,{style:'short',hair:0xdddddd,top:0x6a5aa0,topD:0x4a3a80,beard:true,pants:0x4a4a3a},-1.6,-2.3,0,null,(c,dt)=>turnTo(c,0,dt,2)).onTalk=async()=>{const F=G.flags;
    if(F.scOldGift){await say(['森の 神さまは、また きっと 会いに 来てくれる。','おまえさんが 強く なったらな。'],N);return;}
    if(F.uppy){await say(['なんと……！ まよいの もりで 森の 神さまに 会ったじゃと？','わしは 一生かかっても 会えなんだ。','神さまは 人の 心を 見るという。おまえさんは よい 心を 持っておるんじゃな。','これは わしが 若いころ 森で 見つけた ものじゃ。持っていきなさい。'],N);F.scOldGift=1;await hmGive('hyperpotion',2);return;}
    await say(['まよいの もりの おくには、神さまが いると いう。','強く なった ものだけが、ふたたび 会えるそうじゃ……','わしも 若いころ さがしたが、とうとう 会えなんだ。'],N);};
  addNPC(mp,{style:'bun',hair:0x6a6a6a,top:0xb07ac0,topD:0x905aa0,dress:true,pants:0xffd2a8},2.4,0.6,-Math.PI/2,['おじいさん、森の 話に なると 止まらないのよ。']);
  return mp;}

/* ---------- セセラギジム：水の高さで 通れる 道が 変わる ---------- */
// 水が低いとき：石の道（A）が出る。水が高いとき：いかだ（B）が浮かんで道になる。島のハンドルで切りかえる。
// 入口 →（低）→ 島1 →（高）→ 島2 ユキ →（低）→ 島3 カイ →（高）→ 奥の台 シズク
function buildSesGym(){const mp=newMap();mp.interior=true;mp.noJump='プールサイドでは ジャンプ禁止！';mp.battleVenue='gym';mp.area='セセラギシティ';mp.bounds=[-7,7,-13,11];const g=mp.g,F=G.flags;
  const tileT=tex(64,64,(c,w,h)=>{c.fillStyle='#dce8f0';c.fillRect(0,0,w,h);c.strokeStyle='rgba(80,110,140,.35)';c.lineWidth=2;for(let i=0;i<=w;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke();}},4,6);
  const fl=mk(new THREE.PlaneGeometry(15,25),M(0xffffff,{map:tileT,flatShading:false}),0,-0.9,-1,g,false);fl.rotation.x=-Math.PI/2;
  const wm=M(0x8fb0c8,{flatShading:false});mk(BX(15.4,4.5,0.4),wm,0,1.6,-13.6,g);mk(BX(0.4,4.5,25),wm,-7.6,1.6,-1,g);mk(BX(0.4,4.5,25),wm,7.6,1.6,-1,g);[[-4.3],[4.3]].forEach(([x])=>mk(BX(6.2,1,0.3),wm,x,0.5,11.6,g));
  const L=new THREE.PointLight(0xe0f4ff,1.0,30,1.4);L.position.set(0,4,0);g.add(L);
  // プール（全体が水。陸・島・道の上だけ歩ける）
  mp.water.push({r:[-7,7,-9,6]});const waterM=M(0x4aa0e8,{transparent:true,opacity:0.78,roughness:0.08,flatShading:false,emissive:0x0a4a90,emissiveIntensity:0.3});const pool=mk(BX(14,0.05,15),waterM,0,0,-1.5,g,false);
  const landM=M(0xd2dde6),edgeM=M(0x6a8ca8);
  const land=(r,top)=>{mp.solids.push({r,top});mk(BX(r[1]-r[0],top+0.9,r[3]-r[2]),landM,(r[0]+r[1])/2,(top-0.9)/2,(r[2]+r[3])/2,g);mk(BX(r[1]-r[0]+0.1,0.06,r[3]-r[2]+0.1),edgeM,(r[0]+r[1])/2,top+0.01,(r[2]+r[3])/2,g,false);};
  mk(BX(14,0.9,5),landM,0,-0.45,8.5,g);/* 入口の床（高さ0） */land([-5.6,-3.4,1.4,3.6],0.3);land([3.4,6.4,-2.6,0.6],0.3);land([-6.4,-3.4,-7,-4.4],0.3);land([-3.6,3.6,-13,-9],0.6);mp.solids.push({r:[-1.2,1.2,-9,-8.4],top:0.3});mk(BX(2.4,0.3,0.6),landM,0,0.15,-8.7,g);
  // 石の道（A：水が低いとき）と いかだ（B：水が高いとき）
  // B のつなぎ：島1(-4.5,2.5) → 島2(4.5,-1.5)：島1の右下から 横長のいかだで 島2の左へ／島3(-4.5,-5.5) → 奥の台：右へ出て 上へ
  const Bp=[[-3.4,3.6,-0.4,0.8],[-3.9,-2.9,0.6,1.6],[-3.6,-1.2,-6,-4.9],[-1.6,-0.4,-8.6,-5]];/* となりの床と少し重ねる（すき間を作らない） */
  // A：入口→島1、島2→島3（島2の下から左へ回りこむ）
  const AR=[[-5.1,-3.9,3.3,6.2],[3.9,5.1,-3.8,-2.3],[-3.7,5.1,-3.8,-3.2],[-5.1,-3.4,-4.7,-3.2]];
  const stoneM=M(0xb8c4cc),raftM=M(0xb88a5a);const aMesh=AR.map(r=>mk(BX(r[1]-r[0],0.5,r[3]-r[2]),stoneM,(r[0]+r[1])/2,0.05,(r[2]+r[3])/2,g)),bMesh=Bp.map(r=>{const m=mk(BX(r[1]-r[0],0.22,r[3]-r[2]),raftM,(r[0]+r[1])/2,0.19,(r[2]+r[3])/2,g);for(let x=r[0]+0.25;x<r[1];x+=0.5)mk(BX(0.06,0.24,r[3]-r[2]),M(0x7a5a3a),x-(r[0]+r[1])/2,0,0,m,false);return m;});
  const aSol=AR.map(r=>({r,top:0.3})),bSol=Bp.map(r=>({r,top:0.3}));
  let high=false;const setWater=(h,anim)=>{high=h;mp.solids=mp.solids.filter(q=>!aSol.includes(q)&&!bSol.includes(q));(h?bSol:aSol).forEach(q=>mp.solids.push(q));
    const tA=h?-0.45:0.05,tB=h?0.19:-0.55,tW=h?0.24:0;if(anim){const a0=aMesh[0].position.y,b0=bMesh[0].position.y,w0=pool.position.y;return tween(0.9,k=>{aMesh.forEach(m=>m.position.y=a0+(tA-a0)*k);bMesh.forEach(m=>m.position.y=b0+(tB-b0)*k);pool.position.y=w0+(tW-w0)*k;});}
    aMesh.forEach(m=>m.position.y=tA);bMesh.forEach(m=>m.position.y=tB);pool.position.y=tW;};
  // リーダーに勝ったあとは 両方とも歩ける（帰り道）
  const allOpen=()=>{mp.solids=mp.solids.filter(q=>!aSol.includes(q)&&!bSol.includes(q));aSol.concat(bSol).forEach(q=>mp.solids.push(q));aMesh.forEach(m=>m.position.y=0.05);bMesh.forEach(m=>m.position.y=0.19);};
  setWater(false,false);if(F.badges&&F.badges.seseragi)allOpen();mp.gymWater=()=>high;
  // ハンドル（島1・島2・島3・入口）
  const valve=(x,z)=>{const v=new THREE.Group();mk(CY(0.12,0.16,0.9,8),M(0x6a7a8a),0,0.45,0,v);const wh=new THREE.Group();wh.position.y=0.95;v.add(wh);const ring=mk(new THREE.TorusGeometry(0.34,0.06,6,16),M(0xd84848),0,0,0,wh,false);ring.rotation.x=Math.PI/2;[0,1].forEach(i=>{const s=mk(BX(0.66,0.05,0.05),M(0xd84848),0,0,0,wh,false);s.rotation.y=i*Math.PI/2;});
    v.position.set(x,z>6?0:0.3,z);g.add(v);mp.circles.push([x,z,0.35]);
    mp.inter.push({x,z,y:0.3,r:1.2,act:async()=>{if(F.badges&&F.badges.seseragi){await say(['ハンドルだ。いまは 水の 高さが ちょうど いい。']);return;}G.mode='trans';sfx('sel');await tween(0.6,k=>{wh.rotation.y=k*Math.PI*2;});sfx('spray');await setWater(!high,true);await say([high?'ザザザ……！ 水が 高く なって、いかだが 浮かび上がった！':'ゴボゴボ……水が 引いて、石の 道が 現れた！']);G.mode='field';}});};
  valve(-6.3,9.6);valve(-5.2,2.0);valve(5.9,-1.9);valve(-6.0,-4.9);
  // 入口の像・案内人
  const statue=(x)=>{spGymStatue(mp,x,9.6,0xb8c4cc,'water',0x5ab0ff);};statue(-2.2);statue(2.2);
  mp.inter.push({x:2.2,z:10.5,fz:9.6,r:1,act:()=>say(F.badges&&F.badges.seseragi?['セセラギジム','リーダー シズク','勝った トレーナー： きみの 名前が 刻まれている！']:['セセラギジム','リーダー シズク','水の ように しなやかな 心の トレーナー'])});
  addNPC(mp,{style:'short',hair:0x2a2a2a,top:0xf0f0f0,topD:0xd0d0d0,pants:0x3b3b5c},4.2,8.6,-Math.PI/2,gymGuide('sg_shizuku',['よう、挑戦者！ ここは セセラギジムだ。','島の 赤い ハンドルを 回すと、水の 高さが 変わる。','水が 低いと 石の 道、高いと いかだが 道に なるぞ！','それと、プールサイドでは ジャンプ禁止だ！ 決まりは 守れよ！','リーダーの シズクさんは みずタイプ。くさや でんきの 技が よく効く！']));
  addTrainer(mp,'sg_yuki',5.6,0,-Math.PI/2,4.5);addTrainer(mp,'sg_kai',-5.6,-6.4,0.435,5);
  const sz=addTrainer(mp,'sg_shizuku',0,-11,0,0);sz.grp.position.y=0.6;sz.trainer.sight=0;
  mp.triggers.push({r:[-1,1,10.8,12],go:()=>goMap('seseragi','gym')});mp.spawns={door:[0,9.9,Math.PI]};mp.camOff=[0,10,10];mp.song='gym';
  mp.update=(dt,t)=>{waterM.emissiveIntensity=0.28+Math.sin(t*1.5)*0.05;};mp.openAll=allOpen;return mp;}
