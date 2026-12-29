// areas/yunohama：5ばんどうろ（陸）→ 5ばんどうろ（うみ：島と桟橋）→ ユノハマシティ（温泉の町・ジム4 ヒバナ）
// 共通の小物
function yhSign(mp,x,z,ry,a,b,lines){const s=makeSign(a,b);s.position.set(x,0,z);s.rotation.y=ry;mp.g.add(s);mp.blocks.push([x-0.9,x+0.9,z-0.3,z+0.3]);mp.inter.push({x,z:z+0.6,fz:z,r:1.3,act:()=>say(lines)});}
function yhItems(mp,list){const F=G.flags;list.forEach(([id,x,z,y,kind,n])=>{if(F.items[id])return;const b=makeBall();b.scale.setScalar(1.5);b.position.set(x,y+0.25,z);b.rotation.y=rnd(0,6);mp.g.add(b);
  mp.inter.push({x,z,y,r:1.2,act:async()=>{if(F.items[id])return;F.items[id]=1;b.visible=false;sfx('get');G.bag[kind]=(G.bag[kind]||0)+n;updHud();await say([ITEMS[kind].n+'を '+n+'個 見つけた！']);}});});}
const yhWaterM=()=>M(0x3a8ad8,{transparent:true,opacity:0.88,roughness:0.08,metalness:0.1,flatShading:false,emissive:0x0a3a80,emissiveIntensity:0.25});
// 桟橋（水の上を歩ける板）
/* さん橋 yhDeck・小舟 yhBoat は setpieces.js */
function yhBoatman(mp,x,z,ry,lines,go){const b=addNPC(mp,{style:'short',hair:0xdddddd,top:0xf4f4f4,topD:0xd4d4d4,cap:0x2a4a80,beard:true,pants:0x2a4a80},x,z,ry,null,(c,dt)=>turnTo(c,ry,dt,3));
  b.onTalk=async()=>{const N='船頭さん';await say(lines,N);const i=await choose(['船に 乗る','やめておく']);if(i!==0){await say(['いつでも 声を かけな！'],N);return;}await say(['よし、しっかり つかまってな！'],N);sfx('sel');go();};return b;}

