// areas/mirai：4ばんどうろ（海の見える坂道）と ミライポート（ビル街の港町・ジム3 サトリ）、ミライの おか（寄り道）
// 道と町は1枚のマップ。南端 z=0 がセセラギシティの北の門。z=-62 が町の門。東は海（港）。
/* ミライタワーの 正面：広場・ならんだ 花だん・旗・大きな 看板の ついた 入口 */
function twGate(mp){const g=mp.g,X=-22,on=!!(G.flags.badges&&G.flags.badges.mirai);cityPave(mp,[-29.4,-14.2,-134.0,-120.4],'plaza');cityPave(mp,[X-1.9,X+1.9,-134.9,-120.2],'brick');
  pkPut(g,'twGate'+(on?1:0),K=>{/* 看板と ひさし */K.box(5.6,1.15,0.34,0,3.55,4.52,{k:'paint',c:0x1f4f8f,b:0.05});[4.17,2.93].forEach(y=>K.box(5.8,0.10,0.42,0,y,4.52,{k:'gold',c:0xe0b04a,b:0.02}));K.box(5.0,0.14,1.5,0,2.80,4.35,{k:'metal',c:0xe8ecf0,b:0.03});for(let i=0;i<9;i++)K.ball(0.055,-2.2+i*0.55,2.70,5.02,{k:'glow',c:on?0xffe6a0:0x8a8a80,lo:1});
    [-1,1].forEach(s=>{K.lathe([[0.26,0],[0.26,0.18],[0.17,0.26],[0.16,2.70],[0.24,2.80]],12,s*2.25,0,4.90,{k:'metal',c:0xe8ecf0,b:0});K.box(0.03,1.7,0.03,s*1.25,1.35,4.10,{k:'glow',c:on?0xffe2a8:0x6a6a66,b:0});});
    /* 開いた とびら と 中の 明かり */K.box(2.2,2.15,0.05,0,1.42,3.70,{k:on?'glow':'glass',c:on?0xffe9c0:0x3a4a5a,b:0});[-1,1].forEach(s=>K.box(0.08,2.2,0.12,s*1.12,1.42,3.76,{k:'metal',c:0x4a5a72,b:0.01}));if(!on){[-1,1].forEach(s=>K.bar([-s*1.0,0.6,3.86],[s*1.0,2.2,3.86],0.05,5,{k:'paint',c:0xf0c040}));}
    K.box(2.4,0.10,0.9,0,0.30,4.55,{k:'stone',c:0xb8b4a8,b:0.02});K.box(2.4,0.04,3.4,0,0.02,6.6,{k:'cloth',c:0xb8323a,b:0.01,j:0});
    /* 旗 */[-1,1].forEach(s=>[6.2,10.65,15.2].forEach((z,n)=>{K.lathe([[0.16,0],[0.16,0.10],[0.05,0.16],[0.045,3.5],[0.09,3.56],[0,3.66]],8,s*2.75,0,z,{k:'metal',c:0xe8ecf0,b:0});K.box(0.72,1.55,0.03,s*(2.75+0.42),2.55,z,{k:'cloth',c:n%2?0xe0b04a:0x2f6ab8,b:0});K.box(0.80,0.05,0.05,s*(2.75+0.42),3.36,z,{k:'metal',c:0xe8ecf0,b:0});K.lathe([[0.20,0],[0.20,0.01]],14,s*(2.75+0.42),2.6,z+0.02,{k:'paint',c:0xffffff,rx:Math.PI/2,b:0});}));},X,0,-139);
  dpPlate(g,'ミライタワー　展望台',X,3.55,-134.29,5.2,0.86,{bg:'#1f4f8f',ln:'#1f4f8f'});[-1,1].forEach(s=>[[-132.3,-129.1],[-127.5,-124.4]].forEach(([a,b],n)=>flowerBed(mp,[X+s*3.0-0.6,X+s*3.0+0.6,a,b],n?[0xffd050,0xffffff]:[0xf47a90,0xffffff])));mp.circles.push([X-2.75,-123.8,0.3],[X+2.75,-123.8,0.3],[X-2.25,-134.1,0.3],[X+2.25,-134.1,0.3]);
  if(on){const L=new THREE.PointLight(0xffe0a8,0.7,8,1.6);L.position.set(X,2.2,-133.4);g.add(L);}}
function miraiTower(mp,x,z,w,h,col){const g=mp.g,t=new THREE.Group();t.position.set(x,0,z);g.add(t);const wall=M(col,{roughness:0.7});
  pkPut(t,'mtw'+w+'_'+h+'_'+col,K=>spHighrise(K,w,h,col),0,0,0);mp.blocks.push([x-w/2-0.2,x+w/2+0.2,z-w/2-0.2,z+w/2+0.2]);return t;}

