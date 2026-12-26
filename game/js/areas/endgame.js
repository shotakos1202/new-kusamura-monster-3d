// areas/endgame：クリアの あとの 世界（2026-12-24）。9・10・11ばんどうろ／チャンピオンスタジアム／リーグの 部屋／3つの 島
// 前作の「チャンピオンリーグ」「かくしエリア」を 3D版に した もの。入口は エンディング（F.gameClear）まで ガードマンが 立つ
const EG_C=(ax,az,bx,bz,w)=>({a:[ax,az],b:[bx,bz],w}),EG_E=(x,z,rx,rz)=>({e:[x,z,rx,rz]});
const EG_GUARD={style:'short',hair:0x2a2a2a,top:0x3a4a8a,topD:0x2a3a6a,pants:0x2a2a3a,cap:0x3a4a8a};
/* 町・山がわの 入口：クリアまでは 通れない */
function egGate(mp,o){const F=G.flags,open=!!F.gameClear,gt=entranceGate(mp,o.x,o.z,o.ry,o.n,o.sub||'スタジアムへ',o.back,'');if(o.y)gt.position.y=o.y;
  if(open)mp.triggers.push({r:o.r,go:()=>goMap(o.map,o.sp)});else{mp.blocks.push(o.r.map((v,i)=>v+(i%2?0.5:-0.5)));}
  addNPC(mp,Object.assign({},EG_GUARD),o.gx,o.gz,o.gry,open?['クリア おめでとう！ この先は チャンピオンスタジアムへ 続く 道だ。','強い モンスターが 多い。気を つけてな！']:['この先は、チャンピオンスタジアムへ 続く 道だ。','物語を 最後まで 歩いた トレーナーだけが、通れるんだよ。']);}
/* ---------- 置き物 ---------- */
Object.assign(PROP,{
  banner:{r:[0.6,0.6],f:K=>{K.box(0.5,0.18,0.5,0,0.09,0,{k:'stone',c:0xb8b0a0,b:0.03});K.bar([0,0.1,0],[0,3.5,0],0.05,7,{k:'metal',c:0xd8b860});K.bar([-0.06,3.3,0],[0.95,3.3,0],0.03,5,{k:'metal',c:0xd8b860});K.ball(0.09,0,3.56,0,{k:'gold',c:0xf0c850});const c=K.col({c:0x2a4a9a,j:0}),g=K.col({c:0xf0c850,j:0}),kw=K.kw({k:'cloth'});[-1,1].forEach(s=>{K.face([[0.08,3.28,s*0.01],[0.92,3.28,s*0.01],[0.92,1.75,s*0.01],[0.5,1.40,s*0.01],[0.08,1.75,s*0.01]],K.M,[0.5,2.5,-s*9],c,kw);K.face([[0.5,2.95,s*0.02],[0.74,2.55,s*0.02],[0.5,2.1,s*0.02],[0.26,2.55,s*0.02]],K.M,[0.5,2.5,-s*9],g,kw);});}},
  balloon:{r:[2.2,2.2],f:K=>{const C=[0xe85a4a,0xf4ece0,0xf0b040,0xf4ece0];const n=16,pf=[[0.35,0],[1.1,0.8],[1.9,1.9],[2.15,2.9],[1.85,3.9],[1.0,4.6],[0,4.85]];for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283,c=K.col({c:C[(i>>1)%4],j:0.02}),kw=K.kw({k:'cloth'});for(let q=0;q<pf.length-1;q++)K.face([[Math.cos(a)*pf[q][0],1.7+pf[q][1],Math.sin(a)*pf[q][0]],[Math.cos(b)*pf[q][0],1.7+pf[q][1],Math.sin(b)*pf[q][0]],[Math.cos(b)*pf[q+1][0],1.7+pf[q+1][1],Math.sin(b)*pf[q+1][0]],[Math.cos(a)*pf[q+1][0],1.7+pf[q+1][1],Math.sin(a)*pf[q+1][0]]].filter((v,j)=>!(q===pf.length-2&&j===3)),K.M,[0,4.2,0],c,kw);}K.box(0.86,0.62,0.86,0,0.40,0,{k:'cloth',c:0xa87c4c,b:0.05});K.box(0.94,0.08,0.94,0,0.72,0,{c:0x7a5430});[-1,1].forEach(a=>[-1,1].forEach(b=>K.bar([a*0.4,0.72,b*0.4],[a*0.25,1.75,b*0.25],0.014,4,{k:'cloth',c:0x5a4a3a})));}},
  wheat:{r:[3.6,2.6],soft:1,f:K=>{for(let i=0;i<190;i++){const x=-1.75+(i%19)*0.194+K.r(-0.06,0.06),z=-1.2+((i/19)|0)*0.266+K.r(-0.06,0.06),h=K.r(0.72,0.95),l=K.r(-0.08,0.08);K.bar([x,0,z],[x+l,h,z],0.013,3,{k:'cloth',c:0xa8882c});K.lathe([[0.02,0],[0.055,0.07],[0.042,0.20],[0,0.30]],4,x+l,h-0.02,z,{k:'cloth',c:0xffd23c,lo:1});if(i%4===0)K.leaf(x,0,z,K.r(0,6.28),1.2,0.4,0.03,{k:'cloth',c:0xd0b050});}}},
  sunf:{r:[1.8,1.4],soft:1,f:K=>{for(let i=0;i<9;i++){const x=K.r(-0.75,0.75),z=K.r(-0.55,0.55),h=K.r(0.9,1.4);K.bar([x,0,z],[x,h,z],0.022,4,{k:'leaf',c:0x5a8a34});for(let j=0;j<3;j++)K.leaf(x,h*(0.3+j*0.2),z,K.r(0,6.28),0.4,0.26,0.16,{c:0x5a9a3c});K.push(x,h,z,0.2,0.9);for(let j=0;j<11;j++){const a=j/11*6.283;K.face([[0,0.02,0],[Math.cos(a-0.2)*0.15,0.03,Math.sin(a-0.2)*0.15],[Math.cos(a)*0.24,0.04,Math.sin(a)*0.24],[Math.cos(a+0.2)*0.15,0.03,Math.sin(a+0.2)*0.15]],K.M,[0,-3,0],K.col({c:0xf4c020}),K.kw({k:'cloth'}));}K.lathe([[0.10,0.03],[0.09,0.06],[0,0.07]],9,0,0,0,{k:'earth',c:0x5a3a1e});K.pop();}}},
  spire:{r:[1.5,1.5],f:K=>{K.lathe([[0.62,0],[0.50,0.9],[0.36,2.0],[0.18,3.1],[0,3.6]],6,0,0,0,{k:'stone',c:0x6a6478,tw:0.25});K.lathe([[0.36,0],[0.26,0.8],[0.12,1.5],[0,1.9]],5,0.55,0,0.25,{k:'stone',c:0x787088,rz:-0.15});for(let i=0;i<5;i++){const y=0.6+i*0.6;K.bar([Math.cos(i*2)*0.42*(1-y/5),y,Math.sin(i*2)*0.42*(1-y/5)],[Math.cos(i*2+0.9)*0.40*(1-y/5),y+0.45,Math.sin(i*2+0.9)*0.40*(1-y/5)],0.03,4,{k:'glow',c:0xffe860});}}}
});
/* 花びら・雪・火の粉：ふわふわ 落ちる つぶ */
function egPetals(mp,col,n,up){const b=mp.bounds,g=new THREE.BufferGeometry(),p=new Float32Array(n*3),s=[];for(let i=0;i<n;i++){p[i*3]=rnd(b[0],b[1]);p[i*3+1]=rnd(0,9);p[i*3+2]=rnd(b[2],b[3]);s.push([rnd(0.5,1.2),rnd(0,6.28)]);}g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.PointsMaterial({color:col,size:0.13,transparent:true,opacity:0.9,depthWrite:false}));m.frustumCulled=false;mp.g.add(m);
  spTick(mp,(dt,t)=>{for(let i=0;i<n;i++){p[i*3]+=(0.5+Math.sin(t+s[i][1])*0.5)*dt*s[i][0];p[i*3+1]+=(up?1:-1)*dt*0.7*s[i][0];if(p[i*3+1]<0)p[i*3+1]=9;if(p[i*3+1]>9)p[i*3+1]=0;if(p[i*3]>b[1])p[i*3]=b[0];}g.attributes.position.needsUpdate=true;});}
function egTrees(mp,pts){const ft=pts.filter(([x,z])=>!onRoad(mp,x,z,1)&&!mp.tall.some(a=>inA(a,x,z,0.5))&&!inWaterM(mp,x,z,1.2)).map(([x,z])=>[x,z,rnd(0.9,1.15)]);addForest(mp,ft,false);ft.forEach(([x,z,sc])=>mp.circles.push([x,z,0.7*sc]));}
function egProps(mp,L){L.forEach(([k,x,z,ry,s,y])=>putProp(mp,k,x,z,ry||0,{s:s||1,y:y||0}));}

