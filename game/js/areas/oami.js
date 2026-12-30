// areas/oami：7ばんどうろ（湖の 道）→ オオアミシティ（道の 集まる 大きな 町・ブラックタワー・ジム6 シラサト）
/* ---------- 7ばんどうろ：がけくずれの あとを ぬけ、湖の 橋を わたる ---------- */
function buildRoute7(){const mp=newMap();mp.area='7ばんどうろ';mp.bounds=[-30,30,-96,0.6];mp.natureCap=30;groundPlane(mp,64,100,0,-48);const g=mp.g,F=G.flags;
  const C=(ax,az,bx,bz,w)=>({a:[ax,az],b:[bx,bz],w}),E=(x,z,rx,rz)=>({e:[x,z,rx,rz]});
  mp.water.push({e:[0,-46,18,8]});{const lk=mk(CY(1,1,0.04,32),yhWaterM(),0,0.03,-46,g,false);lk.scale.set(18,1,8);}
  /* 湖の 西の 川：かんいボートで「かすみ水路」へ */mp.water.push({r:[-30,-15,-48.4,-43.6]});mk(BX(31,0.04,4.8),yhWaterM(),-30.5,0.035,-46,g,false);mp.sea=(X,Z)=>X<-29.4&&Math.abs(Z+46)<3.4;mp.boat=[{e:[0,-46,18,8]},[-31,-14,-48.4,-43.6]];mp.boatArea='かすみ水路';boatDock(mp,{x:-7,z:-38.0,d:'n',len:2.0,sign:['ボート乗り場','西：かすみ水路',-10.2,-36.6],lines:['看板に書いてある。','「湖の ボート乗り場」 西の 川は「かすみ水路」へ 続いています。','霧が 深いので ご注意を。かんいボートは、ミライポートの どうぐやへ。']});
  yhDeck(mp,[-1.4,1.4,-55,-37]);
  mp.trails.push(C(0,0.6,0,-37,1.35),C(0,-55,0,-96,1.35));addTrails(mp);
  // がけくずれの あと（よけられた 岩）
  const rk=M(0x8a7e6a);[[-4,-6,1.3],[4.2,-8,1.1],[-5,-10,0.9],[5,-4,1.4],[-3.6,-3,0.8]].forEach(([x,z,r])=>{const s=mk(new THREE.DodecahedronGeometry(r,0),rk,x,r*0.6,z,g);s.rotation.set(rnd(0,3),rnd(0,3),0);mp.circles.push([x,z,r*0.9]);});
  mp.tall.push(E(-18,-18,7,5),E(18,-16,6,5),E(-22,-70,6,5),E(20,-72,6,5),E(-6,-84,4,3),E(22,-40,4,6));
  addTrainer(mp,'r7_ryuji',-10,-22,Math.PI/2,5);addTrainer(mp,'r7_sayaka',12,-28,-Math.PI/2,5);addTrainer(mp,'r7_genji',-14,-64,Math.PI/2,5);addTrainer(mp,'r7_yuzu',12,-60,-Math.PI/2,4);
  addNPC(mp,{style:'short',hair:0x5a3a1e,top:0x5ac04a,topD:0x3aa02a,pants:0x6a5a3a,cap:0xf0e0b0},-19.6,-40.6,Math.PI/2,['湖の 向こうに 見える 黒い 塔、ブラックタワーって いうんだ。','ある日 とつぜん 建ったらしいよ。']);
  yhSign(mp,3.4,-14,0,'7ばんどうろ','↑オオアミシティ',['看板に書いてある。','「7ばんどうろ」 ↑オオアミシティ','↓タカネシティ']);
  yhItems(mp,[['r7a',-26.4,-39,0,'hyperpotion',2],['r7b',27,-86,0,'ballultra',2],['r7c',-26,-90,0,'revive',2]]);
  // 遠くの 黒い 塔（目じるし）
  {const t=mk(BX(8,40,8),M(0x1a1a22),0,20,-150,g,false);}
  const tp=[];for(let z=-1;z>-96;z-=2.3){tp.push([-28.4+rnd(-0.3,0.3),z]);tp.push([28.4+rnd(-0.3,0.3),z]);}for(let x=-27;x<=27;x+=2.4)if(Math.abs(x)>4.4){tp.push([x,-0.6]);tp.push([x,-95.2]);}
  [[-24,-30],[24,-26],[-10,-78],[10,-88],[26,-56]].forEach(q=>tp.push(q));
  const ft=tp.filter(([x,z])=>!inWaterM(mp,x,z,1.2)&&!onRoad(mp,x,z,1)&&!mp.tall.some(a=>inA(a,x,z,0.5))&&!mp.circles.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r+0.8)).map(([x,z])=>[x,z,rnd(0.85,1.15)]);addForest(mp,ft,false);ft.forEach(([x,z,sc])=>mp.circles.push([x,z,0.7*sc]));
  mp.blocks.push([-31,-28.6,-97,-48.8],[-31,-28.6,-43.2,1],[28.6,31,-97,1],[-31,-2,0.2,1.2],[2,31,0.2,1.2],[-31,-2,-97,-95.6],[2,31,-97,-95.6]);
  addTall(mp,null,18);makeFlowers(g,200,[-27,27,-94,-2],(x,z)=>!onRoad(mp,x,z,0.3)&&!blockedPt(mp,x,z,0.5)&&!mp.tall.some(a=>inA(a,x,z,0.3)));addGrass(mp,[-28,28,-95,-1],5500);
  entranceGate(mp,0,-1.2,0,'7ばんどうろ','','タカネシティ','');entranceGate(mp,0,-94.6,0,'オオアミシティ','この先','7ばんどうろ','');
  mp.triggers.push({r:[-1.8,1.8,0.2,0.6],go:()=>goMap('takane','north')},{r:[-1.8,1.8,-96,-95.6],go:()=>twArrive('oami','south','oaArrive',oaArrive)},{r:[-30,-29.2,-48.6,-43.4],go:()=>goMap('suiB','south')});
  mp.spawns={south:[0,-2.4,Math.PI],north:[0,-93.4,0],sui:[-26.6,-46,Math.PI/2]};mp.camOff=[0,11,12];mp.song='routeHero';kfRoute7(mp);return mp;}

