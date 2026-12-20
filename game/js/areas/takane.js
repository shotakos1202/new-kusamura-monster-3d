// areas/takane：6ばんどうろ（山道）→ ひびきの どうくつ → タカネシティ（風の町・ジム5 フウカ）
// 段々の台地（上に草の面）と、手前から上がる階段
function tkBox(mp,r,top,capT){const rockT=tex(32,32,(gg,w,h)=>noise(gg,w,h,'#8a7e6a',['#9a8e78','#766a58','#a89c84']),Math.max(1,(r[1]-r[0])/8),1);mp.solids.push({r,top});
  mk(BX(r[1]-r[0],top,r[3]-r[2]),M(0xffffff,{map:rockT}),(r[0]+r[1])/2,top/2,(r[2]+r[3])/2,mp.g);
  const gt=(capT||outdoorGround).clone();gt.needsUpdate=true;gt.repeat.set((r[1]-r[0])/4,(r[3]-r[2])/4);const c=mk(new THREE.PlaneGeometry(r[1]-r[0],r[3]-r[2]),M(0xffffff,{map:gt,flatShading:false}),(r[0]+r[1])/2,top+0.01,(r[2]+r[3])/2,mp.g,false);c.rotation.x=-Math.PI/2;}
// 階段：台地の手前のふち zf（南側）に、x を中心に 幅3。base は 下の高さ
function tkStairs(mp,x,zf,base){for(let i=0;i<4;i++){const t=base+(i+1)*0.3,z0=zf+0.5*(3-i);mp.solids.push({r:[x-1.5,x+1.5,z0-0.02,z0+0.52],top:t});mk(BX(3,t,0.5),M(0x9a958a),x,t/2,z0+0.25,mp.g);}}