/* ---------- 5ばんどうろ（陸）：ミライポートの北の門から、くねくね道を 北西の 船着き場へ ---------- */
function buildRoute5(){const mp=newMap();mp.area='5ばんどうろ';mp.deepArea='5ばんどうろ';mp.bounds=[-40,40,-100,0.6];mp.natureCap=34;groundPlane(mp,84,106,0,-50);const g=mp.g,F=G.flags;
  const C=(ax,az,bx,bz,w)=>({a:[ax,az],b:[bx,bz],w}),E=(x,z,rx,rz)=>({e:[x,z,rx,rz]});
  // 北西の 海と 船着き場
  mp.water.push({r:[-40,-30,-100,-70]},{r:[-40,40,-100,-96]});mk(BX(10,0.04,30),yhWaterM(),-35,0.03,-85,g,false);mk(BX(70,0.04,4),yhWaterM(),5,0.03,-98,g,false);
  {const sea=mk(new THREE.PlaneGeometry(80,60),yhWaterM(),-70,0.02,-110,g,false);sea.rotation.x=-Math.PI/2;}
  yhDeck(mp,[-36,-29.6,-87.2,-84.8]);/* 船は やめて、かんいボートで わたる（2026-12-27 本人） */mp.boat=[[-46,-30.2,-100,-70]];mp.boatArea='5ばんどうろ（うみ）';boatDock(mp,{x:-34.4,z:-85.0,d:'s',len:1.7,py:0.3});
  mp.trails.push(C(0,0.6,0,-12,1.35),C(0,-12,-14,-24,1.35),C(-14,-24,-14,-40,1.35),C(-14,-40,10,-52,1.35),C(10,-52,10,-66,1.35),C(10,-66,-6,-78,1.35),C(-6,-78,-22,-86,1.35),C(-22,-86,-29.6,-86,1.35));addTrails(mp);
  // 段差の 尾根（東の 高台）：階段で 上がれる
  mp.solids.push({r:[18,38,-46,-26],top:1.2});{const rockT=rockMap('#8a7e6a',3,1);mk(BX(20,1.2,20),M(0xffffff,{map:rockT}),28,0.6,-36,g);const gt=grassClone();gt.needsUpdate=true;gt.repeat.set(5,5);const cp=mk(new THREE.PlaneGeometry(20,20),M(0xffffff,{map:gt,flatShading:false}),28,1.21,-36,g,false);cp.rotation.x=-Math.PI/2;}
  for(let i=0;i<4;i++){const t=(i+1)*0.3;mp.solids.push({r:[16+0.5*i-0.02,16.5+0.5*i+0.02,-37.5,-34.5],top:t});mk(BX(0.5,t,3),M(0x9a958a),16.25+0.5*i,t/2,-36,g);}
  mp.tall.push(E(-24,-10,6,4),E(16,-16,7,5),E(-28,-50,5,6),E(26,-62,6,5),E(-4,-90,6,3),E(24,-86,6,4),E(-26,-30,4,4));mp.deep.push({a:E(30,-40,3.4,2.6),y:1.2});
  addTrainer(mp,'r5_riku',-5,-14,Math.PI/2,5);addTrainer(mp,'r5_sakura',-20,-32,-Math.PI/2,4);addTrainer(mp,'r5_yamada',4,-46,Math.PI,5);addTrainer(mp,'r5_misa',16,-70,Math.PI/2,4);addTrainer(mp,'r5_gen',-26,-90.6,0,3);
  {const N='乗り場の おじさん',b=addNPC(mp,{style:'short',hair:0xdddddd,top:0x2a5a8a,topD:0x1a3a6a,cap:0xf0f0f0,beard:true,pants:0x3a3a4a},-28.4,-83.4,-0.5,null,(c,dt)=>turnTo(c,-0.5,dt,3));
    b.onTalk=async()=>{if(boatHas())await say(['おっ、いい ボートを 持ってるな！','桟橋の 横の 板から、水に 浮かべな。西へ こげば、海の 向こうが ユノハマシティだ。','赤と 緑の 浮きの あいだを 進むと、迷わないぞ。とちゅうの 島にも 寄ってみな！'],N);
      else await say(['この先は 海だ。わたるには「かんいボート」が いる。','ミライポートの どうぐやで 売ってるぞ。ミライジムの バッジを 持ってる 人にだけな。',G.flags.badges&&G.flags.badges.mirai?'おまえさん、バッジを 持ってるじゃ ないか！ 町へ もどって 買って おいで。':'まずは ジムリーダーの サトリさんに 勝つ ことだ。'],N);};}
  yhSign(mp,3.4,-3.4,0,'5ばんどうろ','↑ボート乗り場',['看板に書いてある。','「5ばんどうろ」 ↑ボート乗り場 → ユノハマシティ','↓ミライポート']);
  yhSign(mp,-24,-82.4,0,'ボート乗り場','西：ユノハマ',['看板に書いてある。','「5ばんどうろ ボート乗り場」 西の 海の 向こうは ユノハマシティ。','かんいボートは、ミライポートの どうぐやへ。']);
  addNPC(mp,{style:'short',hair:0x5a3a1e,top:0x5ac04a,topD:0x3aa02a,pants:0x6a5a3a,cap:0xf0e0b0},26,-30,Math.PI,['高台からは、海の 向こうの 湯けむりが 見えるんだ。','あれが ユノハマシティさ。']);
  mp.inter.push({x:34,z:-44,y:1.2,r:1.6,act:()=>say(['高台から 北西の 海を ながめた……','海の 向こうに、白い 湯けむりが 何本も 上がっている。'])});
  yhItems(mp,[['r5a',-36,-6,0,'superpotion',3],['r5b',36,-28,1.2,'ballplus',3],['r5c',36,-90,0,'revive',1]]);
  const tp=[];for(let z=-1;z>-70;z-=2.3)tp.push([-38.4+rnd(-0.3,0.3),z]);for(let z=-1;z>-94;z-=2.4){if(z<-25&&z>-47)continue;tp.push([38.4+rnd(-0.3,0.3),z]);}
  for(let x=-37;x<=37;x+=2.4)if(Math.abs(x)>4.4)tp.push([x,-0.6+rnd(-0.3,0.3)]);
  [[-30,-20],[-6,-30],[22,-8],[-2,-62],[30,-74],[-18,-64],[-10,-44],[6,-84]].forEach(q=>tp.push(q));
  const ft=tp.filter(([x,z])=>!inWaterM(mp,x,z,1.2)&&!onRoad(mp,x,z,1)&&!mp.solids.some(q=>inR(q.r,x,z,1))&&!mp.tall.some(a=>inA(a,x,z,0.5))).map(([x,z])=>[x,z,rnd(0.85,1.15)]);addForest(mp,ft,false);ft.forEach(([x,z,sc])=>mp.circles.push([x,z,0.7*sc]));
  mp.blocks.push([-41,-37.4,-70,1],[37.4,41,-101,1],[-41,-2,0.2,1.2],[2,41,0.2,1.2]);
  addTall(mp,null,18);addDeep(mp);makeFlowers(g,220,[-36,36,-94,-2],(x,z)=>!onRoad(mp,x,z,0.3)&&!blockedPt(mp,x,z,0.5)&&!mp.tall.some(a=>inA(a,x,z,0.3)));
  addGrass(mp,[-37,37,-95,-1],6500);
  entranceGate(mp,0,-1.2,0,'5ばんどうろ','','ミライポート','');
  mp.triggers.push({r:[-1.8,1.8,0.2,0.6],go:()=>goMap('mirai','north')},{r:[-40,-39.3,-96,-71],go:()=>goMap('sea5','east')});
  mp.spawns={south:[0,-2.4,Math.PI],pier:[-30.6,-86,Math.PI/2],sea:[-37.6,-80,Math.PI/2]};mp.camOff=[0,11,12];mp.song='routeHero';kfMessenger(mp,[-39,38,-95,-77]);return mp;}

