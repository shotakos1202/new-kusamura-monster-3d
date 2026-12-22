// areas/beach：セセラギビーチ（セセラギシティの西の寄り道スポット）と ひみつの いりえ（読み込み式）
// 座標：東端 x=44 がセセラギシティへの出口。北（z<-60）が海。南の端 z=-18 に砂丘とヤシの木。西の端は x=-36。
// しかけ：
//  ・潮の満ち引き：約80秒ごとに潮が引き、沖の岩場（小島）まで砂の道が現れる。満ちてくると砂の道は消える
//  ・釣り：桟橋の先で釣りができる（釣りざおは桟橋の おじさんから）。「！」が出たらすぐ釣り上げる。5回連続で ごほうび
//  ・きれいな 貝がら 5つ：見張り台の上・小島の潮だまり・砂丘の奥・防波堤の先・ひみつの いりえ。貝がら好きの子に見せると ごほうび
//  ・砂のお城：子どもと いっしょに 作る
//  ・海の家：かき氷で回復（お金）・どうぐ
//  ・ひみつの いりえ：潮が引いたときだけ行ける小島の、岩のすき間（しゃがむ）の先
const TIDE={period:80,low:32,fall:5,rise:5};// 0〜fall：引いていく／〜fall+low：引いている／〜+rise：満ちてくる／残り：満ちている
function tideState(t){const p=t%TIDE.period;if(p<TIDE.fall)return {k:p/TIDE.fall,low:false,phase:'fall',left:TIDE.fall-p};if(p<TIDE.fall+TIDE.low)return {k:1,low:true,phase:'low',left:TIDE.fall+TIDE.low-p};
  if(p<TIDE.fall+TIDE.low+TIDE.rise){const q=(p-TIDE.fall-TIDE.low)/TIDE.rise;return {k:1-q,low:false,phase:'rise',left:TIDE.fall+TIDE.low+TIDE.rise-p};}return {k:0,low:false,phase:'high',left:TIDE.period-p};}
let beachClock=0;

function makePalm(g,x,z,h,lean,ry){const p=new THREE.Group();const trunkM=M(0x9a7a52);let px=0,py=0;for(let i=0;i<6;i++){const s=mk(CY(0.16-i*0.012,0.2-i*0.012,h/6+0.05,7),trunkM,px,py+h/12,0,p);s.rotation.z=-lean*(i/6);px+=Math.sin(lean*(i/6))*h/6;py+=Math.cos(lean*(i/6))*h/6;}
  const fr=M(0x3f9a3a,{flatShading:true});for(let i=0;i<7;i++){const a=i/7*Math.PI*2;const f=mk(BX(0.5,0.06,2.2),fr,px+Math.cos(a)*0.9,py-0.1,Math.sin(a)*0.9,p,false);f.rotation.y=-a+Math.PI/2;f.rotation.x=0.45;}
  mk(SP(0.16,6,5),M(0x6a4a2a),px+0.1,py-0.25,0.1,p,false);p.position.set(x,0,z);p.rotation.y=ry||0;g.add(p);return p;}

