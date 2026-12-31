// areas/forest：まよいの もり（2ばんどうろの北）と、ひすいの うろ（隠しエリア・読み込み式）
// 歩ける所は mp.walk（道・広場）だけ。外側は木で埋めて、ふかい森にする。
// 見どころ：
//  入口の広場：ライバルのタツヤ（1回目）
//  霧の谷（西）：霧が濃くなる分かれ道。青く光るキノコの道が正解、ほかは行き止まり（トレーナー・どうぐ・しずく）
//  滝つぼ（東）：滝の裏に小さなほら穴
//  千年樹（中央）：幹を回るらせん階段 → 展望台 → つり橋 → 西の木の上 → はしごで下りる。東は はねるキノコで高い岩へ
//  ウッピーの ほこら（北）：森の神ウッピーとの出会い。あとで「森の しずく」3つをささげると、裏の根がひらいて ひすいの うろへ
//  きこりの 広場（北東）→ 3ばんどうろの門（工事中）

// 森の床・苔の板
const forestFloorT=tex(64,64,(g,w,h)=>noise(g,w,h,'#35552a',['#3d6230','#2e4a24','#46703a','#3a4a22'],0.5),1,1);
function forestDeco(mp,list,geo,mat,shadow){if(list.length)chunkInst(mp.g,geo,mat,list,!!shadow,10);}