/* ---------- 5ばんどうろ（うみ）：かんいボートで 島の あいだを ぬけて ユノハマへ ---------- */
// 陸の島は 水の 四角を 島のまわりだけ 抜いて 作る（2マス刻みのグリッド）
function buildSea5(){const mp=newMap();mp.area='5ばんどうろ（うみ）';mp.bounds=[-70,70,-40,6];mp.natureCap=30;const g=mp.g,F=G.flags;
  const E=(x,z,rx,rz)=>({e:[x,z,rx,rz]});
  const isles=[[52,68,-24,-10],[26,42,-28,-12],[24,40,-6,4],[-6,12,-26,-8],[-34,-20,-34,-14],[-68,-50,-22,-12]];
  const inIsle=(x,z)=>isles.some(r=>x>=r[0]&&x<r[1]&&z>=r[2]&&z<r[3]);
  for(let z=-40;z<6;z+=2){let s=null;for(let x=-70;x<=70;x+=2){const w=x<70&&!inIsle(x+1,z+1);if(w&&s===null)s=x;if(!w&&s!==null){mp.water.push({r:[s,x,z-0.01,z+2.01]});s=null;}}}
  {const sea=mk(new THREE.PlaneGeometry(260,140),yhWaterM(),0,0.02,-17,g,false);sea.rotation.x=-Math.PI/2;}
  const sandT=sandMap('#e8d8a8',1,1);
  isles.forEach((r,i)=>{const w=r[1]-r[0],d=r[3]-r[2];const t=sandT.clone();t.needsUpdate=true;t.repeat.set(w/4,d/4);const s=mk(BX(w,0.3,d),M(0xffffff,{map:t,flatShading:false}),(r[0]+r[1])/2,-0.1,(r[2]+r[3])/2,g);
    if(i>0&&i<5){const gt=grassClone();gt.needsUpdate=true;gt.repeat.set((w-3)/4,(d-3)/4);const gp=mk(new THREE.PlaneGeometry(w-3,d-3),M(0xffffff,{map:gt,flatShading:false}),(r[0]+r[1])/2,0.06,(r[2]+r[3])/2,g,false);gp.rotation.x=-Math.PI/2;}});
  /* 島から 島へは かんいボートで（2026-12-27 本人「5ばんどうろから ユノハマへ 行く ボートを 簡易ボートへ」）。本道は 南の 海を 東から 西へ */mp.boat=true;
  boatDock(mp,{x:58,z:-10.2,d:'s'});boatDock(mp,{x:38.4,z:-12.2,d:'s',len:1.5});boatDock(mp,{x:24.2,z:0,d:'w'});boatDock(mp,{x:7,z:-8.2,d:'s'});boatDock(mp,{x:-20.2,z:-20,d:'e'});boatDock(mp,{x:-58,z:-12.2,d:'s'});
  /* 浮き：西へ 向かって 左が 赤、右が 緑。この あいだが 本道 */[[60,-3.6],[50,-4.6],[42.6,-7.6],[34,-8.4],[25.4,-8.4],[17,-4.2],[7,-1.4],[-4,-2.6],[-15,-6.4],[-26,-8.0],[-37,-6.6],[-48,-4.4],[-59,-4.4]].forEach(([x,z],i)=>{const n=x>23&&x<43;yhBuoy(mp,x,z+(n?1.7:2.6),0);yhBuoy(mp,x,z-(n?2.1:2.6),1);});
  /* 岩場 */[[48,-15,1.0],[46.4,-18.4,1.3],[17,-16,1.4],[19.4,-20,1.0],[15.6,4,1.2],[-12,-15,1.4],[-14.6,-19,1.0],[-41,-17,1.3],[-44,-13.6,1.0],[-40,2.6,1.4],[-30,3.4,1.0],[0,3.6,1.1],[48,3,1.3],[62,3.6,1.0]].forEach(([x,z,r],i)=>{pkPut(g,'seaRk'+(i%4),K=>{for(let k=0;k<5;k++){const a=k*1.26+i;K.rock(k?0.55:1.0,k?0.7:1.25,k?0.5:0.9,k?Math.cos(a)*0.75:0,0.1,k?Math.sin(a)*0.75:0,{c:0x8a8478,j:0.10});}},x,-0.1,z,i,r);mp.circles.push([x,z,r*1.15]);});
  mp.tall.push(E(34,-24,5,2.6),E(3,-22,6,2.6),E(4,-11.6,4,2),E(-27,-28,4.6,3.6));
  addBoatTrainer(mp,'s5_kana',15.4,-8.2,Math.PI/2,7,0xf0c040);addBoatTrainer(mp,'s5_jin',-23.6,-9.7,Math.PI/2,7,0x2f86c8);
  yhSign(mp,61.6,-12.0,0,'東の 小島','西：ユノハマ',['看板に書いてある。','「東：5ばんどうろ  西：ユノハマシティ」','赤と 緑の 浮きの あいだを 進もう。島には 乗り場から 上がれます。']);
  // 北の 小島：びんに 入った 手紙
  mp.inter.push({x:28,z:0,r:1.3,act:async()=>{if(F.s5bottle){await say(['砂浜に 空き びんが ころがっている。']);return;}F.s5bottle=1;
    await say(['砂浜に びんが 流れついている。中に 手紙が 入っている……','「この 手紙を 見つけた 人へ。','ユノハマの 温泉は、むかし 空の 神さまが 落とした 炎から わいたそうです。','ひろって くれた お礼に、これを どうぞ」']);await hmGive('ballultra',1);}});
  {const bt=mk(CY(0.12,0.16,0.5,8),M(0x8ae0c0,{transparent:true,opacity:0.8}),28,0.25,0,g,false);bt.rotation.z=Math.PI/2;}
  // まん中の 島の 休けい所
  {const hut=new THREE.Group();pkPut(hut,'yhut',K=>{[[-1.6,-1.2],[1.6,-1.2],[-1.6,1.2],[1.6,1.2]].forEach(([x,z])=>K.lathe([[0.13,0],[0.10,2.4]],7,x,0,z,{c:0x7a5430}));[-1.2,1.2].forEach(z=>K.bar([-1.8,2.36,z],[1.8,2.36,z],0.06,5,{c:0x7a5430}));for(let r=0;r<5;r++)for(let i=0;i<26;i++){const a=i/26*6.283+r*0.1,R0=2.7*(1-r/5.4),R1=2.7*(1-(r+1.35)/5.4),y0=2.25+r*0.25,y1=2.25+(r+1.35)*0.25,c=Math.cos(a),s=Math.sin(a),w=R0*0.13;K.face([[c*R0-s*w,y0,s*R0*0.85+c*w],[c*R0+s*w,y0+K.r(-0.05,0.02),s*R0*0.85-c*w],[c*Math.max(0,R1),y1,s*Math.max(0,R1)*0.85]],K.M,[0,y0-3,0],K.col({c:0xb89448,j:0.18}),K.kw({k:'earth'}));}K.face([[-2.4,2.28,-2],[2.4,2.28,-2],[2.4,2.28,2],[-2.4,2.28,2]],K.M,[0,9,0],pkCol(0x5a4426),1.4);for(let i=0;i<4;i++)K.box(2.4,0.05,0.18,0,0.48,-0.3+i*0.2,{c:0x94683c});[-0.95,0.95].forEach(x=>K.box(0.10,0.46,0.66,x,0.23,0,{c:0x7a5430}));},0,0,0);hut.position.set(-1,0,-12);g.add(hut);mp.blocks.push([-2.2,0.2,-12.4,-11.6]);}
  addNPC(mp,{style:'bun',hair:0x3a2a1a,top:0xffd84a,topD:0xe0b830,dress:true,pants:0xffd2a8},1.6,-10.6,Math.PI,['この 休けい所で、潮風に 当たるのが 好きなの。','島の 草むらには、海の モンスターが 上がってくるわよ。']);
  addNPC(mp,{style:'short',hair:0x2a1a12,top:0x40c0e0,topD:0x20a0c0,pants:0x3b3b5c,scale:0.8},-24,-20,0,['この 島には、ときどき 光る ものが うちあげられるんだ。']);
  yhItems(mp,[['s5a',38,-26,0,'hyperpotion',1],['s5b',-32,-32,0,'revive',1],['s5c',60,-22,0,'ball',5]]);
  // ヤシの木
  const palm=(x,z)=>{const p=new THREE.Group();const tr=mk(CY(0.18,0.26,3.6,6),M(0x9a6e44),0,1.8,0,p);tr.rotation.z=0.12;palmTop(p,-0.2,3.58,0,2.0);p.position.set(x,0,z);g.add(p);mp.circles.push([x,z,0.4]);};
  [[55,-12],[64,-23],[40,-13],[26,-27],[25,3],[39,2.6],[-5,-25],[11,-9],[-33,-15],[-21,-33],[-67,-13],[-51,-21]].forEach(([x,z])=>palm(x,z));
  addTall(mp,null,18);
  mp.blocks.push([-71,71,5.6,7]);
  mp.triggers.push({r:[-70,-69.3,-10,1.5],go:()=>goMap('yunohama','boat')},{r:[69.3,70,-9.4,5],go:()=>goMap('route5','sea')});
  mp.spawns={east:[67.4,-3.4,-Math.PI/2],west:[-67.4,-4.4,Math.PI/2]};
  mp.camOff=[0,11,12];mp.song='routeSea';return mp;}