function buildBeach(){const mp=newMap();mp.area='セセラギビーチ';mp.deepArea='セセラギビーチ';mp.bounds=[-36,44,-96,-18];/* 2026-12-07 広すぎたので南を22・西を8せまくした */mp.natureCap=0;mp.nature=false;const g=mp.g,F=G.flags;
  mp.sky=0x9fdcff;
  const C=(ax,az,bx,bz,w)=>({a:[ax,az],b:[bx,bz],w}),E=(x,z,rx,rz)=>({e:[x,z,rx,rz]});
  groundPlane(mp,100,40,0,-8);
  const sandT=tex(64,64,(c,w,h)=>noise(c,w,h,'#d4b880',['#dcc28c','#c8aa70','#e0c898','#c2a468'],0.45),1,1);sandT.repeat.set(24,14);
  const sand=mk(new THREE.PlaneGeometry(96,56),M(0xffffff,{map:sandT,flatShading:false,roughness:1}),0,0.006,-38,g,false);sand.rotation.x=-Math.PI/2;
  const wetT=sandT.clone();wetT.needsUpdate=true;wetT.repeat.set(24,1.5);const wet=mk(new THREE.PlaneGeometry(96,6),M(0x9a8458,{map:wetT,flatShading:false}),0,0.008,-63,g,false);wet.rotation.x=-Math.PI/2;
  /* ---------- 海と潮 ---------- */
  mp.water.push({r:[-44,44,-96,-60.2]});
  const seaT=tex(64,64,(c,w,h)=>{c.fillStyle='#3a9ae0';c.fillRect(0,0,w,h);for(let i=0;i<40;i++){c.fillStyle='rgba(255,255,255,'+rnd(0.08,0.25)+')';c.fillRect(rnd(0,w),rnd(0,h),rnd(6,18),1.5);}},1,1);seaT.repeat.set(30,20);
  const seaM=M(0xffffff,{map:seaT,transparent:true,opacity:0.9,roughness:0.08,metalness:0.1,flatShading:false,emissive:0x0a4a90,emissiveIntensity:0.25});
  const sea=mk(new THREE.PlaneGeometry(320,160),seaM,0,0.04,-140,g,false);sea.rotation.x=-Math.PI/2;
  const foamM=M(0xffffff,{transparent:true,opacity:0.7,flatShading:false});const foam=[0,1].map(i=>mk(BX(96,0.03,0.5),foamM,0,0.06,-60.6-i*1.4,g,false));
  // 砂の道（潮が引いたときだけ）と 沖の小島
  const BAR=[19,25,-79.5,-60],barSol={r:BAR,top:0.12};const bar=mk(BX(6,0.3,19.5),M(0xe2cc96),22,-0.05,-69.75,g);
  const ISL=[15,31,-93,-79];mp.solids.push({r:ISL,top:0.5},{r:[21,25,-95.6,-93],top:0.5});
  {const rk=M(0x8a8478),moss=M(0x5a8a5a,{flatShading:false});mk(BX(16,1.2,14),rk,23,-0.1,-86,g);mk(BX(16.2,0.06,14.2),M(0xb8a878),23,0.52,-86,g,false);mk(BX(4,1.2,2.6),rk,23,-0.1,-94.3,g);
    for(let i=0;i<14;i++){const a=i/14*6.28;const r=mk(new THREE.DodecahedronGeometry(rnd(0.6,1.2),0),rk,23+Math.cos(a)*8.6,0.4,-86+Math.sin(a)*7.6,g);r.scale.y=0.6;}
    // 小島の北の崖と、岩のすき間（ひみつの いりえへ）
    mk(BX(22,7,3),rk,23,3.5,-97.6,g);mk(BX(3.6,1.6,1.2),M(0x1a1a18),23,0.8,-96.1,g,false);mk(BX(5,1.2,1.6),rk,23,2.2,-95.4,g);mk(BX(22.4,0.4,3.4),moss,23,7.1,-97.6,g,false);
    // 潮だまり
    [[18.5,-83],[27.5,-88.5]].forEach(([x,z])=>{const tp=mk(CY(1.2,1.2,0.04,16),M(0x5ac0e8,{transparent:true,opacity:0.85,flatShading:false,roughness:0.08,emissive:0x1a6aa0,emissiveIntensity:0.3}),x,0.53,z,g,false);mp.circles.push([x,z,1.2]);for(let i=0;i<8;i++){const a=i/8*6.28;mk(new THREE.DodecahedronGeometry(0.25,0),rk,x+Math.cos(a)*1.3,0.6,z+Math.sin(a)*1.3,g);}});}
  mp.lowPassages.push([21,25,-95.6,-92.2]);mp.triggers.push({r:[21.6,24.4,-95.6,-95.0],go:()=>goMap('cove','door')});
  mp.deep.push({a:E(18.6,-89.4,2.6,2.2),y:0.5});
  /* ---------- 桟橋（釣り） ---------- */
  mp.solids.push({r:[-19.5,-16.5,-82,-58.6],top:0.6},{r:[-19.5,-16.5,-58.6,-57.8],top:0.3});
  {const pl=M(0xa8784a),pd=M(0x6b4422);mk(BX(3,0.2,23.4),pl,-18,0.5,-70.3,g);mk(BX(3,0.3,0.8),pl,-18,0.15,-58.2,g);for(let z=-59;z>-82;z-=2.6)[-19.4,-16.6].forEach(x=>mk(CY(0.14,0.14,1.6,6),pd,x,0,z,g));
    [-19.45,-16.55].forEach(x=>{mk(BX(0.1,0.1,23),pd,x,1.25,-70.5,g,false);for(let z=-59.5;z>-82;z-=2.6)mk(BX(0.1,0.7,0.1),pd,x,0.95,z,g,false);});mp.blocks.push([-19.9,-19.4,-82,-59],[-16.6,-16.1,-82,-59],[-19.5,-16.5,-82.4,-82]);}
  /* ---------- 防波堤（西）：岩をジャンプでわたる ---------- */
  [[-25,-61.6,0.85],[-27.2,-63.5,0.8],[-28.8,-65.8,0.8],[-30.2,-68.2,0.8],[-31.6,-70.6,0.8],[-33.2,-73.4,1.35]].forEach(([x,z,r])=>{mp.solids.push({c:[x,z,r],top:0.5});const k=mk(new THREE.DodecahedronGeometry(r*1.05,0),M(0x9a948a),x,0.15,z,g);k.scale.y=0.6;});
  /* ---------- 見張り台（はしごで登る） ---------- */
  {const T=[2.5,5.5,-47.5,-44.5];mp.solids.push({r:T,top:3.0});const tw=new THREE.Group(),wd=M(0xffffff),rd=M(0xd84848);[[-1.3,-1.3],[1.3,-1.3],[-1.3,1.3],[1.3,1.3]].forEach(([x,z])=>mk(BX(0.18,3,0.18),wd,x,1.5,z,tw));mk(BX(3,0.2,3),wd,0,2.9,0,tw);
    [[0,-1.45,3,0.06],[0,1.45,3,0.06]].forEach(([x,z,w,d])=>mk(BX(w,0.6,d),rd,x,3.3,z,tw));[[-1.45,0],[1.45,0]].forEach(([x,z])=>mk(BX(0.06,0.6,3),rd,x,3.3,z,tw));mk(new THREE.ConeGeometry(2.2,0.9,4),rd,0,4.6,0,tw).rotation.y=Math.PI/4;[[-1.3,-1.3],[1.3,-1.3],[-1.3,1.3],[1.3,1.3]].forEach(([x,z])=>mk(BX(0.08,1.2,0.08),wd,x,3.6,z,tw));
    tw.position.set(4,0,-46);g.add(tw);mp.blocks.push([2.4,3.6,-44.6,-44.4],[4.4,5.6,-44.6,-44.4]);
    mp.ladders.push({r:[3.4,4.6,-44.4,-43.6],dir:[0,-1],top:3.0});[3.45,4.55].forEach(x=>mk(BX(0.08,3.1,0.08),M(0x8a6040),x,1.55,-44.3,g));for(let y=0.3;y<3.1;y+=0.32)mk(BX(1.1,0.06,0.06),M(0xa07650),4,y,-44.3,g);
    mp.inter.push({x:3.2,z:-47,y:3.0,fz:-48,r:1.0,act:()=>say(['見張り台の 双眼鏡を のぞいた……','沖の 岩場の 小島が 見える。','潮が 引くと、砂浜から 小島まで 白い 道が 続いているようだ。','小島の 北の 崖には、黒い すき間が 見える……'])});}
  /* ---------- 海の家 ---------- */
  const HB=townHouse(mp,{x:30,z:-44,w:8,d:6,h:3,roof:0xe86a3a,wall:0xfff4e0,face:'s',label:'海の家',label2:'かき氷 あります',go:()=>goMap('beachHouse','door')});
  {const aw=new THREE.Group();for(let i=0;i<8;i++)mk(BX(1,0.06,1.6),M(i%2?0xffffff:0xe84a4a),-3.5+i,0,0,aw,false);aw.position.set(30,2.4,-40.4);aw.rotation.x=0.35;g.add(aw);}
  // 板の通路（入口から海の家・浜へ）
  const plank=M(0xc8a070,{flatShading:false});mk(BX(32,0.06,3.6),plank,28,0.04,-30,g,false);mk(BX(2.2,0.06,9.4),plank,30,0.04,-36,g,false);
  /* ---------- 砂のお城 ---------- */
  const castle=new THREE.Group(),sandM=M(0xe8d098);castle.position.set(-6,0,-42.6);g.add(castle);const tiers=[];
  tiers.push(mk(BX(1.6,0.45,1.6),sandM,0,0.22,0,castle));tiers.push((()=>{const t2=new THREE.Group();mk(BX(1.0,0.45,1.0),sandM,0,0.67,0,t2);[[-0.7,-0.7],[0.7,-0.7],[-0.7,0.7],[0.7,0.7]].forEach(([x,z])=>mk(CY(0.2,0.22,0.7,8),sandM,x,0.55,z,t2));castle.add(t2);return t2;})());
  tiers.push((()=>{const t3=new THREE.Group();mk(CY(0.3,0.36,0.6,8),sandM,0,1.18,0,t3);mk(new THREE.ConeGeometry(0.32,0.4,8),sandM,0,1.68,0,t3);mk(BX(0.02,0.4,0.02),M(0x6a4a2a),0,2.05,0,t3,false);mk(BX(0.25,0.16,0.02),M(0xd84848),0.13,2.18,0,t3,false);castle.add(t3);return t3;})());
  tiers.forEach((t,i)=>t.visible=!!F.castle);mp.circles.push([-6,-42.6,0.95]);
  const kid=addNPC(mp,{model:'mob_boy',style:'spiky',hair:0x2a1a12,top:0xffd84a,topD:0xe0b830,pants:0x3a7ad0,scale:0.75},-4.4,-41.6,-Math.PI/2*1.2,null,(c,dt)=>turnTo(c,-2.0,dt,3));
  kid.onTalk=async()=>{const N='砂遊びの 子';if(F.castle){await say(['見て見て！ ぼくたちの お城！','波が 来ても こわれないように、かためたんだ！'],N);return;}
    await say(['ねえねえ、砂の お城 作ってるの！','いっしょに 作って くれない？'],N);if(await choose(['手伝う','また今度'])!==0){await say(['ちぇー。気が 向いたら 来てね！'],N);return;}
    for(let i=0;i<3;i++){await say([['ペタペタ……土台が できた！','ザクザク……塔を 4つ 立てた！','ギュッギュッ……てっぺんに 旗を 立てた！'][i]]);sfx('sel');tiers[i].visible=true;await wait(200);}
    F.castle=1;sfx('get');await say(['やったー！ りっぱな お城だ！','手伝って くれた お礼に、これ あげる！'],N);await hmGive('superpotion',2);};
  /* ---------- 釣り ---------- */
  const fisher=addNPC(mp,{style:'short',hair:0xdddddd,top:0x3a6a9a,topD:0x2a4a7a,cap:0xf0e0b0,beard:true,pants:0x4a4a3a},-14.6,-56.4,-Math.PI/2,null,(c,dt)=>turnTo(c,-Math.PI/2,dt,2));
  fisher.onTalk=async()=>{const N='釣り好きの おじさん';
    if(!F.rod){await say(['おお、釣りに 興味が あるのかい？','この 桟橋の 先は、いい 釣り場なんじゃ。','わしの 予備の 釣りざおを 貸してあげよう。'],N);F.rod=1;sfx('get');await say(['釣りざおを 借りた！']);await say(['桟橋の いちばん 先で 調べると 釣りが できる。','「！」が 出たら、すぐに 釣り上げるんじゃぞ。','5回 続けて 釣り上げたら、いいものを あげよう。'],N);return;}
    if((F.fishBest||0)>=5&&!F.fishPrize){F.fishPrize=1;await say(['なんと！ 5回 続けて 釣り上げたのか！','たいした 腕前じゃ。これを 持っていきなさい。'],N);await hmGive('ballultra',3);return;}
    await say(['いま '+(F.fishStreak||0)+'回 続けて 釣れておるな。（いちばん '+(F.fishBest||0)+'回）','「！」が 出たら すぐじゃ、すぐ！'],N);};
  mp.inter.push({x:-18,z:-80.6,y:0.6,fz:-82,r:1.3,act:()=>beachFish(mp)});
  // 釣り場の目印（2026-12-09）：桟橋の先の床の丸い印・青い「釣り場」の旗・バケツと竿立て・遠くから見える浮かぶ魚マーク
  {const cv=document.createElement('canvas');cv.width=cv.height=128;const k=cv.getContext('2d');k.fillStyle='rgba(40,120,200,0.85)';k.beginPath();k.arc(64,64,60,0,6.3);k.fill();k.strokeStyle='#fff';k.lineWidth=6;k.beginPath();k.arc(64,64,52,0,6.3);k.stroke();
    k.fillStyle='#fff';k.beginPath();k.ellipse(58,64,26,14,0,0,6.3);k.fill();k.beginPath();k.moveTo(80,64);k.lineTo(104,48);k.lineTo(104,80);k.closePath();k.fill();k.fillStyle='rgba(40,120,200,1)';k.beginPath();k.arc(46,60,4,0,6.3);k.fill();
    const mark=mk(new THREE.PlaneGeometry(1.6,1.6),M(0xffffff,{map:new THREE.CanvasTexture(cv),transparent:true,flatShading:false,depthWrite:false}),-18,0.615,-80.6,g,false);mark.rotation.x=-Math.PI/2;
    const flagCv=document.createElement('canvas');flagCv.width=128;flagCv.height=80;const f=flagCv.getContext('2d');f.fillStyle='#2a78c8';f.fillRect(0,0,128,80);f.fillStyle='#fff';f.font='bold 34px sans-serif';f.textAlign='center';f.textBaseline='middle';f.fillText('釣り場',64,42);
    const pole=M(0xdddddd);[[-19.45,1],[-16.55,-1]].forEach(([x,sd])=>{mk(CY(0.05,0.05,2.6,6),pole,x,1.9,-81.7,g,false);const fl=mk(new THREE.PlaneGeometry(1.1,0.68),M(0xffffff,{map:new THREE.CanvasTexture(flagCv),side:THREE.DoubleSide,flatShading:false}),x+sd*0.58,2.8,-81.7,g,false);mp.fishFlags=(mp.fishFlags||[]).concat([fl]);});
    const bk=M(0x3a8ad8);mk(CY(0.22,0.18,0.4,10),bk,-16.95,0.8,-78.2,g);mk(CY(0.2,0.2,0.04,10),M(0x4aa0e0,{flatShading:false}),-16.95,0.98,-78.2,g,false);mp.circles.push([-16.95,-78.2,0.3]);
    const rodM=M(0x2a2a2a);[0,0.18].forEach(dz=>{const r=mk(CY(0.02,0.03,1.8,5),rodM,-16.8,1.5,-77.4+dz,g,false);r.rotation.x=0.12;});mk(BX(0.12,0.5,0.5),M(0x8a5a32),-16.8,0.85,-77.3,g);
    const icv=document.createElement('canvas');icv.width=icv.height=64;const ic=icv.getContext('2d');ic.fillStyle='#fff';ic.strokeStyle='#2a78c8';ic.lineWidth=4;ic.beginPath();ic.arc(32,30,24,0,6.3);ic.fill();ic.stroke();ic.fillStyle='#2a78c8';ic.beginPath();ic.ellipse(28,30,13,8,0,0,6.3);ic.fill();ic.beginPath();ic.moveTo(40,30);ic.lineTo(52,22);ic.lineTo(52,38);ic.closePath();ic.fill();
    mp.fishIcon=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(icv),transparent:true,depthWrite:false}));mp.fishIcon.scale.set(0.9,0.9,1);mp.fishIcon.position.set(-18,2.6,-80.6);g.add(mp.fishIcon);}
  /* ---------- 潮の看板 ---------- */
  const sign=(x,z,ry,a,b,lines)=>{const s2=makeSign(a,b);s2.position.set(x,0,z);s2.rotation.y=ry;g.add(s2);mp.blocks.push([x-0.9,x+0.9,z-0.3,z+0.3]);mp.inter.push({x,z:z+0.6,fz:z,r:1.3,act:typeof lines==='function'?lines:()=>say(lines)});};
  sign(17,-56.6,0,'潮の 時刻','沖の 小島',async()=>{const s=tideState(beachClock);await say(['看板に書いてある。','「潮が 引くと、沖の 小島まで 砂の 道が 現れます」','「満ち潮に 気をつけましょう」',s.low?'いまは 潮が 引いている。あと '+Math.ceil(s.left)+'秒くらいで 満ちてきそうだ。':s.phase==='fall'?'ちょうど 潮が 引きはじめた！':'いまは 潮が 満ちている。あと '+Math.ceil(s.phase==='rise'?s.left+TIDE.period-TIDE.fall-TIDE.low-TIDE.rise:s.left)+'秒くらいで 引きそうだ。']);});
  sign(38,-26.6,0,'セセラギビーチ','海の家・釣り・小島',['看板に書いてある。','「セセラギビーチ」','西に 桟橋（釣り）、北の 沖に 小島。海の家で ひと休み。']);
  sign(-12,-56.6,0,'釣り場 ↑','桟橋の いちばん 先',['看板に書いてある。','「桟橋の いちばん 先が 釣り場です」','「青い 旗の あいだの 丸い 印で 釣りざおを たらそう」']);
  /* ---------- 貝がら ---------- */
  const shellM=M(0xffd8e8,{emissive:0xff90c0,emissiveIntensity:0.35,flatShading:false});mp.shells=[];
  [[5.0,-45.2,3.0],[28.4,-84,0.5],[-30,-19.8,0],[-33.2,-73.4,0.5]].forEach(([x,z,y],i)=>{const sg=new THREE.Group();const s=mk(new THREE.SphereGeometry(0.22,10,6,0,Math.PI*2,0,Math.PI/2),shellM,0,0,0,sg,false);s.scale.set(1,0.5,1.2);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:getDropTexture(),color:0xffe0f0,transparent:true,depthWrite:false}));sp.scale.set(0.7,0.7,1);sp.position.y=0.25;sg.add(sp);sg.position.set(x,y+0.08,z);g.add(sg);sg.visible=!F['shell'+i];mp.shells.push({sg,i,x,z,y});
    mp.inter.push({x,z,y,r:1.1,act:async()=>{if(F['shell'+i])return;F['shell'+i]=1;sg.visible=false;sfx('get');const n=[0,1,2,3,4].filter(k=>F['shell'+k]).length;await say(['きれいな 貝がらを 拾った！（'+n+'／5）']);}});});
  const shellGirl=addNPC(mp,{model:'mob_girl',style:'bun',hair:0xe0a060,top:0xff8ab0,topD:0xe06a90,dress:true,pants:0xffd2a8,scale:0.82},-1.6,-24.6,Math.PI,null,(c,dt)=>turnTo(c,Math.PI,dt,3));
  shellGirl.onTalk=async()=>{const N='貝がら好きの 女の子';const n=[0,1,2,3,4].filter(k=>F['shell'+k]).length;
    if(n>=5&&!F.shellR5){F.shellR5=1;await say(['うわあ……！ 5つ ぜんぶ そろってる！','いりえの 貝まで！ すごい すごい！','わたしの 宝物、あげるね！'],N);await hmGive('candy',1);await hmGive('maxrevive',1);return;}
    if(n>=3&&!F.shellR3){F.shellR3=1;await say(['きれいな 貝がらを 3つも！','これ、お礼に あげる！'],N);await hmGive('ballplus',5);await say(['ビーチには、まだ 貝がらが あるはずよ。','高い ところ、小島、砂丘の おく、防波堤の 先……あと ひみつの 場所にも！'],N);return;}
    if(F.shellR5){await say(['貝がらを 耳に あてると、海の 音が するのよ。'],N);return;}
    await say(['このビーチには、きれいな 貝がらが 5つ あるんだって！','見つけたら 見せてね！（いま '+n+'つ）'],N);};
  /* ---------- トレーナー・人 ---------- */
  addTrainer(mp,'bc_gou',-10,-54,Math.PI/2,5);addTrainer(mp,'bc_marin',9.6,-40,-Math.PI/2,5);addTrainer(mp,'bc_tanaka',14,-34.6,0,4.2);
  addNPC(mp,{style:'short',hair:0x2a2a2a,top:0xd84848,topD:0xb03030,pants:0xf0f0f0},-2,-48,0,['潮が 引いた ときだけ、沖の 小島に 歩いて 行けるんだ。','でも 満ちてくると 道は 海の 中！ 早めに もどってね。'],(c,dt,t)=>{c.grp.rotation.y=Math.sin(t*0.4)*0.8;});
  addNPC(mp,{style:'bun',hair:0xf0d070,top:0xf8d050,topD:0xe0b030,dress:true,pants:0xffd2a8},12,-50,Math.PI,['小島の 北の 岩場の おくに、ひみつの いりえが あるらしいわ。','岩の すき間は せまいから、しゃがんで 通るのよ。']);
  /* ---------- パラソル・タオル・ビーチボール ---------- */
  [[-4,-30,0xe84a4a],[8,-28,0x3a8ad8],[-22,-36,0xf0c030],[18,-44,0x5ac04a],[-30,-46,0xe86ab0]].forEach(([x,z,c],i)=>{const u=new THREE.Group();mk(CY(0.05,0.05,2.4,6),M(0xffffff),0,1.2,0,u);const cn=mk(new THREE.ConeGeometry(1.5,0.6,10),M(c),0,2.4,0,u);mk(BX(1.0,0.02,1.8),M(i%2?0xffffff:c),1.0,0.02,0.3,u,false);u.position.set(x,0,z);g.add(u);mp.circles.push([x,z,0.25]);});
  const balls=[[-12,-38],[2,-34]].map(([x,z])=>{const b=new THREE.Group();[0xe84a4a,0xffffff,0x3a8ad8,0xf0c030].forEach((c,i)=>{const s=mk(new THREE.SphereGeometry(0.3,10,8,i*Math.PI/2,Math.PI/2),M(c,{flatShading:false}),0,0,0,b,false);});b.position.set(x,0.3,z);g.add(b);return {b,x,z,vx:0,vz:0};});
  /* ---------- 砂丘とヤシの木 ---------- */
  [[-33,-20],[-27,-23],[-19,-21],[-11,-23],[-3,-20],[6,-23],[14,-20],[22,-23],[30,-20],[38,-21],[-33,-34],[42,-44],[-33,-52]].forEach(([x,z],i)=>{makePalm(g,x,z,rnd(4.2,5.6),rnd(0.15,0.4),rnd(0,6));mp.circles.push([x,z,0.35]);});
  mp.tall.push(E(-28,-19.6,4,1.6),E(-12,-19.6,4,1.4),E(10,-19.6,4,1.4),E(26,-19.6,4,1.4),E(-31,-30,2.4,5));
  mp.blocks.push([-38,-35.6,-97,-15],[43.6,46,-97,-32.4],[43.6,46,-27.6,-15],[-46,46,-18,-15]);
  addTall(mp,null,16);addDeep(mp);addGrass(mp,[-35,43,-18,-21.5],1200);
  entranceGate(mp,42.6,-30,Math.PI/2,'セセラギビーチ','海の家・釣り','セセラギビーチ','セセラギシティ へ');
  mp.triggers.push({r:[43.6,44.2,-32,-28],go:()=>goMap('seseragi','beach')});
  mp.spawns={east:[41.6,-30,-Math.PI/2],house:HB.spawn,shore:[22,-58,0],cove:[23,-90.6,0]};
  /* ---------- 潮の満ち引き・波・ボール ---------- */
  let wasLow=null;mp.tideNow=()=>tideState(beachClock);
  mp.update=(dt,t)=>{beachClock+=dt;const s=tideState(beachClock);const lvl=0.04-0.26*s.k;sea.position.y=lvl;bar.position.y=-0.05-0.3*(1-s.k);
    foam.forEach((f,i)=>{f.position.z=-60.6-i*1.4+Math.sin(t*0.8+i)*0.4-s.k*2.2;f.material.opacity=0.45+0.25*Math.sin(t*1.2+i);});
    const pp=player.grp.position,onIsle=inR(ISL,pp.x,pp.z,0.5)||inR(BAR,pp.x,pp.z);
    if(s.low&&s.left<7&&!mp.warned&&onIsle&&G.mode==='field'){mp.warned=true;toast('そろそろ 潮が 満ちてくる……！',2500);}if(!s.low)mp.warned=false;
    if(s.low!==wasLow){const was=wasLow;wasLow=s.low;if(was===true&&!s.low&&inR(ISL,pp.x,pp.z,0.3)&&G.mode==='field')toast('潮が 満ちて 帰り道が 消えた……次に 引くまで 待とう',3500);if(was===false&&s.low&&G.mapName==='beach')toast('潮が 引いて、沖の 小島への 道が 現れた！',3000);mp.solids=mp.solids.filter(q=>q!==barSol);if(s.low)mp.solids.push(barSol);
      // 満ちてきたとき 砂の道の上にいたら 岸へ
      if(!s.low&&G.mapName==='beach'&&inR(BAR,player.grp.position.x,player.grp.position.z)&&G.mode==='field'){G.mode='trans';(async()=>{await say(['ザブーン！ 波が 来た！','あわてて 砂浜に もどった……']);await fade(1);player.grp.position.set(22,0,-58);player.st.y=null;await fade(0);G.mode='field';})();}}
    seaT.offset.x=(t*0.01)%1;seaT.offset.y=(t*0.006)%1;
    if(mp.fishIcon){mp.fishIcon.position.y=2.6+Math.sin(t*2.4)*0.15;mp.fishIcon.visible=!fishFx.on;}(mp.fishFlags||[]).forEach((fl,i)=>{fl.rotation.y=Math.sin(t*2+i)*0.25;});fishFxUpdate(dt,t,sea.position.y);
    mp.shells.forEach(r=>{if(r.sg.visible)r.sg.rotation.y=t*1.5;});
    balls.forEach(o=>{const p=player.grp.position,dx=o.b.position.x-p.x,dz=o.b.position.z-p.z,d=Math.hypot(dx,dz);if(d<0.75&&d>0.01){o.vx+=dx/d*4;o.vz+=dz/d*4;}o.b.position.x+=o.vx*dt;o.b.position.z+=o.vz*dt;o.vx*=Math.pow(0.3,dt);o.vz*=Math.pow(0.3,dt);o.b.rotation.x+=o.vz*dt*3;o.b.rotation.z-=o.vx*dt*3;
      o.b.position.x=Math.max(-34,Math.min(40,o.b.position.x));o.b.position.z=Math.max(-59,Math.min(-21,o.b.position.z));});
    if(G.mode==='field')bgm('beach');};
  mp.camOff=[0,11,12];mp.song='beach';return mp;}