/* ---------- オオアミシティ ---------- */
function buildOami(){const mp=newMap();mp.area='オオアミシティ';mp.bounds=[-40,40,-100,0.6];mp.natureCap=30;groundPlane(mp,84,104,0,-50);const g=mp.g,F=G.flags;
  /* いつも 夜（2026-12-31）。ネオン・電気の 柱・塔の 光は oami_city.js の oaCity */mp.night=1;mp.kmL=[];mp.sky=0x070a1c;mp.fog=[0x120f2c,26,76];mp.light=[0.36,0.30];mp.sunC=0x90a8ff;mp.hemiC=0x7480d8;mp.noBirds=true;
  /* 街の 床：暗い 石板の 歩道と アスファルトの 車道（city.js） */cityGround(mp,{style:'dark',r:[[-36,36,-97.2,-2.4]],roads:[{r:[-2.4,2.4,-69.8,-2.4],d:'z',open:'-+'},{r:[-36,36,-42,-38],d:'x',open:'+'},{r:[-30,30,-66,-62],d:'x'}],treeStep:7.0,
    parks:[{r:[-14.4,-4.8,-9.8,-4.4],t:[[-12.4,-7.1],[-7.0,-7.1]],f:[0xffffff,0xd84a8a]},{r:[4.8,14.4,-9.8,-4.4],t:[[12.4,-7.1],[7.0,-7.1]],f:[0xffffff,0xffd84a]},{r:[11.4,24.6,-79,-71.4],t:[[13.6,-75.2],[18,-75.2],[22.4,-75.2]],f:[0xb48cff,0xffffff]},{r:[-24.6,-11.4,-79,-71.4],t:[[-13.6,-75.2],[-18,-75.2],[-22.4,-75.2]],f:[0xb48cff,0xffffff]}],
    trees:[[-9.6,-20.6],[9.8,-20.6],[22.6,-20],[-22.6,-20.4],[-24.4,-24.6],[24,-24],[-9.4,-56.6],[9.6,-56.8],[-26,-68.4],[26,-68.4],[-14,-94],[14,-94],[-21,-82.6],[21,-82.6],[-34.6,-46],[34.6,-46],[12.2,-31.6],[-12,-31.6],[24.2,-60],[34,-22.6],[-34,-22.6]],
    props:[['busstop',-14.2,-43.0,0],['busstop',12.2,-67.0,0],['crack',6.0,-28.6,0],['crack',-26.6,-47.0,0],['cbin',5.0,-31.4,0],['cbin',-10.8,-48.2,0],['vend',-5.0,-47.0],['vend',-4.0,-47.0],['vend',22.6,-49.2],['cpost',-5.0,-29.2],['cphone',4.6,-24.6],['cphone',-24.0,-47.6],['adpil',4.6,-14.4],['adpil',-4.6,-14.4],['adpil',4.6,-55.2],['adpil',-4.6,-55.2],['cclock',5.2,-67.8],['cafe',11.0,-50.6,0.3],['cafe',12.8,-46.0,1.2],['cafe',-10.2,-28.4,2.0],['market',12.4,-34.2,0],['market',-13.4,-34.4,0],['market',13.4,-58.6,0],['clong',4.4,-18.6,Math.PI/2],['clong',-4.4,-24.4,Math.PI/2],['clong',4.4,-61.0+3.6,Math.PI/2],['clong',-19.8,-43.3+4.0-0.2+37.4*0,0],['clong',10,-37.1,0],['clong',21.4+2.2,-36.6,0],['clong',-8.2,-61.0,0],['clong',8.4,-61.0,0],['cplant',-20.2,-19.6],['cplant',-11.8,-19.6],['cplant',12.8,-20.2],['cplant',19.2,-20.2],['cplant',-23.4,-48.2],['cplant',-12.6,-48.2],['cring',9.6,-14.6],['cring',-9.6,-15.6],['cring',-20.2,-13.2],['cring',9.6,-89.4],['cring',-9.8+0.0,-93.2],['bike',20.6,-46.4,0.2]]});
  paveRect(mp,[36,40,-42,-38],'#8f9298');paveRect(mp,[-2.4,2.4,-2.4,0.6],'#8f9298');
  const CT=townHouse(mp,{x:-16,z:-24,w:8,d:6,h:3.6,roof:0xd84848,wall:0xfff6ee,face:'s',label:'かいふくセンター',label2:'モンスターを 回復',go:()=>goMap('oamiC','door')});
  const SH=townHouse(mp,{x:16,z:-24,w:6,d:5,h:3.2,roof:0x3a8ad8,wall:0xf3efe6,face:'s',label:'どうぐや',label2:'ボール・くすり',go:()=>goMap('oamiS','door')});
  const GY=townHouse(mp,{x:-18,z:-54,w:11,d:9,h:5,roof:0xf0c830,wall:0xf8f4e8,face:'s',label:'オオアミジム',label2:'リーダー シラサト',go:()=>kfGym6()});
  const TR=tradeHouse(mp,{x:20.6,z:-11.6,roof:0x7a5ab0,wall:0xf0f0f8,go:()=>goMap('oamiT','door')});cityPave(mp,[19.6,21.6,-9,-4.2],'brick');cityPave(mp,[2.6,21.6,-4.2,-2.6],'brick');
  const H1=townHouse(mp,{x:18,z:-54,w:6,d:5,h:3.2,roof:0xe0913c,wall:0xf4ecd8,face:'s',go:()=>goMap('oamiH1','door')});
  const H2=townHouse(mp,{x:-30,z:-30,w:6,d:5,h:3.2,roof:0x3a6a5a,wall:0xf4f0e6,face:'s',go:()=>goMap('oamiH2','door')});
  const HW=townHouse(mp,{x:30,z:-30,w:6,d:5,h:3.2,roof:0xc8402e,wall:0xf4ece0,face:'s',label:'わざの たつじん',label2:'忘れた技を 思い出す',go:()=>goMap('oamiW','door')});
  [[29,31,-27.4,-17],[-17,-15,-20.9,-17],[15,17,-21.4,-17],[-35.6,-2.8,-17,-15],[2.8,26,-17,-15],[-19,-17,-49.4,-42.3],[17,19,-51.4,-42.3],[-31,-29,-27.4,-17]].forEach(r=>cityPave(mp,r,'brick'));[[-9.4,-3.0,-49,-43],[3.0,9.4,-49,-43]].forEach(r=>cityPave(mp,r,'plaza'));
  // 大きな ビル
  [[-30,-86,0xd8d0c4,0],[30,-86,0xc8d0d8,2],[30.8,-12,0x8aa8a4,1],[-30.6,-54,0xd0c8c0,0],[-30.6,-10.4,0xc8d4dc,2],[30.4,-54,0x9aa0bc,1]].forEach(([x,z,wall,ty])=>cityBuilding(mp,x,z,{wall,ty,apron:1.2}));
  /* 塔の わきの 駐車場と、とまっている 車 */{const A=cityLot(mp,[-35.6,-27.4,-74.6,-69.4],3),B=cityLot(mp,[27.4,35.6,-74.6,-69.4],3);cityCars(mp,[[...A(0),0,0x5a8ac8,0],[...A(2),Math.PI,0xf4f2ec,0],[...B(1),0,0xf4f2ec,2],[...B(2),0,0xd85a4a,0],[-29.4,-38.95,-Math.PI/2,0xf0c040,1],[12.2,-41.05,Math.PI/2,0xf4f2ec,2],[-1.35,-31.2,0,0x6ab098,0]]);}
  mp.paths.push([-4.6,4.6,-77.8,-69.9]);/* 参道（飾りは kfOami）：草や 花を 生やさない */
  // ブラックタワー（入口は 黒服が 見はっている）
  {const tw=new THREE.Group(),bm=M(0x18181e,{metalness:0.4,roughness:0.4}),gl=F.towerDone?M(0x2a5a8a,{emissive:0x2a6ab0,emissiveIntensity:0.6}):M(0x7a2a3a,{emissive:0x8a1a2a,emissiveIntensity:0.6});tw.position.set(0,0,-84);g.add(tw);
    mk(BX(16,4,12),bm,0,2,0,tw);mk(BX(11,46,9),bm,0,23,-1,tw);for(let y=6;y<46;y+=4){mk(BX(11.1,0.3,0.1),gl,0,y,3.55,tw,false);}mk(BX(3,3,0.2),M(0x0a0a10),0,1.5,6.05,tw,false);
    mk(new THREE.ConeGeometry(2,6,4),bm,0,49,-1,tw);mp.blocks.push([-8.2,8.2,-90.2,-77.8]);}
  // 屋台の 通り
  let stN=0;const stall=(x,z,col,label,lines)=>{spStall(mp,x,z,col,stN++);mp.inter.push({x,z:z+1.4,fz:z,r:1.3,act:()=>say(lines)});};
  stall(-8,-46,0xd84848,'',['たこ焼きの 屋台だ。','屋台の おじさん「ハイよ、焼きたて！ ……って、お金は いらないよ、見るだけ ならね！」']);
  stall(8,-46,0x3a8ad8,'',['お面の 屋台だ。','いろんな モンスターの お面が ならんでいる。','……黒い 仮面だけは、ひとつも 置いていない。']);
  stall(-8,-34,0x5ac04a,'',['やさいの 屋台だ。','6ばんどうろの 山で とれた やさいが ならんでいる。']);
  {pkPut(g,'oaStone',K=>{K.box(1.50,0.16,1.50,0,0.08,0,{k:'stone',c:0x9a9890,b:0.03});K.box(1.14,0.22,1.14,0,0.27,0,{k:'stone',c:0xb0aca2,b:0.04});K.lathe([[0.62,0.36],[0.50,1.90],[0.56,1.94],[0.56,2.06],[0,2.42]],4,0,0,0,{k:'floor',c:0x8e949c,ry:Math.PI/4,b:0,j:0});for(let i=0;i<4;i++){K.push(0,1.32,0,i*Math.PI/2);K.push(0,0,0.415,0,-0.055);K.box(0.52,0.62,0.025,0,0,0,{k:'gold',c:0xc89a48,b:0.01});K.lathe([[0.10,0],[0.10,0.012]],3,0,0.16,0.016,{k:'paint',c:0x3a2c1a,rx:Math.PI/2,b:0});for(let j=0;j<3;j++)K.box(0.34-j*0.06,0.032,0.006,0,-0.02-j*0.09,0.016,{k:'paint',c:0x4a3820,b:0});K.pop();K.pop();}},8,0.02,-34);mp.circles.push([8,-34,0.8]);mp.inter.push({x:8,z:-32.6,fz:-34,r:1.4,act:()=>say(['道しるべの 石だ。','「北 ブラックタワー（旧 星見の 丘）  東 8ばんどうろ・ぼうそうむら  南 7ばんどうろ・タカネシティ」','この 町は、むかしから 道が 集まる 町らしい。'])});}
  // 東の 出口：8ばんどうろ（黒服が ふさいでいる。塔の 事件の あとで 通れる）
  entranceGate(mp,39.4,-40,-Math.PI/2,'8ばんどうろ','ぼうそうむら へ','オオアミシティ','');
  if(!F.towerDone){[[37.6,-41.2],[37.6,-38.8]].forEach(([x,z],i)=>{const b=addNPC(mp,{model:i?'kuro_f':'kuro_m',style:i?'bun':'spiky',hair:0x2a2a2a,top:0x1a1a1e,topD:0x0e0e12,pants:0x1a1a1e,boot:0x111111,dress:!!i},x,z,-Math.PI/2,null,(c,dt)=>turnTo(c,-Math.PI/2,dt,3));b.onTalk=async()=>{await say(['……ここは 通さない。','あの方の 命令だ。'],i?'黒服の 女':'黒服の 男');};});mp.blocks.push([38.4,40,-42,-38]);}
  else mp.triggers.push({r:[39.6,40,-42,-38],go:()=>goMap('route8','west')});
  // 町の人
  addNPC(mp,{style:'short',hair:0xdddddd,top:0x5a5a8a,topD:0x3a3a6a,beard:true,pants:0x4a4a3a},4.6,-58,Math.PI/2,['オオアミシティは むかしから 道が 集まる 町じゃ。','あの 黒い 塔は ある日 とつぜん 建ったんじゃよ……']);
  addNPC(mp,{style:'bun',hair:0x8a4a2a,top:0xe86a8a,topD:0xc85070,dress:true,pants:0xffd2a8},-4.6,-20,Math.PI/2,['オオアミシティは 大きな 町。いろんな 人が 集まるのよ。','東の 赤い 屋根の 家には、わざの たつじんが 住んでるわ。','モンスターが 忘れた技を、思い出させて くれるんですって。']);
  addNPC(mp,{style:'short',hair:0x2a2a2a,top:0x40a070,topD:0x208050,pants:0x303030},-6,-62,0,['ジムリーダーの シラサトさんは、でんきと ノーマルの 使い手。','いわの 技が よく効くよ！ ジムは でんきの ゲートが しかけさ。']);
  addNPC(mp,{style:'spiky',hair:0x2a1a12,top:0xffffff,topD:0xdddddd,pants:0x3b3b5c,scale:0.8},24,-40,Math.PI,['東の 門に、こわい 人たちが 立ってるんだ……']);
  yhItems(mp,[['oma',-37,-96,0,'hyperpotion',2],['omb',37,-66,0,'maxrevive',1]]);
  const tp=[];for(let z=-2;z>-100;z-=2.5){tp.push([-38.4+rnd(-0.3,0.3),z]);if(z>-36||z<-44)tp.push([38.4+rnd(-0.3,0.3),z]);}for(let x=-37;x<=37;x+=2.4)if(Math.abs(x)>4.4){tp.push([x,-0.4]);tp.push([x,-98.6]);}
  const ft=tp.filter(([x,z])=>!inClear(mp,x,z)&&!onRoad(mp,x,z,1)&&!mp.blocks.some(b=>inR(b,x,z,0.8))&&!mp.circles.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r+0.8)).map(([x,z])=>[x,z,rnd(0.85,1.15)]);addForest(mp,ft,false);ft.forEach(([x,z,sc])=>mp.circles.push([x,z,0.7*sc]));
  mp.blocks.push([-41,-37.6,-101,1],[37.6,41,-101,-42],[37.6,41,-38,1],[-41,-2.4,0.2,1.2],[2.4,41,0.2,1.2],[-41,41,-101,-99.4]);
  [[-3.2,-12],[3.2,-12],[-3.2,-32],[3.2,-32],[-3.2,-50],[3.2,-50],[-3.2,-68],[3.2,-68],[-26,-44],[26,-44],[-26,-36],[26,-36]].forEach(([x,z])=>lampPost(mp,x,z));
  flowerBed(mp,[-12,-6,-12,-11],[0xd84a8a,0xffffff]);flowerBed(mp,[6,12,-12,-11],[0xffd84a,0xffffff]);
  addGrass(mp,[-37.4,-36.1,-98,-2],160);addGrass(mp,[36.1,37.4,-98,-2],160);
  entranceGate(mp,0,-1.2,0,'オオアミシティ','道の 集まる 町','','');
  mp.triggers.push({r:[-1.8,1.8,0.2,0.6],go:()=>goMap('route7','north')});
  mp.spawns={south:[0,-2.4,Math.PI],center:CT.spawn,shop:SH.spawn,gym:GY.spawn,h1:H1.spawn,h2:H2.spawn,waza:HW.spawn,trade:TR.spawn,east:[36,-40,-Math.PI/2],tower:[0,-73.4,0],hotel:[-30.6,-47.1,0]};
  mp.camOff=[0,11,12];mp.song='oami';ofExterior(mp);htExterior(mp);kfOami(mp);oaCity(mp);{const u=mp.update;mp.update=(dt,t)=>{if(u)u(dt,t);twTick(mp);};}return mp;}