/* ---------- ユノハマシティ：湯けむりと 海の 観光地 ---------- */
function buildYunohama(){const mp=newMap();mp.area='ユノハマシティ';mp.bounds=[-40,40,-82,0.6];mp.natureCap=34;groundPlane(mp,84,88,0,-40);const g=mp.g,F=G.flags;
  // 南は 海と 砂浜。東の 桟橋から 5ばんどうろ（うみ）へ
  mp.water.push({r:[-40,40,-4,0.6]});mk(BX(80,0.04,4.6),yhWaterM(),0,0.03,-1.7,g,false);{const sea=mk(new THREE.PlaneGeometry(200,60),yhWaterM(),0,0.02,28,g,false);sea.rotation.x=-Math.PI/2;}
  thSand(mp,[-40,40,-8,-4]);  mp.water.push({r:[33.6,40,-11.8,-8]},{r:[40,78,-17,0.6]});mp.sea=(X,Z)=>X>39.8&&Z>-16.9;mk(BX(6.4,0.04,3.8),yhWaterM(),36.8,0.03,-9.9,g,false);/* 船着き場の 東は 海（2026-12-26 土の 道と 水たまりに 見えていた） */mk(BX(38,0.04,17.6),yhWaterM(),59,0.045,-8.2,g,false);yhDeck(mp,[33.6,40,-14.2,-11.8]);mp.boat=[[33.8,41,-11.8,-8.0]];mp.boatArea='5ばんどうろ（うみ）';boatDock(mp,{x:36.4,z:-12.4,d:'s',len:1.2,py:0.3});
  // 道
  paveRect(mp,[-36,33.6,-16,-12]);paveRect(mp,[-2,2,-78,-16]);paveRect(mp,[-30,30,-48,-44]);paveRect(mp,[-8,8,-52,-40],'#c8bca8');
  const CT=townHouse(mp,{x:-14,z:-24,w:8,d:6,h:3.6,roof:0xd84848,wall:0xfff6ee,face:'s',label:'かいふくセンター',label2:'モンスターを 回復',go:()=>goMap('yunoC','door')});
  const SH=townHouse(mp,{x:12,z:-24,w:6,d:5,h:3.2,roof:0x3a8ad8,wall:0xf3efe6,face:'s',label:'どうぐや',label2:'ボール・くすり',go:()=>goMap('yunoS','door')});
  const GY=townHouse(mp,{x:-16,z:-62,w:11,d:9,h:5,roof:0xe86a2a,wall:0xfff0e0,face:'s',model:'gym_fire',label:'ユノハマジム',label2:'リーダー ヒバナ',go:()=>goMap('yunoG','door')});
  const ON=townHouse(mp,{x:16,z:-62,w:12,d:8,h:4,roof:0x5a3a2a,wall:0xf4e8d0,face:'s',label:'ユノハマおんせん',label2:'どなたでも どうぞ',go:()=>goMap('yunoOnsen','door')});
  const TR=tradeHouse(mp,{x:-25,z:-23,roof:0xb8564a,wall:0xf8f0e0,go:()=>goMap('yunoT','door')});paveRect(mp,[-26,-24,-20.4,-16],'#c8c4bc');
  const H1=townHouse(mp,{x:-26,z:-34,w:6,d:5,h:3.2,roof:0x8a5a3a,wall:0xf4ecd8,face:'s',go:()=>goMap('yunoH1','door')});
  const H2=townHouse(mp,{x:26,z:-34,w:6,d:5,h:3.2,roof:0x3a6a5a,wall:0xf4f0e6,face:'s',go:()=>goMap('yunoH2','door')});
  paveRect(mp,[-15,-13,-21,-16],'#c8c4bc');paveRect(mp,[11,13,-21.5,-16],'#c8c4bc');paveRect(mp,[-17,-15,-57.5,-48]);paveRect(mp,[15,17,-58,-48]);paveRect(mp,[-27,-25,-31.4,-28],'#c8c4bc');paveRect(mp,[-25,-14,-30,-28],'#c8c4bc');paveRect(mp,[25,27,-31.4,-28],'#c8c4bc');paveRect(mp,[14,25,-30,-28],'#c8c4bc');paveRect(mp,[-14,-12,-44,-16]);paveRect(mp,[12,14,-44,-16]);
  // 町の まん中の 足湯と、湯けむりの 出る 穴
  const yuM=M(0x8ad8d0,{transparent:true,opacity:0.85,roughness:0.1,flatShading:false,emissive:0x2a8a80,emissiveIntensity:0.3});
  {thFootbath(g,0,-46);const ft=new THREE.Group();mk(BX(5.3,0.05,3.3),yuM,0,0.40,0,ft,false);ft.position.set(0,0,-46);g.add(ft);mp.blocks.push([-3.9,3.9,-48.1,-43.9]);
    mp.inter.push({x:0,z:-43.2,fz:-44,r:1.4,act:async()=>{await say(['足湯だ。くつを ぬいで 足を つけてみた……','ぽかぽか して 気持ちいい！']);if(!F.yhFoot){F.yhFoot=1;await say(['となりの おばあさん「あら、いい 顔ね。これ、温泉たまご。どうぞ」']);await hmGive('superpotion',2);}}});}
  addNPC(mp,{style:'bun',hair:0xdddddd,top:0x8a5ad0,topD:0x6a3ab0,dress:true,pants:0xffd2a8},4.2,-46,-Math.PI/2,['足湯は だれでも 入れるのよ。','この 町の お湯は、むかし 空から 落ちた 炎の あとに わいたんですって。']);
  mp.steam=[];const stM=M(0xffffff,{transparent:true,opacity:0.35,flatShading:false});const vent=(x,z)=>{thVent(g,x,z,0x8a7e6e);mp.circles.push([x,z,0.8]);for(let i=0;i<5;i++){const s=thPuff(g,0.4);mp.steam.push({m:s,x,z,ph:i/5});}};
  [[-30,-24],[28,-20],[-6,-70],[30,-72],[-32,-52],[6,-36]].forEach(([x,z])=>vent(x,z));
  yhSign(mp,-4,-17.4,0,'ユノハマシティ','湯けむりと 海の 町',['看板に書いてある。','「ユノハマシティ」 湯けむりと 海の 観光地']);
  yhSign(mp,8,-49,0,'足湯','ご自由に',['看板に書いてある。','「足湯」 どなたでも ご自由に どうぞ']);
  // 北の 出口：6ばんどうろ（ヒバナに 勝つまでは 落石で 通れない）
  entranceGate(mp,0,-78.4,0,'6ばんどうろ','山道','ユノハマシティ','');
  if(!kfNorthOpen()){const rk=M(0x8a7e6a);[[-1.4,-79.4,1.1],[1,-79.6,1.3],[0,-80.6,1.0]].forEach(([x,z,r])=>{const s=mk(new THREE.DodecahedronGeometry(r,0),rk,x,r*0.7,z,g);s.rotation.set(rnd(0,3),rnd(0,3),0);});mp.blocks.push([-3,3,-81.4,-78.8]);
    addNPC(mp,{style:'short',hair:0xdddddd,top:0x3a6a9a,topD:0x2a4a7a,beard:true,pants:0x7a5a3a},3.6,-76.4,Math.PI,['北の 山道は、落石で ふさがって しまったんじゃ。','ジムリーダーの ヒバナなら、なんとか できるかも しれんのう。']);}
  else{mp.triggers.push({r:[-1.8,1.8,-82,-81.6],go:()=>goMap('route6','south')});addNPC(mp,{style:'short',hair:0xdddddd,top:0x3a6a9a,topD:0x2a4a7a,beard:true,pants:0x7a5a3a},3.6,-76.4,Math.PI,['ヒバナが 岩を どかして くれたんじゃ。','山道の 先には、ひびきの どうくつが あるぞ。']);}
  // 町の人
  addNPC(mp,{style:'short',hair:0x2a2a2a,top:0x40a070,topD:0x208050,pants:0x303030},-4.4,-58,Math.PI/2,['ジムリーダーの ヒバナさんは、ほのおの 使い手だよ。','みずや いわの 技が よく効くって うわさだ。','ジムの 中は、火の 柱が 出たり 消えたり するんだって！']);
  addNPC(mp,{style:'bun',hair:0x8a4a2a,top:0xe86a8a,topD:0xc85070,dress:true,pants:0xffd2a8},22,-14,Math.PI,['温泉に 入ると、モンスターも 元気に なるのよ。']);
  addNPC(mp,{style:'spiky',hair:0x2a1a12,top:0xffffff,topD:0xdddddd,pants:0x3b3b5c,scale:0.8},-20,-6,0,['海で 泳いだあとの 温泉が、さいこう なんだ！']);
  addNPC(mp,{style:'short',hair:0x3a2a1a,top:0x5a8ad0,topD:0x3a6ab0,pants:0x3b3b5c},30,-46,-Math.PI/2,['山の 上の タカネシティへは、ひびきの どうくつを ぬけて いくんだ。']);
  yhItems(mp,[['yha',-37,-76,0,'hyperpotion',1],['yhb',37,-40,0,'ballplus',3]]);
  // 木
  const tp=[];for(let z=-10;z>-82;z-=2.5){tp.push([-38.4+rnd(-0.3,0.3),z]);tp.push([38.4+rnd(-0.3,0.3),z]);}for(let x=-37;x<=37;x+=2.4)if(Math.abs(x)>4.4)tp.push([x,-80.6+rnd(-0.3,0.3)]);
  [[-30,-40],[30,-28],[-6,-30],[6,-62],[-30,-70],[28,-50]].forEach(q=>tp.push(q));
  const ft=tp.filter(([x,z])=>!(x>34&&z>-16&&z<-9)&&!inClear(mp,x,z)&&!onRoad(mp,x,z,1)&&!mp.blocks.some(b=>inR(b,x,z,0.8))&&!mp.circles.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r+0.8)).map(([x,z])=>[x,z,rnd(0.85,1.15)]);addForest(mp,ft,false);ft.forEach(([x,z,sc])=>mp.circles.push([x,z,0.7*sc]));
  mp.blocks.push([-41,-37.6,-83,1],[37.6,41,-83,-11.9],[37.6,41,-7.9,1],[-41,-1.8,-83,-81.4],[1.8,41,-83,-81.4]);
  [[-2.8,-20],[2.8,-20],[-2.8,-40],[2.8,-40],[-2.8,-56],[2.8,-56],[-2.8,-72],[2.8,-72],[-24,-12],[24,-12]].forEach(([x,z])=>lampPost(mp,x,z));
  addGrass(mp,[-37,37,-80,-9],3000);
  mp.triggers.push({r:[39.4,40,-11.8,-8],go:()=>goMap('sea5','west')});
  mp.spawns={sea:[36.4,-14,Math.PI],boat:[38.0,-9.9,-Math.PI/2],center:CT.spawn,shop:SH.spawn,gym:GY.spawn,onsen:ON.spawn,h1:H1.spawn,h2:H2.spawn,trade:TR.spawn,north:[0,-77.4,0]};
  mp.update=(dt,t)=>{mp.steam.forEach(s=>{const k=(t*0.35+s.ph)%1;s.m.position.set(s.x+Math.sin(t+s.ph*6)*0.3*k,0.5+k*4.5,s.z);s.m.scale.setScalar(0.6+k*1.6);s.m.material.opacity=0.4*(1-k);});};
  mp.camOff=[0,11,12];mp.song='yunohama';kfYunohama(mp);return mp;}