/* ---------- 9ばんどうろ：桜の 街道（東＝セセラギシティ、西＝スタジアム） ---------- */
function buildRoute9(){const mp=newMap(),g=mp.g;mp.area='9ばんどうろ';mp.bounds=[-2,100,-28,18];mp.natureCap=30;groundPlane(mp,108,50,49,-5);mp.sky=0xbfe0ff;
  mp.trails.push(EG_C(-2,0,18,-3,1.5),EG_C(18,-3,36,2,1.5),EG_C(36,2,64,2,1.5),EG_C(64,2,82,-3,1.5),EG_C(82,-3,100,0,1.5),EG_C(50,2,50,-9,1.1));addTrails(mp);
  mp.water.push({e:[50,-16,15,6]});{const w=mk(CY(1,1,0.04,40),yhWaterM(),50,0.03,-16,g,false);w.scale.set(15,1,6);}
  yhDeck(mp,[48.7,51.3,-16.5,-9.4]);yhDeck(mp,[46.6,53.4,-19.2,-16.4]);
  mp.tall.push(EG_E(14,-14,6,4.5),EG_E(28,10,7,4),EG_E(72,11,7,4),EG_E(86,-14,6,5),EG_E(28,-19,5,3.4),EG_E(72,-20,4.5,3));
  addTrainer(mp,'r9_kei',36,-1.6,0,4);addTrainer(mp,'r9_mio',66,5.6,Math.PI,4.5);
  yhSign(mp,93,-4,0,'9ばんどうろ','←スタジアム',['看板に書いてある。','「9ばんどうろ 桜の 街道」 ←チャンピオンスタジアム','→セセラギシティ']);
  addNPC(mp,{style:'bun',hair:0x8a4a2a,top:0xf4b8cc,topD:0xe098ac,dress:true,pants:0xffd2a8},51.8,-18.2,-0.6,['この 桜は、一年じゅう 咲いているの。','昔の チャンピオンが、勝つたびに 1本ずつ 植えたんですって。']);
  yhItems(mp,[['r9a',96,-22,0,'maxrevive',1],['r9b',4,13,0,'candy',1],['r9c',50,-18.6,0.3,'hyperpotion',3]]);
  const tp=[];for(let x=0;x<=98;x+=3.0)tp.push([x+rnd(-0.4,0.4),-26.6+rnd(-0.4,0.4)],[x+rnd(-0.4,0.4),16.4+rnd(-0.4,0.4)]);/* 道ぞいの 並木 */for(let x=7;x<96;x+=6.2){const y=x<18?-3*x/18:x<36?-3+(x-18)*5/18:x<64?2:x<82?2-(x-64)*5/18:-3+(x-82)/6;if(Math.abs(x-50)>4)tp.push([x,y-4.4]);tp.push([x+2,y+4.4]);}egTrees(mp,tp.filter(([x,z])=>!(x<4&&Math.abs(z)<4)&&!(x>94&&Math.abs(z)<4)&&Math.hypot(x-36,z+1.6)>2&&Math.hypot(x-66,z-5.6)>2&&!(x>90&&x<96&&z<-2&&z>-6)));
  mp.blocks.push([-3,101,-29,-27.4],[-3,101,17.2,19]);
  [[24,0.8],[44,-1],[58,-1],[76,1.6]].forEach(([x,z],i)=>putProp(mp,'banner',x,z+(i%2?-0.6:0),0));bench(mp,46,-7.6,0);bench(mp,54,-7.6,0);
  addTall(mp,null,18);makeFlowers(g,200,[0,98,-25,15],(x,z)=>!onRoad(mp,x,z,0.3)&&!blockedPt(mp,x,z,0.5)&&!inWaterM(mp,x,z,0.6)&&!mp.tall.some(a=>inA(a,x,z,0.3)));addGrass(mp,[0,98,-26,15],3500);egPetals(mp,0xffb8d0,170);
  entranceGate(mp,0.4,0,-Math.PI/2,'スタジアム','チャンピオンリーグ','9ばんどうろ','');entranceGate(mp,97.8,0,Math.PI/2,'セセラギシティ','水の 町','9ばんどうろ','');
  mp.triggers.push({r:[-2,-1.6,-2,2],go:()=>goMap('stadium','east')},{r:[99.6,100,-2,2],go:()=>goMap('seseragi','r9')});
  mp.spawns={west:[1.8,0,Math.PI/2],east:[96.2,0,-Math.PI/2]};mp.camOff=[0,11,12];mp.song='routeHero';return mp;}

/* ---------- 10ばんどうろ：雲の 上の 尾根（南＝とがった いわの やま、北＝スタジアム） ---------- */
function buildRoute10(){const mp=newMap(),g=mp.g;mp.area='10ばんどうろ';mp.deepArea='10ばんどうろ';mp.bounds=[-26,26,-112,0.6];mp.areas=[[-26,26,-46,0.6],[-1.7,1.7,-68,-45],[-26,26,-112,-67]];mp.land=[mp.areas[0],mp.areas[2]];mp.nature=false;mp.pine=0.8;mp.sky=0xa8d0f4;mp.fog=[0xb8d8f6,30,74];
  groundPlane(mp,54,48,0,-22.4);groundPlane(mp,54,47,0,-90);mp.grassR=[-27,27,-113,1];
  mp.trails.push(EG_C(0,0,0,-46,1.5),EG_C(0,-68,0,-84,1.5));addTrails(mp);
  // つり橋：雲海を わたる
  mp.solids.push({r:[-1.7,1.7,-68.4,-45.4],top:0.3});pkPut(g,'r10bridge',K=>{const y=z=>0.24-Math.sin((z+45.4)/-23*Math.PI)*0.0;for(let i=0;i<46;i++)K.box(3.1,0.09,0.44,0,y(-45.6-i*0.5),-45.7-i*0.5,{c:0x9a7044,j:0.16});[-1.6,1.6].forEach(x=>{for(let i=0;i<24;i++){const z=-45.4-i,s=t=>1.5-Math.sin((t+45.4)/-23*Math.PI)*0.45;K.bar([x,s(z),z],[x,s(z-1),z-1],0.045,5,{k:'cloth',c:0xc8b088});K.bar([x,0.25,z],[x,s(z),z],0.02,4,{k:'cloth',c:0xc8b088});}[-45.4,-68.4].forEach(z=>{K.box(0.4,2.6,0.4,x,1.2,z,{c:0x6e4a2a});K.box(0.5,0.12,0.5,x,2.55,z,{k:'metal',c:0x4a4c50});});});},0,0,0);
  // 段々：北がわは 2段の 高台と 石段
  tkBox(mp,[-26,26,-112,-86],1.2);tkStairs(mp,0,-86,0);tkBox(mp,[-26,-6,-112,-96],2.4);tkBox(mp,[6,26,-112,-96],2.4);tkStairs(mp,-14,-96,1.2);tkStairs(mp,14,-96,1.2);
  mp.tall.push(EG_E(-15,-12,6,4.5),EG_E(15,-14,6,4.5),EG_E(-14,-34,6,5),EG_E(16,-34,6,4),EG_E(-14,-76,6,4),EG_E(14,-77,6,4));mp.deep.push({a:EG_E(-15,-104,6,4),y:2.4},{a:EG_E(16,-104,6,4),y:2.4});
  /* 高台の 石だたみ */pkPut(g,'r10pave',K=>{for(let i=0;i<12;i++)for(let q=-1;q<=1;q++)K.box(1.0+K.r(-0.1,0.1),0.08,1.75,q*1.12+K.r(-0.05,0.05),1.215,-88.6-i*1.92+K.r(-0.1,0.1),{k:'stone',c:0xb8b0a0,j:0.10,b:0.03,ry:K.r(-0.04,0.04)});for(let i=0;i<11;i++)[-1,1].forEach(s=>K.box(0.95,0.07,0.9,s*(2.9+i*1.0),1.21,-94.4+K.r(-0.15,0.15),{k:'stone',c:0xa8a294,j:0.10,b:0.03,ry:K.r(-0.1,0.1)}));},0,0,0);
  addTrainer(mp,'r10_riki',-3.4,-24,Math.PI/2,5);addTrainer(mp,'r10_ema',3.6,-78,-Math.PI/2,5);
  yhSign(mp,4,-4,0,'10ばんどうろ','↑スタジアム',['看板に書いてある。','「10ばんどうろ 雲の 尾根」 つり橋の 先に スタジアム']);
  mp.inter.push({x:3.4,z:-44.4,r:1.5,act:()=>say(['橋の 下は、見わたすかぎりの 雲の 海だ。','雲の 切れ間に、とよっちょむらの 赤い 屋根が 小さく 見えた。'])});
  yhItems(mp,[['r10a',-23,-108,2.4,'candy',1],['r10b',23,-108,2.4,'ballultra',5],['r10c',-22,-3,0,'maxrevive',1]]);
  const tp=[];for(let z=-3;z>-44;z-=4)tp.push([-24.6,z],[24.6,z]);for(let z=-70;z>-84;z-=4)tp.push([-24.6,z],[24.6,z]);egTrees(mp,tp);
  egProps(mp,[['dpost',-3.2,-43.4],['dpost',3.2,-43.0],['dpost',-3.2,-70.4],['dpost',3.2,-70.4],['torch',-3,-84.2],['torch',3,-84.2],['cairn',-8,-20],['cairn',8,-40],['flags',-9,-6,0.2],['flags',10,-72,-0.2],['banner',-3,-108,0,1,1.2],['banner',2.2,-108,0,1,1.2]]);
  mp.blocks.push([-27,-2,0.2,1.2],[2,27,0.2,1.2],[-27,-2,-113,-111.4],[2,27,-113,-111.4],[-27,-1.75,-46.6,-45],[1.75,27,-46.6,-45],[-27,-1.75,-68.6,-67],[1.75,27,-68.6,-67],[-27,-25.6,-113,1],[25.6,27,-113,1]);
  addTall(mp,null,18);addDeep(mp);makeFlowers(g,120,[-24,24,-84,-1],(x,z)=>(z>-44||z<-69)&&!onRoad(mp,x,z,0.3)&&!blockedPt(mp,x,z,0.5)&&!mp.tall.some(a=>inA(a,x,z,0.3)));
  {const fj=new THREE.Group();mk(new THREE.ConeGeometry(46,44,9),M(0x7a88aa),0,8,0,fj,false);mk(new THREE.ConeGeometry(15.7,15,9),M(0xffffff),0,22.6,0,fj,false);fj.position.set(-60,-6,-170);g.add(fj);}
  entranceGate(mp,0,-1.4,0,'10ばんどうろ','雲の 尾根','とがった いわの やま','');entranceGate(mp,0,-110.4,0,'スタジアム','チャンピオンリーグ','10ばんどうろ','');
  mp.triggers.push({r:[-1.8,1.8,0.2,0.6],go:()=>goMap('crag','r10')},{r:[-1.8,1.8,-112,-111.6],go:()=>goMap('stadium','south')});
  mp.spawns={south:[0,-3.2,Math.PI],north:[0,-108.6,0]};mp.camOff=[0,11,12];mp.song='crag';return mp;}