function buildOamiCenter(){return buildCenterFor({key:'oamiC',area:'オオアミシティ',back:'oami',sp:'center',lines:['オオアミジムは でんきと ノーマル。いわの 技が 役に 立つよ。'].concat(kfWhen('あの 黒い 塔に のぼるなら、くすりを たくさん 持っていきな。','黒い 塔から 人が いなく なって、町の みんなも ほっと してるよ。'))});}
function buildOamiShop(){const mp=buildShopFor({area:'オオアミシティ',back:'oami',sp:'shop',wall:0xf4f4ee,lines2:jetHas()?['ジェットパックの 乗り心地は どう？','ねんりょうは、どの 町の どうぐやでも 買えるように なったわよ。']:['大きな 町だから、品ぞろえも 自慢なの！','いちばんの 自慢は、あの ジェットパックよ。行ったことの ある 町へ、ひとっとび！']});
  /* 店の じまん：台に かざった ジェットパック */pkPut(mp.g,'jetStand',K=>{K.box(1.0,0.10,0.9,0,0.05,0,{k:'wood',c:0x7a5232,b:0.02});K.box(0.84,0.42,0.74,0,0.31,0,{k:'paint',c:0x2f4a7a,b:0.03,j:0});K.box(0.92,0.06,0.82,0,0.55,0,{k:'paint',c:0xe8eef6,b:0.02,j:0});K.bar([0,0.55,-0.06],[0,1.05,-0.06],0.03,8,{k:'metal',c:0x8a94a2});},3.5,0,1.5);const j=jetMesh(mp.g);j.position.set(3.5,0.86,1.5);j.rotation.y=Math.PI;j.scale.setScalar(1.05);mp.blocks.push([2.95,4.05,1.0,2.0]);
  mp.inter.push({x:3.5,z:2.5,fz:1.5,r:1.2,act:()=>say(jetHas()?['かざり用の ジェットパックだ。きみの ものと 同じ 形。']:['ぴかぴかの ジェットパックが かざって ある。','「ジェットパック '+ITEMS.jetpack.price.toLocaleString()+'円　行ったことの ある 町へ ひとっとび！」'])});return mp;}
