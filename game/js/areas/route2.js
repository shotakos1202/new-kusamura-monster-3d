// areas/route2：2ばんどうろ（ハナサキタウンの北から まよいの もり の入口まで。町とつながった1枚のマップ）
// 座標はこのファイルの中だけの値（南端 z=0 が町の北の門、北端 z=-150 が森の門）。町に合わせるときは mergeSub でずらす。
// 見どころ：ひまわり畑・風車の丘（3段の段々畑とはしご）・はすの葉の池（ジャンプで小島へ）・小川の橋・キャンプ場（たき火で回復）・古い遺跡と石碑・森の門
const R2_OZ=-48.5;

// ほかのマップの部品を、z を OZ ずらして取りこむ（町と道路を1枚につなぐとき）
function mergeSub(dst,src,OZ){const sh=a=>[a[0],a[1],a[2]+OZ,a[3]+OZ];
  src.g.position.z+=OZ;dst.g.add(src.g);
  src.blocks.forEach(b=>dst.blocks.push(sh(b)));src.circles.forEach(([x,z,q])=>dst.circles.push([x,z+OZ,q]));
  src.tall.forEach(t=>dst.tall.push(shA(t,OZ)));src.deep.forEach(d=>dst.deep.push({a:shA(d.a,OZ),y:d.y}));src.walk.forEach(w=>dst.walk.push(shA(w,OZ)));src.trails.forEach(w=>dst.trails.push(shA(w,OZ)));
  src.paths.forEach(t=>dst.paths.push(sh(t)));src.lowPassages.forEach(r=>dst.lowPassages.push(sh(r)));src.subareas.forEach(a=>dst.subareas.push({name:a.name,r:sh(a.r)}));
  src.solids.forEach(q=>dst.solids.push(q.c?{c:[q.c[0],q.c[1]+OZ,q.c[2]],top:q.top}:{r:sh(q.r),top:q.top}));
  src.water.forEach(w=>dst.water.push(w.e?{e:[w.e[0],w.e[1]+OZ,w.e[2],w.e[3]]}:{r:sh(w.r)}));src.ladders.forEach(l=>dst.ladders.push({r:sh(l.r),dir:l.dir,top:l.top}));
  (src.bouncers||[]).forEach(b=>(dst.bouncers=dst.bouncers||[]).push({c:[b.c[0],b.c[1]+OZ,b.c[2]],top:b.top,v:b.v}));
  src.triggers.forEach(t=>dst.triggers.push(Object.assign({},t,{r:sh(t.r)})));
  src.inter.forEach(o=>dst.inter.push(Object.assign(o,{z:o.z+OZ,fz:o.fz!=null?o.fz+OZ:undefined})));
  src.npcs.forEach(n=>{src.g.remove(n.grp);n.grp.position.z+=OZ;n.z0+=OZ;dst.g.add(n.grp);dst.npcs.push(n);});
  Object.entries(src.spawns||{}).forEach(([k,s])=>dst.spawns[k]=[s[0],s[1]+OZ,s[2]]);
  if(src.update){const u0=dst.update;dst.update=u0?(dt,t)=>{u0(dt,t);src.update(dt,t);}:src.update;}}

// ひまわり（茎・葉・花びら・まん中）。たくさん並べるのでまとめて描く
function addSunflowers(mp,pts){const st=[],pe=[],ce=[],lf=[];pts.forEach(([x,z])=>{const h=rnd(1.3,1.8),ry=rnd(-0.6,0.6);st.push({m:mtx(x,0,z,0,0,0,0.05,h,0.05)});
    lf.push({m:mtx(x,h*0.45,z,0.5,rnd(0,6),0,0.32,0.05,0.16)});pe.push({m:mtx(x,h,z,-1.2,ry,0,0.42,0.06,0.42),c:new THREE.Color().setHSL(rnd(0.12,0.14),0.95,rnd(0.5,0.58))});ce.push({m:mtx(x+Math.sin(ry)*0.03,h+0.03,z+0.02,-1.2,ry,0,0.2,0.07,0.2)});});
  chunkInst(mp.g,TG.box,M(0x4a8a30),st,false,8);chunkInst(mp.g,TG.box,M(0x5a9a3a),lf,false,8);chunkInst(mp.g,new THREE.CylinderGeometry(1,1,1,10),M(0xffffff),pe,true,8);chunkInst(mp.g,new THREE.CylinderGeometry(1,1,1,8),M(0x5a3a1a),ce,false,8);}