function buildMirai(view){const mp=newMap();mp.area='ミライポート';mp.bounds=[-34,34,-150,0.6];mp.natureCap=36;groundPlane(mp,76,160,0,-75);const g=mp.g,F=G.flags;
  const C=(ax,az,bx,bz,w)=>({a:[ax,az],b:[bx,bz],w}),E=(x,z,rx,rz)=>({e:[x,z,rx,rz]});
  const water=M(0x3a8ad8,{transparent:true,opacity:0.88,roughness:0.08,metalness:0.1,flatShading:false,emissive:0x0a3a80,emissiveIntensity:0.25});
  const rockM=M(0x8d8578),stoneM=M(0xb8b0a0),woodM=M(0x9a6e44),woodD=M(0x6b4422);
  mp.zones=[{r:[-34,34,-62,0.6],area:'4ばんどうろ'}];
  /* ---------- 海（東）：4ばんどうろの崖下と、町の港 ---------- */
  mp.water.push({r:[16,34,-26,9]},{r:[16,34,-62,-42]},{r:[30,34,-42,-26]},{r:[22,34,-142,-94]});
  [[25,-8.5,18,35],[25,-52,18,20],[32,-34,4,16],[28,-118,12,48]].forEach(([x,z,w,d])=>mk(BX(w,0.04,d),water,x,0.03,z,g,false));
  mp.sea=(X,Z)=>X>33.4||(X>16.2&&Z>0.3);mp.water.push({r:[33.9,60,-170,12]});/* 東は どこまでも 海（外の 山と 森を 作らない） */{const sea=mk(new THREE.PlaneGeometry(160,260),water,113.8,0.03,-75,g,false);sea.rotation.x=-Math.PI/2;}
  for(let z=-1;z>-62;z-=1.6){if(z<-26&&z>-42)continue;const r=mk(new THREE.DodecahedronGeometry(rnd(0.6,1.0),0),rockM,15.6+rnd(-0.3,0.3),0.3,z,g);r.scale.y=0.7;}
  /* ---------- 4ばんどうろ ---------- */
  mp.trails.push(C(0,0.6,0,-10,1.35),C(0,-10,-6,-22,1.35),C(-6,-22,2,-36,1.35),C(2,-36,-2,-50,1.35),C(-2,-50,0,-62,1.35),C(2,-34,20,-34,0.9));addTrails(mp);
  // 岬の灯台（入れない目じるし）
  spLight(mp,25,-34);
  fenceLine(mp,16.2,-26.4,16.2,-26.4,0);
  mp.tall.push(E(-18,-14,6,4),E(-20,-40,6,5),E(8,-16,3.6,3),E(9,-52,3.4,4),E(-12,-56,4,3));mp.deep.push({a:E(-25,-54,3,2.4),y:0});
  addTrainer(mp,'r4_emi',-5.6,-27,Math.PI/2,5);addTrainer(mp,'r4_shou',5.2,-44,-Math.PI/2,5);
  const sign=(x,z,ry,a,b,lines)=>{const s2=makeSign(a,b);s2.position.set(x,0,z);s2.rotation.y=ry;g.add(s2);mp.blocks.push([x-0.9,x+0.9,z-0.3,z+0.3]);mp.inter.push({x,z:z+0.6,fz:z,r:1.3,act:()=>say(lines)});};
  sign(3.4,-3.4,0,'4ばんどうろ','↑ミライポート',['看板に書いてある。','「4ばんどうろ」 ↑ミライポート','↓セセラギシティ']);
  sign(13.6,-32.4,0,'岬の 灯台','海が 見える',['看板に書いてある。','「岬の 灯台」','晴れた日には、ずっと 遠くの 島まで 見えるそうだ。']);
  mp.inter.push({x:21,z:-30.5,r:1.4,act:()=>say(['灯台の そばから 海を ながめた……','東の 水平線の 向こうに、小さな 島の 影が 見える。','風が 気持ちいい。'])});
  // あせる仮面の男（村の襲撃より前、1回だけ）
  if(!F.masked1&&!F.villageAttack){const mm=addNPC(mp,{model:'kamen',style:'spiky',hair:0x2a2a2a,hair2:0x3a3a3a,top:0x1a1a1e,topD:0x0e0e12,pants:0x1a1a1e,boot:0x111111,cap:0x111111},0,-16,Math.PI,null,(c,dt,t)=>{if(c.talking)return;c.grp.rotation.y=Math.PI+Math.sin(t*1.5)*0.9;});
    {const mask=mk(BX(0.34,0.16,0.08),M(0xf0f0f0),0,1.38,0.2,mm.inner,false);mask.name='mask';}/* 仮の仮面。3Dモデルが 読めたら 体ごと 差し替わる */mp.masked=mm;
    mp.triggers.push({r:[-6,6,-8.4,-6],go:()=>{if(!G.flags.masked1&&G.mapName==='mirai'&&mp.masked)miraiMasked(mp);}});}
  /* ---------- 落ちている どうぐ ---------- */
  const items=[['r4a',28.6,-30.4,0,'superpotion',2],['r4b',-27,-8,0,'ball',3],['r4c',-28,-50,0,'ballplus',2],['mpa',-31,-110,0,'hyperpotion',1],['mpb',8,-144,0,'revive',1]];
  items.forEach(([id,x,z,y,kind,n])=>{if(F.items[id])return;const b=makeBall();b.scale.setScalar(1.5);b.position.set(x,y+0.25,z);b.rotation.y=rnd(0,6);g.add(b);mp.inter.push({x,z,y,r:1.2,act:async()=>{if(F.items[id])return;F.items[id]=1;b.visible=false;sfx('get');G.bag[kind]=(G.bag[kind]||0)+n;updHud();await say([ITEMS[kind].n+'を '+n+'個 見つけた！']);}});});
  /* ---------- ミライポート ---------- */
  /* 街の 床：歩道は コンクリートの 板、車道は アスファルト（city.js） */cityGround(mp,{style:'conc',cut:[[33.7,80,-300,100],[16.4,80,0.6,100]],r:[[-30,33.6,-147.4,-62.2]],water:[[22,34,-142,-94]],roads:[{r:[-2,2,-146.8,-62.4],d:'z',open:'-+'},{r:[-30,33,-88,-84],d:'x'},{r:[-30,20.4,-120,-116],d:'x'}],treeStep:6.6,
    quay:[[22,-142,22,-94],[21.5,-94,33.6,-94],[21.5,-142,33.6,-142],[33.5,-94.5,33.5,-62],[33.5,-147.4,33.5,-141.5],[15.8,-62.1,33.6,-62.1]],quayGap:[[21,23,-132.4,-125.6]],
    parks:[{r:[-29.5,-25.8,-99.4,-90.6],t:[[-27.7,-97],[-27.7,-92.6]]},{r:[-29.5,-25.8,-112.4,-104.8],t:[[-27.7,-107.2]]},{r:[-10.2,-6.5,-99.4,-90.6],t:[[-8.4,-97],[-8.4,-92.8]]},{r:[-10.2,-6.5,-112.4,-104.8],t:[[-8.4,-108.6]]},{r:[-29.4,-17.2,-147,-144.4],t:[[-27.4,-145.7],[-19.4,-145.7]]}],
    trees:[[-20.4,-70.2],[-6.4,-69.6],[5.2,-69.4],[18.6,-69.6],[-20.2,-78.6],[-5.6,-78.8],[5.6,-79.4],[17.6,-80.6],[20.4,-91.4],[31.8,-91],[-15.8,-130.4],[-16.6,-143],[-6.6,-137.4],[-29,-134.6],[5.4,-139],[19.6,-142.6],[4.6,-111]],
    props:[['busstop',-13,-89.0,0],['crack',4.6,-73.6,0],['cbin',5.0,-76.4,0],['vend',7.0,-76.4,0],['cpost',-6.2,-73.4,0],['cphone',-5.6,-75.8,0],['adpil',-4.2,-93.4,0],['adpil',4.4,-124.4,0],['cclock',-18,-92.0,0],['cafe',16.0,-94.6,2.2],['clong',15.6,-90.4,0],['clong',3.6,-90.2,0],['clong',-22.6,-90.9,0],['clong',-3.9,-100.6,Math.PI/2],['clong',-3.9,-106.6,Math.PI/2],['clong',4.0,-103,Math.PI/2],['clong',4.0,-107.4,Math.PI/2],['cplant',14.8,-98.4],['cplant',-14.8,-69.6],['cplant',13.6,-69.8],['cbin',-24.0,-102.4,Math.PI/2],['cring',-28.0,-125.6],['cring',-15.6,-125.6],['cring',14.4,-124.6],['cring',-4.6,-132.8,0,0.9],['crack',-5.0,-122.4,0],['vend',-7.4,-122.0],['vend',-8.5,-122.0],['cphone',19.4,-117.6-3.6],['cbin',11.4,-121.8,0],['crates',20.2,-126.0,0.2],['crates',20.0,-133.6,0.9],['crates',20.3,-111.4,0.4],['barrel',19.0,-111.0],['cpost',2.95,-122.0],['clong',28.6,-89.6,0],['bike',18.4,-90.0,0.1]]});
  cityRing(mp,-18,-102,[[3.5,3.9,0x8f9aa8],[3.9,5.0,0xd8d0c0],[5.0,5.3,0xb8765a],[5.3,6.6,0xcfc6b4],[6.6,6.9,0x8f9aa8]]);
  entranceGate(mp,0,-62.4,0,'ミライポート','港の 町','4ばんどうろ','セセラギシティ へ');
  /* 街道との さかい：植えこみ */for(let x=-31.2;x<15;x+=3.0)if(Math.abs(x)>4.2)putProp(mp,'clong',x,-61.9,0,{free:1});mp.blocks.push([-35,-2,-62.6,-61.6],[2,16,-62.6,-61.6]);
  cityPave(mp,[-30,-6,-114.4,-90],'plaza');cityPave(mp,[9.2,21.4,-131,-120.2],'plaza');/* フェリー乗り場の 前の 広場 */cityPave(mp,[-30,-3.4,-68,-66.2],'brick');cityPave(mp,[3.4,20,-68,-66.2],'brick');
  cityCars(mp,[[26.4,-87.05,Math.PI/2,0xf0c040,1],[-22.8,-84.95,-Math.PI/2,0x5a8ac8,0],[14.6,-119.05,Math.PI/2,0xf4f2ec,2],[1.35,-108.6,Math.PI,0xf4f2ec,0],[-1.35,-73.6,0,0xd85a4a,0]]);
  // 建物
  const CT=townHouse(mp,{x:-12,z:-74,w:8,d:6,h:3.6,roof:0x3a8ad8,wall:0xf4f8ff,face:'s',label:'かいふくセンター',label2:'モンスターを 回復',go:()=>goMap('miraiC','door')});
  spCross(mp,-12,3.1,-70.9,0x3a8ad8);
  const SH=townHouse(mp,{x:11,z:-73.5,w:6,d:5,h:3.2,roof:0x8a5ad0,wall:0xf3efe6,face:'s',label:'どうぐや',label2:'ボール・くすり',go:()=>goMap('miraiS','door')});
  const GY=townHouse(mp,{x:12,z:-104,w:11,d:9,h:5,roof:0x6a3ab0,wall:0xe8e0f4,face:'s',label:'ミライジム',label2:'リーダー サトリ',go:()=>goMap('miraiG','door')});
  const TR=tradeHouse(mp,{x:6.3,z:-94.6,w:5.4,d:4.4,h:3,roof:0x4a9ad0,wall:0xf4fbff,go:()=>goMap('miraiT','door')});cityPave(mp,[5.3,7.3,-92.3,-88.3],'brick');
  const H1=townHouse(mp,{x:-11,z:-131,w:6,d:5,h:3.2,roof:0x3ab0a0,wall:0xf4f0e6,face:'s',go:()=>goMap('miraiH1','door')});
  const H2=townHouse(mp,{x:6.2,z:-131,w:6,d:5,h:3.2,roof:0xd08a3a,wall:0xfff4e0,face:'s',go:()=>goMap('miraiH2','door')});
[[11,13,-99.4,-88.3],[-12,-10,-128.4,-120.3],[5.2,7.2,-128.4,-120.3],[-13,-11,-70.9,-68],[10,12,-70.9,-68]].forEach(r=>cityPave(mp,r,'brick'));
  // ビル（入れない背景の建物）と高いビル
  [[-24.8,-76,0xe9e2d0,0],[26,-75.4,0xd6dee6,2]].forEach(([x,z,wall,ty])=>cityBuilding(mp,x,z,{wall,ty,apron:1.2}));
  dpExterior(mp);tvExterior(mp);/* 南西の ビル＝ミライ デパート */
  miraiTower(mp,-8,-144.4,6,26,0xd8dce4);miraiTower(mp,12,-145,5,20,0xe4ddd0);miraiTower(mp,27.4,-91,4.6,22,0xd0d8e8);
  // ミライタワー（町の シンボル）。正面は 南＝画面の 手前。大通りから 広場を まっすぐ 進むと 入口（2026-12-30 オーナー「入り口が横からで分かりにくい」）
  {const tw=new THREE.Group();tw.position.set(-22,0,-139);g.add(tw);const tm=M(0xe8eef4),rm=M(0x5a8ad0,{emissive:0x2a4a90,emissiveIntensity:0.4});
    spMiraiTower(tw);twGate(mp);mp.circles.push([-22,-139,4.4]);}
  sign(-17.6,-132.6,0,'ミライタワー','展望台は こちら',['看板に書いてある。','「ミライタワー」','高さ 38メートルの、ミライポートの シンボル。'+(F.badges&&F.badges.mirai?'展望台、新しく なって 公開中！':'展望台は ただいま 改装中。')]);
  sign(-4.6,-121.6,0,'← ミライタワー','この 道を 西へ',['看板に書いてある。','「← ミライタワー 展望台　この 道を 西へ まっすぐ」']);
  mp.triggers.push({r:[-23.3,-20.7,-134.9,-133.7],go:async()=>{if(!(G.flags.badges&&G.flags.badges.mirai)){await say(['入口に はり紙が ある。','「展望台は ただいま 改装中。もうすぐ 完成です！」']);return;}goMap('miraiTw','door');}});
  // 港：フェリー乗り場（まだ動いていない）・船・桟橋
  {const ft=townHouse(mp,{x:14,z:-134,w:8,d:6,h:3.4,roof:0x2a6ab0,wall:0xeef4f8,face:'s',label:'フェリー乗り場',label2:F.matsunagaTold?'カモガワシティ行き':'ただいま 運休中',go:async()=>{if(!G.flags.matsunagaTold){await say(['フェリー乗り場の とびらには はり紙が ある。','「ただいま 運休中。再開まで しばらく お待ちください」']);return;}
      if(!await fsTatsuya3(G.map))return;await say(['船長「おお、マツナガから 話は 聞いとるぞ。','カモガワシティ行きの フェリー、乗っていくかい？」']);const i=await choose(['乗る','やめておく']);if(i!==0){kfEnd();return;}sfx('sel');goMap('kamogawa','dock');}});mp._ferry=ft.spawn;
    mp.solids.push({r:[22,30,-131,-127],top:0.35});spPlanks(g,[22,30,-131,-127],0.36);
    const ship=(x,z,s,col)=>spShip(mp,x,z,s,col);
    ship(29.6,-112,1.1,0x2a4a8a);ship(30.6,-137,0.8,0xe8e8e8);}
  // 公園と噴水（ハトがいる）
  spFountain(mp,-18,-102);
  mp.pigeons=[];for(let i=0;i<7;i++){const pg=new THREE.Group();thPigeon(pg);const a=rnd(0,6.28),r=rnd(3.2,5);pg.position.set(-18+Math.cos(a)*r,0,-102+Math.sin(a)*r);pg.rotation.y=rnd(0,6);g.add(pg);mp.pigeons.push({g:pg,x0:pg.position.x,z0:pg.position.z,fly:0});}
  bench(mp,-24.4,-96,Math.PI/2);bench(mp,-24.4,-108,Math.PI/2);bench(mp,-11.6,-96,-Math.PI/2);bench(mp,-11.6,-108,-Math.PI/2);
  [-96.5,-101,-106].forEach(z=>bench(mp,20.6,z,Math.PI/2));flowerBed(mp,[-29,-26,-114,-113],[0xd84a8a,0xffffff,0xb06ad8]);flowerBed(mp,[-10,-7,-114,-113],[0xffffff,0xd84a8a]);
  [[-2.8,-64],[2.8,-64],[-2.8,-82],[2.8,-82],[-2.8,-90],[2.8,-90],[-2.8,-114],[2.8,-114],[-2.8,-122],[2.8,-122],[-20,-82.9],[16,-82.9],[-20,-89.1],[24,-82.9],[16,-114.8],[-12,-115.2],[20.6,-104],[20.6,-137.6]].forEach(([x,z])=>lampPost(mp,x,z));
  // 町の出口：西＝ミライの おか、北＝5ばんどうろ
  entranceGate(mp,-33.4,-102,-Math.PI/2,'ミライの おか','星の 見える 丘','ミライポート','');paveRect(mp,[-34,-30,-104,-100],'#c8c4bc');
  mp.triggers.push({r:[-34,-33.6,-104,-100],go:()=>goMap('miraiHill','east')});
  entranceGate(mp,0,-148.4,0,'5ばんどうろ','この先','ミライポート','');
  mp.triggers.push({r:[-1.8,1.8,-150,-149.6],go:()=>goMap('route5','south')});
  // 町の人
  addNPC(mp,{style:'short',hair:0xdddddd,top:0x3a6a9a,topD:0x2a4a7a,beard:true,pants:0x4a4a3a},4.2,-66.6,-Math.PI/2,['ミライポートは 船の 町。いろんな ところへ 船が 出る。','いつか 遠くの 島へも 行けるように なるじゃろう。']);
  addNPC(mp,{style:'spiky',hair:0x2a1a12,top:0x4ab0e0,topD:0x2a90c0,pants:0x3b3b5c},-4.4,-128,Math.PI/2,F.badges&&F.badges.mirai?['ミライタワーの 展望台、ついに 完成したんだ！','まる 一周、海も 山も 見わたせる。ぜったい のぼった ほうが いいよ！']:['あの 高い 塔が ミライタワーさ。','この 町の シンボルなんだ。']);
  addNPC(mp,{style:'bun',hair:0xd89a5a,top:0xe86a8a,topD:0xc84a6a,dress:true,pants:0xffd2a8},-22.6,-98.2,Math.PI,['この 公園は、町の 人たちの お気に入りなの。']);
  addNPC(mp,{style:'short',hair:0xaaaaaa,top:0x6a5a3a,topD:0x4a3a2a,beard:true,pants:0x4a4a3a},-24.4,-110,Math.PI/2,['ベンチで ハトを ながめるのが、わしの 日課じゃ。','ハトに 近づくと、逃げてしまうがの。']);
  addNPC(mp,{style:'short',hair:0x2a2a2a,top:0x5a8ad0,topD:0x3a6ab0,pants:0x3b3b5c},9.6,-90.4,0,['ジムの リーダー、サトリさんは 未来が 見えるらしいよ。','ジムの 中は、光る パネルで ワープするんだって。']);
  addNPC(mp,{style:'bun',hair:0x3a2a1a,top:0x5ac0a0,topD:0x3aa080,dress:true,pants:0xffd2a8},18,-123.6,Math.PI,['フェリーが 動けば、海の 底の 町にも 行けるって ほんと？']);
  /* ---------- 木・草 ---------- */
  const tp=[];for(let z=-1;z>-62;z-=2.3)tp.push([-31.6+rnd(-0.3,0.3),z]);for(let z=-63;z>-150;z-=2.6){if(z<-98&&z>-106)continue;tp.push([-32+rnd(-0.3,0.3),z]);}
  for(let x=-31;x<=20;x+=2.4)if(Math.abs(x)>4.4)tp.push([x,-61+rnd(-0.4,0.4)]);for(let x=-31;x<=20;x+=2.6)if(Math.abs(x)>4.4)tp.push([x,-149+rnd(-0.3,0.3)]);
  [[-24,-4],[-14,-28],[-26,-30],[-10,-44],[8,-4],[10,-26],[-27,-62+-0],[18,-92],[-6,-92],[-6,-112]].forEach(q=>tp.push(q));
  const ft=tp.filter(([x,z])=>!inClear(mp,x,z)&&!inWaterM(mp,x,z,1.2)&&!onRoad(mp,x,z,1)&&!mp.blocks.some(b=>inR(b,x,z,0.8))).map(([x,z])=>[x,z,rnd(0.85,1.15)]);addForest(mp,ft,false);ft.forEach(([x,z,sc])=>mp.circles.push([x,z,0.7*sc]));
  mp.blocks.push([-35,-32.8,-151,-104],[-35,-32.8,-100,1],[33.6,35,-151,1],[-35,-1.8,-151,-149.6],[1.8,35,-151,-149.6]);
  addTall(mp,null,18);addDeep(mp);
  makeFlowers(g,240,[-31,15,-60,-1],(x,z)=>!onRoad(mp,x,z,0.3)&&!blockedPt(mp,x,z,0.5)&&!mp.tall.some(a=>inA(a,x,z,0.3)));
  addGrass(mp,[-32,16,-61,0],6000);addGrass(mp,[-32.8,-30.2,-148,-63],420);
  mp.triggers.push({r:[-1.8,1.8,0.2,0.6],go:()=>goMap('seseragi','north')});
  mp.spawns={depart:[-24.8,-69.4,0],tv:[26,-68.5,0],tower:[-22,-131.6,0],south:[0,-1.6,Math.PI],gate:[0,-58.6,Math.PI],center:CT.spawn,shop:SH.spawn,gym:GY.spawn,h1:H1.spawn,h2:H2.spawn,trade:TR.spawn,hill:[-31.6,-102,Math.PI/2],north:[0,-147.6,0],ferry:mp._ferry};
  mp.update=(dt,t)=>{if(mp.dpTick)mp.dpTick(t);const p=player.grp.position;mp.pigeons.forEach(o=>{const d=Math.hypot(p.x-o.g.position.x,p.z-o.g.position.z);if(d<2.2&&o.fly<=0)o.fly=3.5;
      if(o.fly>0){o.fly-=dt;const k=o.fly>1.2?1:o.fly/1.2;o.g.position.y=Math.min(4,o.g.position.y+dt*3*k)*(o.fly<0.4?o.fly/0.4:1);o.g.position.x+=Math.sin(o.g.rotation.y)*dt*2*k;o.g.position.z+=Math.cos(o.g.rotation.y)*dt*2*k;if(o.fly<=0){o.g.position.set(o.x0,0,o.z0);}}
      else{o.g.position.y=0;o.g.rotation.y+=Math.sin(t*2+o.x0)*dt;}});if(G.mode==='field')bgm(mp.song);};
  Object.defineProperty(mp,'song',{get(){return areaAt(mp,player.grp.position.x,player.grp.position.z)==='4ばんどうろ'?'routeSea':'mirai';},configurable:true});
  mp.camOff=[0,11,12];/* モノレール・クジラ・クレーンなど（2026-12-31 未来の 港町）は mirai_city.js */mrCity(mp,view==='view');{const u=mp.update;mp.update=(dt,t)=>{u(dt,t);twTick(mp);mrGateEv(mp);};}return mp;}