function buildOamiH1(){return buildSimpleHouse({back:'oami',sp:'h1',area:'オオアミシティ',wall:0xf6ead0,rug:0x8a5a3a,kitchen:true,people:[
  {look:{style:'bun',hair:0xdddddd,top:0x8a5ad0,topD:0x6a3ab0,dress:true,pants:0xffd2a8},talk:async()=>{const N='おばあさん',F=G.flags;
    if(F.oaBadge){await say(['バッジ、ぴかぴか ねえ。大事に するのよ。'],N);return;}
    const n=Object.values(F.badges||{}).filter(Boolean).length;
    if(n<5){await say(['あら、旅の 人？ わたし、バッジを 見るのが 大好きなの。','バッジを 5つ 集めたら、見せに 来てちょうだい。'],N);return;}
    await say(['まあ！ バッジが '+n+'つも！ がんばったのねえ。','これ、ごほうびよ。'],N);F.oaBadge=1;await hmGive('ballultra',3);}},
  {look:{style:'spiky',hair:0x2a1a12,top:0xf0c830,topD:0xd0a810,scale:0.78},lines:['シラサトさん、ときどき ぼくと 遊んで くれるんだ！']}]});}
function buildOamiH2(){return buildSimpleHouse({back:'oami',sp:'h2',area:'オオアミシティ',wall:0xeef0f6,rug:0x3a6a5a,people:[
  {look:{style:'short',hair:0x3a2a1a,top:0x3a6a5a,topD:0x2a4a3a,pants:0x3b3b5c},lines:['塔が 建つ 前、あそこは 星見の 丘 だったんだ。'].concat(kfWhen('黒い 服の 人たちは、夜に なると 塔へ 何かを 運んでいるよ。','黒い 服の 人たちが いなくなって、夜が 静かに なったよ。','いつか また、あそこで みんなで 星を 見たいなあ。'))},
  {look:{style:'bun',hair:0x8a4a2a,top:0xf0a040,topD:0xd08020,dress:true,pants:0xffd2a8},lines:kfWhen(['東の ぼうそうむらへ 行く 道も、ふさがれちゃって 困ってるの。'],['東の ぼうそうむらへ 行く 道、やっと 通れるように なったの！'])}]});}

