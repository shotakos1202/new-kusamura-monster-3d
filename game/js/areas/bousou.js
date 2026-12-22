// areas/bousou：8ばんどうろ（海ぞいの 道）→ ぼうそうむら（りゅうの さと・ジム7 マツナガ）→ とがった いわの やま
/* ---------- 8ばんどうろ：オオアミシティの 東から、海ぞいを 東へ ---------- */
function buildRoute8(){const mp=newMap();mp.area='8ばんどうろ';mp.bounds=[-2,96,-24,14];mp.natureCap=30;groundPlane(mp,104,44,47,-5);const g=mp.g,F=G.flags;
  const C=(ax,az,bx,bz,w)=>({a:[ax,az],b:[bx,bz],w}),E=(x,z,rx,rz)=>({e:[x,z,rx,rz]});
  mp.water.push({r:[-2,96,6,14]});mk(BX(98,0.04,8),yhWaterM(),47,0.03,10,g,false);{const sea=mk(new THREE.PlaneGeometry(200,60),yhWaterM(),47,0.02,44,g,false);sea.rotation.x=-Math.PI/2;}
  paveRect(mp,[-2,96,2,6],'#e8d8a8');yhDeck(mp,[38.8,41.2,6,12]);
  mp.trails.push(C(-2,0,20,-2,1.35),C(20,-2,44,0,1.35),C(44,0,70,-4,1.35),C(70,-4,96,0,1.35));addTrails(mp);
  mp.tall.push(E(12,-12,6,4),E(32,-14,6,4),E(56,-14,7,4),E(80,-12,6,4),E(88,-18,4,3));
  addTrainer(mp,'r8_shion',40,11,Math.PI,3);addTrainer(mp,'r8_nagisa',22,4,Math.PI/2,4);addTrainer(mp,'r8_gorou',66,-10,0,5);
  addNPC(mp,{style:'bun',hair:0x3a2a1a,top:0xffd84a,topD:0xe0b830,dress:true,pants:0xffd2a8},60,3.4,Math.PI,['この 海の 向こうの どこかに、海の 底の 町が あるんだって。']);
  yhSign(mp,4,-3.6,0,'8番道路','→ぼうそうむら',['看板に書いてある。','「8番道路」 →ぼうそうむら','←オオアミシティ']);
  yhItems(mp,[['r8a',30,-20,0,'hyperpotion',2],['r8b',76,4.4,0,'maxrevive',1],['r8c',92,-20,0,'ballultra',2]]);
  // 岩場
  const rk=M(0x8a7e6a);[[10,5],[52,5.4],[84,5]].forEach(([x,z])=>{const s=mk(new THREE.DodecahedronGeometry(0.9,0),rk,x,0.5,z,g);mp.circles.push([x,z,0.9]);});
  const tp=[];for(let x=0;x<=94;x+=2.3)tp.push([x+rnd(-0.3,0.3),-22.4+rnd(-0.3,0.3)]);[[6,-16],[24,-6],[46,-12],[62,-20],[74,-6],[92,-8]].forEach(q=>tp.push(q));
  const ft=tp.filter(([x,z])=>!onRoad(mp,x,z,1)&&!mp.tall.some(a=>inA(a,x,z,0.5))&&!(x<3&&Math.abs(z)<4)&&!(x>93&&Math.abs(z)<4)).map(([x,z])=>[x,z,rnd(0.85,1.15)]);addForest(mp,ft,false);ft.forEach(([x,z,sc])=>mp.circles.push([x,z,0.7*sc]));
  mp.blocks.push([-3,97,-25,-23]);
  addTall(mp,null,18);makeFlowers(g,160,[0,94,-21,1],(x,z)=>!onRoad(mp,x,z,0.3)&&!blockedPt(mp,x,z,0.5)&&!mp.tall.some(a=>inA(a,x,z,0.3)));addGrass(mp,[0,94,-22,1],5000);
  entranceGate(mp,0.2,0,-Math.PI/2,'8番道路','','オオアミシティ','');entranceGate(mp,94,0,Math.PI/2,'ぼうそうむら','りゅうの さと','8番道路','');
  mp.triggers.push({r:[-2,-1.6,-2,2],go:()=>goMap('oami','east')},{r:[95.6,96,-2,2],go:()=>goMap('bousou','west')});
  mp.spawns={west:[1.6,0,-Math.PI/2],east:[92.6,0,Math.PI/2]};mp.camOff=[0,11,12];mp.song='routeSea';return mp;}