/* ---------- 6ばんどうろ：川を わたって 2段の 台地を 上り、どうくつの 入口へ ---------- */
function buildRoute6(){const mp=newMap();mp.area='6ばんどうろ';mp.deepArea='6ばんどうろ';mp.bounds=[-30,30,-92,0.6];mp.natureCap=30;groundPlane(mp,64,96,0,-46);const g=mp.g,F=G.flags;
  const C=(ax,az,bx,bz,w)=>({a:[ax,az],b:[bx,bz],w}),E=(x,z,rx,rz)=>({e:[x,z,rx,rz]});
  // 川と 橋
  mp.water.push({r:[-30,30,-30,-26]});mk(BX(60,0.04,4),yhWaterM(),0,0.03,-28,g,false);yhDeck(mp,[-1.6,1.6,-30.6,-25.4]);
  mp.trails.push(C(0,0.6,0,-25.4,1.35),C(0,-30.6,-14,-44,1.3),C(-14,-44,-14,-49,1.3));addTrails(mp);
  // 台地：1段目（高さ1.2）・2段目（高さ2.4）。おくの がけに どうくつの 入口
  tkBox(mp,[-30,30,-92,-52],1.2);tkStairs(mp,-14,-52,0);tkBox(mp,[-30,30,-92,-72],2.4);tkStairs(mp,12,-72,1.2);
  {const cl=M(0x6a6258);mk(BX(64,9,4),cl,0,4.5,-94,g);for(let x=-28;x<=28;x+=4){const r=mk(new THREE.DodecahedronGeometry(rnd(1.6,2.4),0),cl,x+rnd(-1,1),rnd(6,9),-92.4,g);r.rotation.set(rnd(0,3),rnd(0,3),0);}
    const arch=new THREE.Group();mk(BX(4.4,4,0.3),M(0x0a0a10),0,2,0,arch,false);mk(new THREE.TorusGeometry(2.4,0.5,6,12,Math.PI),cl,0,4,0.1,arch);arch.position.set(0,2.4,-91.9);g.add(arch);}
  mp.blocks.push([-31,-2.2,-93,-91.6],[2.2,31,-93,-91.6]);
  mp.tall.push(E(-18,-12,6,4),E(18,-10,6,4),E(-20,-40,6,4),E(16,-42,6,5));mp.deep.push({a:E(18,-60,6,3),y:1.2},{a:E(-16,-64,5,3),y:1.2},{a:E(-18,-84,6,3),y:2.4},{a:E(20,-84,5,3),y:2.4});
  addTrainer(mp,'r6_gou',-6,-14,Math.PI/2,5);addTrainer(mp,'r6_miyu',4,-60,-Math.PI/2,5);addTrainer(mp,'r6_souta',-6,-80,Math.PI/2,5);
  addNPC(mp,{style:'short',hair:0xdddddd,top:0x3a6a9a,topD:0x2a4a7a,beard:true,pants:0x7a5a3a},5,-88,-Math.PI/2,['この 先の どうくつは、声が よく ひびくんじゃ。','中は 広くて 迷いやすい。気を つけて 行くんじゃぞ。']);
  yhSign(mp,3.4,-3.4,0,'6番道路','↑ひびきの どうくつ',['看板に書いてある。','「6番道路」 ↑ひびきの どうくつ → タカネシティ','↓ユノハマシティ']);
  yhItems(mp,[['r6a',26,-88,2.4,'hyperpotion',1],['r6b',-26,-36,0,'revive',1],['r6c',26,-16,0,'ballultra',1]]);
  const tp=[];for(let z=-1;z>-26;z-=2.3){tp.push([-28.4+rnd(-0.3,0.3),z]);tp.push([28.4+rnd(-0.3,0.3),z]);}for(let z=-31;z>-52;z-=2.3){tp.push([-28.4,z]);tp.push([28.4,z]);}
  for(let x=-27;x<=27;x+=2.4)if(Math.abs(x)>4.4)tp.push([x,-0.6+rnd(-0.3,0.3)]);[[-22,-20],[22,-22],[6,-40],[-26,-48],[26,-48]].forEach(q=>tp.push(q));
  const ft=tp.filter(([x,z])=>!inWaterM(mp,x,z,1.2)&&!onRoad(mp,x,z,1)&&!mp.solids.some(q=>inR(q.r,x,z,1))&&!mp.tall.some(a=>inA(a,x,z,0.5))).map(([x,z])=>[x,z,rnd(0.85,1.15)]);addForest(mp,ft,false);ft.forEach(([x,z,sc])=>mp.circles.push([x,z,0.7*sc]));
  mp.blocks.push([-31,-28.6,-93,1],[28.6,31,-93,1],[-31,-2,0.2,1.2],[2,31,0.2,1.2]);
  addTall(mp,null,18);addDeep(mp);addGrass(mp,[-28,28,-50,-1],4000);
  entranceGate(mp,0,-1.2,0,'6番道路','山道','ユノハマシティ','');
  mp.triggers.push({r:[-1.8,1.8,0.2,0.6],go:()=>goMap('yunohama','north')},{r:[-1.8,1.8,-92,-91.4],go:()=>goMap('cave','south')});
  mp.spawns={south:[0,-2.4,Math.PI],cave:[0,-89.4,0]};mp.camOff=[0,11,12];mp.song='village';return mp;}