/* ---------- 11ばんどうろ：夕やけの 風車の 丘（西＝タカネシティ、東＝スタジアム） ---------- */
function buildRoute11(){const mp=newMap(),g=mp.g;mp.area='11ばんどうろ';mp.bounds=[-2,100,-30,18];mp.natureCap=20;groundPlane(mp,108,52,49,-6);mp.sky=0xf2a878;mp.fog=[0xf0ac80,30,74];mp.light=[0.62,1.25];mp.sunC=0xffc08a;
  mp.trails.push(EG_C(-2,0,16,3,1.5),EG_C(16,3,34,-3,1.5),EG_C(34,-3,56,1,1.5),EG_C(56,1,78,-3,1.5),EG_C(78,-3,100,0,1.5),EG_C(56,1,56,-10,1.0));addTrails(mp);
  // 風車の 丘
  tkBox(mp,[46,66,-26,-12],1.2);tkStairs(mp,56,-12,0);[[49.5,0.25],[62.5,-0.25]].forEach(([x,r])=>{tkWindmill(mp,x,-22,r).position.y=1.2;});tkWindmill(mp,14,-20,0.2);tkWindmill(mp,88,-22,-0.3);
  mp.inter.push({x:56,z:-24.4,y:1.2,r:2,act:()=>say(['丘の 上から、西の 空を ながめた……','オレンジ色の 空に、一番星が 光っている。','遠くに、スタジアムの 金色の 屋根が かがやいて 見える。'])});
  mp.tall.push(EG_E(10,-11,6,4),EG_E(26,9,7,4.5),EG_E(34,-16,6,5),EG_E(74,10,7,4),EG_E(78,-15,5,5),EG_E(92,9,4,4));
  addTrainer(mp,'r11_sora',44,2.8,Math.PI,4.5);addTrainer(mp,'r11_gen',68,-4.2,0,5);
  yhSign(mp,5,-3.4,0,'11ばんどうろ','→スタジアム',['看板に書いてある。','「11ばんどうろ 風車の 丘」 →チャンピオンスタジアム','←タカネシティ']);
  addNPC(mp,{style:'spiky',hair:0x5a3a1a,top:0xe8b040,topD:0xc89020,cap:0x7a5a3a,pants:0x4a5a7a},22,-7.4,0,['ここの 小麦は、パンに すると 最高なんだ！','スタジアムの 名物「チャンピオンパン」は、ぜんぶ この 畑の 小麦さ。']);
  yhItems(mp,[['r11a',95,-26,0,'hyperpotion',5],['r11b',3,14,0,'maxrevive',1],['r11c',63.6,-14,1.2,'candy',1]]);
  const tp=[];for(let x=0;x<=98;x+=3.2)tp.push([x+rnd(-0.4,0.4),-28.6+rnd(-0.4,0.4)],[x+rnd(-0.4,0.4),16.6+rnd(-0.4,0.4)]);egTrees(mp,tp);mp.blocks.push([-3,101,-31,-29.4],[-3,101,17.2,19]);
  const W=[];for(let i=0;i<4;i++)for(let j=0;j<2;j++)W.push(['wheat',16+i*3.8,-13.2+j*2.9-((i%2)*0.3)],['wheat',50+i*3.9,8+j*2.9]);egProps(mp,W.filter(([k,x,z])=>!mp.tall.some(a=>inA(a,x,z,1.6))&&!(x>19&&x<25&&z>-10)));
  egProps(mp,[['balloon',84,-9.5],['balloon',38,11.5,0.7],['banner',30,1.4],['banner',52,4.4],['banner',82,1.2],['hay',20,-4.6,0.4],['hay',62,5.2,1.2],['barrow',25.4,-6.6,1.2],['sunf',8,6.6],['sunf',40,-7.4],['sunf',72,-8.6],['sunf',64,-8.4],['sunf',12.4,8]]);
  addTall(mp,null,18);makeFlowers(g,120,[0,98,-26,15],(x,z)=>!onRoad(mp,x,z,0.3)&&!blockedPt(mp,x,z,0.5)&&solidTop(mp,x,z)<0.1&&!mp.tall.some(a=>inA(a,x,z,0.3)));addGrass(mp,[0,98,-28,15],3000);
  entranceGate(mp,0.4,0,-Math.PI/2,'タカネシティ','風の 町','11ばんどうろ','');entranceGate(mp,97.8,0,Math.PI/2,'スタジアム','チャンピオンリーグ','11ばんどうろ','');
  mp.triggers.push({r:[-2,-1.6,-2,2],go:()=>goMap('takane','r11')},{r:[99.6,100,-2,2],go:()=>goMap('stadium','west')});
  mp.spawns={west:[1.8,0,Math.PI/2],east:[96.2,0,-Math.PI/2]};mp.camOff=[0,11,12];mp.song='routeHero';const mu=mp.mills.slice();spTick(mp,dt=>mu.forEach(h=>{h.rotation.z+=dt*0.7;}));return mp;}