/* ---------- イベント：あせる仮面の男 ---------- */
async function miraiMasked(mp){const mm=mp.masked,N='？？？';G.mode='trans';inp.keys.clear();inp.jx=inp.jz=0;player.st.v=[0,0];mm.talking=true;bgm('shadow');
  await say(['……まずい、まずいぞ……','「あの方」の 計画が 動きだしたら……じいさんが……','……くそっ、どうすれば……'],N);
  const ex=exclaim(mm);sfx('enc');mm.grp.rotation.y=0;await wait(700);mm.grp.remove(ex);
  await say(['！！','……なに 見てんだよ！'],N);G.flags.masked1=1;
  const p=player.grp.position;await walkTo(mm,p.x+1.4,p.z-0.6,6);await walkTo(mm,p.x+1.4,1.5,6);mm.grp.visible=false;mp.npcs=mp.npcs.filter(n=>n!==mm);mp.masked=null;
  await say(['……今の 黒い服の 人、なんだったんだろう。','仮面を つけていた……']);G.mode='field';}

function buildMiraiCenter(){return buildCenterFor({key:'miraiC',area:'ミライポート',back:'mirai',sp:'center',lines:['西の ミライの おかには、エスパータイプが すんでいるんだ。','エスパーには、でんきや ひこうの 技が よく効くよ。']});}
/* どうぐや：ジムに 勝つと「かんいボート」が 買える。お金が 足りないときも、つまない ように ゆずってくれる */
function buildMiraiShop(){const B=!!(G.flags.badges&&G.flags.badges.mirai),N='どうぐやの 店員',P=ITEMS.boat.price;const mp=buildShopFor({area:'ミライポート',back:'mirai',sp:'shop',wall:0xf2eefa,lines2:B?(boatHas()?['かんいボート、すてき！ 水の 上は 風が 気持ちいい でしょう？','海だけじゃ なくて、湖や 入り江からも 出られるのよ。']:['かんいボートが あれば、5ばんどうろの 海を こいで わたれるのよ。']):['エスパーの ジムに 挑むなら、くすりを 多めに 買っておこう。','あの だいだい色の ボート？ ジムの バッジを 持った 人にだけ 売って くれるんですって。'],
    talk:async()=>{if(!B||boatHas())return false;await say(['いらっしゃいませ！ おや、それは ミライバッジ！','それなら「かんいボート」を お売り できますよ。5ばんどうろの 海を、自分で こいで わたれます。','お値段は '+P.toLocaleString()+'円です。'],N);
      if(G.money>=P){const c=await choose(['ボートを 買う','ほかの 物を 見る']);if(c!==0)return false;G.money-=P;}
      else{await say(['……おや、おかねが 少し 足りない ようですね。','サトリさんに 勝った お祝いです。いま お持ちの ぶん だけで、おゆずり しましょう！'],N);const c=await choose(['ゆずって もらう（'+G.money.toLocaleString()+'円）','ほかの 物を 見る']);if(c!==0)return false;G.money=0;}
      G.bag.boat=1;sfx('get');updHud();await say(['かんいボートを 手に入れた！']);await say(['乗り場は、だいだい色の 浮き輪が 目じるしです。','板の 先で A ボタンを おすと、乗ったり おりたり できますよ。','5ばんどうろの ほかにも、湖や 入り江に 乗り場が あるそうです。どうぞ、よい 船旅を！'],N);if(mp.boatShow)mp.boatShow.visible=false;return true;}});
  /* 店の 品物：かべに 立てかけた ボート */if(!boatHas()){const b=new THREE.Group();boatMesh(b,0xf07a26,0x2f4a7a,true);b.position.set(3.5,1.18,1.5);b.rotation.set(-1.32,-Math.PI/2,0,'YXZ');mp.g.add(b);mp.boatShow=b;mp.blocks.push([3.0,4.6,0.7,2.3]);mp.inter.push({x:3.1,z:1.5,fz:1.5,r:1.2,act:()=>say(['だいだい色の ゴムボートが 立てかけて ある。',B?'「かんいボート 特別な お客さま 専用」と 書いてある。':'「かんいボート ミライバッジを お持ちの 方に」と 書いてある。'])});}return mp;}