function buildForest(){const mp=newMap();mp.area='まよいの もり';mp.deepArea='まよいの もり';mp.bounds=[-50,50,-192,2.5];mp.natureCap=36;mp.natureRatio=0.25;
  mp.sky=0x86b3a0;mp.fog=[0x86b3a0,18.3,50.3];mp.noBirds=true;mp.light=[0.62,0.95];const g=mp.g,F=G.flags;
  const C=(ax,az,bx,bz,w)=>({a:[ax,az],b:[bx,bz],w}),E=(x,z,rx,rz)=>({e:[x,z,rx,rz]});
  {const t=forestFloorT.clone();t.needsUpdate=true;t.repeat.set(110/4,224/4);const p=mk(new THREE.PlaneGeometry(110,224),M(0xffffff,{map:t,flatShading:false,roughness:1}),0,0,-83,g,false);p.rotation.x=-Math.PI/2;/* 南の 入口の 手前にも 地面と 木を 続ける（切れ目を 見せない） */{const q=[];for(let i=0;i<34;i++){const x=-32+i*2,z=5+((i*37)%9);if(Math.abs(x)>4.6)q.push([x,z,0.9+((i*13)%5)*0.06]);}addForest(mp,q,false);}}
  const rockT=rockMap('#7a7464',2,1),rockM=M(0xffffff,{map:rockT}),mossM=M(0x4f8a3a,{flatShading:false});
  const woodM=M(0x8a6040),woodD=M(0x5a3a20),barkM=M(0x5e4430),ropeM=M(0xc8b080);
  const water=M(0x3f8fb0,{transparent:true,opacity:0.86,roughness:0.08,metalness:0.1,flatShading:false,emissive:0x0a4a60,emissiveIntensity:0.3});
  const box=(r,top,mat,cap)=>{mp.solids.push({r,top});mk(BX(r[1]-r[0],top,r[3]-r[2]),mat,(r[0]+r[1])/2,top/2,(r[2]+r[3])/2,g);if(cap){const c=mk(new THREE.PlaneGeometry(r[1]-r[0],r[3]-r[2]),cap,(r[0]+r[1])/2,top+0.01,(r[2]+r[3])/2,g,false);c.rotation.x=-Math.PI/2;}};

  /* ---------- 歩ける所（道・広場） ---------- */
  const W={
    entry:C(0,2.5,0,-6,2.4),glade:E(0,-14,9,9),toFork:C(0,-21,-4,-34,2.2),fork:E(-4,-37,6.5,5),
    // 霧の谷
    m0:C(-8,-37,-20,-39,1.8),m1:E(-22,-40,3.6,3.2),ma:C(-22,-40,-35,-33,1.6),mae:E(-38,-31.5,4.2,3.6),
    mb:C(-22,-40,-30,-54,1.6),m2:E(-31,-56,3.6,3.2),mb1:C(-31,-56,-38,-60,1.25),mb1b:C(-38,-60,-41.6,-72.6,1.15),mb1e:E(-42,-73.5,2.8,2.5),mb2:C(-31,-56,-25,-70,1.6),m3:E(-25,-72,3.6,3.2),
    mc:C(-22,-40,-15,-51,1.5),mce:E(-13,-53.5,3.2,2.8),mout:C(-25,-72,-36.5,-87,1.7),west:E(-38,-97,4.6,13.5),toMeadow:C(-38,-109,-27,-131.5,1.8),
    // 滝つぼ
    e0:C(-4,-37,10,-44,2),e1:C(10,-44,15.5,-59.5,1.8),pool:E(17,-64,5.5,4.2),ledge:C(20.5,-61.2,22.8,-59.3,0.62),ledge2:C(22.8,-59.3,29.6,-59.3,0.62),ledge3:C(29.6,-59.3,30.8,-62,0.62),grotto:E(31.3,-64,1.6,2.4),e2:C(15,-68,9,-86,1.8),
    // 千年樹
    tree:E(3,-98,15,15),deck:[-13.2,-5.2,-103.2,-96.8],bridge:[-27,-13,-101.3,-98.9],wp:[-34.6,-26.4,-104.2,-95.8],bounce:[9,25,-121.5,-100.5],spire:[24.4,28.6,-127.7,-121.3],
    // ほこら
    n0:C(2,-112,0,-127,2.8),shrine:E(0,-139,13,11),meadow:E(-27,-138,8,7),toShrineW:C(-20,-138,-10,-140,1.8),hollow:C(0,-150,0,-157.8,1.15),plat:[-3.2,3.2,-151.4,-144],
    // 北東
    ne0:C(9,-134,23.5,-158,2),lumber:E(25,-164,8.5,6.2),ne1:C(25,-170,22,-191,2.2)};
  Object.values(W).forEach(a=>mp.walk.push(Array.isArray(a)?a:a));
  // 土の道（道の上では草むら・エンカウントなし）
  mp.trails.push(C(0,2.5,0,-8,0.85),C(0,-20,-4,-34,0.8),C(-4,-37,10,-44,0.75),C(10,-44,15,-58,0.7),C(15,-68,10,-82,0.7),C(2,-112,0,-127,0.85),C(9,-134,23,-156,0.75),C(25,-170,22,-191,0.85),C(-38,-109,-27,-129,0.6));addTrails(mp);
  /* ---------- 水：滝・小川・滝つぼ・ほこらの池 ---------- */
  mp.water.push({r:[23.5,28.5,-60.4,-6]},{e:[25.5,-64,2.6,3.6]},{e:[-8,-143,3,2.2]},{e:[8,-143,3,2.2]});
  mk(BX(5,0.04,54.4),water,26,0.03,-33.2,g,false);{const b=mk(CY(1,1,0.04,24),water,25.5,0.03,-64,g,false);b.scale.set(2.6,1,3.6);}
  [[-8,-143],[8,-143]].forEach(([x,z])=>{const p=mk(CY(1,1,0.04,24),water,x,0.03,z,g,false);p.scale.set(3,1,2.2);for(let i=0;i<10;i++){const a=i/10*6.28;mk(new THREE.DodecahedronGeometry(0.28,0),rockM,x+Math.cos(a)*3.1,0.12,z+Math.sin(a)*2.3,g);}});
  // 滝（裏に回れる）と崖
  const fallT=tex(32,64,(c,w,h)=>{c.fillStyle='rgba(200,235,255,0.55)';c.fillRect(0,0,w,h);for(let i=0;i<40;i++){c.fillStyle='rgba(255,255,255,'+rnd(0.3,0.8)+')';c.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(6,20));}},1,2);
  const fallM=M(0xffffff,{map:fallT,transparent:true,opacity:0.82,flatShading:false,emissive:0x406070,emissiveIntensity:0.4,side:THREE.DoubleSide});fallM.depthWrite=false;
  const fall=mk(new THREE.PlaneGeometry(6.4,7.2),fallM,28.4,3.6,-64,g,false);fall.rotation.y=-Math.PI/2;
  [[33,-56,8,4.2,1.6],[33,-72,8,4.2,7.8],[35.4,-64,4.8,10,8.6]].forEach(([x,z,w,d,h])=>mk(BX(w,h,d),rockM,x,h/2,z,g));
  mk(BX(1.5,0.5,8.6),rockM,29.2,7.4,-64,g);
  const foam=[0,1,2,3,4].map(i=>mk(SP(0.5,8,6),M(0xffffff,{transparent:true,opacity:0.6,flatShading:false}),27.6,0.2,-61.6-i*1.2,g,false));
  // 滝の裏の岩だな（水の上を歩ける）
  mp.solids.push({r:[22.2,30.2,-59.9,-58.6],top:0.25});mk(BX(8,0.25,1.3),rockM,26.2,0.125,-59.25,g);
  mp.lowPassages.push([29.1,31.5,-61.9,-59.9]);const ovM=M(0x7a7464,{transparent:true,opacity:1}),ovM2=M(0x4f8a3a,{transparent:true,opacity:1,flatShading:false});{const ov=mk(BX(3.2,0.6,2.6),ovM,30.4,1.45,-60.9,g);ov.rotation.y=0.25;mk(BX(3.4,0.14,2.8),ovM2,30.4,1.82,-60.9,g,false).rotation.y=0.25;[[29.2,-60],[31.6,-61.8]].forEach(([x,z])=>mk(BX(0.5,1.2,0.5),ovM,x,0.6,z,g));}
  /* ---------- 千年樹 ---------- */
  const TX=0,TZ=-98;const big=new THREE.Group();g.add(big);big.position.set(TX,0,TZ);
  const bigBark=M(0x6a4c34,{transparent:true,opacity:1,map:tex(32,64,(c,w,h)=>{noise(c,w,h,'#6a4c34',['#5a3e28','#7a5a3e','#4e3622']);c.strokeStyle='rgba(40,25,12,.55)';c.lineWidth=2;for(let x=0;x<w;x+=5){c.beginPath();c.moveTo(x,0);c.lineTo(x+rnd(-3,3),h);c.stroke();}},6,3)});mk(CY(4.4,6,22,16),bigBark,0,11,0,big);mp.circles.push([TX,TZ,5.6]);
  for(let i=0;i<7;i++){const a=i/7*6.28+0.3;const r=mk(BX(1.4,1.2,5.2),barkM,Math.sin(a)*6.4,0.4,Math.cos(a)*6.4,big);r.rotation.y=a;r.rotation.x=0.12;}
  const canM=leafMat(0x2f7a3a,{transparent:true,opacity:1}),canM2=leafMat(0x3f8f44,{transparent:true,opacity:1});/* 大きな木の 葉：かたまりを まとめて 1つの 形に */const bigLeaf=(bl,mt,par,sd)=>leafMk(leafBlobs(bl,{size:3.6,den:3.2,seed:sd}),mt,0,0,0,par,false);
  {const bb=[[0,23,0,9],[6,21,3,6.5],[-6,21.5,-2,6.8],[2,22,-7,6.2],[-3,25.5,3,6],[4,24,6,5.5]];bigLeaf(bb.filter((_,i)=>i%2===0),canM,big,51);bigLeaf(bb.filter((_,i)=>i%2),canM2,big,53);}
  // らせん階段（南から東・北を回って西の展望台へ）
  for(let i=0;i<15;i++){const a=i*18*Math.PI/180,x=TX+Math.sin(a)*6.7,z=TZ+Math.cos(a)*6.7,t=0.3*(i+1);mp.solids.push({c:[x,z,1.08],top:t});const st=mk(BX(2.1,0.22,1.5),woodM,x,t-0.11,z,g);st.rotation.y=a;mk(CY(0.1,0.1,t,6),woodD,x+Math.sin(a)*0.8,t/2,z+Math.cos(a)*0.8,g);}
  // 展望台・つり橋・西の木の上
  const DK=W.deck,BR=W.bridge,WP=W.wp;
  mp.solids.push({r:DK,top:4.5},{r:BR,top:4.5},{r:WP,top:4.5});
  mk(BX(DK[1]-DK[0],0.3,DK[3]-DK[2]),woodM,(DK[0]+DK[1])/2,4.35,(DK[2]+DK[3])/2,g);[[DK[0]+0.3,DK[2]+0.3],[DK[0]+0.3,DK[3]-0.3],[DK[1]-0.6,DK[2]+0.3],[DK[1]-0.6,DK[3]-0.3]].forEach(([x,z])=>mk(CY(0.18,0.2,4.4,6),woodD,x,2.2,z,g));
  for(let x=BR[0]+0.4;x<BR[1];x+=0.55)mk(BX(0.46,0.12,BR[3]-BR[2]),woodM,x,4.44,(BR[2]+BR[3])/2,g,false);
  [BR[2]+0.05,BR[3]-0.05].forEach(z=>{mk(BX(BR[1]-BR[0],0.05,0.05),ropeM,(BR[0]+BR[1])/2,5.4,z,g,false);for(let x=BR[0];x<=BR[1];x+=2)mk(BX(0.06,1,0.06),ropeM,x,4.95,z,g,false);});
  mp.blocks.push([BR[0],BR[1],BR[2]-0.3,BR[2]+0.05],[BR[0],BR[1],BR[3]-0.05,BR[3]+0.3]);
  mk(BX(WP[1]-WP[0],0.3,WP[3]-WP[2]),woodM,(WP[0]+WP[1])/2,4.35,(WP[2]+WP[3])/2,g);mk(CY(1.8,2.4,4.4,10),barkM,-30.5,2.2,-100,g);
  const wpLeafM=leafMat(0x3f8f44,{transparent:true,opacity:1});/* 千年樹とは 別に 透ける（前は いっしょで、カメラが 葉の 中に 入ると 画面が まっ黒に なった） */const wpTree=new THREE.Group();wpTree.position.set(-30.5,0,-100);g.add(wpTree);mk(CY(1.5,1.8,11,10),barkM,0,9.8,0,wpTree);bigLeaf([[0,14,0,5],[2.5,13,2,3.6],[-2.6,13.4,-1.4,3.8]],wpLeafM,wpTree,57);
  fenceRect(mp,WP,4.5,{e:[BR[2],BR[3]],w:[-100.8,-99.2]},woodD);fenceRect(mp,DK,4.5,{w:[BR[2],BR[3]],e:[-103.2,-96.8]},woodD);
  mp.ladders.push({r:[-35.7,-34.6,-100.6,-99.4],dir:[1,0],top:4.5});thLadder(g,-34.75,-100,0,4.8,-Math.PI/2);
  // 橋の下は深い谷（歩けない）
  {const pit=mk(new THREE.PlaneGeometry(13.6,20),M(0x0e1a10,{flatShading:false}),-19.8,0.012,-99,g,false);pit.rotation.x=-Math.PI/2;
    for(let i=0;i<26;i++){const x=rnd(-26.5,-13),z=i%2?rnd(-109,-106):rnd(-92,-89);const r=mk(new THREE.DodecahedronGeometry(rnd(0.5,1),0),rockM,x,0.3,z,g);r.scale.y=0.6;}}
  // 東：はねるキノコと高い岩だな
  const L1=[14.5,19.5,-114,-107],L2=[19.5,24.5,-121,-114.5];box(L1,3.0,rockM,mossM);box(L2,6.2,rockM,mossM);
  mp.bouncers=[];const shroomCap=M(0x3ac0b0,{emissive:0x1a8a80,emissiveIntensity:0.45,flatShading:false}),shroomDot=M(0xf0fff8,{emissive:0xffffff,emissiveIntensity:0.3});
  const bounceShroom=(x,z,base,r)=>{const s=new THREE.Group();mk(CY(r*0.35,r*0.45,0.5,10),M(0xf0e8d8),0,0.25,0,s);const cap=mk(new THREE.SphereGeometry(r,14,8,0,Math.PI*2,0,Math.PI/2),shroomCap,0,0.45,0,s,false);cap.scale.y=0.55;
    for(let i=0;i<6;i++){const a=i/6*6.28;mk(SP(0.12,6,4),shroomDot,Math.cos(a)*r*0.55,0.7,Math.sin(a)*r*0.55,s,false);}s.position.set(x,base,z);g.add(s);mp.solids.push({c:[x,z,r],top:base+0.6});
    const b={c:[x,z,r*0.95],top:base+0.6,v:12.5,k:0,hit(){b.k=1;}};b.mesh=s;mp.bouncers.push(b);return b;};
  bounceShroom(12.5,-106,0,1.05);bounceShroom(18.4,-112.9,3.0,0.85);bounceShroom(23.4,-120,6.2,0.8);
  {const L3=[24.6,28.4,-127.5,-121.5];box(L3,9.0,rockM,mossM);[[26.5,9.6,-124.5,0.9],[25.4,9.3,-126.4,0.6]].forEach(([x,y,z,r])=>{const c=mk(new THREE.DodecahedronGeometry(r,0),rockM,x,y,z,g);c.scale.y=0.5;});}
  /* ---------- ウッピーの ほこら ---------- */
  const SP0=[-3.2,3.2,-151,-145];box(SP0,0.6,M(0xb8b0a0),M(0x9aa88a,{flatShading:false}));mp.solids.push({r:[-1.6,1.6,-145,-144.3],top:0.3});mk(BX(3.2,0.3,0.7),M(0xb8b0a0),0,0.15,-144.65,g);
  const shrine=new THREE.Group();shrine.position.set(0,0.6,-148.6);g.add(shrine);const stoneS=M(0xa8a090),moss2=M(0x5a8a40,{flatShading:false});
  pkPut(shrine,'fshrine',K=>{const c=0xa8a496;for(let i=0;i<4;i++)for(let j=0;j<3;j++)K.box(0.67,0.30,0.69,-1.0+i*0.68,0.15,-0.70+j*0.70,{k:'stone',c,j:0.13,b:0.035});[[-1,-0.7],[1,-0.7],[-1,0.7],[1,0.7]].forEach(([x,z])=>{K.box(0.40,0.12,0.40,x,0.36,z,{k:'stone',c,b:0.03});K.lathe([[0.13,0.4],[0.12,1.75]],8,x,0,z,{k:'stone',c,b:0});K.box(0.38,0.14,0.38,x,1.80,z,{k:'stone',c,b:0.03});});[-0.7,0.7].forEach(z=>K.box(2.5,0.18,0.24,0,1.94,z,{k:'stone',c,b:0.03}));K.box(0.24,0.18,1.7,-1.0,1.94,0,{k:'stone',c});K.box(0.24,0.18,1.7,1.0,1.94,0,{k:'stone',c});K.push(0,0,0,Math.PI/2);hkRoof(K,2.1,1.55,0.95,2.02,0x5a8a58);hkGable(K,2.1,1.55,0.95,2.02,0x6a5a40);K.pop();for(let i=0;i<40;i++){const s=i%2?1:-1;K.leaf(s*K.r(0.9,1.5),2.0+K.r(-0.25,0.25),K.r(-0.9,0.9),s*1.57+K.r(-0.6,0.6),K.r(-1.2,-0.2),K.r(0.16,0.3),0.14,{c:[0x4a8a3a,0x5a9a44][i%2]});}K.lathe([[0.36,0.30],[0.30,0.36],[0.24,0.44],[0.34,0.52],[0.36,0.56]],10,0,0,0,{k:'stone',c});for(let i=0;i<10;i++)K.rock(K.r(0.12,0.26),K.r(0.10,0.18),K.r(0.12,0.24),Math.cos(i)*K.r(1.5,1.9),0.04,Math.sin(i)*K.r(1.2,1.6),{c});},0,0,0);
  const orb=mk(SP(0.32,14,10),M(0x6af0a0,{emissive:0x30d070,emissiveIntensity:0.9,flatShading:false}),0,0.75,0,shrine,false);
  const orbL=new THREE.PointLight(0x80ffb0,0.8,7,1.8);orbL.position.set(0,1.6,-148.6);g.add(orbL);mp.blocks.push([-1.5,1.5,-149.8,-147.4]);
  // ほこらの裏の根（しずくをささげると ひらく）
  const roots=new THREE.Group();roots.position.set(0,0,-153.2);g.add(roots);
  [[-0.6,0.5,0.4],[0.5,0.9,-0.5],[0,1.4,0.15],[-0.2,0.25,-0.9]].forEach(([x,y,rz])=>{const r=mk(CY(0.32,0.38,4.4,8),barkM,x,y,0,roots);r.rotation.z=Math.PI/2+rz;});
  const hollowTree=new THREE.Group();hollowTree.position.set(0,0,-163);g.add(hollowTree);mk(CY(4,5.6,16,14),barkM,0,8,0,hollowTree);mk(BX(2.4,3.2,0.6),M(0x0a120a),0,1.6,3.95,hollowTree,false);
  bigLeaf([[0,18,0,7.5],[4,16.5,2,5],[-4,17,-1,5.4]],canM,hollowTree,59);mp.circles.push([0,-163,4.6]);
  if(!F.hisuiOpen)mp.blocks.push([-1.6,1.6,-154.2,-152.2]);else{roots.position.y=-2;roots.visible=false;}
  // ほこらの まわりの白い花
  makeFlowers(g,160,[-12,12,-149,-130],(x,z)=>{const d=Math.hypot(x/12,(z+139)/10);return d>0.62&&d<0.96&&!blockedPt(mp,x,z,0.3)&&!onTrail(mp,x,z,0.3);});
  // 光の柱
  const shaftM=M(0xfff8d0,{transparent:true,opacity:0.12,flatShading:false,emissive:0xfff0c0,emissiveIntensity:0.6});shaftM.depthWrite=false;
  [[0,-146,2.6],[-6,-136,1.4],[7,-134,1.2]].forEach(([x,z,r])=>{const sh=mk(new THREE.CylinderGeometry(r*0.6,r,16,12,1,true),shaftM,x,8,z,g,false);sh.rotation.z=0.12;});
  /* ---------- きこりの広場と北の門 ---------- */
  [[29.5,-167,0.3],[31,-162,-0.2]].forEach(([x,z,ry])=>{thLogPile(g,x,z,ry);mp.circles.push([x,z,1.6]);});
  [[20,-160],[22,-168],[27,-159]].forEach(([x,z],i)=>{thStump(g,x,z,i);mp.circles.push([x,z,0.75]);});
  entranceGate(mp,22,-186,0,'3ばんどうろ','川ぞいの 道','まよいの もり','');
  mp.triggers.push({r:[19.6,24.4,-192,-191.2],go:()=>goMap('seseragi','south')});
  /* ---------- 入口 ---------- */
  entranceGate(mp,0,-1.2,0,'まよいの もり','森の 入口','まよいの もり','2ばんどうろ へ');
  mp.triggers.push({r:[-2.4,2.4,1.6,2.6],go:()=>goMap('hanasaki','forest')});
  /* ---------- 草むら ---------- */
  mp.tall=[E(5.5,-11,3,2.4),E(-6,-16,2.6,2),E(-4,-39,2.6,1.8),E(-22,-41,2.4,1.8),E(-31,-57,2.2,1.8),E(-25,-73,2.4,1.8),E(-38,-90,2.6,3),E(-38,-104,2.6,3),E(16,-65,3,2),E(12,-84,2.8,2.2),E(-7,-109,3.4,2.4),E(13,-92,2.6,2),E(-27,-137,5,4),E(-8,-132,2.6,1.8),E(26,-164,4,3),E(14,-146,2.2,2)];
  mp.deep=[{a:E(-6,-88,3.2,2.4),y:0},{a:E(-29,-140,3.2,2.6),y:0},{a:E(22,-172,2.4,2),y:0}];
  addTall(mp,null,22);addDeep(mp);
  /* ---------- トレーナー・タツヤ ---------- */
  addTrainer(mp,'fo_yuuta',-37,-32,Math.PI/2,4);addTrainer(mp,'fo_misaki',20,-66.4,-Math.PI/2,5);addTrainer(mp,'fo_hayato',-29.4,-100.1,Math.PI/2,6);addTrainer(mp,'fo_aya',-9.6,-133,Math.PI/2,5);addTrainer(mp,'fo_gonzou',29,-164.5,-Math.PI/2,5);
  if(!trainerDone('fo_tatsuya')){const tat=addTrainer(mp,'fo_tatsuya',0,-19.5,0,0);tat.trainer.sight=0;mp.tatsuya=tat;tat.onTalk=()=>forestTatsuya(mp);
    mp.triggers.push({r:[-8,8,-9.4,-7.6],go:()=>{if(!trainerDone('fo_tatsuya')&&G.party&&G.mapName==='forest'&&mp.tatsuya)forestTatsuya(mp);}});}
  addNPC(mp,{style:'short',hair:0x5a5a5a,top:0x7a6a4a,topD:0x5a4a2a,pants:0x4a4a3a,beard:true,cap:0x4a5a3a},0.6,-36.5,-Math.PI/2,['この森は、西・東・まん中の 三つに 分かれておる。','西の 霧の 谷は 迷いやすい。青く 光る キノコを たどるのじゃ。','まん中の 千年樹の 先に、森の 神さまの ほこらが ある。']);
  addNPC(mp,{style:'bun',hair:0x3a2a1a,top:0x7ab05a,topD:0x5a9040,dress:true,pants:0xffd2a8},-36,-110.5,Math.PI,['西の 木の上には、はしごで 登れるのよ。','つり橋を わたれば、千年樹の 展望台に 行けるわ。']);
  /* ---------- どうぐ ---------- */
  const items=[['fo1',-40.5,-30.4,0,'superpotion',1],['fo2',-12.6,-55,0,'ball',3],['fo3',-32.6,-102.4,4.5,'revive',1],['fo4',18.4,-108,3.0,'ballplus',3],['fo5',-31,-141.5,0,'superpotion',2],['fo6',24,-169,0,'potion',3],['fo7',-6.6,-19,0,'ball',2],['fo8',32,-65.4,0,'hyperpotion',1]];
  items.forEach(([id,x,z,y,kind,n])=>{if(F.items[id])return;const b=makeBall();b.scale.setScalar(1.5);b.position.set(x,y+0.25,z);b.rotation.y=rnd(0,6);g.add(b);mp.inter.push({x,z,y,r:1.2,act:async()=>{if(F.items[id])return;F.items[id]=1;b.visible=false;sfx('get');G.bag[kind]=(G.bag[kind]||0)+n;updHud();await say([ITEMS[kind].n+'を '+n+'個 見つけた！']);}});});
  /* ---------- 森の しずく（ウッピーに会ったあとに 現れる） ---------- */
  const dropM=M(0x60f0a0,{emissive:0x20c070,emissiveIntensity:1,transparent:true,opacity:0.9,flatShading:false});mp.droplets=[];
  [[-43,-74.6,0],[31.6,-62.8,0],[26.4,-123.4,9.0]].forEach(([x,z,y],i)=>{const d=new THREE.Group();const s=mk(SP(0.24,12,10),dropM,0,0,0,d,false);s.scale.set(1,1.3,1);const tip=mk(new THREE.ConeGeometry(0.17,0.32,10),dropM,0,0.33,0,d,false);
    const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:getDropTexture(),color:0x80ffb0,transparent:true,depthWrite:false}));glow.scale.set(1.3,1.3,1);d.add(glow);d.position.set(x,y+0.8,z);g.add(d);
    const rec={d,y0:y+0.8,i,x,z,glow};d.visible=!!(F.uppy&&!F['fdrop'+i]);mp.droplets.push(rec);
    mp.inter.push({x,z,y,r:1.25,act:async()=>{if(!F.uppy||F['fdrop'+i])return;F['fdrop'+i]=1;d.visible=false;sfx('get');const n=[0,1,2].filter(k=>F['fdrop'+k]).length;await say(['森の しずくを 手に入れた！（'+n+'／3）','すきとおった 緑色に、やさしく 光っている……']);}});});
  /* ---------- ほこらの石碑・ウッピー・根の扉 ---------- */
  {const st=new THREE.Group();st.add(spStele({w:1.2,h:1.7,d:0.3,c:0xa09a88,lines:3}));mk(new THREE.CircleGeometry(0.2,5),M(0x4a9a3a,{emissive:0x2a6a2a,emissiveIntensity:0.5,flatShading:false}),0,1.34,0.19,st,false);st.position.set(4.6,0,-144.2);st.rotation.y=-0.3;g.add(st);mp.blocks.push([4,5.2,-144.5,-143.9]);
    mp.inter.push({x:4.4,z:-143.4,fz:-144.2,r:1.3,act:()=>forestTablet(mp)});}
  mp.inter.push({x:0,z:-145.6,fz:-148.6,r:1.4,y:0.6,act:async()=>{if(!F.uppy){await say(['小さな ほこらだ。','中で 緑色の 玉が、かすかに 光っている。']);return;}await forestTablet(mp,true);}});
  // 森の神ウッピー：ほこらの前に浮かんでいる。話しかけるとイベント
  if(!F.uppy){const U=[0,-146.2];mp.uppySpot=U;mp.circles.push([U[0],U[1],0.75]);mp.inter.unshift({x:U[0],z:U[1],r:1.7,uppy:true,act:()=>{if(!G.flags.uppy&&G.mode==='field')return forestUppy(mp);}});
    const uL=new THREE.PointLight(0xb0ffc0,0.7,6,1.8);uL.position.set(U[0],2,U[1]);g.add(uL);mp.uppyLight=uL;
    loadModel('uppy').then(()=>{if(G.flags.uppy||G.map!==mp)return;const um=makeMon('uppy');const b=new THREE.Box3().setFromObject(um),sz=new THREE.Vector3();b.getSize(sz);const k=1.3/Math.max(0.1,sz.y||1);if(isFinite(k))um.scale.setScalar(k);um.position.set(U[0],1.0,U[1]);um.rotation.y=0;g.add(um);mp.uppy=um;}).catch(()=>{});}
  mp.triggers.push({r:[-1.1,1.1,-158.3,-157.5],go:()=>{if(G.flags.hisuiOpen)goMap('hisui','door');}});
  mp.roots=roots;
  /* ---------- 看板 ---------- */
  const sign=(x,z,ry,a,b,lines)=>{const s2=makeSign(a,b);s2.position.set(x,0,z);s2.rotation.y=ry;g.add(s2);mp.blocks.push([x-0.9,x+0.9,z-0.3,z+0.3]);mp.inter.push({x,z:z+0.6,fz:z,r:1.3,act:()=>say(lines)});};
  sign(4.2,-6.4,0,'まよいの もり','森の 神が すむ',['看板に書いてある。','「まよいの もり」','森の 神が すむと 言われる、ふかい 森。']);
  sign(-8.6,-34.2,0,'← 霧の谷 →滝','↑ 千年樹',['看板に書いてある。','「← 霧の 谷」「→ 滝つぼ」','「↑ 千年樹（どちらからでも 行けます）」']);
  sign(-1.6,-117.6,0,'千年樹','らせん階段で 展望台へ',['看板に書いてある。','「千年樹」','「幹を 回る 階段で、展望台まで 登れます」']);
  sign(-2.4,-127.6,0,'この先','森の 神の ほこら',['看板に書いてある。','「この先 森の 神の ほこら」','「しずかに お参りしましょう」']);
  /* ---------- 森の木（歩ける所の外を うめる） ---------- */
  const inWalk=(x,z,m)=>mp.walk.some(w=>inA(w,x,z,m));
  const busy=(x,z)=>inWaterM(mp,x,z,1.2)||mp.solids.some(q=>q.c?Math.hypot(x-q.c[0],z-q.c[1])<q.c[2]+1.5:inR(q.r,x,z,1.5))||Math.hypot(x-TX,z-TZ)<9||Math.hypot(x,z+163)<6.5||Math.hypot(x+30.5,z+100)<4.5||(x>-27&&x<-12.5&&z>-110&&z<-88)||(x>28.5&&x<38&&z>-76&&z<-52);
  // カメラは南（手前）から見下ろすので、歩ける所のすぐ南（手前）に高い木を置くと主人公が隠れる。そこは低い茂みにする
  const camSide=(x,z)=>{for(let d=1;d<=7.5;d+=0.75)if(inWalk(x,z-d,0.2))return true;return false;};
  const near=[],far=[],low=[];for(let x=-49;x<=49;x+=2.7)for(let z=1.5;z>=-191;z-=2.7){const px=x+rnd(-0.9,0.9),pz=z+rnd(-0.9,0.9);if(inWalk(px,pz,0.9)||busy(px,pz))continue;if(camSide(px,pz)){low.push([px,pz,rnd(0.9,1.3)]);continue;}(inWalk(px,pz,7)?near:far).push([px,pz,rnd(1.05,1.55)]);}
  addForest(mp,near,false);addBushes(mp,low,false);
  {const lc=leafMs.map(m=>m.color.clone()),K=TREE_KINDS.map(()=>[]);far.forEach(([x,z,sc])=>K[treeKindAt(x,z,0.25)].push({m:mtx(x,0,z,0,rnd(0,6),0,sc*1.15),c:lc[Math.floor(Math.random()*4)].clone().multiplyScalar(0.72)}));
    K.forEach((q,i)=>{if(!q.length)return;chunkInst(g,TREE_KINDS[i].trunk,trunkM,q.map(o=>({m:o.m})),false);const n0=g.children.length;chunkInst(g,TREE_KINDS[i].leaf,leafM,q,false);for(let j=n0;j<g.children.length;j++)g.children[j].userData.far=1;});}
  // 木の根もとの 下草（シダ）・キノコ・倒木・岩
  const fern=[],shroom=[],cap=[],glowS=[],glowC=[];
  mp.walk.forEach(w=>{if(Array.isArray(w)||w===W.mb1||w===W.mb1b||w===W.mb1e)return;const pts=w.a?(()=>{const o=[];const L=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]);for(let d=0;d<L;d+=1.6){const k=d/L,x=w.a[0]+(w.b[0]-w.a[0])*k,z=w.a[1]+(w.b[1]-w.a[1])*k,nx=-(w.b[1]-w.a[1])/L,nz=(w.b[0]-w.a[0])/L;[-1,1].forEach(s=>o.push([x+nx*s*(w.w+rnd(0.1,0.7)),z+nz*s*(w.w+rnd(0.1,0.7))]));}return o;})():(()=>{const o=[];const e=w.e,n=Math.floor((e[2]+e[3])*2.4);for(let i=0;i<n;i++){const a=i/n*6.28,k=rnd(1,1.12);o.push([e[0]+Math.cos(a)*e[2]*k,e[1]+Math.sin(a)*e[3]*k]);}return o;})();
    pts.forEach(([x,z])=>{if(inWalk(x,z,-0.05)||busy(x,z))return;const sc=rnd(0.7,1.3);fern.push({m:mtx(x+rnd(-0.3,0.3),0,z+rnd(-0.3,0.3),rnd(-0.12,0.12),rnd(0,6),rnd(-0.12,0.12),0.85*sc,0.95*sc,0.85*sc),c:new THREE.Color().setHSL(rnd(0.27,0.33),0.55,rnd(0.22,0.32))});
      if(Math.random()<0.12){const h=rnd(0.15,0.3);shroom.push({m:mtx(x,0,z,0,0,0,0.06,h,0.06)});cap.push({m:mtx(x,h,z,0,0,0,0.2,0.1,0.2),c:new THREE.Color(Math.random()<0.5?0xd04a3a:0xe8c070)});}});});
  forestDeco(mp,fern,FERN_GEO,lkFx(M(0xffffff,{vertexColors:true,side:THREE.DoubleSide}),'leaf'),false);forestDeco(mp,shroom,TG.box,M(0xf0e8d8),false);forestDeco(mp,cap,new THREE.SphereGeometry(1,8,5,0,Math.PI*2,0,Math.PI/2),M(0xffffff,{flatShading:false}),false);
  // 霧の谷の 正しい道しるべ：青く光るキノコ
  [W.m0,W.mb,W.mb2,W.mout].forEach(w=>{const L=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]);for(let d=1;d<L;d+=2.2){const k=d/L,x=w.a[0]+(w.b[0]-w.a[0])*k,z=w.a[1]+(w.b[1]-w.a[1])*k,nx=-(w.b[1]-w.a[1])/L,nz=(w.b[0]-w.a[0])/L,s=(Math.floor(d/2.2)%2)?1:-1;const px=x+nx*s*(w.w-0.25),pz=z+nz*s*(w.w-0.25);glowS.push({m:mtx(px,0,pz,0,0,0,0.05,0.22,0.05)});glowC.push({m:mtx(px,0.22,pz,0,0,0,0.16,0.08,0.16)});}});
  // 隠れた脇道の入口は茂みでふさがって見える（通り抜けられる）。奥にひとつだけ青いキノコ
  {const hb=[],hf=[];for(let k=0.18;k<=0.62;k+=0.11){const x=-31+(-38+31)*k,z=-56+(-60+56)*k;for(const o of [-0.9,0,0.9])hb.push([x+o*0.5+rnd(-0.2,0.2),z+o*0.9+rnd(-0.2,0.2),rnd(1.05,1.3)]);}addBushes(mp,hb,false);
    [[-38.6,-63.5],[-39.4,-67],[-40.4,-71.2]].forEach(([x,z],i)=>{if(i<2)return;glowS.push({m:mtx(x,0,z,0,0,0,0.05,0.24,0.05)});glowC.push({m:mtx(x,0.24,z,0,0,0,0.18,0.09,0.18)});});
    for(const w of [W.mb1,W.mb1b]){const L=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]);for(let d=0;d<L;d+=1.4){const k=d/L,x=w.a[0]+(w.b[0]-w.a[0])*k,z=w.a[1]+(w.b[1]-w.a[1])*k,nx=-(w.b[1]-w.a[1])/L,nz=(w.b[0]-w.a[0])/L;[-1,1].forEach(sd=>{const px=x+nx*sd*(w.w+0.5),pz=z+nz*sd*(w.w+0.5);if(!inWalk(px,pz,0)&&!busy(px,pz))hf.push({m:mtx(px,0,pz,0,rnd(0,6),0,0.25,1.3,0.7),c:new THREE.Color().setHSL(0.3,0.5,0.24)});});}}forestDeco(mp,hf,new THREE.ConeGeometry(1,1,3).translate(0,0.5,0),M(0xffffff,{flatShading:true}),false);}
  forestDeco(mp,glowS,TG.box,M(0xd8f0ff,{emissive:0x80c0ff,emissiveIntensity:0.6}),false);forestDeco(mp,glowC,new THREE.SphereGeometry(1,8,5,0,Math.PI*2,0,Math.PI/2),M(0x60b8ff,{emissive:0x3090ff,emissiveIntensity:1.1,flatShading:false}),false);
  [[-6,-60,0.4],[8,-24,-0.6],[-18,-124,1.2],[30,-140,0.2],[-44,-150,0.8]].forEach(([x,z,ry])=>{if(inWalk(x,z,1))return;const l=mk(CY(0.45,0.5,6,8),woodD,x,0.45,z,g);l.rotation.set(0,ry,Math.PI/2);mk(BX(5,0.06,0.8),mossM,x,0.92,z,g,false).rotation.y=ry;});
  addGrass(mp,[-48,48,-190,2],7000);
  /* ---------- ホタル（霧の谷と ほこら） ---------- */
  const flyM=new THREE.SpriteMaterial({map:getDropTexture(),color:0xd8ff90,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});const flies=[];
  for(let i=0;i<46;i++){const zone=i<26?[-46,-10,-78,-28]:[-12,12,-150,-128];const s=new THREE.Sprite(flyM);s.scale.set(0.32,0.32,1);const f={s,x:rnd(zone[0],zone[1]),z:rnd(zone[2],zone[3]),y:rnd(0.6,2.6),ph:rnd(0,6.28),sp:rnd(0.3,0.8)};s.position.set(f.x,f.y,f.z);g.add(s);flies.push(f);}
  /* ---------- 毎フレーム：霧・木の葉の透け・滝・キノコ・しずく ---------- */
  const MIST=[-48,-8,-80,-27],fogC=new THREE.Color(0x86b3a0),mistC=new THREE.Color(0xa4bfb2);let fogK=0;
  mp.update=(dt,t)=>{const p=player.grp.position;
    const d=Math.min(p.x-MIST[0],MIST[1]-p.x,p.z-MIST[2],MIST[3]-p.z),kk=Math.max(0,Math.min(1,d/9));fogK+=(kk-fogK)*Math.min(1,dt*1.5);
    // 霧は主人公より奥にかける（カメラの距離に合わせる。カメラを引く画面でも主人公は白くならない）
    const cdist=Math.hypot(mp.camOff[1],mp.camOff[2])*camK;if(fieldScene.fog){fieldScene.fog.near=cdist+2-5*fogK;fieldScene.fog.far=cdist+34-25*fogK;fieldScene.fog.color.copy(fogC).lerp(mistC,fogK);if(fieldScene.background&&fieldScene.background.copy)fieldScene.background.copy(fieldScene.fog.color);}
    const cd=Math.hypot(cam.position.x-TX,cam.position.z-TZ),op=cd<13?0.12:cd<18?0.12+(cd-13)/5*0.88:1;canM.opacity+=(op-canM.opacity)*Math.min(1,dt*5);canM2.opacity=canM.opacity;canM.depthWrite=canM2.depthWrite=canM.opacity>0.95;
    {const wd=Math.hypot(cam.position.x+30.5,cam.position.y-13.5,cam.position.z+100),wo=wd<7.5?0:wd<11?(wd-7.5)/3.5:1;wpLeafM.opacity+=(wo-wpLeafM.opacity)*Math.min(1,dt*8);wpLeafM.depthWrite=wpLeafM.opacity>0.95;wpLeafM.visible=wpLeafM.opacity>0.02;}
    const behind=p.z<TZ-2&&p.z>TZ-22&&Math.abs(p.x-TX)<9,bo=behind?0.3:1;bigBark.opacity+=(bo-bigBark.opacity)*Math.min(1,dt*5);bigBark.depthWrite=bigBark.opacity>0.95;
    fallT.offset.y=(t*1.6)%1;foam.forEach((f,i)=>{const k=1+Math.sin(t*5+i*1.7)*0.25;f.scale.set(k,0.5*k,k);});
    mp.bouncers.forEach(b=>{if(b.k>0){b.k=Math.max(0,b.k-dt*4);const s=1+Math.sin(b.k*Math.PI)*0.25;b.mesh.scale.set(s,1-Math.sin(b.k*Math.PI)*0.3,s);}});
    // しずくは近づかないと見えない（遠くからは光らない）
    const inGrotto=p.x>28.8&&p.x<33.5&&p.z<-59.6&&p.z>-67;const ovo=inGrotto?0.3:1;ovM.opacity+=(ovo-ovM.opacity)*Math.min(1,dt*6);ovM2.opacity=ovM.opacity;ovM.depthWrite=ovM2.depthWrite=ovM.opacity>0.95;
    mp.droplets.forEach(r=>{if(!r.d.visible)return;const dd=Math.hypot(p.x-r.x,p.z-r.z),R=r.i===1?14:5,k=Math.max(r.i===1?0.55:0,Math.min(1,(R-dd)/2.5));r.d.scale.setScalar(Math.max(0.001,k));r.d.position.y=r.y0+Math.sin(t*2+r.i)*0.12;r.d.rotation.y=t*1.2;});
    orb.material.emissiveIntensity=0.7+Math.sin(t*2)*0.25;
    if(mp.uppy&&!mp.uppyBusy){mp.uppy.position.y=1.0+Math.sin(t*1.6)*0.15;const dx=p.x-mp.uppySpot[0],dz=p.z-mp.uppySpot[1];if(Math.hypot(dx,dz)<9){let d=Math.atan2(dx,dz)-mp.uppy.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));mp.uppy.rotation.y+=d*Math.min(1,dt*2);}}
    flies.forEach(f=>{f.s.position.set(f.x+Math.sin(t*f.sp+f.ph)*1.2,f.y+Math.sin(t*1.3+f.ph)*0.4,f.z+Math.cos(t*f.sp*0.8+f.ph)*1.2);f.s.material.opacity=0.5+0.5*Math.sin(t*3+f.ph);});};
  mp.spawns={north:[22.4,-189.6,0],south:[0,0.2,Math.PI],hollow:[0,-155.2,0],shrine:[0,-136,Math.PI]};
  mp.camOff=[0,11,12];mp.song='forest';return mp;}