/* ---------- ひびきの どうくつ：入口 → おおひろま（地底の湖と 橋）→ おく。ひびき石 3つで 水晶の かべが くだける ---------- */
// 歩ける所は mp.walk（部屋と 通路）。まわりの マスに 岩の かべを 立てる
function buildCave(){const mp=newMap();mp.area='ひびきの どうくつ';mp.bounds=[-36,36,-114,0.6];mp.sky=0x0c0e16;mp.fog=[0x0c0e16,16,42];mp.light=[0.5,0.42];mp.noBirds=true;mp.nature=false;mp.battleVenue='cave';const g=mp.g,F=G.flags;
  const E=(x,z,rx,rz)=>({e:[x,z,rx,rz]}),C=(ax,az,bx,bz,w)=>({a:[ax,az],b:[bx,bz],w});
  mp.zones=[{r:[-36,36,-36,0.6],area:'ひびきの どうくつ'},{r:[-36,36,-82,-36],area:'ひびきの どうくつ おおひろま'},{r:[-36,36,-114,-82],area:'ひびきの どうくつ おく'}];
  const W=[
    // 入口の部屋と 曲がった通路
    E(0,-8,9,7.4),C(0,0.6,0,-6,1.8),C(6,-12,22,-20,2.2),E(24,-24,7,6),C(-6,-12,-22,-22,2.2),E(-24,-26,7,6),C(24,-28,10,-40,2.2),C(-24,-30,-12,-40,2.2),
    // おおひろま（まん中は 湖）
    E(0,-58,30,20),
    // おく：水晶の かべの 向こう
    C(0,-76,0,-88,2.4),E(0,-96,14,8),C(10,-102,22,-108,2),E(26,-108,6,5),C(-8,-102,-22,-106,2),E(-26,-106,6,5.4),C(0,-103,0,-114,1.8)];
  W.forEach(a=>mp.walk.push(a));
  const caveT=tex(32,32,(gg,w,h)=>noise(gg,w,h,'#4a4652',['#56525e','#3e3a46','#5e5868']),18,30);{const f=mk(new THREE.PlaneGeometry(76,118),M(0xffffff,{map:caveT,flatShading:false,roughness:1}),0,0,-56,g,false);f.rotation.x=-Math.PI/2;}
  // かべ：2マス刻みで、歩ける所の となりに 岩を 置く
  const isF=(x,z)=>W.some(a=>inA(a,x,z));const wallPts=[];
  for(let x=-36;x<=36;x+=2)for(let z=0;z>=-114;z-=2){if(isF(x,z))continue;if([[2,0],[-2,0],[0,2],[0,-2],[2,2],[-2,-2],[2,-2],[-2,2]].some(([dx,dz])=>isF(x+dx,z+dz)))wallPts.push([x+rnd(-0.4,0.4),rnd(-0.3,0.2),z+rnd(-0.4,0.4),rnd(1.6,2.8),rnd(1.3,1.8),new THREE.Color().setHSL(0.7,0.06,rnd(0.22,0.32))]);}
  inst(g,new THREE.DodecahedronGeometry(1,0),M(0xffffff),wallPts,false);
  // 地底の 湖と 橋
  mp.water.push({e:[0,-58,16,9]});{const lk=mk(CY(1,1,0.04,32),M(0x2a5ab0,{transparent:true,opacity:0.85,flatShading:false,emissive:0x1a3a90,emissiveIntensity:0.5}),0,0.03,-58,g,false);lk.scale.set(16,1,9);}
  yhDeck(mp,[-1.2,1.2,-68,-48]);yhDeck(mp,[-18,0,-59.2,-56.8]);
  // でこぼこの 地面（モンスターが ひそむ）
  const rub=[E(-6,-8,3,2.4),E(24,-24,4,3),E(-24,-26,4,3.4),E(-22,-48,5,3),E(22,-68,6,3),E(20,-46,5,3),E(-20,-70,5,3),E(0,-96,5,3),E(26,-108,3,2.4)];
  rub.forEach(a=>{mp.tall.push(a);areaBase(mp,a,0.015,0x2a2630);const pts=areaPts(a,5).filter(()=>Math.random()<0.6).map(([x,z])=>[x,0.0,z,rnd(0.08,0.2),rnd(0.14,0.3),new THREE.Color().setHSL(0.7,0.05,rnd(0.2,0.3))]);inst(g,new THREE.DodecahedronGeometry(1,0),M(0xffffff),pts,false);});
  // 光る 水晶（目じるし・あかり）
  const crysM=M(0x9ad8ff,{emissive:0x4aa8ff,emissiveIntensity:0.7,transparent:true,opacity:0.9});
  [[-7,-3],[7,-12],[30,-22],[-30,-30],[-26,-46],[26,-50],[-24,-70],[28,-62],[12,-92],[-12,-98],[30,-110],[-30,-104]].forEach(([x,z])=>{const c=mk(new THREE.OctahedronGeometry(0.6,0),crysM,x,0.7,z,g,false);c.scale.y=1.8;mp.circles.push([x,z,0.5]);const L=new THREE.PointLight(0x7ac8ff,0.6,10,1.6);L.position.set(x,1.6,z);g.add(L);});
  // ひびき石：鳴らすと しばらく 光る。3つが 同時に 光ると、北の 水晶の かべが くだける
  mp.t=0;mp.echo=[];const stones=[[-24,-50],[24,-56],[0,-44]];
  const wallG=new THREE.Group();for(let i=0;i<7;i++){const c=mk(new THREE.OctahedronGeometry(0.9,0),M(0xc0a0ff,{emissive:0x8a60ff,emissiveIntensity:0.5,transparent:true,opacity:0.9}),-3+i,1.2+(i%2)*0.6,0,wallG,false);c.scale.y=2;}wallG.position.set(0,0,-79);g.add(wallG);
  const wallR=[-3.6,3.6,-80,-78];if(!F.caveWall)mp.blocks.push(wallR);else wallG.visible=false;
  stones.forEach(([x,z],i)=>{const sm=M(0x8a86a0,{emissive:0x6a8aff,emissiveIntensity:0});const s=mk(CY(0.6,0.8,1.4,6),sm,x,0.7,z,g);mp.circles.push([x,z,0.7]);mp.echo.push({x,z,m:sm,at:-99});
    mp.inter.push({x,z:z+1.2,fz:z,r:1.4,act:async()=>{if(F.caveWall){await say(['ひびき石が しずかに 光っている。']);return;}const e=mp.echo[i];e.at=mp.t;sm.emissiveIntensity=1;sfx('reveal');
      await say(['ひびき石に 声を かけた……','オーーーイ……オーイ……オーィ……','声が どうくつ じゅうに ひびいて いく！']);
      if(mp.echo.every(q=>mp.t-q.at<mp.echoTime)){F.caveWall=1;sfx('get');await say(['3つの ひびき石が いっせいに 鳴りだした！','キィィィン……','北の 水晶の かべが、くだけちった！']);wallG.visible=false;mp.blocks=mp.blocks.filter(b=>b!==wallR);}}});});
  mp.echoTime=40;
  addNPC(mp,{style:'short',hair:0x3a2a1a,top:0x8a5a2a,topD:0x6a3a1a,beard:true,cap:0x5a7a3a,pants:0x4a4a3a},-4,-74,Math.PI,['この 水晶の かべの 向こうが、どうくつの おくじゃ。','おおひろまの ひびき石を 3つ、つづけて 鳴らすと……','ひびきで 水晶が くだける、という 言い伝えが あるんじゃ。','ひびきは しばらくすると しずまる。急いで 回るんじゃぞ。']);
  addNPC(mp,{style:'spiky',hair:0x2a1a12,top:0xe0b060,topD:0xc09040,cap:0xe8d8a8,pants:0x6a5a3a},4,-6,Math.PI,['ここは ひびきの どうくつ。','でこぼこの 地面には、モンスターが ひそんでいるよ。','おおひろまへは、右か 左の 通路から 行けるんだ。']);
  addTrainer(mp,'c_daichi',22,-20,Math.PI/2,4);addTrainer(mp,'c_mio',-22,-24,-Math.PI/2,4);addTrainer(mp,'c_tetsu',-14,-38,Math.PI/4,4);
  addTrainer(mp,'c_ganji',14,-44,Math.PI,4);addTrainer(mp,'c_hiro',-20,-64,0,4);addTrainer(mp,'c_nagi',-17.4,-61.4,Math.PI/2,3);addTrainer(mp,'c_kaname',22,-66,-Math.PI/2,4);
  yhItems(mp,[['c1a',-28,-24,0,'hyperpotion',1],['c1b',28,-28,0,'revive',1],['c2a',0,-66,0.3,'candy',1],['c2b',-26,-58,0,'hyperpotion',1],['c2d',16,-72,0,'ballultra',2],['c3a',28,-110,0,'maxrevive',1],['c3b',-28,-108,0,'ballultra',2]]);
  // おくの おく：ふしぎな 気配（あとで 隠しの モンスター）
  mp.inter.push({x:-26,z:-103,r:1.6,act:()=>say(['どうくつの いちばん おく……','かべの すき間から、ふしぎな 光が もれている。','……今は 何も 起こらない。'])});
  yhSign(mp,-2.6,-104,0,'↑ タカネシティ','出口',['看板に書いてある。','「↑ 出口 タカネシティ」']);
  mp.triggers.push({r:[-1.8,1.8,0.2,0.6],go:()=>goMap('route6','cave')},{r:[-1.8,1.8,-114,-113.4],go:()=>goMap('takane','south')});
  mp.spawns={south:[0,-1.8,Math.PI],north:[0,-111.6,0]};mp.camOff=[0,11,12];mp.song='forest';
  mp.update=(dt,t)=>{mp.t+=dt;mp.echo.forEach(e=>{const k=mp.t-e.at;e.m.emissiveIntensity=F.caveWall?0.8:k<mp.echoTime?Math.max(0.15,1-k/mp.echoTime)*(0.8+Math.sin(t*6)*0.2):0;});};
  return mp;}