/* ---------- チャンピオンスタジアム（外） ---------- */
function egStadium(par){pkPut(par,'stadium',K=>{const RX=22,RZ=15,n=40,P=(a,k,y)=>[Math.cos(a)*RX*k,y,Math.sin(a)*RZ*k],TY=[0xe8593a,0x3f8ee6,0x55ad38,0xe8bd2c,0x9a5ae0,0xe05a9a,0x5ab8d8,0x8a7a5a];
   const door=a=>Math.abs(Math.atan2(Math.sin(a-Math.PI/2),Math.cos(a-Math.PI/2)))<0.17;
   for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283,m=(a+b)/2,d=door(m);const Q=(k0,y0,k1,y1,o,cc)=>K.face([P(a,k0,y0),P(b,k0,y0),P(b,k1,y1),P(a,k1,y1)],K.M,cc||[0,(y0+y1)/2,0],K.col(Object.assign({j:0.03},o)),K.kw(o));
     Q(1.10,0,1.10,0.7,{k:'stone',c:0xb8b0a0});Q(1.10,0.7,1.0,0.75,{k:'stone',c:0xcac2b2},[0,-9,0]);if(!d){Q(1.0,0.7,1.0,4.6,{k:'plaster',c:0xf0ece4});Q(1.004,1.2,1.004,3.9,{k:'glass',c:0x4a7aa8});}
     /* タイプの 色の モザイク */Q(1.02,4.6,1.05,6.0,{k:'tile',c:TY[i%8]});Q(1.05,6.0,1.03,6.4,{k:'gold',c:0xe0b848});Q(1.03,6.4,1.10,9.6,{k:'plaster',c:0xf4f0e8});Q(1.10,9.6,1.12,10.0,{k:'gold',c:0xe0b848});
     /* 屋根：ガラスの 花びら */Q(1.12,10.0,0.82,13.0,{k:i%2?'glass':'plaster',c:i%2?0x9ad0f0:0xf6f2ea},[0,6,0]);Q(0.82,13.0,0.48,14.6,{k:i%2?'plaster':'glass',c:i%2?0xf6f2ea:0x9ad0f0},[0,6,0]);Q(0.48,14.6,0.46,14.9,{k:'gold',c:0xe0b848},[0,6,0]);
     K.bar(P(a,1.03,0.6),P(a,1.12,9.9),0.20,5,{k:'gold',c:0xd8b050,r2:0.26});K.bar(P(a,1.12,10.0),P(a,0.47,14.8),0.13,4,{k:'gold',c:0xd8b050});if(i%4===0){const q=P(a,1.12,10);K.bar(q,[q[0]*1.02,q[1]+2.6,q[2]*1.02],0.05,5,{k:'metal',c:0xd0d4d8});const c=K.col({c:TY[(i/4)%8],j:0}),kw=K.kw({k:'cloth'});[-1,1].forEach(s=>K.face([[q[0]*1.02,q[1]+2.5,q[2]*1.02],[q[0]*1.02+1.3,q[1]+2.2,q[2]*1.02],[q[0]*1.02,q[1]+1.8,q[2]*1.02]],K.M,[q[0],q[1]+2,q[2]-s*20],c,kw));}}
   /* 正面の 大きな 門 */const z=RZ;[-1,1].forEach(s=>{K.box(1.5,8.4,2.2,s*4.2,4.2,z+0.2,{k:'stone',c:0xe8e0d0,b:0.10});K.box(1.9,0.6,2.6,s*4.2,8.6,z+0.2,{k:'gold',c:0xe0b848});K.lathe([[0.7,0],[0.5,0.4],[0.62,1.1],[0,1.9]],8,s*4.2,8.9,z+0.2,{k:'glow',c:0xffd070});for(let i=0;i<3;i++)K.box(0.9,1.4,0.10,s*4.2,2.0+i*2.0,z+1.34,{k:'tile',c:TY[i*2+(s>0?1:0)]});});
   K.box(9.9,1.5,2.0,0,7.4,z+0.2,{k:'stone',c:0xf0e8d8,b:0.08});K.box(6.4,1.0,0.12,0,7.4,z+1.26,{k:'paint',c:0x2a3a7a,j:0});K.lathe([[0.62,0],[0.62,0.10],[0.4,0.16]],5,0,7.4,z+1.30,{rx:Math.PI/2,k:'gold',c:0xf0c850});[-2.0,2.0].forEach(x=>K.lathe([[0.32,0],[0.32,0.08],[0.2,0.12]],5,x,7.4,z+1.30,{rx:Math.PI/2,k:'gold',c:0xf0c850}));
   K.box(6.9,6.6,0.2,0,3.3,z-0.6,{k:'metal',c:0x3a3e4a,b:0});[-1.7,1.7].forEach(x=>{K.box(3.1,5.6,0.14,x,2.8,z-0.42,{k:'glass',c:0x6ab0d8,b:0});K.box(0.12,5.6,0.2,x+(x<0?1.5:-1.5),2.8,z-0.36,{k:'gold',c:0xe0b848});});K.box(7.0,0.2,1.8,0,6.0,z+0.9,{k:'glow',c:0xfff0c8,b:0});for(let i=0;i<4;i++)K.box(8.6-i*0.4,0.18,0.5,0,0.09+i*0.0,z+3.0-i*0.5,{k:'stone',c:0xd0c8b8});},0,0,0);}
function buildStadium(){const mp=newMap(),g=mp.g,F=G.flags;mp.area='チャンピオンスタジアム';mp.bounds=[-40,40,-76,0.6];mp.natureCap=24;groundPlane(mp,88,86,0,-38);mp.sky=0xa8d4ff;mp.fog=[0xa8d4ff,34,84];
  paveRect(mp,[-3,3,-34,0.6],'#d8d0c0');paveRect(mp,[-40,-3,-18.6,-14.6],'#d8d0c0');paveRect(mp,[3,40,-18.6,-14.6],'#d8d0c0');paveRect(mp,[-14,14,-32,-23],'#e4dcc8');
  const st=new THREE.Group();egStadium(st);st.position.set(0,0,-52);g.add(st);
  for(let a=0;a<36;a++){const t=a/36*6.283,x=Math.cos(t)*23.4,z=-52+Math.sin(t)*15.6;if(Math.abs(x)<3.4&&z>-40)continue;mp.circles.push([x,z,2.3]);}mp.blocks.push([-20,20,-62,-42],[-24,24,-56,-48],[-5.2,-3.4,-37.6,-35],[3.4,5.2,-37.6,-35],[-5,5,-41.8,-36.7]);
  mp.triggers.push({r:[-1.6,1.6,-36.9,-36.0],go:()=>goMap('stadiumIn','door')});
  {const f=spFountain(mp,-8.6,-27.4);const f2=spFountain(mp,8.6,-27.4);}
  /* 三柱の 神の 像 */spGymStatue(mp,-6,-10.6,0xb0b8a8,'森',0x5ad06a);spGymStatue(mp,0.0-6,-22.0,0xc0c0c8,'空',0x8ac8ff);spGymStatue(mp,6,-10.6,0xa8b4c0,'海',0x4a9af0);spGymStatue(mp,6,-22.0,0xc8c0a8,'光',0xffd86a);[[-6,-10.6],[-6,-22],[6,-10.6],[6,-22]].forEach(([x,z])=>mp.blocks.push([x-0.55,x+0.55,z-0.55,z+0.55]));
  mp.inter.push({x:-6,z:-9.6,fz:-10.6,r:1.1,act:()=>say(['「森の 神 ウッピー」の 像だ。'])},{x:-6,z:-21,fz:-22,r:1.1,act:()=>say(['「空の 神 ミネゾーウ」の 像だ。'])},{x:6,z:-9.6,fz:-10.6,r:1.1,act:()=>say(['「海の 神 さざなみ」の 像だ。'])},{x:6,z:-21,fz:-22,r:1.1,act:()=>say(['まだ 名前の ない 台座だ。','「次の 伝説は、きみだ」と 刻まれている。'])});
  yhSign(mp,4.6,-31.6,0,'チャンピオン','スタジアム',['看板に書いてある。','「チャンピオンスタジアム」','えらばれし トレーナーが 集まる 場所。']);
  addNPC(mp,{style:'spiky',hair:0x1c1820,top:0xe8b820,topD:0xc89800,pants:0x3a3a4a,scale:0.8},-9,-20.6,0.6,F.champion?['あっ、チャンピオンだ！ サイン ください！！']:['ここが チャンピオンスタジアム！','いつか ぼくも ここで 戦ってみたいなあ。']);
  addNPC(mp,{style:'bun',hair:0x2a1a14,top:0xe05a8a,topD:0xc03a6a,dress:true,pants:0xffd2a8},10,-21.4,-0.6,['リーグの 決勝は、スタジアムの いちばん 奥で おこなわれるのよ。']);
  addNPC(mp,{style:'short',hair:0xe8e0c8,top:0x7a5a3a,topD:0x5a3a1a,beard:true,pants:0x4a3a2a},16,-13,Math.PI,['屋根の かざりは、15の タイプを あらわしておる。','勝った 者の 名は、ロビーの 金の 板に 刻まれるんじゃ。']);
  for(const x of[-34,-28,-22,-16,16,22,28,34]){putProp(mp,'banner',x,-20.6,0);lampPost(mp,x,-12.8);}for(const z of[-4,-9.0]){putProp(mp,'banner',-4.6,z-2,Math.PI);putProp(mp,'banner',4.2,z-2,0);}
  flowerBed(mp,[-13,-9.6,-34.6,-33.4],[0xffffff,0xf0c040,0xe85a4a]);flowerBed(mp,[9.6,13,-34.6,-33.4],[0xffffff,0xf0c040,0x4a8ae0]);flowerBed(mp,[-26,-18,-12.4,-11.4],[0xf47a9a,0xffffff]);flowerBed(mp,[18,26,-12.4,-11.4],[0xf0c040,0xffffff]);
  egProps(mp,[['cafe',-20,-26.5],['cafe',-25,-25],['cafe',21,-25.6,0.8],['vend',17.4,-22.6],['vend',18.6,-22.6],['topiary',-12.8,-22.0],['topiary',12.8,-22.0],['balloon',-31,-6.6],['balloon',31,-30,0.6],['hedge',-12,-8],['hedge',12,-8],['hedge',-17.5,-8],['hedge',17.5,-8],['lampion',-12,-11.8],['lampion',13,-11.8]]);
  const tp=[];for(let x=-38;x<=38;x+=3.1){tp.push([x,-73.6]);if(Math.abs(x)>4)tp.push([x,-0.8]);}for(let z=-4;z>-74;z-=3.1)if(Math.abs(z+16.6)>4)tp.push([-38,z],[38,z]);egTrees(mp,tp);mp.blocks.push([-41,41,-77,-74.6],[-41,-2,0.2,1.2],[2,41,0.2,1.2],[-41,-39.2,-77,-19],[-41,-39.2,-14.2,1],[39.2,41,-77,-19],[39.2,41,-14.2,1]);
  addGrass(mp,[-36,36,-34,-1],2200);yhItems(mp,[['sta',-34,-70,0,'candy',2],['stb',34,-70,0,'ballultra',5]]);
  entranceGate(mp,0,-1.6,0,'スタジアム','チャンピオンリーグ','10ばんどうろ','');entranceGate(mp,38.2,-16.6,Math.PI/2,'9ばんどうろ','セセラギシティ へ','スタジアム','');entranceGate(mp,-38.2,-16.6,-Math.PI/2,'11ばんどうろ','タカネシティ へ','スタジアム','');
  mp.triggers.push({r:[-1.8,1.8,0.2,0.6],go:()=>goMap('route10','north')},{r:[39.6,40,-18.6,-14.6],go:()=>goMap('route9','west')},{r:[-40,-39.6,-18.6,-14.6],go:()=>goMap('route11','east')});
  if(F.champion)egFireworks(mp,[[-14,-50],[14,-50],[0,-54]]);
  mp.spawns={south:[0,-3.6,Math.PI],east:[36.6,-16.6,-Math.PI/2],west:[-36.6,-16.6,Math.PI/2],front:[0,-34.4,0]};mp.camOff=[0,11,12];/* 正面に 近づくと カメラが 引いて、スタジアムを 見上げる */mp.camFn=p=>{const k=Math.max(0,Math.min(1,(-13-p.z)/12))*Math.max(0,Math.min(1,(17-Math.abs(p.x))/6))*(p.z<-38?0:1),e=k*k*(3-2*k);return[0,11-4.6*e,12+4.6*e,3.4*e];};mp.song='mirai';if(typeof hzStadium==='function')hzStadium(mp);return mp;}