/* ---------- イベント：タツヤ（1回目） ---------- */
async function forestTatsuya(mp){const tat=mp.tatsuya,N='タツヤ';G.mode='trans';inp.keys.clear();inp.jx=inp.jz=0;player.st.v=[0,0];
  const ex=exclaim(tat);sfx('enc');await wait(700);tat.grp.remove(ex);const p=player.grp.position;tat.trWalking=true;await walkTo(tat,p.x,p.z-1.5,3);tat.trWalking=false;lookAt(player,tat);tat.talking=true;
  await say(['……よう。待ってたぜ。','この森は 迷う。弱い やつには 無理だ。','この先へ 進みたいなら……','おれを こえて いきな。'],N);
  const T=tat.trainer,team=T.team.map(([id,lv])=>newMon(id,lv));
  const res=await startBattle(team[0],false,{id:T.id,who:'ライバルの タツヤ',cls:'ライバル',name:'タツヤ',look:T.look,pre:[],team,i:0,win:T.win,loss:T.loss,prize:12*T.rate});
  if(res!=='win'||G.mapName!=='forest'){tat.talking=false;return;}
  G.mode='trans';tat.talking=true;lookAt(player,tat);
  await say(['……って、くっそー！ 負けたー！ くやしーっ！','さっきの セリフ、かっこよかったろ？','練習 したんだぜ！ クールな ライバルっぽいだろ？','次は 負けねえ！ おれは さいきょー！ だからな！','じゃあな！ 森の おくで 迷子に なるなよ～！'],N);
  tat.talking=false;await walkTo(tat,tat.grp.position.x,-34,5);tat.grp.visible=false;mp.npcs=mp.npcs.filter(n=>n!==tat);mp.tatsuya=null;G.mode='field';}