/* ---------- タカネシティ：山の上の 風の 町 ---------- */
function tkWindmill(mp,x,z,ry){const w=new THREE.Group();mk(CY(1.2,1.8,7,8),M(0xf4ecd8),0,3.5,0,w);mk(new THREE.ConeGeometry(1.6,1.6,8),M(0xb84a3a),0,7.8,0,w);const hub=new THREE.Group();hub.position.set(0,6.2,1.4);w.add(hub);
  for(let i=0;i<4;i++){const b=new THREE.Group();b.rotation.z=i*Math.PI/2;mk(BX(0.5,3.6,0.08),M(0xffffff),0,2,0,b);mk(BX(0.1,3.6,0.12),M(0x8a5a32),0,2,0.02,b);hub.add(b);}mk(CY(0.3,0.3,0.4,8),M(0x6a4a2a),0,0,0,hub).rotation.x=Math.PI/2;
  w.position.set(x,0,z);w.rotation.y=ry||0;mp.g.add(w);mp.circles.push([x,z,1.9]);(mp.mills=mp.mills||[]).push(hub);return w;}
function buildTakane(){const mp=newMap();mp.area='タカネシティ';mp.bounds=[-34,34,-80,0.6];mp.natureCap=30;groundPlane(mp,72,86,0,-40);mp.sky=0xa8d8ff;const g=mp.g,F=G.flags;
  paveRect(mp,[-2,2,-76,0.6]);paveRect(mp,[-30,30,-38,-34]);paveRect(mp,[-30,30,-64,-60]);
  const CT=townHouse(mp,{x:-12,z:-24,w:8,d:6,h:3.6,roof:0x4a8ad8,wall:0xf4f8ff,face:'s',label:'かいふくセンター',label2:'モンスターを 回復',go:()=>goMap('takaneC','door')});
  const SH=townHouse(mp,{x:12,z:-24.2,w:6,d:5,h:3.2,roof:0x6ab06a,wall:0xf3efe6,face:'s',label:'どうぐや',label2:'ボール・くすり',go:()=>goMap('takaneS','door')});
  const GY=townHouse(mp,{x:14,z:-50,w:11,d:9,h:5,roof:0x5ab0e0,wall:0xf4fbff,face:'s',label:'タカネジム',label2:'リーダー フウカ',go:()=>goMap('takaneG','door')});
  const H1=townHouse(mp,{x:-14,z:-50,w:6,d:5,h:3.2,roof:0xb84a3a,wall:0xf4ecd8,face:'s',go:()=>goMap('takaneH1','door')});
  const H2=townHouse(mp,{x:-14.2,z:-72,w:6,d:5,h:3.2,roof:0x6a6a8a,wall:0xf0f0f4,face:'e',go:()=>goMap('takaneH2','door')});
  paveRect(mp,[-13,-11,-21,-16],'#c8c4bc');paveRect(mp,[11,13,-21.5,-16],'#c8c4bc');paveRect(mp,[13,15,-45,-38]);paveRect(mp,[-15,-13,-47.5,-38]);paveRect(mp,[-10.5,-2,-73,-71],'#c8c4bc');paveRect(mp,[-13,-11,-34,-16]);paveRect(mp,[11,13,-34,-16]);
  tkWindmill(mp,-26,-14,0.3);tkWindmill(mp,26,-12,-0.3);tkWindmill(mp,28,-72,-0.6);tkWindmill(mp,-28,-60,0.5);
  // 展望台：がけの ふちから 下の 町が 見える
  {fenceLine(mp,22,-40,32,-40,0);fenceLine(mp,22,-40,22,-44,0);finishFences(mp,M(0xa07650));}
  mp.inter.push({x:28,z:-38.4,r:1.6,act:()=>say(['展望台から 下を ながめた……','はるか 下に、湯けむりの 上がる ユノハマシティが 見える。','その 向こうには 海が 広がっている。'])});
  // 北の 出口：がけくずれで 通れない
  entranceGate(mp,0,-78.4,0,'7ばんどうろ','オオアミシティ へ','タカネシティ','');
  const open7=F.badges&&F.badges.takane;
  if(!open7){const rk=M(0x8a7e6a);[[-1.6,-79.4,1.2],[1.2,-79.6,1.4],[0,-80.4,1.1]].forEach(([x,z,r])=>{const s=mk(new THREE.DodecahedronGeometry(r,0),rk,x,r*0.7,z,g);s.rotation.set(rnd(0,3),rnd(0,3),0);});mp.blocks.push([-3,3,-81,-78.8]);}
  else mp.triggers.push({r:[-1.8,1.8,-80,-79.6],go:()=>goMap('route7','south')});
  addNPC(mp,{style:'short',hair:0x3a2a1a,top:0xf0a030,topD:0xd08020,cap:0xf0d040,pants:0x3a3a4a},3.6,-76.4,Math.PI,open7?['フウカさんたちが がけくずれを かたづけて くれたんだ！','この 先の 7ばんどうろを ぬけると オオアミシティだよ。']:['この 先は オオアミシティへ 続く 道 なんだけど……','がけくずれで 今は 通れないんだ。ごめんね！'],null);
  addNPC(mp,{style:'bun',hair:0x78c8f0,top:0xf4f4f4,topD:0xd4d4d4,dress:true,pants:0xffd2a8},-4.4,-30,Math.PI/2,['タカネシティは 風の 町。いつも 風が ふいているの。','風車が 回っているのは、そのおかげよ。']);
  addNPC(mp,{style:'short',hair:0xdddddd,top:0x5a5a8a,topD:0x3a3a6a,beard:true,pants:0x4a4a3a},6,-62,0,['さいきん 空を 黒い 影が 飛ぶのを よく 見るんじゃ……','何か 悪い ことの 前ぶれで なければ よいが。']);
  addNPC(mp,{style:'short',hair:0x2a2a2a,top:0x40a070,topD:0x208050,pants:0x303030},4.4,-44,Math.PI/2,['ジムリーダーの フウカさんは、ひこうタイプの 使い手だよ。','いわや でんきの 技が よく効くって うわさだ！','ジムの 中は、風が ふいて 体が 流されるんだって。']);
  addNPC(mp,{style:'spiky',hair:0x2a1a12,top:0x78c8f0,topD:0x58a8d0,pants:0x3b3b5c,scale:0.8},-6,-8,0,['ひびきの どうくつを ぬけて きたの？ すごいね！']);
  yhSign(mp,-4,-4,0,'タカネシティ','風の 町',['看板に書いてある。','「タカネシティ」 山の 上の 風の 町']);
  yhItems(mp,[['tka',-31,-40,0,'hyperpotion',2],['tkb',31,-60,0,'ballultra',1]]);
  // 雲（遠くを 流れる）
  mp.clouds=[];for(let i=0;i<8;i++){const c=new THREE.Group();for(let k=0;k<3;k++)mk(SP(rnd(1.6,2.6),8,6),M(0xffffff,{transparent:true,opacity:0.8,flatShading:false}),k*2-2,0,rnd(-0.6,0.6),c,false);c.position.set(rnd(-60,60),rnd(14,20),rnd(-90,-10));g.add(c);mp.clouds.push(c);}
  const tp=[];for(let z=-2;z>-80;z-=2.5){tp.push([-32.4+rnd(-0.3,0.3),z]);tp.push([32.4+rnd(-0.3,0.3),z]);}for(let x=-31;x<=31;x+=2.4)if(Math.abs(x)>4.4){tp.push([x,-0.4]);tp.push([x,-79.4]);}
  const ft=tp.filter(([x,z])=>!inClear(mp,x,z)&&!onRoad(mp,x,z,1)&&!mp.blocks.some(b=>inR(b,x,z,0.8))&&!mp.circles.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r+0.8)).map(([x,z])=>[x,z,rnd(0.85,1.15)]);addForest(mp,ft,false);ft.forEach(([x,z,sc])=>mp.circles.push([x,z,0.7*sc]));
  mp.blocks.push([-35,-31.6,-81,1],[31.6,35,-81,1],[-35,-1.8,0.2,1.2],[1.8,35,0.2,1.2],[-35,-1.8,-81,-79.6],[1.8,35,-81,-79.6]);
  [[-2.8,-12],[2.8,-12],[-2.8,-40],[2.8,-40],[-2.8,-66],[2.8,-66]].forEach(([x,z])=>lampPost(mp,x,z));
  flowerBed(mp,[-8,-4,-46,-45],[0xffffff,0x78c8f0]);flowerBed(mp,[4,8,-30,-29],[0xffd84a,0xffffff]);
  addGrass(mp,[-31,31,-78,-2],3500);
  mp.triggers.push({r:[-1.8,1.8,0.2,0.6],go:()=>goMap('cave','north')});
  mp.spawns={south:[0,-1.8,Math.PI],center:CT.spawn,shop:SH.spawn,gym:GY.spawn,h1:H1.spawn,h2:H2.spawn,north:[0,-77.2,0]};
  mp.update=(dt,t)=>{mp.mills.forEach((h,i)=>h.rotation.z+=dt*(1.2+i*0.15));mp.clouds.forEach(c=>{c.position.x+=dt*1.5;if(c.position.x>70)c.position.x=-70;});};
  mp.camOff=[0,11,12];mp.song='town';return mp;}