/* ---------- わざの たつじんの 家：忘れた技を 思い出す（menu.js の pRecall） ---------- */
function buildOamiWaza(){const mp=hmRoom({wall:0xefe2c4,back:'oami',sp:'waza',area:'オオアミシティ'});
  hmShelf(mp,3.3,-3.7,true);hmShelf(mp,-3.5,-3.7,true);hmPlant(mp,4.1,2.9);
  // たたみの けいこ場
  rmPut(mp,'wzTatami',K=>{for(let i=0;i<4;i++){const x=(i%2?1:-1)*0.92,z=(i>1?1:-1)*0.92;K.box(1.80,0.07,1.80,x,0.035,z,{k:'cloth',c:i%3?0xb9b878:0xc6c488,b:0.012,j:0.01});[-1,1].forEach(s=>K.box(1.80,0.012,0.10,x,0.075,z+s*0.85,{k:'cloth',c:0x2f4a38,b:0,j:0}));}},1.7,0.5);
  // かけじく（奥の かべ）
  rmPut(mp,'wzScroll',K=>{[0,1].forEach(i=>{const x=i*1.0;K.box(0.72,1.62,0.02,x,1.86,0,{k:'cloth',c:0x5a3a4a,b:0});K.box(0.54,1.14,0.02,x,1.88,0.014,{k:'plaster',c:0xf4ecd8,b:0});[2.68,1.04].forEach(y=>K.bar([x-0.42,y,0.02],[x+0.42,y,0.02],0.032,8,{c:0x4a2e1a}));
    [[0,2.20,0.30,0.055,0.3],[0.03,1.98,0.055,0.36,0.12],[-0.10,1.78,0.055,0.30,-0.5],[0.12,1.70,0.055,0.26,0.6],[0,1.52,0.26,0.05,-0.15]].forEach(([dx,y,w,h,rz],q)=>{if(i&&q===2)return;K.push(x+dx,y,0.03,0,0,rz);K.box(w,h,0.008,0,0,0,{k:'paint',c:0x1c1c22,b:0,j:0});K.pop();});});},0.9,-4.02);
  // けいこ用の 木人
  rmPut(mp,'wzDummy',K=>{K.cyl(0.42,0.46,0.10,14,0,0.05,0,{c:0x5a3a22});K.cyl(0.17,0.19,1.45,12,0,0.82,0,{c:0x9a6a3c});K.ball(0.20,0,1.68,0,{c:0xa87848});[[0.62,1.28,0.7],[-0.62,1.28,0.5],[0.5,0.86,0.9]].forEach(([x,y,z])=>K.bar([0,y,0.05],[x*0.8,y+0.04,z*0.6],0.045,8,{c:0x7a4e2c}));[0.62,1.12].forEach(y=>K.cyl(0.185,0.185,0.09,12,0,y,0,{k:'cloth',c:0xb03a30}));},-3.2,0.4,0.6);mp.circles.push([-3.2,0.4,0.6]);
  mp.inter.push({x:-2.4,z:1.2,fz:0.4,r:1.2,act:()=>say(['けいこ用の 木人だ。','数えきれない ほどの 打ちこみの あとが ある。'])},{x:1.4,z:-3.1,fz:-4,r:1.2,act:()=>say(['かけじくだ。','「忘れることも、また 修行」と 書いてある。'])});
  const N='わざの たつじん ゲンサイ',ma=addNPC(mp,{style:'bald',beard:true,hair:0xe8e4dc,top:0x8a3a2a,topD:0x6a2a1c,pants:0x3a342c,band:true},1.7,-0.7,0,null,(c,dt)=>turnTo(c,0,dt,3));
  ma.onTalk=async()=>{const F=G.flags;if(!G.team.length)return;
    if(!F.wazaMet){F.wazaMet=1;await say(['わしは ゲンサイ。人は 「わざの たつじん」と 呼ぶ。','技というものは、忘れても 体の おくに 残っておる。','わしが ちょいと 気合を 入れれば、すぐに 思い出すぞ。'],N);}
    await say([F.wazaFree?'モンスターに 技を 思い出させるか？ 1回 '+RECALL_FEE.toLocaleString()+'円じゃ。':'モンスターに 技を 思い出させるか？ はじめの 1回は ただで よいぞ。'],N);
    if(await choose(['思い出させる','また 今度'])!==0){await say(['いつでも 来るが よい。'],N);return;}setTimeout(openRecall,60);};
  return mp;}