/* ---------- イベント：森の神ウッピー ---------- */
async function forestUppy(mp){const F=G.flags;G.mode='trans';inp.keys.clear();inp.jx=inp.jz=0;player.st.v=[0,0];
  const um=mp.uppy;mp.uppyBusy=true;if(mp.uppySpot)player.st.faceT=Math.atan2(mp.uppySpot[0]-player.grp.position.x,mp.uppySpot[1]-player.grp.position.z);
  await say(['……しずかな ほこらの 前に、ふしぎな 気配が する……']);
  const petals=[];{const pm=new THREE.SpriteMaterial({map:getDropTexture(),color:0xfff0f6,transparent:true,depthWrite:false});for(let i=0;i<24;i++){const s=new THREE.Sprite(pm);s.scale.set(0.3,0.3,1);s.position.set(rnd(-3,3),rnd(2,7),-146+rnd(-2,2));mp.g.add(s);petals.push(s);}}
  sfx('reveal');if(um){const y0=um.position.y,r0=um.rotation.y;await tween(1.4,k=>{um.position.y=y0+Math.sin(k*Math.PI)*0.9;um.rotation.y=r0+k*Math.PI*2;petals.forEach((s,i)=>{s.position.y-=0.03;s.position.x+=Math.sin(k*8+i)*0.02;});});}else await wait(800);
  await say(['ウピィ……？'],'？？？');await say(['森の 神 ウッピーが こちらを 見つめている！','ウッピーは じっと 心の おくを 見ている……']);
  const res=await startBattle(newMon('uppy',50),false,null,{god:true,intro:'森の 神 ウッピーが 舞いおりた！',end:['ウッピーの 力は あまりにも 強い……','今の 力では、とても かないそうに ない……'],vanish:'ウッピーは 光に つつまれて 姿を 消した……'});
  petals.forEach(s=>mp.g.remove(s));mp.uppyBusy=false;
  if(res!=='god'){G.mode='field';return;}
  G.mode='trans';F.uppy=1;dexSeen('uppy');if(um)mp.g.remove(um);mp.uppy=null;if(mp.uppyLight)mp.uppyLight.intensity=0;
  mp.inter=mp.inter.filter(o=>!o.uppy);if(mp.uppySpot){const U=mp.uppySpot;mp.circles=mp.circles.filter(c=>!(c[0]===U[0]&&c[1]===U[1]));}
  await wait(400);await say(['……どこからか 声が 聞こえる……','「小さき 者よ……もっと 強く なりなさい……」','「その ときは また、この 森で 会いましょう……」','やさしい 光が モンスターたちを つつみこんだ！']);
  await healAll();await say(['モンスターたちは 元気を 取りもどした！','（いつか もっと 強く なって、かならず また ここへ 来よう……！）']);
  mp.droplets.forEach(r=>{r.d.visible=!F['fdrop'+r.i];});G.mode='field';}