/* ---------- ぼうそうむら：りゅうの さと ---------- */
function buildBousou(){const mp=newMap();mp.area='ぼうそうむら';mp.bounds=[-36,36,-72,0.6];mp.natureCap=30;groundPlane(mp,76,76,0,-36);const g=mp.g,F=G.flags;
  const C=(ax,az,bx,bz,w)=>({a:[ax,az],b:[bx,bz],w});
  mp.trails.push(C(-36,-30,0,-30,1.4),C(0,-30,0,-72,1.4),C(0,-30,0,-6,1.2));addTrails(mp);
  const CT=townHouse(mp,{x:-16,z:-16,w:8,d:6,h:3.6,roof:0x8a3a5a,wall:0xfff6ee,face:'s',label:'かいふくセンター',label2:'モンスターを 回復',go:()=>goMap('bousouC','door')});
  const SH=townHouse(mp,{x:14,z:-16,w:6,d:5,h:3.2,roof:0x5a7a3a,wall:0xf3efe6,face:'s',label:'どうぐや',label2:'ボール・くすり',go:()=>goMap('bousouS','door')});
  const GY=townHouse(mp,{x:14,z:-50,w:11,d:9,h:5,roof:0x5a2a6a,wall:0xf0e8f4,face:'w',label:'ぼうそうむらジム',label2:'リーダー マツナガ',go:()=>goMap('bousouG','door')});
  const H1=townHouse(mp,{x:-16,z:-50,w:6,d:5,h:3.2,roof:0x6a4a2a,wall:0xf4ecd8,face:'e',go:()=>goMap('bousouH','door')});
  paveRect(mp,[-17,-15,-13,-8],'#c8c4bc');paveRect(mp,[13,15,-13.5,-8],'#c8c4bc');paveRect(mp,[1.4,8.5,-51,-49],'#c8c4bc');paveRect(mp,[-12.5,-1.4,-51,-49],'#c8c4bc');paveRect(mp,[-17,15,-9,-7],'#c8c4bc');
  // りゅうの 像
  {const st=new THREE.Group(),sm=M(0x8a8a9a);mk(BX(3,1,3),M(0x7a7a6a),0,0.5,0,st);mk(CY(0.7,1,2.6,8),sm,0,2.3,0,st);const hd=mk(BX(1,1,2),sm,0,3.8,0.6,st);mk(new THREE.ConeGeometry(0.2,0.8,4),sm,-0.35,4.5,0.2,st);mk(new THREE.ConeGeometry(0.2,0.8,4),sm,0.35,4.5,0.2,st);
    [-1,1].forEach(s=>{const w=mk(BX(2.4,0.1,1.2),sm,s*1.4,3,-0.2,st);w.rotation.z=s*0.4;});st.position.set(-8,0,-30);g.add(st);mp.blocks.push([-9.6,-6.4,-31.6,-28.4]);
    mp.inter.push({x:-8,z:-27.6,fz:-28.4,r:1.4,act:()=>say(['りゅうの 像だ。','「この 地を まもる りゅうへ」と ほられている。'])});}
  addNPC(mp,{style:'short',hair:0xdddddd,top:0x5a2a6a,topD:0x3a1a4a,beard:true,pants:0x4a4a3a},-4,-26,Math.PI/2,['ぼうそうむらは りゅうの さとと 呼ばれて おるんじゃ。','北の とがった いわの 山には、りゅうが たくさん すんでおる。']);
  addNPC(mp,{style:'spiky',hair:0x2a1a12,top:0x5a2a6a,topD:0x3a1a4a,pants:0x3b3b5c,scale:0.8},6,-36,0,['マツナガさんは 村いちばんの ドラゴン使い なんだ！','長老さまとは むかしからの 友だち なんだって。']);
  {const w=addNPC(mp,{style:'bun',hair:0xe0a040,top:0x6a3a2a,topD:0x4a2a1a,dress:true,pants:0xffd2a8},20,-30,Math.PI,null,(c,dt)=>turnTo(c,Math.PI,dt,3));w.onTalk=()=>say(F.matsunagaTold?['ミライポートから カモガワシティへ、フェリーが 出ているのよ。']:['マツナガさんに 勝ったら、きっと いい 話が 聞けるわ。']);}
  yhItems(mp,[['bsa',-33,-68,0,'maxrevive',1],['bsb',33,-6,0,'hyperpotion',2]]);
  const tp=[];for(let z=-2;z>-72;z-=2.5){if(z<-26&&z>-34){tp.push([34.4,z]);continue;}tp.push([-34.4+rnd(-0.3,0.3),z]);tp.push([34.4+rnd(-0.3,0.3),z]);}for(let x=-33;x<=33;x+=2.4){tp.push([x,-0.4]);if(Math.abs(x)>4)tp.push([x,-70.6]);}
  [[-26,-8],[26,-40],[-28,-62],[28,-64],[-24,-38]].forEach(q=>tp.push(q));
  const ft=tp.filter(([x,z])=>!inClear(mp,x,z)&&!onRoad(mp,x,z,1)&&!mp.blocks.some(b=>inR(b,x,z,0.8))).map(([x,z])=>[x,z,rnd(0.85,1.15)]);addForest(mp,ft,false);ft.forEach(([x,z,sc])=>mp.circles.push([x,z,0.7*sc]));
  mp.blocks.push([-37,-35.6,-73,-32],[-37,-35.6,-28,1],[35.6,37,-73,1],[-37,37,0.2,1.2],[-37,-2,-73,-71.4],[2,37,-73,-71.4]);
  flowerBed(mp,[-4,4,-12,-11],[0xb06ad8,0xffffff]);makeFlowers(g,180,[-33,33,-69,-2],(x,z)=>!onRoad(mp,x,z,0.3)&&!blockedPt(mp,x,z,0.5));addGrass(mp,[-33,33,-69,-2],3500);
  entranceGate(mp,-35.4,-30,-Math.PI/2,'ぼうそうむら','りゅうの さと','8番道路','');entranceGate(mp,0,-70.6,0,'とがった いわの 山','','ぼうそうむら','');
  mp.triggers.push({r:[-36,-35.6,-32,-28],go:()=>goMap('route8','east')},{r:[-1.8,1.8,-72,-71.6],go:()=>goMap('crag','south')});
  mp.spawns={west:[-33.6,-30,Math.PI/2],north:[0,-69.4,0],center:CT.spawn,shop:SH.spawn,gym:GY.spawn,h1:H1.spawn};mp.camOff=[0,11,12];mp.song='bousou';return mp;}