/* 花火 */
function egFireworks(mp,L){const S=[];L.forEach(([x,z],i)=>{const n=46,g=new THREE.BufferGeometry(),p=new Float32Array(n*3),d=[];for(let j=0;j<n;j++){const u=1-2*(j+0.5)/n,a=j*2.4,q=Math.sqrt(1-u*u);d.push([Math.cos(a)*q,u,Math.sin(a)*q]);}g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffd070,size:0.42,transparent:true,depthWrite:false,fog:false}));m.frustumCulled=false;mp.g.add(m);S.push({x,z,g,p,d,m,o:i*0.9,c:-1});});
  spTick(mp,(dt,t)=>S.forEach(s=>{const T=(t+s.o)/2.7,c=Math.floor(T),k=T-c;if(c!==s.c){s.c=c;s.dx=(Math.random()-0.5)*16;s.dy=(Math.random())*4;s.m.material.color.setHSL(Math.random(),0.9,0.65);}const e=1-Math.pow(1-k,3),r=5.2*e;for(let j=0;j<s.d.length;j++){s.p[j*3]=s.x+s.dx+s.d[j][0]*r;s.p[j*3+1]=(mp.fwY||17)+s.dy+s.d[j][1]*r-k*k*3;s.p[j*3+2]=s.z+s.d[j][2]*r;}s.g.attributes.position.needsUpdate=true;s.m.material.opacity=Math.max(0,1-k*1.15);}));}

/* ---------- ロビー ---------- */
function egHall(mp,X,z0,z1,h,wall,floor){mp.interior=true;mp.battleVenue='gym';mp.bounds=[-X,X,z0,z1];const g=mp.g,d=z1-z0,zc=(z0+z1)/2,wm=M(wall,{flatShading:false});const f=mk(new THREE.PlaneGeometry(X*2+0.6,d+1),M(0xffffff,{map:rockT(floor,X*0.6,d*0.3),flatShading:false,roughness:0.6}),0,0,zc,g,false);f.rotation.x=-Math.PI/2;
  mk(BX(X*2+1,h,0.4),wm,0,h/2,z0-0.6,g);mk(BX(0.4,h,d+1),wm,-X-0.6,h/2,zc,g);mk(BX(0.4,h,d+1),wm,X+0.6,h/2,zc,g);[-1,1].forEach(s=>mk(BX(X-1.4,1,0.3),wm,s*(X/2+0.7),0.5,z1+0.6,g));const L=new THREE.PointLight(0xfff0d8,0.6,34,1.1);L.position.set(0,7.5,zc);g.add(L);}
function buildStadiumIn(){const mp=newMap(),g=mp.g,F=G.flags;mp.area='チャンピオンスタジアム';egHall(mp,9,-11,9,3.6,0xe8dcc0,'#b8a888');const WH=0xf0c850;
  hmRug(mp,0,1.4,2.4,0x2a4a9a);mk(new THREE.PlaneGeometry(2.6,19.4),M(0xffffff,{map:rockT('#2a3a7a',1,6),flatShading:false}),0,0.012,-0.9,g,false).rotation.x=-Math.PI/2;
  // うけつけ
  rmCounter(mp,0,-7.2,4.6,0xe8b820);mp.blocks.push([-2.5,2.5,-8.6,-6.7]);const desk=addNPC(mp,{model:'mob_staff',style:'bun',hair:0x2a1a14,top:0xe8b820,topD:0xc89800,dress:true,pants:0x2a3a7a},0,-8.0,0,null,(c,dt)=>turnTo(c,0,dt,3));desk.onTalk=()=>egDesk();mp.inter.push({x:0,z:-6.2,fz:-7.2,r:1.4,act:()=>egDesk()});
  // センター（西）と 店（東）
  rmCounter(mp,-5.8,-2.8,4.2,0x3a8ad8);mp.blocks.push([-8,-3.6,-5.0,-2.3]);rmHealer(mp,-7.0,-4.4,0x3a8ad8);const ns=addNPC(mp,{model:'mob_nurse',style:'bun',hair:0x5a9ae0,top:0xffffff,topD:0xe0e8f8,dress:true,apron:0xcfe4ff,pants:0xffd2a8,boot:0xffffff},-5.4,-3.7,0,null,(c,dt)=>turnTo(c,0,dt,3));
  ns.onTalk=async()=>{const N='センターの お姉さん';await say(['リーグの 前に、モンスターを 元気に しましょう！'],N);if(await choose(['回復する','やめておく'])!==0)return;await healAll({map:'stadiumIn',spawn:'nurse'});await say(['みんな 元気に なりました。ごうんを お祈りします！'],N);};mp.inter.push({x:-5.4,z:-1.8,fz:-2.8,r:1.3,act:()=>ns.onTalk()});
  rmPC(mp,-8.1,0.8,Math.PI/2);mp.blocks.push([-8.8,-7.5,0.2,1.4]);mp.inter.push({x:-7,z:0.8,r:1.3,act:async()=>{sfx('sel');await say(['パソコンを つけた。','モンスターの ボックスに つなぎます……']);openBox();}});
  rmCounter(mp,5.8,-2.8,4.2,0x3ab0a0,1);mp.blocks.push([3.6,8,-5.0,-2.3]);rmGoods(mp,4.8,-5.6,0);rmGoods(mp,7.0,-5.6,1);const sh=addNPC(mp,{style:'short',hair:0x2a2a2a,top:0x3ab0a0,topD:0x2a9080,apron:0xffffff,pants:0x3b3b5c},5.8,-3.7,0,null,(c,dt)=>turnTo(c,0,dt,3));sh.onTalk=async()=>{await say(['リーグの 途中では、道具だけが たよりだよ。たっぷり 買って いきな！'],'どうぐやの 店員');openShop('town');};mp.inter.push({x:5.8,z:-1.8,fz:-2.8,r:1.3,act:()=>sh.onTalk()});
  // 金の 板：チャンピオンの 記録
  pkPut(g,'hof',K=>{K.box(2.6,1.7,0.10,0,1.55,0,{k:'board',c:0x4a2e1c});K.box(2.36,1.46,0.06,0,1.55,0.06,{k:'gold',c:0xe0b848,j:0});for(let i=0;i<5;i++)K.box(1.7,0.05,0.02,0,2.05-i*0.24,0.10,{k:'metal',c:0x8a6a28,b:0});K.lathe([[0.30,0],[0.12,0.06],[0.07,0.3],[0.28,0.5],[0.34,0.86],[0.30,0.86],[0.05,0.55]],10,0,0.0,0.6,{k:'gold',c:0xf0c850,in:[5]});K.box(0.7,0.5,0.6,0,-0.25+0.25,0.6,{k:'stone',c:0xd8d0c0});},8.4,0,1.6,-Math.PI/2);mp.blocks.push([7.4,8.9,0.4,2.8]);
  mp.inter.push({x:7,z:1.6,r:1.4,act:()=>say(F.champN?['「チャンピオンの 記録」','優勝：'+F.champN+'回','きみの 名前が、金の 板に 刻まれている！']:['「チャンピオンの 記録」','まだ、だれの 名前も 刻まれて いない。'])});
  rmPut(mp,'sofaS',K=>RK.sofa(K,2.4,0x2a4a9a),-7.9,5.6,Math.PI/2);rmPut(mp,'sofaS',K=>RK.sofa(K,2.4,0x2a4a9a),7.9,5.6,-Math.PI/2);mp.blocks.push([-8.8,-7.3,4.2,7],[7.3,8.8,4.2,7]);hmPlant(mp,-8.3,8.1,0xd8b050);hmPlant(mp,8.3,8.1,0xd8b050);hmPlant(mp,-3.2,-9.9,0xd8b050);hmPlant(mp,3.2,-9.9,0xd8b050);
  addNPC(mp,{style:'short',hair:0x1c1820,top:0x3a8a4a,topD:0x2a6a3a,pants:0xe8e0c8},-5.6,5.4,Math.PI/2,['リーグの 4人は、いろんな タイプの 6体で 戦うんだ。','毎回 手持ちが ちがうから、何が 出るか わからないぞ！']);
  addNPC(mp,{style:'bun',hair:0x2a1a14,top:0xf0a020,topD:0xd08000,dress:true,pants:0xffd2a8},5.6,5.0,-Math.PI/2,['リーグの 途中では、センターは 使えないの。','ここで じゅうぶん 準備して 行きましょ！']);
  mp.triggers.push({r:[-1.2,1.2,8.7,9.6],go:()=>goMap('stadium','front')});mp.spawns={door:[0,7.8,Math.PI],nurse:[-5.4,-1.4,Math.PI],desk:[0,-5.6,Math.PI]};mp.camOff=[0,9.5,9.5];mp.song='center';return mp;}