/* ---------- オオアミジム：でんきの ゲート。スイッチを ふむと、Aの ゲートと Bの ゲートが 入れかわる ---------- */
// 入口 → (S1で A を開ける) → A1 → 西の部屋 → (S2で B を開ける) → B2 → シラサト。東の部屋（B1）は より道
function buildOamiGym(){const mp=newMap();mp.interior=true;mp.battleVenue='gym';mp.area='オオアミシティ';mp.bounds=[-7,7,-13,11];const g=mp.g,F=G.flags;
  const tileT=tex(64,64,(c,w,h)=>{c.fillStyle='#3a3a44';c.fillRect(0,0,w,h);c.strokeStyle='rgba(255,220,80,.3)';c.lineWidth=2;for(let i=0;i<=w;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke();}},4,6);
  const fl=mk(new THREE.PlaneGeometry(15,25),M(0xffffff,{map:tileT,flatShading:false}),0,0,-1,g,false);fl.rotation.x=-Math.PI/2;
  const wm=M(0x4a4a5a,{flatShading:false});mk(BX(15.4,3,0.4),wm,0,1.5,-13.6,g);mk(BX(0.4,3,25),wm,-7.6,1.5,-1,g);mk(BX(0.4,3,25),wm,7.6,1.5,-1,g);[[-4.3],[4.3]].forEach(([x])=>mk(BX(6.2,1,0.3),wm,x,0.5,11.6,g));
  const L=new THREE.PointLight(0xfff0c0,1.0,30,1.4);L.position.set(0,4,0);g.add(L);
  const pw=M(0x6a6a7a);const wall=(r)=>{mp.blocks.push(r);mk(BX(r[1]-r[0],1.4,r[3]-r[2]),pw,(r[0]+r[1])/2,0.7,(r[2]+r[3])/2,g);};
  wall([-7,-4,3.7,4.3]);wall([-2,4,3.7,4.3]);wall([6,7,3.7,4.3]);wall([-0.3,0.3,-4,3.7]);wall([-7,-6,-4.3,-3.7]);wall([-4,7,-4.3,-3.7]);
  const base=mp.blocks.slice();
  const gates={A:[[-4,-2,3.7,4.3]],B:[[4,6,3.7,4.3],[-6,-4,-4.3,-3.7]]};const gm={A:M(0xffe040,{emissive:0xffc000,emissiveIntensity:0.9,transparent:true,opacity:0.7}),B:M(0x60d0ff,{emissive:0x20a0ff,emissiveIntensity:0.9,transparent:true,opacity:0.7})};
  const meshes={A:[],B:[]};Object.keys(gates).forEach(k=>gates[k].forEach(r=>{const grp=new THREE.Group();for(let y=0.3;y<1.6;y+=0.4)mk(BX(r[1]-r[0],0.08,0.1),gm[k],(r[0]+r[1])/2,y,(r[2]+r[3])/2,grp,false);g.add(grp);meshes[k].push(grp);}));
  mp.gate={A:false,B:true};/* true＝開いている */
  mp.setGates=()=>{mp.blocks=base.concat(mp.gate.A?[]:gates.A,mp.gate.B?[]:gates.B);meshes.A.forEach(m=>m.visible=!mp.gate.A);meshes.B.forEach(m=>m.visible=!mp.gate.B);};mp.setGates();
  mp.toggle=()=>{mp.gate.A=!mp.gate.A;mp.gate.B=!mp.gate.B;mp.setGates();};
  mp.switches=[[-5,7],[-4,0]];const swM=M(0xff6040,{emissive:0xff3010,emissiveIntensity:0.7});
  mp.switches.forEach(([x,z])=>{mk(CY(0.6,0.7,0.12,16),swM,x,0.06,z,g,false);mp.triggers.push({r:[x-0.5,x+0.5,z-0.5,z+0.5],go:async()=>{sfx('sel');mp.toggle();toast(mp.gate.A?'黄色の ゲートが 開いた！ 青の ゲートが しまった。':'青の ゲートが 開いた！ 黄色の ゲートが しまった。');}});});
  mp.solids.push({r:[-3,3,-13,-10],top:0.5});mk(BX(6,0.5,3),M(0x5a5a6a),0,0.25,-11.5,g);
  const statue=(x)=>{spGymStatue(mp,x,9.6,0x5a5a6a,'gem',0xffe040);base.push([x-0.55,x+0.55,9.05,10.15]);};statue(-2.2);statue(2.2);
  mp.inter.push({x:2.2,z:10.5,fz:9.6,r:1,act:()=>say(F.badges&&F.badges.oami?['オオアミジム','リーダー シラサト','勝った トレーナー： きみの 名前が 刻まれている！']:['オオアミジム','リーダー シラサト','ふつうの 力と ひらめきの トレーナー'])});
  const guide=addNPC(mp,{style:'short',hair:0x2a2a2a,top:0xf0f0f0,topD:0xd0d0d0,pants:0x3b3b5c},4.4,8.6,-Math.PI/2,gymGuide('og_shirasato',['ようこそ オオアミジムへ！','ここは でんきと ノーマルの ジム。いわの 技が よく効くよ！','赤い スイッチを ふむと、黄色と 青の ゲートが 入れかわるんだ。']));
  addTrainer(mp,'og_raita',3.6,-1.4,-Math.PI/2,3.5);addTrainer(mp,'og_miku',-2.2,1.6,Math.PI,3);addTrainer(mp,'og_gouki',5,-7.6,-Math.PI/2,4);
  const sh=addTrainer(mp,'og_shirasato',0,-11.8,0,0);sh.grp.position.y=0.5;sh.trainer.sight=0;
  yhItems(mp,[['ogi',6,-2.6,0,'hyperpotion',1]]);
  mp.triggers.push({r:[-1,1,10.8,12],go:()=>goMap('oami','gym')});mp.spawns={door:[0,9.9,Math.PI]};mp.camOff=[0,10,10];mp.song='gym';return mp;}
