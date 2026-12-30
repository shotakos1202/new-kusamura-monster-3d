// areas/shounon：ひびきの どうくつの 隠し要素 ショウノーン（2026-12-30 オーナー依頼「二段階の謎解きイベントをクリアでGET」。原作の 謎を 3Dに 作り直した もの）
// 1段目「こだまの 水晶」：どうくつの おくに ちらばる 4つの 水晶を、こだまの 多い 順に たたく → 金属の とびらが ひらく（F.shoSeq／F.shoTone）
// 2段目「ひかりの パネル」：ひみつの ま（caveSho）。踏んだ パネルと となりが 切りかわる。9枚 ぜんぶ 光らせる（F.shoLight）→ カプセル → 仲間に（F.shounonGot）
const SHO_C=[{k:'b',n:'青い 水晶',c:0x3a86ff,x:-10.4,z:-94.6,e:1,m:79},{k:'r',n:'赤い 水晶',c:0xff4a5a,x:11.2,z:-96.2,e:3,m:72},{k:'y',n:'黄色い 水晶',c:0xffc21a,x:22.8,z:-111,e:4,m:67},{k:'g',n:'緑の 水晶',c:0x2ad07a,x:-22.6,z:-108.2,e:2,m:76}],SHO_ORDER='yrgb';
const SHO_HINT={tone:[[3,['「こだまを……カゾエテ……」']],[6,['「イチバン 多イノハ……四ツ……」','「イチバン 少ナイノハ……一ツ……」']],[10,['「キイロ……アカ……ミドリ……アオ……」']]],
 lo:[[30,['「踏ムト……トナリモ、カワル……」','「フタツノ 光ハ……スキマヲ 歩ケバ、サワラナイ……」']],[60,['「同ジ パネルヲ 二度 踏ムト……元ニ モドル……」','「ダカラ……ドレモ、一度ダケデ イイ……」']],[100,['「四ツノ スミト……マンナカ……」']]]};
async function shoHint(t,n,add){const h=SHO_HINT[t].find(q=>n>=q[0]&&n-add<q[0]);if(!h)return;sfx('sel');await say(['……どこからか、機械の ような 声が 聞こえる……']);await say(h[1],'？？？');}
/* こだまの 音：たたいた 音の あと、だんだん 小さく e回 返る */
function shoRing(q){q.at=q.t||0;if(!AC)return;try{const t=AC.currentTime+0.02;for(let i=0;i<=q.e;i++){const v=0.09*Math.pow(0.7,i);note(q.m,t+i*0.42,0.5,'sine',v);note(q.m+12,t+i*0.42,0.3,'triangle',v*0.35);}}catch(e){}}