/* ---------- 釣りの動き（竿・糸・浮き） ---------- */
// 竿は主人公の右手の位置（主人公の向きの中で）に持たせる。右腕も竿を持つ形にする（heroAnim のあと毎フレーム上書き）
const fishFx={on:false};
function fishFxStart(mp){fishFxStop();const g=new THREE.Group(),pitch=new THREE.Group();g.add(pitch);g.position.set(-0.24,0.95,0.3);
  const rg=CY(0.018,0.04,2.3,6);rg.translate(0,1.15,0);mk(rg,M(0x2a2a2a),0,0,0,pitch,false);mk(CY(0.05,0.05,0.38,8),M(0xb08a5a),0,0.12,0,pitch,false);mk(CY(0.06,0.06,0.06,10),M(0xc0c0c0),0,0.36,0.07,pitch,false).rotation.z=Math.PI/2;
  player.grp.add(g);const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,0,0],3));const line=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0xf4f4f4}));line.frustumCulled=false;mp.g.add(line);
  const bob=new THREE.Group();mk(SP(0.1,8,6),M(0xe23a2a),0,0.06,0,bob,false);mk(SP(0.085,8,6),M(0xffffff),0,-0.04,0,bob,false);mk(CY(0.012,0.012,0.18,4),M(0x222222),0,0.2,0,bob,false);mp.g.add(bob);
  const ring=mk(new THREE.RingGeometry(0.15,0.24,20),M(0xffffff,{transparent:true,opacity:0,flatShading:false,depthWrite:false}),0,0,0,mp.g,false);ring.rotation.x=-Math.PI/2;
  const p=player.grp.position,ry=player.grp.rotation.y;Object.assign(fishFx,{on:true,mp,g,pitch,line,bob,ring,tx:p.x+Math.sin(ry)*3.1,tz:p.z+Math.cos(ry)*3.1,ph:'cast',t:0,tip:new THREE.Vector3(),from:null});}