function buildYunoCenter(){return buildCenterFor({key:'yunoC',area:'ユノハマシティ',back:'yunohama',sp:'center',lines:['ユノハマジムは ほのおタイプ。みずや いわの 技を 用意しよう。','温泉に 入っても、モンスターは 元気に なるよ。']});}
function buildYunoShop(){return buildShopFor({area:'ユノハマシティ',back:'yunohama',sp:'shop',wall:0xfff4ea,lines2:['やけどには 気を つけてね。ヒバナさんの ほのおは 熱いわよ。']});}
/* ---------- 温泉：お湯に つかると 回復 ---------- */
function buildYunoOnsen(){const mp=newMap();interiorRoom(mp,0xf4e8d0);const g=mp.g;mp.area='ユノハマシティ';
  const yuM=M(0x8ad8d0,{transparent:true,opacity:0.85,roughness:0.1,flatShading:false,emissive:0x2a8a80,emissiveIntensity:0.3});
  mk(BX(6,0.5,3.2),M(0x8a7e6a),0,0.25,-2.4,g);mk(BX(5.4,0.05,2.6),yuM,0,0.5,-2.4,g,false);mp.blocks.push([-3,3,-4,-0.8]);
  for(let i=0;i<7;i++){const r=mk(new THREE.DodecahedronGeometry(0.35,0),M(0x6a6258),-3+i,0.55,-0.8,g);r.rotation.y=i;}
  mp.steam=[];const stM=M(0xffffff,{transparent:true,opacity:0.3,flatShading:false});for(let i=0;i<8;i++){const s=thPuff(g,0.4);mp.steam.push({m:s,x:-2.4+i*0.7,z:-2.4,ph:i/8});}
  const ow=addNPC(mp,{style:'bun',hair:0x3a2a1a,top:0xf4f4f4,topD:0xd4d4d4,apron:0x5a3a2a,dress:true,pants:0xffd2a8},3.4,0.4,-Math.PI/2,null,(c,dt)=>turnTo(c,-Math.PI/2,dt,3));
  ow.onTalk=async()=>{await say(['いらっしゃい！ ユノハマおんせんへ ようこそ。','お湯は どなたでも ご自由に どうぞ。モンスターも いっしょに 入れますよ。'],'おかみさん');};
  mp.inter.push({x:0,z:-0.2,fz:-0.8,r:1.6,act:async()=>{await say(['湯けむりが もくもく 上がっている。','お湯に つかりますか？']);const i=await choose(['つかる','やめておく']);if(i!==0)return;await say(['ざぶーん……','モンスターたちも 気持ちよさそうだ……']);await healAll({map:'yunoOnsen',spawn:'bath'});await say(['体の 芯まで ぽかぽかに なった！','モンスターは みんな 元気に なった！']);}});
  addNPC(mp,{style:'short',hair:0xdddddd,top:0xf4f4f4,topD:0xd4d4d4,beard:true,pants:0x4a4a3a},-3.4,1.6,Math.PI/2,['ふう、いい 湯じゃった。','この お湯は、空の 神さまの 炎の あとから わいたと 言われておる。','神さまは 3人 いて……笛の 調べで 目を さますとか。むかしの 言い伝えじゃよ。']);
  mp.triggers.push({r:[-1,1,3.55,5],go:()=>goMap('yunohama','onsen')});mp.spawns={door:[0,2.9,Math.PI],bath:[0,0.8,Math.PI]};mp.camOff=[0,8,8];mp.song='inside';
  mp.update=(dt,t)=>{mp.steam.forEach(s=>{const k=(t*0.3+s.ph)%1;s.m.position.set(s.x,0.6+k*2.4,s.z+Math.sin(t+s.ph*6)*0.2);s.m.scale.setScalar(0.5+k*1.2);s.m.material.opacity=0.35*(1-k);});};return mp;}