/* ---------- 民家1：占いの家（エスパーの モンスターを 見せると ごほうび） ---------- */
function buildMiraiH1(){return buildSimpleHouse({back:'mirai',sp:'h1',area:'ミライポート',wall:0xf0eafa,rug:0x7a5ab0,people:[
  {look:{style:'bun',hair:0x6a4a9a,top:0x5a3a8a,topD:0x3a2a6a,dress:true,pants:0xffd2a8},talk:async()=>{const N='占い師の おばば';const F=G.flags;
    if(F.mpFortune){await say(['あんたの 未来には、大きな 試練が 見える……','でも 心配は いらんよ。仲間が いっしょなら、きっと 越えられる。'],N);return;}
    const ps=G.team.find(m=>[MON[m.id].t,MON[m.id].t2].includes('psychic'));
    if(!ps){await say(['ほっほ……わしは 占い師じゃ。','エスパーの モンスターを 連れて おいで。','その 子の 力を 借りれば、あんたの 未来を 占って あげられるよ。'],N);return;}
    await say(['おお、'+mName(ps)+'を 連れて きたね。','どれどれ……むむむ……','……見えた。あんたは 遠くで、大切な 人と また 会うことに なる。','占いの お代は いらんよ。かわりに これを 持っていき。'],N);F.mpFortune=1;await hmGive('ballultra',2);}},
  {look:{style:'spiky',hair:0x2a1a12,top:0x4ab0e0,topD:0x2a90c0,scale:0.78},lines:['おばあちゃんの 占い、よく 当たるんだよ！','ミライの おかの ユメミや ポワンは エスパーなんだ。']}]});}