function fishFxSet(ph){if(!fishFx.on)return;fishFx.ph=ph;fishFx.t=0;fishFx.from=fishFx.bob.position.clone();if(ph==='bite'||ph==='reel')sfx('bump');}
function fishFxStop(){if(!fishFx.on)return;const Q=fishFx;try{player.grp.remove(Q.g);Q.mp.g.remove(Q.line);Q.mp.g.remove(Q.bob);Q.mp.g.remove(Q.ring);}catch(e){}Q.on=false;}
function fishFxUpdate(dt,t,sea){const Q=fishFx;if(!Q.on)return;Q.t+=dt;const k=Q.t,L=(a,b,u)=>a+(b-a)*Math.max(0,Math.min(1,u)),wy=sea+0.03;let th=1.0,bx=Q.tx,by=wy,bz=Q.tz,rr=0;
  const tipW=()=>{Q.pitch.rotation.x=th;Q.g.updateMatrixWorld(true);return Q.tip.set(0,2.3,0).applyMatrix4(Q.pitch.matrixWorld);};
  if(Q.ph==='cast'){const u=k/0.75;th=u<0.35?L(0.9,-0.7,u/0.35):L(-0.7,1.15,(u-0.35)/0.65);const tp=tipW();if(u<0.4){bx=tp.x;by=tp.y-0.3;bz=tp.z;}else{const v=(u-0.4)/0.6;bx=L(tp.x,Q.tx,v);bz=L(tp.z,Q.tz,v);by=L(tp.y,wy,v)+Math.sin(Math.min(1,v)*Math.PI)*1.2;if(v>=1&&!Q.splashed){Q.splashed=1;Q.rt=0;}}}
  else if(Q.ph==='wait'){th=1.0+Math.sin(t*1.6)*0.03;const nib=(k%2.7)<0.18;by=wy+Math.sin(t*3)*0.03-(nib?0.06:0);}
  else if(Q.ph==='bite'){th=0.9+Math.sin(t*28)*0.06;by=wy-0.14+Math.sin(t*22)*0.05;if(k<0.05)Q.rt=0;}
  else{const u=k/0.6,ok=Q.ph==='reel';th=L(1.0,ok?-0.25:0.6,u*1.4);const tp=tipW();if(ok){bx=L(Q.from.x,tp.x,u);bz=L(Q.from.z,tp.z,u);by=L(Q.from.y,tp.y-0.3,u)+Math.sin(Math.min(1,u)*Math.PI)*1.0;}else{by=wy+Math.sin(t*3)*0.03;}}
  const tp=tipW();Q.bob.position.set(bx,by,bz);
  const a=Q.line.geometry.attributes.position;a.setXYZ(0,tp.x,tp.y,tp.z);a.setXYZ(1,bx,by+0.28,bz);a.needsUpdate=true;
  if(Q.rt!=null){Q.rt+=dt;const q=Q.rt/0.7;Q.ring.position.set(Q.tx,wy+0.01,Q.tz);Q.ring.scale.setScalar(1+q*4);Q.ring.material.opacity=Math.max(0,0.8*(1-q));if(q>=1)Q.rt=null;}
  const H=player.hero&&player.hero.rig;if(H){H.armR.rotation.x=-0.5-Math.max(0,-th)*0.9-(1-Math.min(1,Math.max(0,th)))*0.5;H.armR.rotation.z=0.18;H.armR.rotation.y=0;H.elbowR.rotation.x=-0.8;H.armL.rotation.x=-0.45;H.armL.rotation.z=-0.25;H.elbowL.rotation.x=-0.9;}}