function buildYunoH1(){return buildSimpleHouse({back:'yunohama',sp:'h1',area:'ユノハマシティ',wall:0xf6ead0,rug:0xc8583a,kitchen:true,people:[
  {look:{style:'short',hair:0xaaaaaa,top:0x6a5a3a,topD:0x4a3a2a,beard:true,pants:0x4a4a3a},talk:async()=>{const N='温泉ずきの おじいさん',F=G.flags;
    if(F.yhFire){await say(['ほのおの モンスターは、寒い 夜に いっしょに いると あったかいぞ。'],N);return;}
    const ps=G.team.find(m=>[MON[m.id].t,MON[m.id].t2].includes('fire'));
    if(!ps){await say(['わしは ほのおの モンスターが 大好きでのう。','ほのおタイプを 連れて きたら、いい ものを あげよう。'],N);return;}
    await say(['おお、'+mName(ps)+'じゃな！ 元気な ほのおじゃ。','これは わしからの お礼じゃ。'],N);F.yhFire=1;await hmGive('maxrevive',1);}},
  {look:{style:'bun',hair:0x8a4a2a,top:0xf0a040,topD:0xd08020,dress:true,pants:0xffd2a8},lines:['おじいさん、ほのおの モンスターの 話ばっかり。']}]});}
function buildYunoH2(){return buildSimpleHouse({back:'yunohama',sp:'h2',area:'ユノハマシティ',wall:0xeef4ee,rug:0x3a6a5a,people:[
  {look:{style:'short',hair:0x2a2a2a,top:0x3a6a5a,topD:0x2a4a3a,pants:0x3b3b5c},lines:['ひびきの どうくつは、声が ひびく ふしぎな どうくつさ。','おくには、だれも 見たことの ない モンスターが ねむって いるらしい。']},
  {look:{style:'spiky',hair:0x2a1a12,top:0xf0a030,topD:0xd08020,scale:0.78},lines:['ヒバナさん、かっこいいんだよ！ ぼくも ほのおの トレーナーに なるんだ！']}]});}