async function egDesk(){const F=G.flags,N='うけつけ',n=Object.keys(F.badges||{}).length;if(n<8){await say(['チャンピオンリーグの 受付です。','出場には、ジムバッジが 8つ いります。','今は '+n+'つですね。がんばって ください！'],N);return;}
  await say(['チャンピオンリーグへ ようこそ！','ジムバッジ 8つ、たしかに 確認しました。','4人の リーグせんしに 勝ちぬき、決勝で 勝つと チャンピオンです。','相手は Lv72〜82。手ごわいと 感じたら、各地の ジムリーダーとの 再戦で きたえるのが おすすめです。','途中で センターは 使えません。勝った あとに、道具で 準備して ください。'],N);
  if(await choose(['挑戦する！','やめておく'])!==0){await say(['準備が できたら、また どうぞ。'],N);return;}F.trainers=F.trainers||{};['lg1','lg2','lg3','lg4','lgF'].forEach(k=>delete F.trainers[k]);F.lgTeams=egRoll();G.lastHeal={map:'stadiumIn',spawn:'nurse'};await say(['それでは、まいります！ ごうんを 祈ります！'],N);await goMap('lg1','door');}
/* リーグの 手持ち：15タイプから 6つ、進化しない モンスター（伝説・幻は のぞく）を 1体ずつ */
const EG_NG=/^(null|hisui.*|shounon|uppy|minezou|sazanami|voidrem|rinshion|reiou|yuira|minamori|koume|kotarou|sasuke)$/,EG_LV=[[72,74],[73,75],[75,77],[77,79]];
function egRoll(){const pool={};Object.values(MON).forEach(m=>{if(!m.evo&&!m.reserve&&!EG_NG.test(m.id)&&m.t)(pool[m.t]=pool[m.t]||[]).push(m.id);});const sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};return EG_LV.map(([a,b])=>sh(Object.keys(pool)).slice(0,6).map(t=>[pool[t][Math.random()*pool[t].length|0],a+(Math.random()*(b-a+1)|0)]).sort((p,q)=>p[1]-q[1]));}

/* ---------- リーグの 部屋（1〜4と 決勝） ---------- */
const EG_ROOM={lg1:{c:0x9a5a48,f:'#6a4238',a:0xff7a3a,t:'炎の 間',next:'lg2'},lg2:{c:0x5a7498,f:'#3c4c66',a:0x5ab8ff,t:'水鏡の 間',next:'lg3'},lg3:{c:0x75648e,f:'#4a3e60',a:0xb88aff,t:'心の 間',next:'lg4'},lg4:{c:0x9c8858,f:'#665436',a:0xffd860,t:'黄金の 間',next:'lgF'},lgF:{c:0x5a6480,f:'#8a8678',a:0xfff0c0,t:'決勝の 舞台'}};
function buildLeague(id){const o=EG_ROOM[id],mp=newMap(),g=mp.g,F=G.flags,fin=id==='lgF',i=['lg1','lg2','lg3','lg4','lgF'].indexOf(id);mp.area='チャンピオンリーグ '+o.t;mp.sky=0x0c0e18;const X=fin?13:8,z0=fin?-19:-14,z1=9;egHall(mp,X,z0,z1,fin?1.7:4,o.c,o.f);
  // まん中の 舞台
  pkPut(g,'lgfloor_'+id,K=>{const R=fin?7.4:5.2,n=fin?40:30;K.lathe([[R+0.5,0],[R+0.5,0.05],[R,0.07]],n,0,0,-2.5,{k:'floor',c:pkTone(o.c,0.42,fin?0.9:1.15)});const ring=(r0,r1,y,m,k,c)=>K.lathe([[r0,y],[r0-0.03,y+0.012],[r1+0.03,y+0.012],[r1,y]],m,0,0,-2.5,{k,c,open:true});ring(R,R-0.34,0.07,n,'gold',0xd8b050);ring(R*0.56,R*0.56-0.12,0.07,n,'gold',0xd8b050);ring(1.7,1.42,0.07,26,'gold',0xd8b050);K.lathe([[0.95,0.07],[0.9,0.10],[0.5,0.12]],6,0,0,-2.5,{k:'glow',c:o.a});for(let q=0;q<8;q++){const a=q/8*6.283;K.push(Math.cos(a)*(R*0.62),0.075,-2.5+Math.sin(a)*(R*0.62),-a);K.box(R*0.40,0.012,0.09,R*0.16,0,0,{k:'glow',c:o.a,b:0});K.pop();}},0,0,0);
  const P=fin?[]:[[-6.4,5],[6.4,5],[-6.4,-9],[6.4,-9]];P.forEach(([x,z],q)=>{mp.circles.push([x,z,0.7]);if(id==='lg1'){pkPut(g,'lgbraz',K=>{K.lathe([[0.45,0],[0.30,0.12],[0.16,0.3],[0.16,0.8],[0.5,1.05],[0.56,1.2],[0.42,1.12]],9,0,0,0,{k:'metal',c:0x3a3438,in:[5]});},x,0,z);const f=spFlame(g,x,1.5,z,1.3);if(f&&f.tick)spTick(mp,f.tick);}else if(id==='lg2')putProp(mp,'icec',x,z,q,{free:true,s:1.2});else if(id==='lg3')putProp(mp,'crys',x,z,q,{free:true,s:1.4});else pkPut(g,'lgtroph',K=>{K.box(0.9,0.7,0.9,0,0.35,0,{k:'stone',c:0xe8dcc0,b:0.05});K.lathe([[0.34,0.7],[0.14,0.78],[0.08,1.1],[0.30,1.35],[0.40,1.8],[0.35,1.8],[0.06,1.42]],12,0,0,0,{k:'gold',c:0xf0c850,in:[5]});},x,0,z);const L=new THREE.PointLight(o.a,0.45,9,1.6);L.position.set(x*0.9,2,z);g.add(L);});
  if(fin)egStands(mp,X,z0,z1);
  // 奥の とびら（勝つと 開く）
  const dz=z0+0.35,dr=new THREE.Group();if(!fin){pkPut(dr,'lgdoor'+id,K=>{[-1,1].forEach(s=>{K.box(1.25,2.9,0.16,s*0.63,1.45,0,{k:'metal',c:pkTone(o.c,0.8,0.7),b:0.03});K.box(1.0,0.10,0.06,s*0.63,2.2,0.1,{k:'gold',c:0xe0b848});K.box(1.0,0.10,0.06,s*0.63,0.7,0.1,{k:'gold',c:0xe0b848});});K.lathe([[0.42,0],[0.42,0.10],[0.26,0.14]],6,0,1.5,0.08,{rx:Math.PI/2,k:'glow',c:o.a});},0,0,0);dr.position.set(0,0,dz);g.add(dr);
    pkPut(g,'lgframe',K=>{[-1,1].forEach(s=>K.box(0.4,3.3,0.5,s*1.5,1.65,0,{k:'gold',c:0xd8b050}));K.box(3.6,0.45,0.55,0,3.4,0,{k:'gold',c:0xd8b050});K.box(2.5,3.0,0.05,0,1.5,-0.12,{k:'glow',c:0xfff4d8,b:0});},0,0,dz-0.12);}
  mp.open=()=>{if(mp.opened)return;mp.opened=1;if(!fin)mp.triggers.push({r:[-1.2,1.2,z0-0.5,z0+1.0],go:()=>goMap(o.next,'door')});};
  const c=addTrainer(mp,id,0,fin?-10:-8,0,6.5);c.trainer.team=fin?[['kazekirio',79],['gansekidon',79],['raidenga',80],['maobasa',80],['ootsunoryuu',81],[kfEvo(rivalStarter(),82),82]]:((F.lgTeams&&F.lgTeams[i])||egRoll()[i]);
  c.trainer.onWin=fin?()=>egChampion(mp,c):async()=>{sfx('reveal');G.shakeT=0.6;await say(['奥の とびらが 開いた！',i<3?'（道具で 準備を してから、次の 部屋へ 進もう）':'（道具で 準備を してから、決勝へ 進もう）']);await tween(0.9,k=>{dr.position.y=-3.1*k;});mp.open();};
  if(trainerDone(id)&&!fin){dr.position.y=-3.1;mp.open();}
  mp.inter.push({x:0,z:z1-1.0,r:1.5,act:()=>say(['入ってきた とびらは、固く 閉じている。','勝ち進むか、負けるまで もどれない。'])});
  mp.spawns={door:[0,z1-2.2,Math.PI]};mp.camOff=fin?[0,7.6,13.5,2.4]:[0,8.4,11.6,1.3];mp.song=fin?'legend':'gym';return mp;}