/* ---------- 民家2：船乗りの家 ---------- */
function buildMiraiH2(){return buildSimpleHouse({back:'mirai',sp:'h2',area:'ミライポート',wall:0xeef4fb,rug:0x2a6ab0,kitchen:true,people:[
  {look:{style:'short',hair:0x3a2a1a,top:0xffffff,topD:0xdddddd,cap:0x2a4a8a,beard:true,pants:0x2a2a4a},lines:['わしは フェリーの 船長じゃ。','いまは 船の 点検中で、しばらく 動かせんのじゃよ。','海の 底の 町……カモガワシティへも、いつか 連れていって やろう。']},
  {look:{style:'bun',hair:0x8a4a2a,top:0xe86a8a,topD:0xc85070,dress:true,pants:0xffd2a8},lines:['うちの 人、海の 話に なると 止まらないの。']}]});}

/* ---------- ミライジム：光るパネルで ワープ ---------- */
// 部屋：A（入口）→ B（ナナ）→ E（レン）→ D（サトリ）。C（ルイ）は行き止まり。パネルの上に乗ると ワープ
function buildMiraiGym(){const mp=newMap();mp.interior=true;mp.battleVenue='gym';mp.area='ミライポート';mp.bounds=[-7,7,-13,11];const g=mp.g,F=G.flags;
  const tileT=tex(64,64,(c,w,h)=>{c.fillStyle='#2a2440';c.fillRect(0,0,w,h);c.strokeStyle='rgba(160,120,255,.35)';c.lineWidth=2;for(let i=0;i<=w;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke();}},4,6);
  const fl=mk(new THREE.PlaneGeometry(15,25),M(0xffffff,{map:tileT,flatShading:false}),0,0,-1,g,false);fl.rotation.x=-Math.PI/2;
  const wm=M(0x4a3a7a,{flatShading:false});mk(BX(15.4,3,0.4),wm,0,1.5,-13.6,g);mk(BX(0.4,3,25),wm,-7.6,1.5,-1,g);mk(BX(0.4,3,25),wm,7.6,1.5,-1,g);[[-4.3],[4.3]].forEach(([x])=>mk(BX(6.2,1,0.3),wm,x,0.5,11.6,g));
  const L=new THREE.PointLight(0xd0c0ff,1.0,30,1.4);L.position.set(0,4,0);g.add(L);
  // 仕切りの壁（低いけれど通れない）
  const pw=M(0x6a5aa0,{transparent:true,opacity:0.85});const wall=(r)=>{mp.blocks.push(r);mk(BX(r[1]-r[0],1.2,r[3]-r[2]),pw,(r[0]+r[1])/2,0.6,(r[2]+r[3])/2,g);};
  wall([-7,7,3.5,4]);wall([-0.25,0.25,-13,3.5]);wall([-7,7,-4.5,-4]);
  // パネル：{x,z,to:[x,z]}
  const P=[{x:-3,z:6.6,to:[-3.6,0.4]},{x:3,z:6.6,to:[3.6,0.4]},{x:-5.6,z:1.6,to:[-3,8.6]},{x:-2,z:-2.6,to:[-3.6,-8]},{x:5.6,z:-2.6,to:[3,8.6]},{x:-2,z:-11.2,to:[3.6,-6.8]},{x:-5.6,z:-6.2,to:[-3.6,0.4]},{x:6,z:-6.2,to:[0,8.8]}];
  const panM=M(0xc0a0ff,{emissive:0x8a60ff,emissiveIntensity:0.9,transparent:true,opacity:0.9,flatShading:false});mp.panels=[];
  P.forEach(q=>{const m=mk(CY(0.75,0.75,0.06,20),panM,q.x,0.04,q.z,g,false);const ring=mk(new THREE.TorusGeometry(0.7,0.05,6,24),M(0xffffff,{emissive:0xc0a0ff,emissiveIntensity:1}),q.x,0.08,q.z,g,false);ring.rotation.x=Math.PI/2;q.m=m;mp.panels.push(q);
    mp.triggers.push({r:[q.x-0.55,q.x+0.55,q.z-0.55,q.z+0.55],panel:q,go:async()=>{G.mode='trans';sfx('reveal');await fade(1);player.grp.position.set(q.to[0],0,q.to[1]);player.st.y=null;player.st.v=[0,0];if(typeof camT!=='undefined')camT.set(q.to[0],0,q.to[1]);G.lastTrig=mp.triggers.map(t=>inR(t.r,q.to[0],q.to[1]));await fade(0);G.mode='field';}});});
  // 奥の台
  mp.solids.push({r:[1.6,6.6,-13,-9.6],top:0.5});mk(BX(5,0.5,3.4),M(0x5a4a8a),4.1,0.25,-11.3,g);
  const statue=(x)=>{spGymStatue(mp,x,9.6,0x6a5aa0,'gem',0xc0a0ff);};statue(-2.2);statue(2.2);
  mp.inter.push({x:2.2,z:10.5,fz:9.6,r:1,act:()=>say(F.badges&&F.badges.mirai?['ミライジム','リーダー サトリ','勝った トレーナー： きみの 名前が 刻まれている！']:['ミライジム','リーダー サトリ','未来を 見通す 心の トレーナー'])});
  addNPC(mp,{style:'short',hair:0x2a2a2a,top:0xf0f0f0,topD:0xd0d0d0,pants:0x3b3b5c},4.4,8.6,-Math.PI/2,gymGuide('mg_satori',['ようこそ ミライジムへ！','ここは エスパータイプの ジム。でんきや ひこうの 技が よく効くよ！','光る パネルに 乗ると、ワープ するんだ。']));
  addTrainer(mp,'mg_nana',-5.4,-1.6,Math.PI/2,4);addTrainer(mp,'mg_rui',5.2,1.4,-Math.PI/2,4);addTrainer(mp,'mg_ren',-5,-10.6,Math.PI/2,4.5);
  const st=addTrainer(mp,'mg_satori',4.2,-11.6,0,0);st.grp.position.y=0.5;st.trainer.sight=0;
  mp.triggers.push({r:[-1,1,10.8,12],go:()=>goMap('mirai','gym')});mp.spawns={door:[0,9.9,Math.PI]};mp.camOff=[0,10,10];mp.song='gym';
  mp.update=(dt,t)=>{panM.emissiveIntensity=0.7+Math.sin(t*3)*0.25;};return mp;}