/* ---------- 釣り ---------- */
const FISH=[['rakkoro',16,18,3],['hasagani',16,18,3],['umidory',16,19,2],['mizutama',16,18,2],['namitama',18,19,1]];
async function beachFish(mp){const F=G.flags;if(!F.rod){await say(['いい 釣り場だ。','釣りざおが あれば 釣りが できそうだ。']);return;}
  G.mode='trans';inp.jx=inp.jz=0;player.st.v=[0,0];player.grp.rotation.y=Math.PI;player.st.faceT=Math.PI;
  // 竿をふって糸をたらす → 浮きがゆれる → 「！」で浮きが沈む → 釣り上げる（竿を立てて浮きが戻る）
  let dt=9999;try{fishFxStart(mp);sfx('sel');await wait(800);fishFxSet('wait');await say(['釣り糸を たらした……']);await wait(1200+Math.random()*2600);
  fishFxSet('bite');const ex=exclaim(player);sfx('enc');const t0=performance.now();await choose(['釣り上げる！']);dt=performance.now()-t0;player.grp.remove(ex);
  fishFxSet(dt>950?'miss':'reel');await wait(700);}finally{fishFxStop();}
  if(dt>950){F.fishStreak=0;await say(['……逃げられた。','「！」が 出たら、もっと 早く！']);G.mode='field';return;}
  F.fishStreak=(F.fishStreak||0)+1;F.fishBest=Math.max(F.fishBest||0,F.fishStreak);
  if(Math.random()<0.65){let tot=FISH.reduce((a,f)=>a+f[3],0),r=Math.random()*tot,f=FISH[0];for(const q of FISH){r-=q[3];if(r<0){f=q;break;}}
    const mon=newMon(f[0],f[1]+Math.floor(Math.random()*(f[2]-f[1]+1)));await say(['かかった！ '+MON[f[0]].n+'が 釣れた！（'+F.fishStreak+'回 連続）']);G.mode='field';await startBattle(mon,false);return;}
  const it=['potion','superpotion','ball','ballplus'][Math.floor(Math.random()*4)];G.bag[it]=(G.bag[it]||0)+1;sfx('get');await say(['かかった！ ……'+ITEMS[it].n+'が 釣れた！（'+F.fishStreak+'回 連続）']);G.mode='field';}