/* ---------- どうくつの おく：水晶・石板・とびら ---------- */
function shoCave(mp){const F=G.flags,g=mp.g,open0=!!F.shoTone;if(open0)F.shoSeq=SHO_ORDER;
  const cr=SHO_C.map(o=>{const q=Object.assign({at:-99,t:0},o),p=new THREE.Group();mk(CY(0.55,0.8,0.4,7),M(0x5a5668),0,0.2,0,p);q.mat=M(o.c,{emissive:o.c,emissiveIntensity:0.15,transparent:true,opacity:0.92,flatShading:true});
    const c=mk(new THREE.OctahedronGeometry(0.46,0),q.mat,0,1.15,0,p);c.scale.y=1.9;[[-0.36,0.62,0.12,0.5],[0.34,0.55,-0.1,0.42],[0.06,0.5,0.36,0.36]].forEach(([x,y,z,s])=>{const d=mk(new THREE.OctahedronGeometry(s*0.5,0),q.mat,x,y,z,p);d.scale.y=1.8;d.rotation.z=-x*0.9;});
    q.rings=[0,1,2,3,4].map(()=>{const r=mk(new THREE.RingGeometry(0.92,1,40),M(o.c,{emissive:o.c,emissiveIntensity:1,transparent:true,opacity:0,side:THREE.DoubleSide,flatShading:false}),0,0.06,0,p,false);r.rotation.x=-Math.PI/2;r.material.depthWrite=false;r.visible=false;return r;});
    p.position.set(o.x,0,o.z);g.add(p);mp.circles.push([o.x,o.z,0.75]);q.li=new THREE.PointLight(o.c,0,9,1.6);q.li.position.set(o.x,1.8,o.z);g.add(q.li);
    mp.inter.push({x:o.x,z:o.z+1.2,fz:o.z,r:1.5,sho:o.k,act:()=>shoTap(mp,q)});return q;});
  // 金属の とびら（岩に うまった、なめらかな かべ）
  const D=new THREE.Group(),met=M(0x8c98ac,{metalness:0.55,roughness:0.35,flatShading:false}),dk=M(0x2a3040,{metalness:0.4,roughness:0.5}),ln=M(0x7af0ff,{emissive:0x3ad8ff,emissiveIntensity:0.8,flatShading:false});
  mk(BX(0.5,3.2,0.9),dk,-1.75,1.6,0,D);mk(BX(0.5,3.2,0.9),dk,1.75,1.6,0,D);mk(BX(4,0.5,0.9),dk,0,3.35,0,D);mk(BX(3.2,0.05,0.06),ln,0,3.16,0.46,D,false);[-1.52,1.52].forEach(x=>mk(BX(0.05,3,0.06),ln,x,1.6,0.46,D,false));
  const LR=[-1,1].map(s=>{const h=new THREE.Group();mk(BX(1.5,3.1,0.3),met,0,1.55,0,h);mk(BX(0.05,2.6,0.04),ln,-s*0.55,1.55,0.17,h,false);mk(BX(0.7,0.05,0.04),ln,s*-0.2,1.1+(s>0?0.7:0),0.17,h,false);h.position.set(s*0.75,0,0);D.add(h);return h;});
  D.position.set(-26,0,-111.5);g.add(D);mk(BX(3.6,3.4,0.1),new THREE.MeshBasicMaterial({color:0x030509}),-26,1.7,-113.9,g,false);
  inst(g,new THREE.DodecahedronGeometry(1,0),M(0xffffff),[[-30.1,0,-111.4,1.9,1.7],[-21.9,0,-111.4,1.9,1.7],[-29.4,1.9,-112.9,1.9,1.7],[-22.6,1.9,-112.9,1.9,1.7],[-32,0,-109.6,1.8,1.5],[-20.2,0,-109.4,1.7,1.5],[-27.4,4.7,-112.8,2.0,1.2],[-24.4,4.8,-112.7,2.1,1.2]].map(([x,y,z,s,h],i)=>[x,y,z,s,h,new THREE.Color().setHSL(0.69,0.16,0.11+(i%3)*0.02)]),false);const dl=new THREE.PointLight(0x6ae8ff,0.9,9,1.6);dl.position.set(-26,2.2,-109.4);g.add(dl);
  mp.blocks.push([-28,-27.5,-112,-111],[-24.5,-24,-112,-111]);const lock=[-27.5,-24.5,-112,-111];if(open0)LR.forEach(h=>{h.visible=false;});else mp.blocks.push(lock);
  mp.shoOpen=async()=>{G.camAt=[-26,1.4,-109.5];await wait(700);sfx('run');await tween(1.5,k=>LR.forEach(h=>{h.position.y=-3.2*k;}));LR.forEach(h=>{h.visible=false;});mp.blocks=mp.blocks.filter(b=>b!==lock);await wait(500);};
  mp.inter.push({x:-26,z:-109.9,fz:-111.5,r:1.5,sho:'door',act:()=>say(F.shoTone?['とびらの 向こうから、ひんやりした 風が 流れてくる……']:['継ぎ目の ない、金属の とびらだ。','どうくつの 岩とは、まるで ちがう。いったい だれが……？','すき間から、ふしぎな 光が もれている。'])});
  mp.triggers.push({r:[-27.2,-24.8,-113.6,-112.4],go:()=>goMap('caveSho','door')});mp.spawns.sho=[-26,-109.8,0];
  // 石板と 探検家
  {const st=new THREE.Group();mk(BX(1.3,1.5,0.26),M(0x8a86a0),0,0.75,0,st);[0.45,0.7,0.95,1.2].forEach((y,i)=>mk(BX(0.85-i*0.16,0.05,0.03),ln,0,y,0.14,st,false));st.position.set(-29.4,0,-107.8);st.rotation.y=0.45;g.add(st);mp.circles.push([-29.4,-107.8,0.7]);
    mp.inter.push({x:-29,z:-106.7,fz:-107.8,r:1.4,sho:'slab',act:async()=>{F.shoSlab=1;await say(['古い 石板に、文字が 光っている。','「四つの 水晶、どうくつの おくに あり。たたけば、こだまを 返す」','「いちばん おしゃべりな 水晶から、いちばん 無口な 水晶へ」','「正しき 順に 鳴らす とき、とびらは ひらく」']);}});}
  addNPC(mp,{style:'spiky',hair:0x6a4a2a,top:0xd0a050,topD:0xa87a30,cap:0xc8b078,pants:0x5a4a3a},-23.6,-103,-Math.PI*0.75,F.shounonGot?['とびらの おくは、ふしぎな 部屋だったなあ。','あんな もの、いったい だれが 作ったんだろう……。']:F.shoTone?['と、とびらが 開いた！？ きみが やったのかい！？','ぼくは こわいから、ここで 待ってるよ……！']:['この とびら、押しても 引いても 開かないんだ。','となりの 石板が、ヒントだと 思うんだけどなあ。','そういえば、この あたりの 水晶は、たたくと 返事を するんだよ。']);
  const up=mp.update;mp.update=(dt,t)=>{up&&up(dt,t);cr.forEach(q=>{q.t=t;const lit=(F.shoSeq||'').includes(q.k),a=t-q.at;let p=0;q.rings.forEach((r,i)=>{const u=(a-i*0.42)/1.1,on=i<=q.e&&u>0&&u<1;r.visible=on;if(on){const s=0.8+u*2.6;r.scale.set(s,s,1);r.material.opacity=0.75*(1-u)*Math.pow(0.8,i);p=Math.max(p,(1-u)*Math.pow(0.8,i));}});q.mat.emissiveIntensity=(lit?0.75+Math.sin(t*3)*0.1:0.15)+p*0.6;q.li.intensity=(lit?0.9:0.15)+p*0.8;});ln.emissiveIntensity=0.65+Math.sin(t*2)*0.25;};
  mp.shoCr=cr;}