function buildBousouCenter(){return buildCenterFor({key:'bousouC',area:'ぼうそうむら',back:'bousou',sp:'center',lines:['ドラゴンには ドラゴンの 技が よく効くんだ。こおりも いいぞ。']});}
function buildBousouShop(){return buildShopFor({area:'ぼうそうむら',back:'bousou',sp:'shop',wall:0xf4f0ea,lines2:['とがった いわの 山へ 行くなら、げんきのつぶを 持っていきな。']});}
function buildBousouHouse(){return buildSimpleHouse({back:'bousou',sp:'h1',area:'ぼうそうむら',wall:0xf6ead0,rug:0x5a2a6a,kitchen:true,people:[
  {look:{style:'bun',hair:0xdddddd,top:0x6a4a2a,topD:0x4a2a1a,dress:true,pants:0xffd2a8},lines:['むかしむかし……マウントフジの 空が まっくらに なった 日が あったそうな。','その 日から、三神の すがたを 見た ものは いないと いう。','……でも、笛の 調べが ひびく とき、神さまは 目を さますんじゃと。']},
  {look:{style:'spiky',hair:0x2a1a12,top:0x6a3a2a,topD:0x4a2a1a,scale:0.78},lines:['おばあちゃんの 昔話、ぼく 何回も 聞いたよ。']}]});}