/* ---------- 海の家 ---------- */
function buildBeachHouse(){const mp=hmRoom({wall:0xfff4e0,back:'beach',sp:'house',area:'セセラギビーチ'});const g=mp.g,F=G.flags;
  hmTable(mp,-2.6,0.6,true);hmTable(mp,2.8,0.8,true);hmPlant(mp,4.1,2.9);
  {const ct=new THREE.Group();mk(BX(3.6,1,0.8),M(0x8a5a32),0,0.5,0,ct);mk(BX(3.8,0.08,1),M(0xe86a3a),0,1.04,0,ct);mk(BX(0.6,0.5,0.5),M(0xd8e8f8),-1,1.3,0,ct);ct.position.set(-1.2,0,-2.4);g.add(ct);mp.blocks.push([-3.2,0.8,-2.9,-1.9]);}
  const N='海の家の おばちゃん';const ob=addNPC(mp,{model:'mob_staff',style:'bun',hair:0x3a2a1a,top:0xe86a3a,topD:0xc84a2a,apron:0xffffff,pants:0x3b3b5c},-1.2,-3.3,0,null,(c,dt)=>turnTo(c,0,dt,3));
  ob.onTalk=async()=>{await say(['いらっしゃい！ 海の家へ ようこそ！'],N);const i=await choose(['かき氷（300円）','どうぐを 買う','なにも いらない']);
    if(i===0){if((G.money||0)<300){await say(['あら、お金が 足りないみたいね。'],N);return;}G.money-=300;updHud();sfx('heal');await healAll();await say(['シャクシャク……つめたくて おいしい！','モンスターたちも 元気いっぱいに なった！']);return;}
    if(i===1){openShop('town');return;}await say(['また いつでも どうぞ！'],N);};
  mp.inter.push({x:-1.2,z:-1.2,fz:-1.9,r:1.2,act:()=>ob.onTalk()});
  addNPC(mp,{style:'short',hair:0x5a3a1e,top:0x3a8ad8,topD:0x2a6ab8,pants:0xf0f0f0},2.8,2.2,Math.PI,['かき氷で 回復できるのは、ここだけの ひみつ。','……でも ちょっと 頭が キーンと するんだ。']);
  addNPC(mp,{style:'bun',hair:0xd8a040,top:0x5ac04a,topD:0x3aa02a,dress:true,pants:0xffd2a8},-3.4,1.8,Math.PI/2,['桟橋の おじさん、5回 続けて 釣れたら ごほうびを くれるんですって。']);
  return mp;}