function buildTakaneCenter(){return buildCenterFor({key:'takaneC',area:'タカネシティ',back:'takane',sp:'center',lines:['タカネジムは ひこうタイプ。いわや でんきの 技を 用意しよう。']});}
function buildTakaneShop(){return buildShopFor({area:'タカネシティ',back:'takane',sp:'shop',wall:0xf4fbff,lines2:['山の 上は 風が 強いから、帽子が 飛ばされないように ね。']});}
function buildTakaneH1(){return buildSimpleHouse({back:'takane',sp:'h1',area:'タカネシティ',wall:0xf6ead0,rug:0xb84a3a,kitchen:true,people:[
  {look:{style:'short',hair:0x5a3a1e,top:0x8a5a32,topD:0x6a3a1a,beard:true,pants:0x4a4a3a},talk:async()=>{const N='風車番の おじさん',F=G.flags;
    if(F.tkFly){await say(['ひこうの モンスターは、風を 読むのが うまいんじゃ。'],N);return;}
    const ps=G.team.find(m=>[MON[m.id].t,MON[m.id].t2].includes('flying'));
    if(!ps){await say(['わしは 風車の 番を しておる。','ひこうタイプの モンスターを 連れて きたら、風車の 上から 見つけた ものを あげよう。'],N);return;}
    await say(['おお、'+mName(ps)+'か！ いい つばさじゃ。','風車の 上に ひっかかっていた ものじゃ。持っていけ。'],N);F.tkFly=1;await hmGive('candy',1);}},
  {look:{style:'bun',hair:0x8a4a2a,top:0xf0d040,topD:0xd0b020,dress:true,pants:0xffd2a8},lines:['うちの 人、風車の 話に なると 止まらないのよ。']}]});}