/* ---------- ユノハマジム：火の柱が 出たり 消えたり。当たると 手前に もどされる ---------- */
function buildYunoGym(){const mp=newMap();mp.interior=true;mp.battleVenue='gym';mp.area='ユノハマシティ';mp.bounds=[-7,7,-14,11];const g=mp.g,F=G.flags;
  const tileT=tex(64,64,(c,w,h)=>{c.fillStyle='#4a2a1a';c.fillRect(0,0,w,h);c.strokeStyle='rgba(255,140,60,.35)';c.lineWidth=2;for(let i=0;i<=w;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke();}},4,6);
  const fl=mk(new THREE.PlaneGeometry(15,26),M(0xffffff,{map:tileT,flatShading:false}),0,0,-1.5,g,false);fl.rotation.x=-Math.PI/2;
  const wm=M(0x6a3a2a,{flatShading:false});mk(BX(15.4,3,0.4),wm,0,1.5,-14.6,g);mk(BX(0.4,3,26),wm,-7.6,1.5,-1.5,g);mk(BX(0.4,3,26),wm,7.6,1.5,-1.5,g);[[-4.3],[4.3]].forEach(([x])=>mk(BX(6.2,1,0.3),wm,x,0.5,11.6,g));
  const L=new THREE.PointLight(0xffb080,1.1,30,1.4);L.position.set(0,4,-2);g.add(L);
  // 溶岩の 帯（見た目）と 火の柱の 列。列ごとに 時間が ずれる
  const lavaM=lkFx(M(0xff6a20,{emissive:0xff4a00,flatShading:false}),'lava');
  const rows=[{z:6,ph:0},{z:1,ph:1.6},{z:-4,ph:3.2},{z:-9,ph:0.8}];mp.jets=[];
  const fireM=M(0xff8a2a,{emissive:0xff5a00,emissiveIntensity:1,transparent:true,opacity:0.85,flatShading:false});
  rows.forEach((r,ri)=>{mk(BX(14.2,0.03,1.4),lavaM,0,0.02,r.z,g,false);for(let x=-6;x<=6;x+=2){const ph=r.ph+(ri%2?-x:x)*0.35;const m=mk(spJetGeo(),fireM,x,1.2,r.z,g,false);mp.jets.push({x,z:r.z,ph,m,row:ri});}});
  mp.cp=[0,9.4];const back=async(j)=>{G.mode='trans';sfx('bump');toast('あちち！ 火の柱に 当たってしまった！');await fade(1);const c=mp.cp;player.grp.position.set(c[0],0,c[1]);player.st.y=null;player.st.v=[0,0];if(typeof camT!=='undefined')camT.set(c[0],0,c[1]);await fade(0);G.mode='field';};
  mp.jetOn=(j,t)=>Math.sin(t*1.8+j.ph)>0.1;
  mp.update=(dt,t)=>{const p=player.grp.position;mp.jets.forEach(j=>{const on=mp.jetOn(j,t);j.m.scale.set(1,on?1:0.05,1);j.m.position.y=on?1.2:0.05;
      if(on&&G.mode==='field'&&Math.hypot(p.x-j.x,p.z-j.z)<0.7)back(j);});
    [9.4,3.5,-1.5,-6.5].forEach((z,i)=>{if(p.z<z+0.6&&p.z>z-1.2)mp.cp=[p.x,z];});L.intensity=1+Math.sin(t*5)*0.08;};
  // 奥の台
  mp.solids.push({r:[-3,3,-14,-11],top:0.5});mk(BX(6,0.5,3),M(0x8a3a1a),0,0.25,-12.5,g);
  const statue=(x)=>{spGymStatue(mp,x,9.6,0x8a3a1a,'fire',0xff8a2a);};statue(-2.2);statue(2.2);
  mp.inter.push({x:2.2,z:10.5,fz:9.6,r:1,act:()=>say(F.badges&&F.badges.yunohama?['ユノハマジム','リーダー ヒバナ','勝った トレーナー： きみの 名前が 刻まれている！']:['ユノハマジム','リーダー ヒバナ','燃える 心の トレーナー'])});
  addNPC(mp,{style:'short',hair:0x2a2a2a,top:0xf0f0f0,topD:0xd0d0d0,pants:0x3b3b5c},4.4,8.6,-Math.PI/2,gymGuide('yg_hibana',['ようこそ ユノハマジムへ！','ここは ほのおタイプの ジム。みずや いわの 技が よく効くよ！','火の柱は 出たり 消えたり する。消えた すきに 通りぬけよう！']));
  addTrainer(mp,'yg_yui',-5.6,3.5,Math.PI/2,4);addTrainer(mp,'yg_tsubasa',5.6,-6.5,-Math.PI/2,4);
  const hb=addTrainer(mp,'yg_hibana',0,-12.6,0,0);hb.grp.position.y=0.5;hb.trainer.sight=0;
  mp.triggers.push({r:[-1,1,10.8,12],go:()=>goMap('yunohama','gym')});mp.spawns={door:[0,9.9,Math.PI]};mp.camOff=[0,10,10];mp.song='gym';return mp;}