/* ---------- ぼうそうむらジム：りゅうの 鐘を 鳴らすと、像の 目が 順番に 光る。同じ 順番で 像に ふれると 奥の 門が 開く ---------- */
function buildBousouGym(){const mp=newMap();mp.interior=true;mp.battleVenue='gym';mp.area='ぼうそうむら';mp.bounds=[-7,7,-13,11];const g=mp.g,F=G.flags;
  const tileT=tex(64,64,(c,w,h)=>{c.fillStyle='#3a2a44';c.fillRect(0,0,w,h);c.strokeStyle='rgba(200,140,255,.3)';c.lineWidth=2;for(let i=0;i<=w;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke();}},4,6);
  const fl=mk(new THREE.PlaneGeometry(15,25),M(0xffffff,{map:tileT,flatShading:false}),0,0,-1,g,false);fl.rotation.x=-Math.PI/2;
  const wm=M(0x5a3a6a,{flatShading:false});mk(BX(15.4,3,0.4),wm,0,1.5,-13.6,g);mk(BX(0.4,3,25),wm,-7.6,1.5,-1,g);mk(BX(0.4,3,25),wm,7.6,1.5,-1,g);[[-4.3],[4.3]].forEach(([x])=>mk(BX(6.2,1,0.3),wm,x,0.5,11.6,g));
  const L=new THREE.PointLight(0xe0c0ff,1.0,30,1.4);L.position.set(0,4,0);g.add(L);
  // 奥の 門（シラサト… ではなく マツナガの 前）
  const wall=(r,col)=>{mp.blocks.push(r);return mk(BX(r[1]-r[0],1.6,r[3]-r[2]),M(col||0x6a4a7a),(r[0]+r[1])/2,0.8,(r[2]+r[3])/2,g);};
  wall([-7,-1.4,-6.3,-5.7]);wall([1.4,7,-6.3,-5.7]);const gateR=[-1.4,1.4,-6.3,-5.7];const gate=mk(BX(2.8,2,0.3),M(0xc0a0ff,{emissive:0x8a60ff,emissiveIntensity:0.5}),0,1,-6,g);
  mp.gateOpen=!!F.bgGate;if(!mp.gateOpen)mp.blocks.push(gateR);else gate.visible=false;
  // 像：左右に 3体ずつ
  const P=[[-4.6,2.4],[-4.6,-0.6],[-4.6,-3.6],[4.6,2.4],[4.6,-0.6],[4.6,-3.6]];mp.order=[1,4,0,5];mp.statues=[];mp.input=[];
  P.forEach(([x,z],i)=>{const s=new THREE.Group(),sm=M(0x8a8a9a);mk(BX(1,0.6,1),M(0x6a6a5a),0,0.3,0,s);mk(CY(0.35,0.45,1.2,6),sm,0,1.2,0,s);mk(BX(0.6,0.5,0.9),sm,0,2,0.2,s);const em=M(0x3a3a4a,{emissive:0xff40a0,emissiveIntensity:0});[-0.16,0.16].forEach(dx=>mk(BX(0.1,0.1,0.06),em,dx,2.08,0.66,s,false));s.position.set(x,0,z);s.rotation.y=x<0?Math.PI/2:-Math.PI/2;g.add(s);mp.blocks.push([x-0.6,x+0.6,z-0.6,z+0.6]);mp.statues.push({x,z,em});
    const fx=x<0?x+1.3:x-1.3;mp.inter.push({x:fx,z,fz:z,r:1.2,act:async()=>{if(mp.gateOpen){await say(['りゅうの 像が しずかに こちらを 見ている。']);return;}sfx('sel');em.emissiveIntensity=1;await wait(300);em.emissiveIntensity=0;mp.input.push(i);
      const k=mp.input.length-1;if(mp.order[k]!==i){mp.input=[];sfx('bump');await say(['像の 目が 暗く なった……','（順番が ちがうようだ。鐘を 鳴らして もう一度 見よう）']);return;}
      if(mp.input.length===mp.order.length){mp.gateOpen=true;F.bgGate=1;mp.blocks=mp.blocks.filter(b=>b!==gateR);gate.visible=false;sfx('reveal');await say(['りゅうの 像が いっせいに ほえた！','奥の 門が 開いた！']);}}});});
  // りゅうの 鐘：鳴らすと 像の 目が 順番に 光る
  {const b=new THREE.Group();mk(BX(0.15,2.4,0.15),M(0x6b4422),-0.8,1.2,0,b);mk(BX(0.15,2.4,0.15),M(0x6b4422),0.8,1.2,0,b);mk(BX(1.8,0.15,0.2),M(0x6b4422),0,2.4,0,b);mk(CY(0.35,0.55,0.8,10),M(0xc8a040,{metalness:0.6,roughness:0.3}),0,1.8,0,b);b.position.set(0,0,5.4);g.add(b);mp.blocks.push([-1,1,5.1,5.7]);
    mp.inter.push({x:0,z:6.6,fz:5.7,r:1.3,act:async()=>{if(mp.gateOpen){await say(['りゅうの 鐘だ。']);return;}sfx('reveal');await say(['ゴーーン……']);mp.input=[];for(const i of mp.order){const e=mp.statues[i].em;e.emissiveIntensity=1;sfx('sel');await wait(700);e.emissiveIntensity=0;await wait(250);}await say(['像の 目が 順番に 光った……']);}});}
  mp.solids.push({r:[-3,3,-13,-10],top:0.5});mk(BX(6,0.5,3),M(0x5a3a6a),0,0.25,-11.5,g);
  addNPC(mp,{style:'short',hair:0x2a2a2a,top:0xf0f0f0,topD:0xd0d0d0,pants:0x3b3b5c},4.4,8.6,-Math.PI/2,['ようこそ ぼうそうむら ジムへ！','リーダーの マツナガさんは ドラゴンタイプの 使い手。','鐘を 鳴らすと、りゅうの 像の 目が 順番に 光る。同じ 順番で 像に ふれるんだ！']);
  addTrainer(mp,'bg_homura',-2.6,8,Math.PI/2,3);addTrainer(mp,'bg_konoha',2.4,-2,Math.PI,3);addTrainer(mp,'bg_raizou',-4,-8.4,Math.PI/2,4);
  const ms=addTrainer(mp,'bg_matsunaga',0,-11.8,0,0);ms.grp.position.y=0.5;ms.trainer.sight=0;
  mp.inter.push({x:2.2,z:10.5,fz:9.6,r:1,act:()=>say(['ぼうそうむらジム','リーダー マツナガ'])});
  mp.triggers.push({r:[-1,1,10.8,12],go:()=>goMap('bousou','gym')});mp.spawns={door:[0,9.9,Math.PI]};mp.camOff=[0,10,10];mp.song='gym';return mp;}