function buildRoute2(merged){const mp=newMap();mp.area='2ばんどうろ';mp.natureCap=40;mp.bounds=[-32,32,-150,0];if(!merged)groundPlane(mp,74,160,0,-75);const g=mp.g;
  const C=(ax,az,bx,bz,w)=>({a:[ax,az],b:[bx,bz],w}),E=(x,z,rx,rz)=>({e:[x,z,rx,rz]});
  const rockT=rockMap('#8a7e6a',2,1),rockM=M(0xffffff,{map:rockT}),stoneM=M(0x9a958a),woodM=M(0x9a6e44),woodD=M(0x6b4422),fenceM=M(0xa07650);
  const grassTop=tex(32,32,(gg,w,h)=>noise(gg,w,h,'#5aa63e',['#6ab84a','#4f9636']),1,1);const capM=(w,h)=>{const t=grassClone();t.needsUpdate=true;t.repeat.set(w/4,h/4);return M(0xffffff,{map:t,flatShading:false});};
  const box=(r,top,mat,cap)=>{mp.solids.push({r,top});mk(BX(r[1]-r[0],top,r[3]-r[2]),mat,(r[0]+r[1])/2,top/2,(r[2]+r[3])/2,g);if(cap){const c=mk(new THREE.PlaneGeometry(r[1]-r[0],r[3]-r[2]),cap,(r[0]+r[1])/2,top+0.01,(r[2]+r[3])/2,g,false);c.rotation.x=-Math.PI/2;}};
  const water=M(0x3f8fe0,{transparent:true,opacity:0.86,roughness:0.08,metalness:0.1,flatShading:false,emissive:0x0a3a80,emissiveIntensity:0.25});
  mp.keep=[];mp.clear=[[-6,6,-6,1],[-6,6,-151,-141]];
  /* 道：くねくね曲がる土の道（trails は道としてあつかう＝草むら・エンカウントなし） */
  const RP=[[0,0.5],[0,-10],[-8,-22],[-10,-36],[-3,-48],[7,-60],[10,-73],[6,-84],[5,-96],[-5,-108],[-4,-122],[0,-134],[0,-150.5]];
  for(let i=0;i<RP.length-1;i++)mp.trails.push(C(RP[i][0],RP[i][1],RP[i+1][0],RP[i+1][1],1.35));
  // 脇道
  mp.trails.push(C(-8,-22,-18,-26,0.8),C(-1,-46,6,-43.5,0.8),C(6,-60,-6,-70,0.8),C(5,-96,16,-104,0.9),C(-5,-108,-14,-110,0.8));addTrails(mp);
  /* A. ひまわり畑と はちみつの 巣箱 */
  mp.tall.push(E(13,-18,8,6.5),E(-19,-8,6,4.5),E(-20,-34,5,4));
  {const sf=[];for(let i=0;i<220;i++){const x=rnd(5,21),z=rnd(-24,-11.5);if(inA(E(13,-18,8,6.5),x,z,-0.6)&&!onTrail(mp,x,z,0.8))sf.push([x,z]);}addSunflowers(mp,sf);}
  {[[24,-8],[26,-10.5],[23.5,-12.5]].forEach(([x,z],i)=>{pkPut(g,'hay2',K=>{PROP.hay.f(K);K.push(0.05,0.47,0,0.25);PROP.hay.f(K);K.pop();},x,0,z,i*0.4);mp.blocks.push([x-0.6,x+0.6,z-0.5,z+0.5]);});}
  mp.keep.push([4,22,-26,-10],[21,28,-15,-5]);
  /* B. 風車の丘：3段の段々畑。西の階段→2段目の階段→3段目は はしご */
  const T1=[8,30,-56,-30],T2=[14,30,-54,-34],T3=[20,30,-50,-38];
  box(T1,1.2,rockM,capM(22,26));box(T2,2.4,rockM,capM(16,20));box(T3,3.6,rockM,capM(10,12));
  for(let i=0;i<4;i++){const t=(i+1)*0.3;mp.solids.push({r:[6+i*0.5-0.02,6.5+i*0.5+0.02,-44,-41],top:t});mk(BX(0.5,t,3),stoneM,6.25+i*0.5,t/2,-42.5,g);}
  for(let i=0;i<4;i++){const t=1.2+(i+1)*0.3;mp.solids.push({r:[12+i*0.5-0.02,12.5+i*0.5+0.02,-48,-45],top:t});mk(BX(0.5,t,3),stoneM,12.25+i*0.5,t/2,-46.5,g);}
  mp.ladders.push({r:[23.4,24.6,-37.6,-36.8],dir:[0,-1],top:3.6});[23.45,24.55].forEach(x=>mk(BX(0.08,1.5,0.08),woodD,x,3.15,-37.9,g));for(let y=2.6;y<3.7;y+=0.3)mk(BX(1.1,0.06,0.06),woodM,24,y,-37.9,g);
  fenceRect(mp,T3,3.6,{s:[23.2,24.8]},fenceM);mp.keep.push([5,31,-58,-28]);
  // 風車（羽根は回る）
  const wm=spWindmill(mp,26.5,-44,-0.35,6),hub=wm.userData.hub;
  wm.position.set(26.5,3.6,-44);wm.rotation.y=-0.35;mp.circles.push([26.5,-44,1.6]);
  mp.deep.push({a:E(17,-51.5,2.8,2.2),y:2.4});
  /* C. はすの葉の池：葉っぱをジャンプでわたって小島へ */
  mp.water.push({e:[-17,-76,10,7.5]});{const p=mk(CY(1,1,0.04,40),water,-17,0.03,-76,g,false);p.scale.set(10,1,7.5);}
  const lily=M(0x4fae4a,{flatShading:false}),lilyF=M(0xffb6d0,{flatShading:false});
  [[-8.6,-73.4],[-10.9,-74.6],[-13.2,-75.4],[-15.5,-76.6],[-17.6,-77.6]].forEach(([x,z],i)=>{mp.solids.push({c:[x,z,0.95],top:0.12});mk(CY(0.95,0.95,0.06,16),lily,x,0.09,z,g,false);if(i%2===0)mk(SP(0.16,8,6),lilyF,x+0.35,0.2,z-0.2,g,false);});
  mp.solids.push({c:[-21,-78.6,2.4],top:0.22});mk(CY(2.4,2.6,0.4,24),M(0xffffff,{map:grassTop,flatShading:false}),-21,0.06,-78.6,g);
  [[-11,-71],[-24,-72],[-14,-81]].forEach(([x,z])=>{mk(CY(0.7,0.7,0.05,14),lily,x,0.06,z,g,false);});
  /* 小川：池から東へ流れて道を横切る。道には木の橋 */
  mp.water.push({e:[-10,-85,2.6,4.6]},{r:[-9,32,-92,-88.4]});
  {const p=mk(CY(1,1,0.04,24),water,-10,0.03,-85,g,false);p.scale.set(2.6,1,4.6);mk(BX(41,0.04,3.6),water,11.5,0.03,-90.2,g,false);mk(BX(41,0.03,0.4),M(0x6a5a3a,{flatShading:false}),11.5,0.02,-88.3,g,false);mk(BX(41,0.03,0.4),M(0x6a5a3a,{flatShading:false}),11.5,0.02,-92.1,g,false);}
  mp.solids.push({r:[3.4,7.2,-92.6,-87.8],top:0.45},{r:[3.4,7.2,-87.8,-87.1],top:0.3},{r:[3.4,7.2,-87.1,-86.4],top:0.15},{r:[3.4,7.2,-93.3,-92.6],top:0.3},{r:[3.4,7.2,-94,-93.3],top:0.15});
  spPlanks(g,[3.4,7.2,-92.6,-87.8],0.45,{lx:false,rail:0.82,ph:0.1});[[-87.45,0.3],[-86.75,0.15],[-92.95,0.3],[-93.65,0.15]].forEach(([z,t])=>spPlanks(g,[3.4,7.2,z-0.35,z+0.35],t,{lx:false,piles:false}));mp.blocks.push([3,3.5,-92.8,-87.6],[7.1,7.6,-92.8,-87.6]);
  mp.keep.push([-28,32,-95,-66]);
  /* D. キャンプ場（東）：テントと たき火。キャンプの お兄さんが 休ませてくれる */
  const tent=(x,z,ry,col)=>{const t=new THREE.Group();pkPut(t,'tent'+col,K=>{const c=pkTone(col,0.7,0.95),d=pkTone(col,0.7,0.7),H=1.9,W=1.45,Lz=1.5;for(const s of[-1,1])for(let i=0;i<5;i++){const z0=-Lz+i*0.6,z1=z0+0.6,sg=0.05*Math.sin(i*1.5);const cc=K.col({c:i===2?0xf0e6d0:c,j:0.04}),kw=K.kw({k:'cloth'});for(const u of[1,-1])K.face([[0,H-(i%2?0:0.03),z0],[0,H-(i%2?0.03:0),z1],[s*W*0.52,H*0.44-sg,z1],[s*W*0.52,H*0.44-sg,z0]],K.M,[0,u>0?-9:20,0],cc,kw,null,u>0?1:0.55),K.face([[s*W*0.52,H*0.44-sg,z0],[s*W*0.52,H*0.44-sg,z1],[s*W,0.02,z1],[s*W,0.02,z0]],K.M,[0,u>0?-9:20,0],cc,kw,null,u>0?0.96:0.5);}K.face([[-W,0,-Lz],[W,0,-Lz],[0,H,-Lz]],K.M,[0,0.5,5],pkCol(d),7.3);[-1,1].forEach(s=>{K.face([[s*W,0,Lz-0.02],[0,H,Lz-0.02],[s*0.62,0,Lz+0.28]],K.M,[0,0.6,-9],pkCol(d),7.4);K.face([[s*W,0,Lz-0.02],[0,H,Lz-0.02],[s*0.62,0,Lz+0.28]],K.M,[0,0.6,9],pkCol(d).map(v=>v*0.5),7.4);});K.bar([0,0,Lz],[0,H+0.12,Lz],0.03,5,{c:RW.c});K.bar([0,0,-Lz],[0,H+0.12,-Lz],0.03,5,{c:RW.c});K.box(1.0,0.10,1.9,0,0.06,-0.2,{k:'cloth',c:0x6a7a9a,b:0.04});K.ball(0.22,0,0.18,-0.95,{k:'cloth',c:0xf0e8d8,s:[1.3,0.5,0.8]});[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{K.bar([a*W*0.7,H*0.35,b*Lz],[a*(W+0.55),0.02,b*(Lz+0.35)],0.010,3,{k:'cloth',c:0xd8c8a0});K.bar([a*(W+0.55),-0.02,b*(Lz+0.35)],[a*(W+0.62),0.14,b*(Lz+0.37)],0.022,4,{c:RW.d});});},0,0,0);t.position.set(x,0,z);t.rotation.y=ry;g.add(t);mp.circles.push([x,z,1.6]);};
  tent(22,-104,-0.4,0xe07a3a);tent(26,-110,-0.9,0x3a8ad0);
  const fireL=new THREE.PointLight(0xffa040,1.2,9,1.6);fireL.position.set(18,0.8,-110);g.add(fireL);
  [0,1,2,3,4,5].forEach(i=>{const a=i/6*6.28;const l=mk(CY(0.12,0.12,0.9,6),woodD,18+Math.cos(a)*0.35,0.15,-110+Math.sin(a)*0.35,g);l.rotation.set(Math.PI/2-0.5,0,a);});
  for(let i=0;i<10;i++){const a=i/10*6.28;mk(new THREE.DodecahedronGeometry(0.22,0),stoneM,18+Math.cos(a)*0.75,0.12,-110+Math.sin(a)*0.75,g);}
  const flames=[spFlame(g,18,0.52,-110,0.95)];mp.circles.push([18,-110,0.95]);
  [[16,-107.5,0.4],[20.4,-111.6,-1.3]].forEach(([x,z,ry])=>{const lg=mk(CY(0.28,0.3,1.8,8),woodM,x,0.28,z,g);lg.rotation.set(0,ry,Math.PI/2);mp.blocks.push([x-0.9,x+0.9,z-0.35,z+0.35]);});
  const camper=addNPC(mp,{style:'short',hair:0x5a3a1e,top:0x3a8a4a,topD:0x2a6a3a,pants:0x6a5a3a,cap:0xe07a3a},16.2,-111.6,0.6,null,null);
  camper.onTalk=async()=>{const N='キャンプの お兄さん';await say(['やあ、旅の トレーナーかい？','この先は まよいの もり。','たき火で 休んでいくと いいよ。'],N);const i=await choose(['休んでいく','だいじょうぶ']);
    if(i!==0){await say(['気をつけてね。森では 道に まよわないように！'],N);return;}await healAll({map:'hanasaki',spawn:'camp'});await say(['モンスターたちは すっかり 元気に なった！'],'');await say(['もし 森で 負けても、ここまで 運んであげるよ。'],N);};
  mp.keep.push([12,30,-116,-98]);
  /* E. 古い遺跡（西）：こわれた石の門と 石碑。森の神さまの 言い伝え */
  const ruin=M(0xb8b0a0),ruinD=M(0x8a8478);
  [[-24,-100],[-24,-112],[-16,-100],[-16,-112]].forEach(([x,z],i)=>{const h=[3.0,1.6,2.6,3.0][i];pkPut(g,'rpil'+i,K=>spPillar(K,0,0,h,{base:1.16,r:0.44,broken:i===1||i===2}),x,0,z);mp.blocks.push([x-0.6,x+0.6,z-0.6,z+0.6]);});
  pkPut(g,'rlin',K=>{K.box(9.6,0.42,1.0,0,3.62,0,{k:'stone',c:0xa8a090,b:0.07});K.box(9.9,0.18,1.2,0,3.92,0,{k:'stone',c:0xb0a898,b:0.05});for(let i=0;i<14;i++)K.box(0.34,0.16,0.06,-4.5+i*0.69,3.62,0.52,{k:'stone',c:0x8a8272,b:0.01});for(let i=0;i<26;i++)K.leaf(K.r(-4.8,4.8),3.9-K.r(0,0.5),0.62,K.r(-0.6,0.6),K.r(-1.3,-0.4),0.24,0.13,{c:0x4a8a3a});},-20,0,-100);
  [[-20,-106,0.6],[-23,-106.6,-0.3],[-18,-114,1.2]].forEach(([x,z,ry])=>{const b=mk(BX(1.8,0.6,0.9),ruinD,x,0.3,z,g);b.rotation.y=ry;mp.circles.push([x,z,0.8]);});
  {const st=new THREE.Group();st.add(spStele({w:1.4,h:1.8,d:0.3,lines:3}));const leaf=mk(new THREE.CircleGeometry(0.22,5),M(0x4a9a3a,{emissive:0x2a6a2a,emissiveIntensity:0.4,flatShading:false}),0,1.42,0.19,st,false);st.position.set(-20,0,-109);g.add(st);mp.blocks.push([-20.8,-19.2,-109.3,-108.7]);
    mp.inter.push({x:-20,z:-108.2,fz:-109,r:1.3,act:()=>say(['古い 石碑だ。葉っぱの 形が ほられている。','「森に すまう 神は、人の 心の おくを 見る」','「力を 求める 者には 姿を 見せず」','「やさしき 者の 前にのみ、舞いおりる」','……文字は ここで かすれている。'])});}
  mp.tall.push(E(-21,-120,5,3.2),E(-4,-116,3.4,2.6),E(16,-122,6,3.4),E(-22,-55,5,4),E(-12,-140,4,3),E(13,-139,4,3));
  mp.keep.push([-28,-12,-118,-96]);
  /* F. 森の門 */
  entranceGate(mp,0,-147.6,0,'まよいの もり','2ばんどうろ','2ばんどうろ','ハナサキタウン へ');
  const warden=addNPC(mp,{style:'short',hair:0x3a2a1a,top:0x4a6a3a,topD:0x2a4a2a,cap:0x2a3a1a,pants:0x3a3a2a,beard:true},-2.9,-145.6,Math.PI/2,null,(c,dt)=>turnTo(c,Math.PI/2,dt,3));
  warden.onTalk=async()=>{const N='森の 番人';if(G.flags.badges&&G.flags.badges.hanasaki){await say(['その バッジ……ハナサキジムを 突破したんだな。','まよいの もりは 一度 入ると なかなか 出られん。','霧の 谷では、青く 光る キノコを たどるんだぞ。'],N);return;}
    await say(['ここから先は まよいの もり。','森の 神さまが すむ、ふかい 森だ。','ハナサキジムの バッジを 持たない トレーナーは 通せないんだ。'],N);};
  mp.triggers.push({r:[-1.8,1.8,-150.6,-149.4],go:async()=>{if(!(G.flags.badges&&G.flags.badges.hanasaki)){const p=player.grp.position;G.mode='trans';player.st.v=[0,0];warden.talking=true;
      await say(['おっと、待った！'],'森の 番人');lookAt(player,warden);await say(['ハナサキジムの バッジを 持たない トレーナーは 通せないんだ。','森の モンスターは 手ごわいぞ。まずは ジムで 腕を みがいてきな。'],'森の 番人');warden.talking=false;await walkPlayer(p.x,p.z+2);G.mode='field';return;}
    goMap('forest','south');}});
  /* トレーナー */
  addTrainer(mp,'r2_hana',-5.4,-14,Math.PI/2,5);addTrainer(mp,'r2_kouta',13,-63,-Math.PI/2,5.5);addTrainer(mp,'r2_tsubasa',-0.5,-95,Math.PI/2,5.5);addTrainer(mp,'r2_souta',-9.6,-125,Math.PI/2,5.5);
  /* 町の人 */
  addNPC(mp,{style:'bun',hair:0xd8a040,top:0xffd84a,topD:0xe0b830,dress:true,pants:0xffd2a8,cap:0xfff0c0},22,-14.5,-Math.PI/2,['ここの はちみつは、ひまわりの 香りが するのよ。','ひまわり畑の 草むらは、モンスターも 隠れやすいの。']);
  addNPC(mp,{style:'short',hair:0x3a2a1a,top:0x3a7ad0,topD:0x2a5ab0,cap:0xd8c090},-6.5,-70.5,-Math.PI/2,['はすの 葉っぱは、ジャンプで 渡れるよ。','小島に 何か 落ちてるのを 見たんだけど、ぼくは 泳げなくて……'],(c,dt,t)=>{c.grp.rotation.y=-Math.PI/2+Math.sin(t*0.5)*0.3;});
  addNPC(mp,{style:'spiky',hair:0x2a2a2a,top:0xd06030,topD:0xa04020},18,-40,Math.PI,['風車の 上まで 登ると、森まで 見わたせるんだ！','3段目へは、南の はしごを 使おう。']);
  /* 落ちている どうぐ */
  const items=[['r2a',-21,-78.6,0.22,'superpotion',1],['r2b',27.5,-39.6,3.6,'ballplus',2],['r2c',23.5,-52.5,2.4,'potion',2],['r2d',-25.5,-106,0,'revive',1],['r2e',-24,-40,0,'ball',3],['r2f',28,-128,0,'superpotion',1]];
  items.forEach(([id,x,z,y,kind,n])=>{if(G.flags.items[id])return;const b=makeBall();b.scale.setScalar(1.5);b.position.set(x,y+0.25,z);b.rotation.y=rnd(0,6);g.add(b);mp.inter.push({x,z,y,r:1.2,act:async()=>{if(G.flags.items[id])return;G.flags.items[id]=1;b.visible=false;sfx('get');G.bag[kind]=(G.bag[kind]||0)+n;updHud();await say([ITEMS[kind].n+'を '+n+'個 見つけた！']);}});});
  /* 看板 */
  const sign=(x,z,ry,a,b,lines)=>{const s2=makeSign(a,b);s2.position.set(x,0,z);s2.rotation.y=ry;g.add(s2);mp.blocks.push([x-0.9,x+0.9,z-0.3,z+0.3]);mp.inter.push({x,z:z+0.6,fz:z,r:1.3,act:()=>say(lines)});};
  sign(3.2,-3,0,'2番道路','↑ まよいの もり',['看板に書いてある。','「2番道路」 ↑まよいの もり','↓ハナサキタウン']);
  sign(3.8,-40.5,0,'風車の 丘','階段と はしごで 登れる',['看板に書いてある。','「風車の 丘」','「西の 階段から 登れます。3段目へは はしごで」']);
  sign(-3.2,-63.5,0,'はすの 池','葉っぱは 渡れます',['看板に書いてある。','「はすの 池」','「はすの 葉っぱは じょうぶなので、ジャンプで 渡れます」']);
  sign(9.6,-100.2,0,'キャンプ場','たき火で ひと休み',['看板に書いてある。','「キャンプ場」 たき火で ひと休み。']);
  sign(-9.8,-104.2,0,'いにしえの 門','古い 遺跡',['看板に書いてある。','「いにしえの 門」','ずっと 昔の 人が 作った 門らしい。']);
  /* まわりの森と木立 */
  const border=[];for(let z=-0.5;z>-152;z-=2.1){[-30.5,-32.8].forEach((x,k)=>border.push([x+rnd(-0.4,0.4),z+rnd(-0.5,0.5)+k,rnd(0.95,1.3)]));[30.5,32.8].forEach((x,k)=>border.push([x+rnd(-0.4,0.4),z+rnd(-0.5,0.5)-k,rnd(0.95,1.3)]));}
  // 町との境目：町（幅±24）より道路が広いので、角を林で閉じる
  for(const side of [-1,1])for(let x=23.6;x<=31;x+=1.7)for(const z of [-0.3,-1.9])border.push([side*x,z,1.15]);
  // 森の門のまわりは木を密に（森の入口らしく）
  for(let x=-30;x<=30;x+=1.9){if(Math.abs(x)<3.6)continue;[-150.2,-152.4].forEach((z,k)=>border.push([x+rnd(-0.4,0.4),z+rnd(-0.4,0.4),rnd(1.1,1.4)]));if(Math.abs(x)>6)border.push([x+rnd(-0.5,0.5),-147.6+rnd(-0.8,0.8),rnd(1,1.3)]);}
  mp.blocks.push([-34,-29.6,-155,1],[29.6,34,-155,1],[-32,-2.4,-151.5,-148.6],[2.4,32,-151.5,-148.6]);
  for(const side of [-1,1])mp.blocks.push(side<0?[-32,-23.6,-2.5,0.6]:[23.6,32,-2.5,0.6]);
  const items2=items;const clearOf=(x,z,m)=>!onTrail(mp,x,z,m+0.4)&&!blockedPt(mp,x,z,m)&&!mp.keep.some(r=>inR(r,x,z,m*0.5))&&!mp.tall.some(r=>inA(r,x,z,m*0.6))&&!mp.deep.some(d=>inA(d.a,x,z,m*0.6))&&!items2.some(it=>Math.hypot(x-it[1],z-it[2])<m+1.5)&&!mp.circles.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r+m*0.8)&&!inClear(mp,x,z)&&!mp.npcs.some(n=>Math.hypot(x-n.grp.position.x,z-n.grp.position.z)<2.2)&&x>-28&&x<28&&z<-4&&z>-144;
  const clusters=[],bush=[],inner=[];for(let i=0;i<400&&clusters.length<14;i++){const x=rnd(-26,26),z=rnd(-142,-6);if(clearOf(x,z,3.4)&&!clusters.some(c=>Math.hypot(c[0]-x,c[1]-z)<11))clusters.push([x,z]);}
  clusters.forEach(([cx,cz])=>{const n=3+Math.floor(Math.random()*4);for(let j=0;j<n*3;j++){const x=cx+rnd(-3,3),z=cz+rnd(-3,3);if(clearOf(x,z,1.3)&&!inner.some(t=>Math.hypot(t[0]-x,t[1]-z)<1.8))inner.push([x,z,rnd(0.8,1.15)]);}for(let j=0;j<3;j++){const x=cx+rnd(-4,4),z=cz+rnd(-4,4);if(clearOf(x,z,1))bush.push([x,z,rnd(0.8,1.1)]);}});
  addForest(mp,border,false);addForest(mp,inner,true);addBushes(mp,bush,true);
  const rocks=[[-26,-20,1.1],[25,-24,0.9],[-27,-62,1.2],[28,-80,1.0],[-6,-130,0.9],[27,-140,1.1],[-28,-130,1.0]];
  rocks.forEach(([x,z,sc])=>{const r=mk(new THREE.DodecahedronGeometry(sc,0),rockM,x,sc*0.55,z,g);r.rotation.set(rnd(0,3),rnd(0,3),0);r.scale.y=0.75;mp.circles.push([x,z,sc*0.95]);});
  addTall(mp,null,18);addDeep(mp);
  makeFlowers(g,320,[-29,29,-146,-2],(x,z)=>!onTrail(mp,x,z,0.3)&&!mp.tall.some(r=>inA(r,x,z,0.3))&&!mp.deep.some(d=>inA(d.a,x,z,0.3))&&!blockedPt(mp,x,z,0.4)&&!mp.keep.slice(0,2).some(r=>inR(r,x,z)));
  addGrass(mp,[-30,30,-149,0],13000);finishFences(mp,fenceM);
  mp.spawns={r2south:[0,-2.5,Math.PI],forest:[0,-146,0],camp:[15.4,-108.6,Math.PI*0.75]};
  /* 動くもの：風車の羽根・たき火 */
  mp.update=(dt,t)=>{hub.rotation.z-=dt*0.9;flames.forEach((f,i)=>{const k=1+Math.sin(t*(9+i*3)+i)*0.18;f.scale.set(k,1.5+Math.sin(t*7+i*2)*0.25,k);});fireL.intensity=1.1+Math.sin(t*13)*0.15+Math.sin(t*7.3)*0.1;};
  if(!merged)mp.triggers.push({r:[-1.6,1.6,0.6,3],go:()=>goMap('hanasaki','north')});
  mp.camOff=[0,11,12];mp.song='route';return mp;}
// ハナサキタウンに2番道路をつなげる（町の北の門の先）
function mergeRoute2(mp){const r=buildRoute2(true);mergeSub(mp,r,R2_OZ);mp.zones=[{r:[-32,32,-48.5-151,-48.5],area:'2ばんどうろ',song:'route'}];mp.areas=[mp.bounds,[-32,32,-48.5-151,-48.4]];}