/* 決勝：観客席 */
function egStands(mp,X,z0,z1){const g=mp.g,C=[0xe85a4a,0x4a8ae0,0xf0c040,0x5ab86a,0xf4ece0,0xb06ad0,0xf08a3a];pkPut(g,'stands',K=>{const row=(x,y,z,ry,n)=>{K.push(x,y,z,ry);K.box(n*0.62+0.3,0.55,0.9,0,0.0,0,{k:'stone',c:0x8a8ea0,b:0.02});for(let i=0;i<n;i++){const u=-n*0.31+0.31+i*0.62;if(K.rn()<0.12)continue;const c=C[K.rn()*C.length|0],h=K.r(-0.03,0.06);K.lathe([[0.17,0],[0.20,0.28],[0.12,0.46]],6,u,0.28+h,0,{k:'cloth',c});K.ball(0.13,u,0.86+h,0,{k:'paint',c:[0xf0c8a0,0xe0b088,0xf4d4b0][i%3],lo:1});K.ball(0.14,u,0.91+h,-0.03,{k:'cloth',c:[0x2a2420,0x6a4028,0xd8a848,0x3a3a4a][K.rn()*4|0],lo:1});if(K.rn()<0.3){K.bar([u+0.18,0.6,0.05],[u+0.24,1.15,0.1],0.02,3,{k:'paint',c:0xf0c8a0});}}K.pop();};
   for(let r=0;r<4;r++){row(0,1.5+r*0.62,z0-1.3-r*0.9,0,42);[-1,1].forEach(s=>row(s*(X+1.4+r*0.9),1.5+r*0.62,(z0+z1)/2,-s*Math.PI/2,40));}
   [-1,1].forEach(s=>[z0-3,z1-2].forEach(z=>{K.bar([s*(X+5.6),0,z],[s*(X+5.6),9,z],0.16,6,{k:'metal',c:0x8a9098});K.box(1.9,1.2,0.3,s*(X+5.6),9.3,z,{k:'metal',c:0x4a5058,ry:-s*0.8});K.box(1.7,1.0,0.1,s*(X+5.45),9.3,z+0.12,{k:'glow',c:0xfffbe8,ry:-s*0.8,b:0});}));
   K.box(9,3.4,0.3,0,7.4,z0-5,{k:'metal',c:0x20242e});K.box(8.6,3.0,0.1,0,7.4,z0-4.8,{k:'glow',c:0x3a6ae0,b:0});K.lathe([[0.9,0],[0.9,0.1],[0.5,0.14]],5,0,7.4,z0-4.75,{rx:Math.PI/2,k:'glow',c:0xffe08a});},0,0,0);
  const cf=[0xffd070,0xff8ab0,0x8ad0ff];cf.forEach(c=>egPetals(mp,c,40));mp.sky=0x101830;}
async function egChampion(mp,c){const F=G.flags,N='タツヤ';kfHold();const first=!F.champion;F.champion=1;F.champN=(F.champN||0)+1;setFace(c,'sad');await say(['……おれの 負けだ。','くやしいけど……すげー 楽しかった！'],N);setFace(c,'smile');await say(['おめでとう、チャンピオン！','でも、次は 負けねーからな！'],N);
  mp.fwY=6;egFireworks(mp,[[-8,-17],[8,-17],[0,-18]]);bgm('victory');kfFlash();sfx('badge');setFace(player,'smile');await wait(900);await say([F.champN>1?'チャンピオンリーグ '+F.champN+'回目の 優勝！':'チャンピオンリーグ 優勝！','あなたは チャンピオンに なった！','相棒たちと いっしょに、その名が 金の 板に 刻まれた。']);
  if(first){await hmGive('candy',5);await hmGive('maxrevive',3);await say(['大会の 人「スタジアムの 空に、毎晩 花火を 上げますね！」']);}else await hmGive('candy',1);G.team.forEach(m=>{m.hp=stat(m).hp;m.st=null;});kfEnd();G.lastHeal={map:'stadiumIn',spawn:'nurse'};await goMap('stadiumIn','desk');}

/* ---------- 隠しの 島：海の 向こうの 3つの 島。準伝説が 待っている ---------- */
const EG_ISLE={
  isleA:{n:'セセラギおきの しま',id:'koume',mn:'コウメ',sand:'#d8c8a0',sky:0x8a94b8,fog:[0x98a2c2,26,64],light:[0.62,0.95],deco:[['spire',7],['cairn',3],['wild',6]],pet:0xffa0b8,song:'beach',say:['ビリビリ……！','梅の 花の 香りと いっしょに、稲妻の 尾が ゆれた。']},
  isleB:{n:'こうげんの かくれす',id:'sasuke',mn:'サスケ',sand:'#c0c0c8',sky:0xb8b4dc,fog:[0xc4c0e4,14,46],light:[0.72,0.9],deco:[['crys',8],['mush',9],['cairn',4],['wild',5]],pet:0xd0c0ff,song:'forest',say:['……………','霧の 中から、静かな 声が 心に 直接 ひびいてきた。']},
  isleC:{n:'とよっちょ にしの しま',id:'kotarou',mn:'コタロー',sand:'#5a4c4a',sky:0xe0a088,fog:[0xd89a86,24,60],light:[0.6,1.1],deco:[['obsid',10],['cairn',3],['torch',5],['wild',4]],pet:0xff9a50,up:1,song:'crag',say:['ゴオオオ……！','足もとの 岩が 赤く 光り、炎の たてがみが 燃え上がった。']}};