async function shoTap(mp,q){const F=G.flags;shoRing(q);const back=Array(q.e).fill('……ン').join(' ');if(F.shoTone){await say([q.n+'を たたいた。','カーン……！','「'+back+'」']);return;}
  G.mode='trans';const seq=(F.shoSeq||'')+q.k,again=(F.shoSeq||'').includes(q.k);await say([q.n+'を たたいた。','カーン……！','「'+back+'」']);
  if(again){await say(['水晶は、もう 光を 宿している。']);G.mode='field';return;}
  if(SHO_ORDER.startsWith(seq)){F.shoSeq=seq;sfx('get');if(seq!==SHO_ORDER){await say([q.n+'が、光を 宿した！']);G.mode='field';return;}
    F.shoTone=1;await say(['4つの 水晶が、いっせいに かがやいた！','ゴゴゴゴ……！']);await mp.shoOpen();await say(['西の おくの 部屋で、とびらが ひらいた！']);G.camAt=null;G.mode='field';saveGame('auto');return;}
  F.shoSeq='';F.shoMiss=(F.shoMiss||0)+1;await say(['……ひびきが みだれて、水晶の 光が 消えて しまった。']);await shoHint('tone',F.shoMiss,1);G.mode='field';}

/* ---------- ひみつの ま：ひかりの パネル ---------- */
function buildCaveSho(){const mp=newMap();mp.interior=true;mp.area='ひびきの どうくつ おく';mp.bounds=[-7,7,-9.4,7.4];mp.sky=0x04070e;mp.light=[0.42,0.34];mp.noBirds=true;mp.nature=false;const g=mp.g,F=G.flags,S=2.4,Z0=-1.4,done=()=>!!(F.shoLight||F.shounonGot);
  const line='#1d4a66',fT=tex(256,256,(c,w,h)=>{c.fillStyle='#141c2a';c.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?'#172132':'#121a27';c.fillRect(i*64+2,j*64+2,60,60);}c.strokeStyle=line;c.lineWidth=2;for(let i=0;i<=4;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64,h);c.moveTo(0,i*64);c.lineTo(w,i*64);c.stroke();}c.fillStyle='#3ad8ff';[[64,64],[192,128],[128,192]].forEach(([x,y])=>c.fillRect(x-3,y-3,6,6));},3,3.6);
  const fl=mk(new THREE.PlaneGeometry(14.4,17.2),M(0xffffff,{map:fT,flatShading:false,roughness:0.5,metalness:0.15}),0,0,-1,g,false);fl.rotation.x=-Math.PI/2;
  const wT=tex(256,128,(c,w,h)=>{c.fillStyle='#1a2436';c.fillRect(0,0,w,h);c.fillStyle='#223049';for(let i=0;i<4;i++)c.fillRect(i*64+3,8,58,h-20);c.strokeStyle='#2fb4d8';c.lineWidth=2;[[10,30,40],[70,54,24],[96,84,50],[160,36,30],[200,70,40]].forEach(([x,y,l])=>{c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y);c.lineTo(x+l+8,y+10);c.stroke();c.fillStyle='#7af0ff';c.fillRect(x-3,y-3,6,6);});c.fillStyle='#3ad8ff';c.fillRect(0,h-8,w,3);},3,1),wM=M(0xffffff,{map:wT,emissive:0x1a3a50,emissiveIntensity:0.35,flatShading:false,roughness:0.6});
  [1.8,5.4].forEach(y=>mk(BX(14.6,3.6,0.4),wM,0,y,-9.6,g,false));[-7.2,7.2].forEach(x=>mk(BX(0.4,3.6,17.2),wM,x,1.8,-1,g,false));[-4.2,4.2].forEach(x=>mk(BX(5.8,0.7,0.4),wM,x,0.35,7.5,g,false));mp.blocks.push([-7.4,7.4,-9.9,-9.2],[-7.5,-6.8,-10,8],[6.8,7.5,-10,8],[-7.4,-1.3,7.2,7.8],[1.3,7.4,7.2,7.8]);
  // 岩が つきやぶって いる すみ（どうくつの 中だと わかる）
  [[-6.3,6.2,0.9],[-5.4,6.7,0.6],[6.4,-8.4,1.0],[6.5,5.6,0.7],[-6.5,-8.7,0.8]].forEach(([x,z,r])=>{const q=mk(new THREE.DodecahedronGeometry(r,0),M(0x4a4658),x,r*0.45,z,g);q.rotation.set(x,z,0);mp.circles.push([x,z,r*0.85]);});
  // パネル（3×3、すき間を 歩ける）
  let bits=done()?511:0;const pan=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++){const x=(c-1)*S,z=Z0+(r-1)*S+1.4,m=M(0x24344a,{emissive:0x2ad8ff,emissiveIntensity:0,flatShading:false,roughness:0.35});mk(BX(1.72,0.05,1.72),M(0x0c121c,{flatShading:false}),x,0.025,z,g,false);const p=mk(BX(1.56,0.07,1.56),m,x,0.045,z,g,false);const em=M(0x3a7a98,{emissive:0x6af0ff,emissiveIntensity:0,flatShading:false}),e=mk(BX(0.5,0.02,0.5),em,x,0.085,z,g,false);e.rotation.y=Math.PI/4;pan.push({x,z,m,em,p,k:done()?1:0});}
  const lit=i=>!!(bits>>i&1),flip=i=>{const r=i/3|0,c=i%3;[[r,c],[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(([a,b])=>{if(a>=0&&a<3&&b>=0&&b<3)bits^=1<<(a*3+b);});};
  // 光の かべと カプセル
  const lw=new THREE.Group(),lm=M(0x4ae4ff,{emissive:0x2ad0ff,emissiveIntensity:0.9,transparent:true,opacity:0.34,side:THREE.DoubleSide,flatShading:false});lm.depthWrite=false;mk(new THREE.PlaneGeometry(13.6,2.6),lm,0,1.3,0,lw,false);[0.1,0.9,1.7,2.55].forEach(y=>mk(BX(13.6,0.04,0.05),M(0xb0f8ff,{emissive:0x6af0ff,emissiveIntensity:1,flatShading:false}),0,y,0,lw,false));lw.position.set(0,0,-5.0);g.add(lw);const wallR=[-7,7,-5.3,-4.7];if(done())lw.visible=false;else mp.blocks.push(wallR);
  const met=M(0x9aa6ba,{metalness:0.55,roughness:0.35,flatShading:false}),glow=M(0x8af4ff,{emissive:0x3ad8ff,emissiveIntensity:0.8,flatShading:false}),cap=new THREE.Group();mk(CY(1.15,1.4,0.45,24),met,0,0.22,0,cap);mk(CY(1.42,1.42,0.05,24),glow,0,0.06,0,cap,false);const lid=mk(CY(1.0,1.15,0.3,24),met,0,done()&&F.shounonGot?4.2:2.75,0,cap);const gM=M(0x9af0ff,{transparent:true,opacity:0.26,emissive:0x2aa8d0,emissiveIntensity:0.3,flatShading:false,roughness:0.1});gM.depthWrite=false;const glass=mk(CY(0.95,0.95,2.15,24),gM,0,1.55,0,cap,false);if(F.shounonGot)glass.visible=false;cap.position.set(0,0,-7.4);g.add(cap);mp.circles.push([0,-7.4,1.35]);
  const cl=new THREE.PointLight(0x5ae4ff,1.1,12,1.5);cl.position.set(0,3.6,-5.2);g.add(cl);const fl2=new THREE.PointLight(0x9ab8ff,0.7,16,1.4);fl2.position.set(0,4.5,2);g.add(fl2);
  const bitsM=[M(0x8af4ff,{emissive:0x4ae4ff,emissiveIntensity:1}),M(0xffffff,{emissive:0xc0f8ff,emissiveIntensity:1})],px=[...Array(46)].map((_,i)=>{const s=0.05+(i%4)*0.025,m=mk(BX(s,s,s),bitsM[i%2],0,0,0,g,false);return {m,a:i*2.4,h:(i*0.37)%1,r:0.35+(i*0.61)%1*0.4};});
  let mon=null,gone=!!F.shounonGot;mp.shoAsm=0;mp.shoMon=async()=>{if(mon)return mon;try{await loadModel('shounon');const m=makeMon('shounon'),b=new THREE.Box3().setFromObject(m),v=new THREE.Vector3();b.getSize(v);const s=1.7/Math.max(0.1,v.y||1);m.scale.setScalar(isFinite(s)?s:1);m.position.set(0,0.5,-7.4);m.visible=false;/* 光の つぶが 集まるまで 見せない */g.add(m);mon=m;(mp.mons=mp.mons||[]).push(m);}catch(e){}return mon;};
  // 端末
  {const t=new THREE.Group();mk(BX(1.1,0.95,0.6),met,0,0.47,0,t);const sc=mk(BX(1.0,0.62,0.06),M(0x0c2434,{emissive:0x1a90b8,emissiveIntensity:0.6,flatShading:false}),0,1.25,-0.1,t,false);sc.rotation.x=-0.35;[0.12,0,-0.12].forEach((y,i)=>{const l=mk(BX(0.7-i*0.16,0.035,0.02),glow,-0.08*i,1.27+y,-0.05-y*0.36+0.02,t,false);l.rotation.x=-0.35;});t.position.set(-5.2,0,2.6);t.rotation.y=0.5;g.add(t);mp.circles.push([-5.2,2.6,0.75]);
    mp.inter.push({x:-4.7,z:3.6,fz:2.6,r:1.4,sho:'term',act:async()=>{if(F.shounonGot){await say(['画面に、短い 文字が 残っている。','「ひびきを 受けとった。ねむりは、終わり」']);return;}if(F.shoLight){await say(['「すべての 光を 確認。ねむりを 終える 準備が できた」']);return;}
      await say(['画面に 文字が 流れている。','「九つの パネルが すべて 光る とき、光の かべは 消える」','「踏んだ パネルと、その 上下左右の となりが、切りかわる」']);const c=await choose(['パネルを はじめに もどす','そのまま にする']);if(c===0){bits=0;cur=-1;sfx('sel');await say(['パネルの 光が、すべて 消えた。']);const n=F.shoStep=(F.shoStep||0)+8;await shoHint('lo',n,8);}}});}
  mp.inter.push({x:0,z:-5.7,fz:-7.4,r:1.5,sho:'cap',act:()=>F.shounonGot?say(['からっぽの カプセルだ。','ほんのり、あたたかい。']):shoGet(mp)});
  let cur=-1,busy=false;const press=async i=>{flip(i);const n=F.shoStep=(F.shoStep||0)+1;try{if(AC)note(lit(i)?84:72,AC.currentTime,0.22,'sine',0.06);}catch(e){}if(bits!==511){if(SHO_HINT.lo.some(h=>h[0]===n)){busy=true;G.mode='trans';await shoHint('lo',n,1);G.mode='field';busy=false;}return;}
    busy=true;G.mode='trans';F.shoLight=1;sfx('reveal');await wait(500);await say(['九つの パネルが、いっせいに かがやいた！']);G.camAt=[0,1.4,-4.2];await tween(1.2,k=>{lw.scale.y=1-k;lm.opacity=0.34*(1-k)+0.4*Math.sin(k*Math.PI);});lw.visible=false;mp.blocks=mp.blocks.filter(b=>b!==wallR);await say(['光の かべが、消えて いく……！']);G.camAt=null;G.mode='field';busy=false;saveGame('auto');};
  mp.shoPress=press;mp.shoBits=()=>bits;mp.shoPan=pan;
  mp.shoDone=()=>{gone=true;};mp.shoLid=k=>{lid.position.y=2.75+1.45*k;};mp.shoCap=glass;
  mp.triggers.push({r:[-1.2,1.2,6.7,7.4],go:()=>goMap('cave','sho')});mp.spawns={door:[0,5.6,Math.PI]};mp.camOff=[0,8.6,8.2];mp.song='cave';
  mp.update=(dt,t)=>{pan.forEach((q,i)=>{const w=lit(i)?1:0;q.k+=(w-q.k)*Math.min(1,dt*10);q.m.emissiveIntensity=q.k*(0.85+Math.sin(t*3+i)*0.08);q.em.emissiveIntensity=q.k*0.9;});
    if(!done()&&!busy&&G.map===mp&&G.mode==='field'){const p=player.grp.position,i=p.y>0.16?-2:pan.findIndex(q=>Math.abs(p.x-q.x)<0.66&&Math.abs(p.z-q.z)<0.66);if(i!==-2&&i!==cur){cur=i;if(i>=0)press(i);}}
    if(lw.visible&&!busy)lm.opacity=0.3+Math.sin(t*2.2)*0.06;glow.emissiveIntensity=0.7+Math.sin(t*2)*0.25;const A=mp.shoAsm;
    px.forEach((q,i)=>{if(gone&&A===0){q.m.visible=false;return;}q.m.visible=true;const h=(q.h+t*0.12)%1,a=q.a+t*(0.7+A*2.6),r=q.r*(1-A*0.75)+A*A*0.05;q.m.position.set(Math.cos(a)*r,0.6+h*1.9*(1-A*0.35)+A*0.3,-7.4+Math.sin(a)*r);q.m.rotation.set(t+i,t*1.3,0);q.m.scale.setScalar(1-A*0.35);});
    if(mon&&mp.shoFloat){mon.position.y=mp.shoFloat+Math.sin(t*2)*0.05;}cl.intensity=1.0+Math.sin(t*1.8)*0.15+A*0.8;};
  mp.shoGlass=gM;mp.cam0=mp.camOff;return mp;}
/* カプセルが ひらいて、光の つぶが ショウノーンに なる */
async function shoGet(mp){const F=G.flags;if(F.shounonGot)return;kfHold();player.st.faceT=Math.PI;G.camAt=[0,1.6,-6.6];await say(['カプセルの 中で、光の つぶが ただよっている……']);const c=await choose(['声を かける','そっと しておく']);if(c!==0){G.camAt=null;kfEnd();return;}
  await say(['「……おーい！」','オーーイ……オーイ……オーィ……','声が、カプセルの 中に ひびいて いく……！']);const load=mp.shoMon();await walkPlayer(-1.9,-5.6);player.st.faceT=Math.PI-0.75;fsCut([-0.2,1.75,-6.9],[1.1,0.6,5.7]);setFace(player,'surprise');sfx('reveal');await tween(1.8,k=>{mp.shoAsm=k;});const m=await load;await tween(0.5,k=>{mp.shoGlass.opacity=0.26+0.6*Math.sin(k*Math.PI);});mp.shoDone();mp.shoCap.visible=false;sfx('run');
  /* ふたが 上がって、ふわりと 前へ 出て くる */if(m){const s=m.scale.x;m.scale.setScalar(s*0.15);m.visible=true;mp.shoFloat=0.85;await tween(1.1,k=>{const e=k*k*(3-2*k);mp.shoLid(e);m.scale.setScalar(s*(0.15+0.85*Math.min(1,k*1.6)));m.position.z=-7.4+0.9*e;});}mp.shoAsm=0;await wait(500);
  await say(['……ピ。'],'？？？');await say(['コエ……キコエタ。','ズット……ヒビキヲ、マッテ イタ。'],'？？？');setFace(player,'smile');await say(['なぞの モンスターは、うれしそうに くるりと まわった。']);if(m)await tween(0.8,k=>{m.rotation.y=k*Math.PI*2;});
  await say(['イッショニ……イク。……ピ！'],'ショウノーン');F.shounonGot=1;await fsJoin('shounon',40);if(m)m.visible=false;mp.mons=[];setFace(player,'normal');G.camAt=null;kfEnd();saveGame('auto');}