/* ---------- ひみつの いりえ ---------- */
function buildCove(){const mp=newMap();mp.area='セセラギビーチ';mp.bounds=[-11,11,-14,7];mp.sky=0x9fdcff;mp.nature=false;const g=mp.g,F=G.flags;
  mp.walk.push({e:[0,-3.5,9.6,8.4]},{a:[0,3],b:[0,7],w:1.2});
  const sandT=tex(64,64,(c,w,h)=>noise(c,w,h,'#d8c090',['#e0c89a','#ccb07c']),6,6);const fl=mk(new THREE.CircleGeometry(12,32),M(0xffffff,{map:sandT,flatShading:false}),0,0,-3.5,g,false);fl.rotation.x=-Math.PI/2;
  const lag=M(0x40d0e0,{transparent:true,opacity:0.85,flatShading:false,roughness:0.08,emissive:0x1aa0c0,emissiveIntensity:0.35});mp.water.push({e:[1.5,-4,4.5,3.6]});const lp=mk(CY(1,1,0.04,28),lag,1.5,0.03,-4,g,false);lp.scale.set(4.5,1,3.6);
  const rk=M(0x8a8478);for(let i=0;i<22;i++){const a=i/22*6.28;if(Math.sin(a)>0.75)continue;const r=mk(new THREE.DodecahedronGeometry(rnd(2,3.2),0),rk,Math.cos(a)*11,rnd(1,2.5),-3.5+Math.sin(a)*10,g);r.scale.y=rnd(1.2,1.8);}
  makePalm(g,-7,-9,4.5,0.3,1);makePalm(g,7.5,-8,4.2,0.25,3);mp.circles.push([-7,-9,0.35],[7.5,-8,0.35]);
  const L=new THREE.PointLight(0xc0ffff,0.6,16,1.6);L.position.set(1.5,2,-4);g.add(L);
  // 宝箱
  const chest=new THREE.Group();mk(BX(1.1,0.6,0.7),M(0x9a6a3a),0,0.3,0,chest);const lid=new THREE.Group();lid.position.set(0,0.6,-0.35);chest.add(lid);mk(BX(1.12,0.22,0.72),M(0xb07a44),0,0.11,0.35,lid);mk(BX(0.2,0.2,0.05),M(0xf0c040,{metalness:0.6}),0,0.3,0.36,chest);chest.position.set(-1,0,-10.2);g.add(chest);mp.blocks.push([-1.6,-0.4,-10.6,-9.8]);
  if(F.coveChest)lid.rotation.x=-1.2;
  mp.inter.push({x:-1,z:-9.2,fz:-10.2,r:1.2,act:async()=>{if(F.coveChest){await say(['宝箱は からっぽだ。']);return;}F.coveChest=1;sfx('open');await tween(0.5,k=>lid.rotation.x=-1.2*k);
    await say(['宝箱を 開けた！']);await hmGive('hyperpotion',2);await hmGive('ballultra',2);G.money=(G.money||0)+3000;updHud();sfx('get');await say(['3000円 見つけた！']);}});
  // 貝がら（5つ目）
  const shellM=M(0xffd8e8,{emissive:0xff90c0,emissiveIntensity:0.35,flatShading:false});const sg=new THREE.Group();const s=mk(new THREE.SphereGeometry(0.22,10,6,0,Math.PI*2,0,Math.PI/2),shellM,0,0,0,sg,false);s.scale.set(1,0.5,1.2);sg.position.set(-6.2,0.08,-3);g.add(sg);sg.visible=!F.shell4;
  mp.inter.push({x:-6.2,z:-3,r:1.1,act:async()=>{if(F.shell4)return;F.shell4=1;sg.visible=false;sfx('get');const n=[0,1,2,3,4].filter(k=>F['shell'+k]).length;await say(['きれいな 貝がらを 拾った！（'+n+'／5）','いりえの 光を すいこんで、虹色に 光っている……']);}});
  mp.inter.push({x:5.4,z:-1,r:1.4,act:()=>say(['すきとおった 水の 底で、小さな 魚が 光っている……','ここは だれも 知らない、ひみつの いりえだ。'])});
  mp.triggers.push({r:[-1.2,1.2,6.4,7],go:()=>goMap('beach','cove')});mp.spawns={door:[0,5.4,Math.PI]};mp.camOff=[0,10,10];mp.song='beach';
  mp.update=(dt,t)=>{lag.emissiveIntensity=0.3+Math.sin(t*1.3)*0.08;if(sg.visible)sg.rotation.y=t*1.5;};return mp;}