function buildTakaneH2(){return buildSimpleHouse({back:'takane',sp:'h2',area:'タカネシティ',wall:0xeef0f6,rug:0x6a6a8a,people:[
  {look:{style:'short',hair:0x2a2a2a,top:0x3a3a48,topD:0x2a2a38,pants:0x2a2a30},lines:['オオアミシティは、黒い 塔の ある 大きな 町だよ。','あそこの 塔、さいきん あやしい 人たちが 出入りしてるって うわさだ。']},
  {look:{style:'spiky',hair:0x2a1a12,top:0x78c8f0,topD:0x58a8d0,scale:0.78},lines:['がけくずれ、早く なおると いいなあ。']}]});}

/* ---------- タカネジム：風の 床で 体が 流される。流れに 乗って 奥の フウカの 台へ ---------- */
function buildTakaneGym(){const mp=newMap();mp.interior=true;mp.battleVenue='gym';mp.area='タカネシティ';mp.bounds=[-8,8,-15,11];mp.sky=0x6aa8e0;const g=mp.g,F=G.flags;
  const tileT=tex(64,64,(c,w,h)=>{c.fillStyle='#d8ecfa';c.fillRect(0,0,w,h);c.strokeStyle='rgba(90,150,210,.35)';c.lineWidth=2;for(let i=0;i<=w;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke();}},4,6);
  const fl=mk(new THREE.PlaneGeometry(17,27),M(0xffffff,{map:tileT,flatShading:false}),0,0,-2,g,false);fl.rotation.x=-Math.PI/2;
  const wm=M(0x8ab8e0,{flatShading:false});mk(BX(17.4,3,0.4),wm,0,1.5,-15.6,g);mk(BX(0.4,3,27),wm,-8.6,1.5,-2,g);mk(BX(0.4,3,27),wm,8.6,1.5,-2,g);[[-4.8],[4.8]].forEach(([x])=>mk(BX(7.2,1,0.3),wm,x,0.5,11.6,g));
  const L=new THREE.PointLight(0xffffff,1.0,34,1.4);L.position.set(0,5,-2);g.add(L);
  // 風の 床：{r,d:[dx,dz]}。上に いると その向きへ 流される
  mp.winds=[{r:[-8,8,4,7],d:[1,0]},{r:[-8,8,-3,0],d:[-1,0]},{r:[-8,8,-10,-7],d:[1,0]}];
  const arrT=tex(64,64,(c,w,h)=>{c.fillStyle='rgba(120,200,255,.55)';c.fillRect(0,0,w,h);c.fillStyle='#ffffff';c.beginPath();c.moveTo(16,16);c.lineTo(44,32);c.lineTo(16,48);c.lineTo(24,32);c.closePath();c.fill();},1,1);
  mp.winds.forEach(wd=>{const t=arrT.clone();t.needsUpdate=true;const w=wd.r[1]-wd.r[0],d=wd.r[3]-wd.r[2];t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w/2*wd.d[0]||1,d/2);const m=M(0xffffff,{map:t,transparent:true,flatShading:false});const p=mk(new THREE.PlaneGeometry(w,d),m,(wd.r[0]+wd.r[1])/2,0.02,(wd.r[2]+wd.r[3])/2,g,false);p.rotation.x=-Math.PI/2;wd.t=t;});
  // 仕切り（すき間が 1つずつ。風に 流されると すき間を 通りすぎて しまう）
  const pw=M(0xffffff,{transparent:true,opacity:0.8});const wall=(r)=>{mp.blocks.push(r);mk(BX(r[1]-r[0],1.0,r[3]-r[2]),pw,(r[0]+r[1])/2,0.5,(r[2]+r[3])/2,g);};
  wall([-8,4.4,2,2.6]);wall([7,8,2,2.6]);wall([-8,-7,-5,-4.4]);wall([-4.4,8,-5,-4.4]);wall([-8,4.4,-12,-11.4]);wall([7,8,-12,-11.4]);
  mp.solids.push({r:[-3,3,-15,-13],top:0.5});mk(BX(6,0.5,2),M(0x5a8ab0),0,0.25,-14,g);
  const statue=(x)=>{const s=new THREE.Group();mk(BX(0.9,0.6,0.9),M(0x5a8ab0),0,0.3,0,s);mk(new THREE.ConeGeometry(0.4,0.9,3),M(0xffffff),0,1.05,0,s).rotation.x=Math.PI/2;s.position.set(x,0,9.6);g.add(s);mp.blocks.push([x-0.55,x+0.55,9.05,10.15]);};statue(-2.2);statue(2.2);
  mp.inter.push({x:2.2,z:10.5,fz:9.6,r:1,act:()=>say(F.badges&&F.badges.takane?['タカネジム','リーダー フウカ','勝った トレーナー： きみの 名前が 刻まれている！']:['タカネジム','リーダー フウカ','風と ともに 生きる トレーナー'])});
  addNPC(mp,{style:'short',hair:0x2a2a2a,top:0xf0f0f0,topD:0xd0d0d0,pants:0x3b3b5c},5.4,8.6,-Math.PI/2,['ようこそ タカネジムへ！','ここは ひこうタイプの ジム。いわや でんきの 技が よく効くよ！','風の 床に 乗ると、矢印の 向きへ 流される。うまく すき間を ねらおう！']);
  addTrainer(mp,'tg_kaito',-6,0.8,0,4);addTrainer(mp,'tg_aoi',6,-6,Math.PI,4);addTrainer(mp,'tg_haruto',-6,-13.4,-Math.PI/2,3);
  const fu=addTrainer(mp,'tg_fuuka',0,-14.2,0,0);fu.grp.position.y=0.5;fu.trainer.sight=0;
  mp.windAt=(x,z)=>mp.winds.find(w=>inR(w.r,x,z));
  mp.update=(dt,t)=>{mp.winds.forEach(w=>{w.t.offset.x-=dt*0.8;});if(G.mode!=='field')return;const p=player.grp.position,w=mp.windAt(p.x,p.z);if(!w)return;const nx=p.x+w.d[0]*dt*3.4,nz=p.z+w.d[1]*dt*3.4;if(walkable(nx,nz,player))p.set(nx,p.y,nz);};
  mp.triggers.push({r:[-1,1,10.8,12],go:()=>goMap('takane','gym')});mp.spawns={door:[0,9.9,Math.PI]};mp.camOff=[0,10,10];mp.song='gym';return mp;}