/* ---------- ミライの おか（寄り道）：段々の丘と、てっぺんの 星の石 ---------- */
function buildMiraiHill(){const mp=newMap();mp.area='ミライの おか';mp.deepArea='ミライの おか';mp.bounds=[-30,30,-72,2];mp.natureCap=30;groundPlane(mp,66,80,0,-35);const g=mp.g,F=G.flags;
  const C=(ax,az,bx,bz,w)=>({a:[ax,az],b:[bx,bz],w}),E=(x,z,rx,rz)=>({e:[x,z,rx,rz]});
  const rockT=rockMap('#8a7e6a',2,1),rockM=M(0xffffff,{map:rockT}),stoneM=M(0x9a958a);
  const grassTop=tex(32,32,(gg,w,h)=>noise(gg,w,h,'#5aa63e',['#6ab84a','#4f9636']),1,1);const capM=(w,h)=>{const t=grassClone();t.needsUpdate=true;t.repeat.set(w/4,h/4);return M(0xffffff,{map:t,flatShading:false});};
  const box=(r,top)=>{mp.solids.push({r,top});mk(BX(r[1]-r[0],top,r[3]-r[2]),rockM,(r[0]+r[1])/2,top/2,(r[2]+r[3])/2,g);const c=mk(new THREE.PlaneGeometry(r[1]-r[0],r[3]-r[2]),capM(r[1]-r[0],r[3]-r[2]),(r[0]+r[1])/2,top+0.01,(r[2]+r[3])/2,g,false);c.rotation.x=-Math.PI/2;};
  // 道：東の入口から西へ、丘のふもとを回って北へ
  mp.trails.push(C(29,-40,14,-40,1.3),C(14,-40,4,-30,1.3),C(4,-30,-10,-34,1.3),C(-10,-34,-14,-50,1.2));addTrails(mp);
  // 段々の丘（3段）：てっぺんに 星の石の輪と 天文台
  const T1=[-24,8,-66,-44],T2=[-20,4,-64,-48],T3=[-14,-2,-62,-50];box(T1,1.2);box(T2,2.4);box(T3,3.6);
  for(let i=0;i<4;i++){const t=(i+1)*0.3;mp.solids.push({r:[-15.5,-12.5,-44+0.5*(3-i)-0.02+0.0,-43.5+0.5*(3-i)+0.02],top:t});mk(BX(3,t,0.5),stoneM,-14,t/2,-43.75+0.5*(3-i),g);}
  for(let i=0;i<4;i++){const t=1.2+(i+1)*0.3;mp.solids.push({r:[4+0.5*(3-i)-0.02,4.5+0.5*(3-i)+0.02,-58,-55],top:t});mk(BX(0.5,t,3),stoneM,4.25+0.5*(3-i),t/2,-56.5,g);}
  mp.ladders.push({r:[-8.6,-7.4,-49.6,-48.8],dir:[0,-1],top:3.6});thLadder(g,-8,-49.9,2.4,3.9,0);
  // 天文台（入れない）
  {const ob=new THREE.Group();spObserv(ob);ob.position.set(-19,1.2,-56);g.add(ob);mp.circles.push([-19,-56,2.9]);}
  // 星の石：てっぺんの5つの石に ふれると光る。ぜんぶ光ると……
  mp.stones=[];const cx=-8,cz=-56,R=3.6;
  for(let i=0;i<5;i++){const a=-Math.PI/2+i/5*Math.PI*2,x=cx+Math.cos(a)*R,z=cz+Math.sin(a)*R;const sm=M(0x9aa0b8,{emissive:0x5a60c0,emissiveIntensity:0});const s=mk(BX(0.7,1.6,0.5),sm,x,3.6+0.8,z,g);s.rotation.y=-a;mp.circles.push([x,z,0.45]);const rec={x,z,m:sm,i};mp.stones.push(rec);
    mp.inter.push({x,z,y:3.6,r:1.3,act:async()=>{if(F.hillStar){await say(['石が しずかに 光っている。']);return;}mp.lit=mp.lit||[];if(mp.lit.includes(i)){await say(['この 石は もう 光っている。']);return;}
      const exp=mp.lit.length;if(i!==exp){mp.lit=[];mp.stones.forEach(q=>q.m.emissiveIntensity=0);sfx('bump');await say(['石に ふれると……ほかの 石の 光が 消えてしまった。','（順番が あるのかも しれない……）']);return;}
      mp.lit.push(i);sm.emissiveIntensity=0.9;sfx('sel');if(mp.lit.length<5){await say(['石が ぼんやりと 光った。']);return;}
      F.hillStar=1;sfx('reveal');await say(['5つの 石が いっせいに 光り、まん中に 星が 落ちてきた！']);await hmGive('candy',1);await say(['星の かけらは、ふしぎな キャンディに 変わった……']);}});}
  if(F.hillStar)mp.stones.forEach(q=>q.m.emissiveIntensity=0.9);
  mp.inter.push({x:cx,z:cz,y:3.6,r:1.2,act:()=>say(['輪の まん中に、古い 文字が ほられている。','「星は 北から 生まれ、みぎへ めぐる」'])});
  // 答え：北の石（i=0）から 時計回り（上から見て右回り）に 0→1→2→3→4
  // トレーナー・人
  addTrainer(mp,'mh_miko',-10.4,-52.4,Math.PI,4);addTrainer(mp,'mh_haru',10,-36,-Math.PI/2,5);
  addNPC(mp,{style:'short',hair:0xdddddd,top:0x5a5a8a,topD:0x3a3a6a,beard:true,pants:0x4a4a3a},20,-42.6,Math.PI,['この 丘の 草むらには、エスパータイプが すんでおる。','エスパーには、でんきや ひこうの 技が よく効くぞ。']);
  addNPC(mp,{style:'bun',hair:0x3a2a1a,top:0xffd84a,topD:0xe0b830,dress:true,pants:0xffd2a8},-2,-46,Math.PI,['丘の てっぺんの 石、夜に なると 光るって うわさよ。','天文台の 博士は、「星は 北から」が 口ぐせなの。']);
  const sign=(x,z,ry,a,b,lines)=>{const s2=makeSign(a,b);s2.position.set(x,0,z);s2.rotation.y=ry;g.add(s2);mp.blocks.push([x-0.9,x+0.9,z-0.3,z+0.3]);mp.inter.push({x,z:z+0.6,fz:z,r:1.3,act:()=>say(lines)});};
  sign(22,-37.6,0,'ミライの おか','星の 見える 丘',['看板に書いてある。','「ミライの おか」','丘の てっぺんには、古い 石の 輪と 天文台が あります。']);
  // どうぐ
  [['mha',-22,-46,1.2,'superpotion',2],['mhb',6,-60,1.2,'ballplus',3],['mhc',-25,-10,0,'potion',3]].forEach(([id,x,z,y,kind,n])=>{if(F.items[id])return;const b=makeBall();b.scale.setScalar(1.5);b.position.set(x,y+0.25,z);g.add(b);mp.inter.push({x,z,y,r:1.2,act:async()=>{if(F.items[id])return;F.items[id]=1;b.visible=false;sfx('get');G.bag[kind]=(G.bag[kind]||0)+n;updHud();await say([ITEMS[kind].n+'を '+n+'個 見つけた！']);}});});
  mp.tall.push(E(-14,-14,8,5),E(10,-14,7,4),E(20,-56,6,5),E(-26,-30,3,6));mp.deep.push({a:E(-4,-58,2.6,2),y:3.6});
  const border=[];for(let z=0;z>-72;z-=2.3){border.push([-28.5+rnd(-0.3,0.3),z,rnd(0.95,1.2)]);if(z>-38||z<-42)border.push([28.5+rnd(-0.3,0.3),z,rnd(0.95,1.2)]);}for(let x=-28;x<=28;x+=2.3){border.push([x,1+rnd(-0.3,0.3),rnd(0.95,1.2)]);border.push([x,-70.5+rnd(-0.3,0.3),rnd(0.95,1.2)]);}
  addForest(mp,border,false);mp.blocks.push([-31,-27.6,-73,3],[27.6,31,-73,-42.2],[27.6,31,-37.8,3],[-31,31,0.4,3],[-31,31,-73,-69.6]);
  const inner=[[-24,-24],[16,-24],[-4,-12],[24,-10],[-20,-4],[6,-4]].map(([x,z])=>[x,z,rnd(0.9,1.2)]);addForest(mp,inner,true);
  addTall(mp,null,16);addDeep(mp);makeFlowers(g,300,[-27,27,-69,-1],(x,z)=>!onTrail(mp,x,z,0.3)&&!blockedPt(mp,x,z,0.5)&&!mp.tall.some(a=>inA(a,x,z,0.3))&&!mp.solids.some(q=>q.r&&inR(q.r,x,z,0.3)));
  addGrass(mp,[-27,27,-69,-1],7000);
  entranceGate(mp,28.4,-40,Math.PI/2,'ミライポート','港の 町','ミライの おか','星の 見える 丘');
  mp.triggers.push({r:[29.6,30,-42,-38],go:()=>goMap('mirai','hill')});mp.spawns={east:[27.4,-40,-Math.PI/2]};
  mp.camOff=[0,11,12];mp.song='route';return mp;}