/* ---------- とがった いわの やま：段々の 山を 階段と はしごで 登り、てっぺんの りゅうの 祭だんへ ---------- */
function buildCrag(){const mp=newMap();mp.pine=0.6;mp.area='とがった いわの やま';mp.deepArea='とがった いわの やま';mp.bounds=[-30,30,-92,0.6];mp.natureCap=24;groundPlane(mp,64,96,0,-46);mp.sky=0xb8c8d8;mp.fog=[0xb8c8d8,26,60];mp.noBirds=true;const g=mp.g,F=G.flags;
  const C=(ax,az,bx,bz,w)=>({a:[ax,az],b:[bx,bz],w}),E=(x,z,rx,rz)=>({e:[x,z,rx,rz]});
  tkBox(mp,[-28,28,-92,-30],1.2);tkStairs(mp,-10,-30,0);
  tkBox(mp,[-28,10,-92,-52],2.4);tkStairs(mp,0,-52,1.2);
  tkBox(mp,[-28,-6,-92,-70],3.6);mp.ladders.push({r:[-16.6,-15.4,-69.6,-68.8],dir:[0,-1],top:3.6});[-16.55,-15.45].forEach(x=>mk(BX(0.08,1.5,0.08),M(0x6b4422),x,3.15,-69.9,g));for(let y=2.6;y<3.7;y+=0.3)mk(BX(1.1,0.06,0.06),M(0x9a6e44),-16,y,-69.9,g);
  tkBox(mp,[-22,-10,-92,-80],4.8);tkStairs(mp,-16,-80,3.6);
  // とがった 岩（ふれられない）
  const rk=M(0x7a7268);[[-24,-10],[22,-8],[-20,-24],[20,-22],[24,-44,1.2],[-24,-40,1.2],[18,-62,1.2],[4,-80,2.4],[-26,-62,2.4],[-10,-74,3.6],[26,-86,1.2],[8,-66,2.4]].forEach(([x,z,y])=>{const h=rnd(4,7);const c=mk(new THREE.ConeGeometry(rnd(1,1.6),h,5),rk,x,(y||0)+h/2,z,g);c.rotation.y=rnd(0,3);mp.circles.push([x,z,1.2]);});
  mp.tall.push(E(-14,-14,6,4),E(12,-14,6,4));mp.deep.push({a:E(16,-42,6,3),y:1.2},{a:E(-18,-46,5,3),y:1.2},{a:E(-16,-62,5,3),y:2.4},{a:E(4,-60,3,3),y:2.4},{a:E(-20,-76,3,2.4),y:3.6});
  addTrainer(mp,'cr_gouzan',14,-36,-Math.PI/2,5);addTrainer(mp,'cr_kaede',-6,-62,Math.PI/2,5);
  // てっぺん：りゅうの 祭だん
  {const al=new THREE.Group();mk(BX(4,0.6,3),M(0x9a958a),0,0.3,0,al);mk(BX(1,1.6,1),M(0x8a8a9a),0,1.4,0,al);mk(new THREE.OctahedronGeometry(0.5,0),M(0xff80c0,{emissive:0xff4090,emissiveIntensity:0.7}),0,2.6,0,al,false);al.position.set(-16,4.8,-89);g.add(al);mp.blocks.push([-18,-14,-90.6,-87.4]);
    mp.inter.push({x:-16,z:-86.4,fz:-87.4,y:4.8,r:1.5,act:async()=>{await say(['りゅうの 祭だんだ。','「天の りゅう、海の りゅう、地の りゅう。三つの 力が そろう とき、空は ふたたび 晴れる」']);if(!F.cragAltar){F.cragAltar=1;await say(['祭だんの 前に、何か 光る ものが 置いてある……']);await hmGive('candy',2);}}});}
  mp.inter.push({x:-12,z:-82,y:4.8,r:1.6,act:()=>say(['山の てっぺんから ながめた……','南に ぼうそうむら。そして 北の 遠くに、雪を かぶった 大きな 山が 見える。','あれが マウントフジ……？'])});
  {const fj=new THREE.Group();mk(new THREE.ConeGeometry(60,40,8),M(0x6a7a9a),0,20,0,fj,false);mk(new THREE.ConeGeometry(18,12,8),M(0xffffff),0,34,0,fj,false);fj.position.set(0,0,-220);g.add(fj);}
  yhItems(mp,[['cra',26,-34,1.2,'hyperpotion',2],['crb',8,-88,2.4,'maxrevive',1],['crc',-26,-88,3.6,'ballultra',3],['crd',-26,-4,0,'revive',2]]);
  addNPC(mp,{style:'short',hair:0x3a2a1a,top:0x5a2a6a,topD:0x3a1a4a,pants:0x3b3b5c},6,-6,Math.PI,['とがった いわの 山の りゅうは、かたくて 強いぞ。','岩や こおり……いや、ドラゴンには ドラゴンが 効くんだ！']);
  const tp=[];for(let z=-1;z>-30;z-=2.3){tp.push([-28.4,z]);tp.push([28.4,z]);}for(let x=-27;x<=27;x+=2.4)if(Math.abs(x)>4.4)tp.push([x,-0.6]);
  const ft=tp.filter(([x,z])=>!onRoad(mp,x,z,1)&&!mp.tall.some(a=>inA(a,x,z,0.5))).map(([x,z])=>[x,z,rnd(0.85,1.15)]);addForest(mp,ft,false);ft.forEach(([x,z,sc])=>mp.circles.push([x,z,0.7*sc]));
  mp.blocks.push([-31,-28,-93,1],[28,31,-93,1],[-31,-2,0.2,1.2],[2,31,0.2,1.2],[-31,31,-93,-91.6]);
  addTall(mp,null,18);addDeep(mp);addGrass(mp,[-28,28,-29,-1],2500);
  entranceGate(mp,0,-1.2,0,'とがった いわの 山','りゅうの すみか','ぼうそうむら','');
  mp.triggers.push({r:[-1.8,1.8,0.2,0.6],go:()=>goMap('bousou','north')});
  mp.spawns={south:[0,-2.4,Math.PI]};mp.camOff=[0,11,12];mp.song='crag';return mp;}