/* ---------- 石碑・しずくを ささげる ---------- */
async function forestTablet(mp,atShrine){const F=G.flags,n=[0,1,2].filter(k=>F['fdrop'+k]).length;
  if(!F.uppy){await say(['古い 石碑だ。','「ここは 森の 神の ほこら」','「心 やさしき 者よ、しずかに 祈れ」']);return;}
  if(F.hisuiOpen){await say(atShrine?['ほこらの 玉が、おだやかに 光っている。']:['「森の 神に 認められし 者よ」','「その 先の うろに、ひすいの 子が 待つ」']);return;}
  if(n<3){await say(['石碑の 文字が、うっすらと 光っている……','「森の 神に 認められし 者よ」','「森に かくれた 三つの しずくを 集め、ほこらに ささげよ」','「ひとつ。霧の 底、しげみの 向こうに ただひとつ 灯る 青」','「ひとつ。落ちる 水の 裏、身を かがめし 者の 手に」','「ひとつ。千年樹をも 見下ろす、いちばん 高き 岩の 頂」','（森の しずく '+n+'／3）']);return;}
  G.mode='trans';await say(['三つの 森の しずくが、ほこらに 引きよせられる……','しずくを ささげた！']);sfx('reveal');
  const r=mp.roots;await tween(1.8,k=>{r.position.y=-k*2.2;r.rotation.y=Math.sin(k*30)*0.03*(1-k);});r.visible=false;
  mp.blocks=mp.blocks.filter(b=>!(b[0]===-1.6&&b[1]===1.6&&b[2]===-154.2));F.hisuiOpen=1;
  await say(['ほこらの 裏の 根が、ゆっくりと ほどけていく……！','ウピィ……♪','……森の 神が ほほえんだ 気がした。']);G.mode='field';}