function buildIsle(key){const o=EG_ISLE[key],mp=newMap(),g=mp.g,F=G.flags;mp.area=o.n;mp.deepArea=o.n;mp.bounds=[-34,34,-40,24];mp.nature=false;mp.natureCap=0;mp.sky=o.sky;mp.fog=o.fog;mp.light=o.light;mp.noBirds=key!=='isleA';
  const N=64,rr=a=>1+Math.sin(a*3+key.charCodeAt(4))*0.07+Math.sin(a*5+1.3)*0.05,RX=25,RZ=21,cz=-8;mp.walk.push(EG_E(0,cz,RX*0.90,RZ*0.90),[-1.8,1.8,6,14.4]);
  /* 砂浜（外へ 行くほど 低い）と まん中の 草地 */const ring=(rs,mat,uvk)=>{const P=[],U=[],Ix=[];rs.forEach(([k,y])=>{for(let i=0;i<N;i++){const a=i/N*6.283,r=k*rr(a);P.push(Math.cos(a)*RX*r,y,cz+Math.sin(a)*RZ*r);U.push(P[P.length-3]/uvk,P[P.length-1]/uvk);}});for(let q=0;q<rs.length-1;q++)for(let i=0;i<N;i++){const a=q*N+i,b=q*N+(i+1)%N,c=a+N,d=b+N;Ix.push(a,b,c,b,d,c);}const G0=new THREE.BufferGeometry();G0.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G0.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G0.setIndex(Ix);G0.computeVertexNormals();const m=mk(G0,mat,0,0,0,g,false);return m;};
  const sm=M(0xffffff,{map:sandMap(o.sand,1,1),flatShading:false,roughness:1,side:THREE.DoubleSide});ring([[0.001,-0.02],[0.5,-0.02],[0.98,-0.02],[1.10,-0.30],[1.35,-1.2]],sm,5);const gt=grassClone();gt.repeat.set(1,1);ring([[0.001,0.006],[0.40,0.006],[0.76,0.006]],M(0xffffff,{map:gt,flatShading:false,roughness:1,side:THREE.DoubleSide}),4);mp.grassR=[-RX*0.5,RX*0.5,cz-RZ*0.5,cz+RZ*0.5];
  {const sea=mk(new THREE.PlaneGeometry(260,260),yhWaterM(),0,-0.20,cz,g,false);sea.rotation.x=-Math.PI/2;}mp.seaFn=(x,z)=>{const a=Math.atan2((z-cz)/RZ,x/RX),d=Math.hypot(x/RX,(z-cz)/RZ);return d>1.02*rr(a);};
  yhDeck(mp,[-1.3,1.3,9.4,14.2]);yhBoat(mp,3.4,13.4,0.2);yhBoatman(mp,1.0,12.6,Math.PI,['おう、もどって きたか！','セセラギビーチへ 帰るかい？'],()=>goMap('beach','boat'));
  mp.tall.push(EG_E(-12,-3,6,4),EG_E(12,-4,6,4),EG_E(-11,-17,5,4),EG_E(12,-17,5,4));
  /* まん中の 祭だん */pkPut(g,'isAltar'+key,K=>{const c={isleA:0x9a90a8,isleB:0xb0aec8,isleC:0x4a4044}[key],a={isleA:0xffe860,isleB:0xb090ff,isleC:0xff7030}[key];K.lathe([[4.2,0],[4.2,0.22],[3.9,0.28]],20,0,0,0,{k:'stone',c});K.lathe([[3.0,0.28],[3.0,0.48],[2.8,0.54]],16,0,0,0,{k:'stone',c:pkTone(c,1,1.1)});for(let i=0;i<6;i++){const t=i/6*6.283+0.52;if(Math.abs(Math.sin(t)-1)<0.15)continue;const x=Math.cos(t)*3.6,z=Math.sin(t)*3.6;K.box(0.62,2.6-(i%3)*0.5,0.62,x,1.3,z,{k:'stone',c,ry:-t,b:0.06});K.box(0.12,0.9,0.05,x*0.915,1.5,z*0.915,{k:'glow',c:a,ry:Math.PI/2-t,b:0});}K.lathe([[2.4,0.545],[2.3,0.56],[2.15,0.56]],24,0,0,0,{k:'glow',c:a});},0,0,-17.5);
  mp.solids.push({c:[0,-17.5,4.2],top:0.28},{c:[0,-17.5,3.0],top:0.54});for(let i=0;i<6;i++){const t=i/6*6.283+0.52;if(Math.abs(Math.sin(t)-1)<0.15)continue;mp.circles.push([Math.cos(t)*3.6,-17.5+Math.sin(t)*3.6,0.45]);}
  if(!F[o.id+'Got']){fsMon(mp,o.id,1.5,0,0.54,-18.2,0).then(q=>{mp.semi=q;});mp.circles.push([0,-18.2,1.3]);mp.inter.push({x:0,z:-16.2,fz:-18.2,r:1.6,act:()=>egSemi(mp,key)});}else mp.inter.push({x:0,z:-16.4,r:1.6,act:()=>say(['祭だんには、もう だれも いない。','きみの そばに いる……。'])});
  if(key==='isleC'){[[-17,-12,2.4,1.8],[17.5,-10,2.2,1.8],[0,-26,3.4,1.4]].forEach(([x,z,a,b])=>{const l=mk(CY(1,1,0.05,24),fjLavaM(),x,0.02,z,g,false);l.scale.set(a,1,b);mp.circles.push([x,z,Math.max(a,b)*0.95]);pkPut(g,'lvrim'+a,K=>{for(let i=0;i<14;i++){const t=i/14*6.283;K.rock(0.45,0.3,0.4,Math.cos(t)*a,0.04,Math.sin(t)*b,{c:0x2e2628});}},x,0,z);});}
  yhItems(mp,[[key+'1',-19,-16,0,'candy',2],[key+'2',19,-17,0,'maxrevive',1]]);
  const put=(k,n)=>{for(let i=0,t=0;i<n&&t<n*40;t++){const a=rnd(0,6.28),r=Math.sqrt(Math.random())*0.84,x=Math.cos(a)*RX*r,z=cz+Math.sin(a)*RZ*r,P=PROP[k],w=Math.max(P.r[0],P.r[1]);if(Math.abs(x)<3&&z>-14)continue;if(Math.hypot(x,z+17.5)<6.4||!dressFree(mp,x,z,w+0.9,w+0.9,null,0.4))continue;putProp(mp,k,x,z,a,{s:rnd(0.9,1.3)});i++;}};o.deco.forEach(([k,n])=>put(k,n));
  /* 島の 木 */if(key==='isleC'){for(let i=0;i<7;i++){const a=i/7*6.283+0.7,x=Math.cos(a)*RX*0.8,z=cz+Math.sin(a)*RZ*0.8;if(Math.abs(x)<4)continue;const p=new THREE.Group();mk(CY(0.13,0.22,3.4,7),trunkM,0,1.7,0,p);palmTop(p,0,3.4,0,2.0);p.position.set(x,0,z);g.add(p);mp.circles.push([x,z,0.5]);}}else{const tp=[];for(let i=0;i<30;i++){const a=i/30*6.283,q=0.70+((i*7)%5)*0.035,x=Math.cos(a)*RX*q,z=cz+Math.sin(a)*RZ*q;if(Math.abs(x)<3.6&&z>0)continue;if(mp.tall.some(t=>inA(t,x,z,1)))continue;tp.push([x,z]);}egTrees(mp,tp);}
  addTall(mp,null,18);egPetals(mp,o.pet,110,o.up);
  mp.spawns={boat:[0,11.2,Math.PI]};mp.camOff=[0,11,12];mp.song=o.song;return mp;}
async function egSemi(mp,key){const o=EG_ISLE[key],F=G.flags;kfHold();G.shakeT=0.8;sfx('reveal');await say(o.say,'');await say(goalSay(o.id));if(await choose(['勝負する！','今は やめておく'])!==0){kfEnd();return;}const r=await startBattle(newMon(o.id,70),false,null,{bgm:'legend'});
  if(r==='catch'){F[o.id+'Got']=1;kfHold();if(mp.semi)fsGone(mp,mp.semi);mp.circles=mp.circles.filter(q=>!(q[0]===0&&q[1]===-18.2));mp.inter=mp.inter.filter(q=>!(q.x===0&&q.z===-16.2));await say([o.mn+'は、きみと いっしょに 行くことを 選んだ。']);kfEnd();}
  else if(r==='win'){kfHold();if(mp.semi)fsGone(mp,mp.semi);mp.circles=mp.circles.filter(q=>!(q[0]===0&&q[1]===-18.2));mp.inter=mp.inter.filter(q=>!(q.x===0&&q.z===-16.2));await say([o.mn+'は、島の 奥へ 姿を 消した……。','また 島に 来れば、会えるかも しれない。']);kfEnd();}}
/* セセラギビーチの 船頭（クリアの あと） */
function egBeach(mp){mp.spawns.boat=[9,-55.4,Math.PI];if(!G.flags.gameClear)return;yhBoat(mp,11.6,-61.2,1.2);const N='沖の 船頭';const b=addNPC(mp,{style:'short',hair:0xdddddd,top:0x2a5a8a,topD:0x1a3a6a,cap:0xf0f0f0,beard:true,pants:0x3a3a4a},10.6,-57.0,Math.PI*0.9,null,(c,dt)=>turnTo(c,0,dt,3));
  b.onTalk=async()=>{await say(['おっ、うわさの トレーナーだな！','この 沖には、地図に ない 島が 3つ ある。','めったに 会えない モンスターが いるって 話だ。乗って いくかい？'],N);const c=await choose(['雷の 島','霧の 島','炎の 島','やめておく']);if(c>2||c<0){await say(['気が 変わったら 声を かけな！'],N);return;}await say(['よし、しっかり つかまってな！'],N);sfx('sel');goMap(['isleA','isleB','isleC'][c],'boat');};}