/* ---------- ひすいの うろ（隠しエリア） ---------- */
function buildHisuiHollow(){const mp=newMap();mp.interior=true;mp.area='まよいの もり';mp.bounds=[-7,7,-7,7.4];mp.sky=0x081008;mp.light=[0.35,0.25];const g=mp.g,F=G.flags;
  mp.walk.push({e:[0,0,5.3,5.3]},{a:[0,4],b:[0,7.2],w:1.05});
  const fl=mk(new THREE.CircleGeometry(6.2,32),M(0x3a5a2a,{flatShading:false}),0,0,0,g,false);fl.rotation.x=-Math.PI/2;
  const wallT=tex(64,64,(c,w,h)=>{noise(c,w,h,'#4a3424',['#5a4230','#3a2818','#4a3a24']);c.strokeStyle='rgba(30,20,10,.5)';for(let x=0;x<w;x+=6){c.beginPath();c.moveTo(x,0);c.lineTo(x+rnd(-3,3),h);c.stroke();}},4,2);
  const wall=mk(new THREE.CylinderGeometry(6.3,6.8,8,28,1,true),M(0xffffff,{map:wallT,side:THREE.BackSide,flatShading:false}),0,4,0,g,false);
  // 2段目のなぞ：天井の穴から落ちる光を、向きを変えられる水晶で 台座まで わたす
  const SRC=[-4.2,2.6],PED=[-1.6,-3.6];
  const shaft=mk(new THREE.CylinderGeometry(0.7,1.3,8,14,1,true),M(0xe8ffe0,{transparent:true,opacity:0.16,emissive:0xd0ffd0,emissiveIntensity:0.6,flatShading:false}),SRC[0],4,SRC[1],g,false);shaft.material.depthWrite=false;
  const cryM=M(0x50e0a0,{emissive:0x20b070,emissiveIntensity:0.9,flatShading:true});
  [[4.5,-2.4],[4.4,1.0],[-4.6,-3.0],[0.4,-4.9],[3.4,-4.0],[-3.2,4.2]].forEach(([x,z])=>{for(let j=0;j<3;j++){const c=mk(new THREE.OctahedronGeometry(rnd(0.25,0.45),0),cryM,x+rnd(-0.4,0.4),rnd(0.3,0.6),z+rnd(-0.4,0.4),g,false);c.scale.y=rnd(1.6,2.4);c.rotation.set(rnd(-0.3,0.3),rnd(0,6),rnd(-0.3,0.3));}});
  const gl=new THREE.PointLight(0x70ffb0,1.0,14,1.6);gl.position.set(0,3,-1);g.add(gl);
  for(let i=0;i<10;i++){const a=i/10*6.28;const r=mk(CY(0.25,0.4,3,6),M(0x4a3424),Math.cos(a)*5.4,0.3,Math.sin(a)*5.4,g);r.rotation.set(Math.PI/2,0,a+Math.PI/2);r.rotation.order='YXZ';}
  // 光だまり（光の出どころ。東へ光を送る）
  {const s0=new THREE.Group();mk(CY(0.5,0.6,0.5,10),M(0x8a8a78),0,0.25,0,s0);mk(new THREE.OctahedronGeometry(0.35,0),M(0xfffff0,{emissive:0xfff8c0,emissiveIntensity:1}),0,0.95,0,s0,false);s0.position.set(SRC[0],0,SRC[1]);g.add(s0);mp.circles.push([SRC[0],SRC[1],0.55]);
    mp.inter.push({x:SRC[0]+0.9,z:SRC[1],fz:SRC[1],r:1.2,act:()=>say(['天井の 穴から 落ちる 光が、白い 石に 集まっている。','光は 東へ 向かって 伸びている……'])});}
  // 向きを変えられる水晶（調べるたびに 時計回りに 90度）。光は水晶が向いている ほうへ 進む
  const FACE={n:[0,-1],e:[1,0],s:[0,1],w:[-1,0]},ORDER=['n','e','s','w'];
  const solved0=!!(F.hisuiLight||F.hisuiGot);
  const MIR=[{x:2.4,z:2.6,f:solved0?'n':'w'},{x:2.4,z:-0.8,f:solved0?'w':'s'},{x:-1.6,z:-0.8,f:solved0?'n':'e'},{x:-4.2,z:-0.8,f:'s'}];
  const mirM=M(0x9af0d0,{emissive:0x30b090,emissiveIntensity:0.7,flatShading:true}),arrowM=M(0xfff6c0,{emissive:0xffe080,emissiveIntensity:0.9});
  MIR.forEach((q,i)=>{const gp=new THREE.Group();mk(CY(0.38,0.48,0.75,8),M(0x7a7a6a),0,0.37,0,gp);const top=new THREE.Group();top.position.y=0.95;gp.add(top);
    const cr=mk(new THREE.OctahedronGeometry(0.32,0),mirM,0,0.1,0,top,false);cr.scale.set(0.7,1.4,0.7);const ar=mk(new THREE.ConeGeometry(0.13,0.42,6).rotateX(Math.PI/2),arrowM,0,0,0.42,top,false);
    gp.position.set(q.x,0,q.z);g.add(gp);q.top=top;mp.circles.push([q.x,q.z,0.5]);top.rotation.y=Math.atan2(FACE[q.f][0],FACE[q.f][1]);
    mp.inter.push({x:q.x,z:q.z+0.9,fz:q.z,r:1.25,act:async()=>{if(F.hisuiLight||F.hisuiGot){await say(['水晶が おだやかに 光っている。']);return;}
      q.f=ORDER[(ORDER.indexOf(q.f)+1)%4];sfx('sel');top.rotation.y=Math.atan2(FACE[q.f][0],FACE[q.f][1]);const ok=traceBeam();
      if(ok){G.mode='trans';sfx('reveal');F.hisuiLight=1;await say(['光が 水晶から 水晶へ わたり……','台座に とどいた！']);showBall();await say(['台座の 上に、光る ボールが 現れた！']);G.mode='field';return;}
      mp.turns=(mp.turns||0)+1;if(mp.turns===14||mp.turns===30)await say(['……どこからか ウッピーの 声が 聞こえる……','ウピィ……','「光は、石の 向く ほうへ 進む……」',mp.turns===30?'「白い 石から 東へ。三つの 水晶で、北・西・北……」':'「行き止まりの 水晶は、ひとつだけ……」']);}});});
  // 光の線
  const beamM=M(0xfff8c8,{emissive:0xfff0a0,emissiveIntensity:1,transparent:true,opacity:0.75,flatShading:false});beamM.depthWrite=false;const beamG=new THREE.Group();g.add(beamG);
  const beamSegs=[];function traceBeam(){beamSegs.splice(0).forEach(m=>beamG.remove(m));let px=SRC[0],pz=SRC[1],dx=1,dz=0,hit=false;
    for(let k=0;k<8;k++){let best=null,bt=1e9;
      for(const q of MIR.concat([{x:PED[0],z:PED[1],ped:true}])){const vx=q.x-px,vz=q.z-pz,t=vx*dx+vz*dz,side=Math.abs(vx*dz-vz*dx);if(t>0.2&&side<0.3&&t<bt){bt=t;best=q;}}
      const b2=px*dx+pz*dz,c2=px*px+pz*pz-5.6*5.6,wall=-b2+Math.sqrt(Math.max(0,b2*b2-c2));let end=best?bt:wall;
      const seg=mk(new THREE.BoxGeometry(0.08,0.08,end),beamM,px+dx*end/2,1.05,pz+dz*end/2,beamG,false);seg.rotation.y=Math.atan2(dx,dz);beamSegs.push(seg);
      if(!best)break;if(best.ped){hit=true;break;}const fv=FACE[best.f];if(fv[0]===-dx&&fv[1]===-dz)break;px=best.x;pz=best.z;dx=fv[0];dz=fv[1];}
    return hit;}
  // 台座
  const ped=new THREE.Group();mk(CY(0.7,0.9,0.9,10),M(0x8a8a78),0,0.45,0,ped);mk(CY(0.75,0.75,0.08,10),M(0x5a8a40,{flatShading:false}),0,0.92,0,ped,false);ped.position.set(PED[0],0,PED[1]);g.add(ped);mp.circles.push([PED[0],PED[1],0.85]);
  let ball=null;const showBall=()=>{if(F.hisuiGot||ball)return;ball=makeBall();ball.scale.setScalar(1.8);ball.position.set(PED[0],1.25,PED[1]);g.add(ball);const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:getDropTexture(),color:0x80ffb0,transparent:true,depthWrite:false}));halo.scale.set(1.6,1.6,1);halo.position.set(PED[0],1.25,PED[1]);g.add(halo);mp.halo=halo;};
  if(F.hisuiLight&&!F.hisuiGot)showBall();traceBeam();
  // 石碑（2段目のヒント）
  {const st=new THREE.Group();mk(BX(1.1,1.4,0.26),M(0xa8a090),0,0.7,0,st);st.position.set(1.2,0,4.6);st.rotation.y=Math.PI*0.9;g.add(st);mp.blocks.push([0.7,1.7,4.4,4.8]);
    mp.inter.push({x:1.2,z:3.8,fz:4.6,r:1.2,act:()=>say(['苔むした 石碑だ。','「天より 落ちる 光を、石から 石へ わたせ」','「光が ひすいの 台に とどくとき、森の 子は 目を さます」'])});}
  mp.inter.push({x:PED[0],z:PED[1]+1.1,fz:PED[1],r:1.3,act:async()=>{if(F.hisuiGot){await say(['苔むした 台座だ。','いまは 何も ない。']);return;}
    if(!F.hisuiLight){await say(['苔むした 台座だ。','台の まんなかが、くぼんでいる。','……光を 待っているようだ。']);return;}G.mode='trans';
    await say(['苔むした 台座の 上で、ボールが 光っている……','ボールを 拾った！','……ボールが まばゆく 光りだした！']);sfx('reveal');if(ball)ball.visible=false;if(mp.halo)mp.halo.visible=false;
    let hm=null;try{await loadModel('hisuiko');hm=makeMon('hisuiko');const b=new THREE.Box3().setFromObject(hm),sz=new THREE.Vector3();b.getSize(sz);const s=1.0/Math.max(0.1,sz.y||1);if(isFinite(s))hm.scale.setScalar(s);hm.position.set(PED[0],0.95,PED[1]);hm.rotation.y=0;g.add(hm);mp.mons=[hm];const s0=hm.scale.x;await tween(0.8,k=>hm.scale.setScalar(s0*(0.2+0.8*k)));}catch(e){}
    const m=newMon('hisuiko',25);F.hisuiGot=1;dexCaught('hisuiko');sfx('catch');
    await say(['ボールの 中から ヒスイコが 現れた！'],'');await say(['キュルル……！'],'ヒスイコ');
    if(G.team.length<6){G.team.push(m);await say(['ヒスイコが 仲間に なった！']);}else{G.box.push(m);await say(['ヒスイコは ボックスに 送られた！']);}
    updHud();await say(['ウピィ……♪','……森の 神が ほほえんだ 気がした。']);G.mode='field';}});
  mp.mirrors=MIR;
  mp.triggers.push({r:[-1.1,1.1,6.6,7.4],go:()=>goMap('forest','hollow')});
  mp.spawns={door:[0,5.6,Math.PI]};mp.camOff=[0,8,8];mp.song='forest';
  mp.update=(dt,t)=>{if(ball&&ball.visible){ball.position.y=1.25+Math.sin(t*2)*0.06;ball.rotation.y=t;}beamM.opacity=0.6+0.2*Math.sin(t*4);if(mp.halo)mp.halo.material.opacity=0.6+0.3*Math.sin(t*3);gl.intensity=1.1+Math.sin(t*1.7)*0.2;};
  return mp;}
