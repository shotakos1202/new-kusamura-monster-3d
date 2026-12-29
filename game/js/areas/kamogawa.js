// areas/kamogawa：カモガワシティ（海上の 乗り場 → エレベーターで 海の 底の ドームの 町・ジム8 わかしお）と マウントフジ（中腹・山頂）
/* ---------- カモガワシティ かいじょう：フェリーの 着く 台と、海の 底へ 下りる エレベーター ---------- */
function buildKamogawa(){const mp=newMap();mp.area='カモガワシティ';mp.bounds=[-12,12,-16,8];mp.nature=false;mp.sky=0x9fdcff;const g=mp.g;
  {const sea=mk(new THREE.PlaneGeometry(240,240),yhWaterM(),0,-0.4,-4,g,false);sea.rotation.x=-Math.PI/2;}
  const dk=M(0x6a6a70),dk2=M(0x4a4a50);mk(BX(24,1,24),dk,0,-0.5,-4,g);paveRect(mp,[-12,12,-16,8],'#a8a8a8');mk(BX(24.4,0.2,24.4),dk2,0,-1.0,-4,g);
  for(let x=-11;x<=11;x+=2.2)[-15.6,7.6].forEach(z=>mk(CY(0.08,0.08,1,6),M(0x8a8a9a),x,0.5,z,g));for(let z=-15;z<=7;z+=2.2)[-11.6,11.6].forEach(x=>mk(CY(0.08,0.08,1,6),M(0x8a8a9a),x,0.5,z,g));
  // エレベーター
  {const el=new THREE.Group();mk(CY(3,3,5,16),M(0xe8f4ff,{transparent:true,opacity:0.55,flatShading:false}),0,2.5,0,el,false);pkPut(el,'elev',K=>{const m={k:'metal',c:0xb8c4cc,j:0.04};K.lathe([[3.5,0],[3.45,0.22],[3.2,0.30],[3.2,0.42]],24,0,0,0,{k:'stone',c:0x9a9890});K.lathe([[3.12,4.7],[3.35,4.82],[3.40,5.1],[3.2,5.35],[2.4,5.9],[1.2,6.3],[0.4,6.42],[0.3,6.7]],24,0,0,0,{k:'metal',c:0x3a6a9a});for(let i=0;i<12;i++){const a=i/12*6.283+0.13;K.bar([Math.cos(a)*3.08,0.4,Math.sin(a)*3.08],[Math.cos(a)*3.08,4.8,Math.sin(a)*3.08],0.07,6,m);}[1.5,3.2].forEach(y=>K.lathe([[3.10,0],[3.10,0.08]],24,0,y,0,Object.assign({open:true},m)));K.lathe([[0.9,0.4],[0.9,4.8]],14,0,0,0,{k:'metal',c:0x5a7a92});for(let i=0;i<6;i++)K.lathe([[0.95,0],[0.95,0.10]],14,0,0.8+i*0.7,0,{k:'glow',c:0x8ae0ff,open:true});K.ball(0.14,0,6.82,0,{k:'glow',c:0xff6a5a});K.box(2.7,3.0,0.7,0,1.55,3.0,{k:'metal',c:0x4a6a88,b:0.05});K.box(2.0,2.4,0.10,0,1.30,3.34,{k:'metal',c:0x22303c,b:0});[-1,1].forEach(s=>{K.box(0.92,2.3,0.06,s*0.48,1.27,3.42,m);K.box(0.40,0.9,0.03,s*0.48,1.7,3.46,{k:'glass',c:0x4f8fb8,b:0});K.box(0.05,0.5,0.05,s*0.10,1.2,3.47,{k:'gold',c:0xb8904a});});K.box(2.3,0.34,0.08,0,2.76,3.40,{k:'glow',c:0x9ae4ff,b:0});K.lathe([[0.16,0],[0,0.22]],3,0,2.66,3.46,{k:'paint',c:0x1a3a5a,b:0,rx:0});[-1,1].forEach(s=>{K.lathe([[0.16,0],[0.14,0.9],[0.20,0.95],[0.20,1.0]],10,s*1.75,0.02,3.75,m);});},0,0,0);el.position.set(0,0,-10);g.add(el);mp.circles.push([0,-10,3.1]);}
  mp.triggers.push({r:[-1,1,-7,-6.4],go:async()=>{G.mode='trans';await say(['エレベーターで 海の 底へ 下りる……','ゴウン ゴウン……']);goMap('kamoSea','elev');}});
  addNPC(mp,{style:'bun',hair:0x2a6ab0,top:0xf4f4f4,topD:0xd4d4d4,dress:true,pants:0x2a6ab0},4,-6,Math.PI,['ここは カモガワシティの 海上 エレベーター。','エレベーターで 海の 底の 町へ 下りられるわ。']);
  yhBoat(mp,0,10.6,Math.PI/2);yhBoatman(mp,-3,5.4,0,['ミライポートへ もどるかい？'],()=>goMap('mirai','ferry'));
  yhSign(mp,-4,-6,0,'カモガワシティ','海の 底の 町',['看板に書いてある。','「カモガワシティ」 ↑エレベーターで 海の 底へ']);
  egProps(mp,[['crates',-9.2,-4],['barrel',-9.8,-1.4],['barrel',-8.7,-1.0],['nets',9.6,1.6,0.2],['anchor',9.0,-3.4,0.5],['cafe',7.2,4.6],['topiary',-4.6,-9.4],['topiary',4.6,-9.4],['vend',9.8,-7.6]]);[[-4.4,2.4],[4.4,2.4],[-10,-10.4],[10,-10.4]].forEach(([x,z])=>lampPost(mp,x,z));bench(mp,-8.2,2.8,0);flowerBed(mp,[-10.6,-6.4,-14.6,-13.6],[0xffffff,0x5ab0ff,0xf0c040]);flowerBed(mp,[6.4,10.6,-14.6,-13.6],[0xffffff,0x5ab0ff,0xf0c040]);
  mp.spawns={dock:[0,4,Math.PI],elev:[0,-5.4,Math.PI]};mp.camOff=[0,11,12];mp.song='routeSea';return mp;}

/* ---------- カモガワシティ（海の 底）：空気の ドームに 守られた 町 ---------- */
function buildKamoSea(){const mp=newMap();mp.area='カモガワシティ';mp.bounds=[-30,30,-62,4];mp.sky=0x0a2a4a;mp.fog=[0x0a2a4a,30,70];mp.light=[0.45,0.55];mp.noBirds=true;mp.nature=false;const g=mp.g,F=G.flags;
  const sandT=sandMap('#7a9aa4',32,36);{const f=mk(new THREE.PlaneGeometry(160,160),M(0xffffff,{map:sandT,flatShading:false}),0,0,-30,g,false);f.rotation.x=-Math.PI/2;}
  mp.walk.push({e:[0,-29,30,33]});
  {const dm=mk(new THREE.SphereGeometry(1,32,16,0,Math.PI*2,0,Math.PI/2),M(0x9ad8ff,{transparent:true,opacity:0.14,side:THREE.DoubleSide,flatShading:false,depthWrite:false}),0,0,-29,g,false);dm.scale.set(31,22,34);
    const rim=mk(new THREE.TorusGeometry(1,0.012,6,64),M(0x6ac8ff,{emissive:0x2a8ad8,emissiveIntensity:0.8}),0,0.2,-29,g,false);rim.rotation.x=Math.PI/2;rim.scale.set(31,34,1);}
  paveRect(mp,[-2,2,-52,2]);paveRect(mp,[-24,24,-30,-26]);
  const CT=townHouse(mp,{x:-12,z:-16,w:8,d:6,h:3.6,roof:0x2a8ab0,wall:0xf4fbff,face:'s',label:'かいふくセンター',label2:'モンスターを 回復',go:()=>goMap('kamoC','door')});
  const SH=townHouse(mp,{x:12,z:-16,w:6,d:5,h:3.2,roof:0x3ab0a0,wall:0xf3f8f6,face:'s',label:'どうぐや',label2:'ボール・くすり',go:()=>goMap('kamoS','door')});
  const GY=townHouse(mp,{x:-12,z:-44,w:11,d:9,h:5,roof:0x1a5a9a,wall:0xe8f4ff,face:'s',model:'gym_water',label:'カモガワジム',label2:'リーダー わかしお',go:()=>goMap('kamoG','door')});
  const TR=tradeHouse(mp,{x:20.6,z:-16.6,roof:0x6a7ad0,wall:0xf4f8ff,go:()=>goMap('kamoT','door')});paveRect(mp,[19.6,21.6,-14,-7],'#c8c4bc');paveRect(mp,[13,21.6,-9,-7],'#c8c4bc');
  const H1=townHouse(mp,{x:16,z:-40,w:6,d:5,h:3.2,roof:0x5a8ab0,wall:0xf0f4f8,face:'s',go:()=>goMap('kamoH','door')});
  paveRect(mp,[-13,-11,-13,-8],'#c8c4bc');paveRect(mp,[11,13,-13.5,-8],'#c8c4bc');paveRect(mp,[-13,-11,-39.5,-30]);paveRect(mp,[15,17,-37.4,-30],'#c8c4bc');paveRect(mp,[-13,13,-9,-7],'#c8c4bc');
  // 深海の 遺跡の 入口（ジム8の あと）
  {const rn=new THREE.Group(),sm=M(0x5a6a7a);pkPut(rn,'krgate',K=>{[-2.4,2.4].forEach(x=>spPillar(K,x,0,4.0,{c:0x6a7e88,base:1.3,r:0.46}));K.box(6.8,0.60,1.2,0,4.70,0,{k:'stone',c:0x667a84,b:0.08});K.box(5.6,0.46,1.0,0,5.20,0,{k:'stone',c:0x70848e,b:0.08});K.box(3.6,0.40,0.9,0,5.62,0,{k:'stone',c:0x667a84,b:0.08});K.lathe([[0.42,0],[0.42,0.08],[0.32,0.08]],14,0,4.98,0.50,{rx:Math.PI/2,k:'gold',c:0x8aa07a});K.lathe([[0.30,0],[0.30,0.05]],14,0,4.98,0.50,{rx:Math.PI/2,k:'glow',c:0x6ae0ff,b:0});for(const s of[-1,1])for(let i=0;i<6;i++)K.box(0.9,0.62,0.9,s*(3.4+K.r(0,0.15)),0.32+i*0.60,-0.3,{k:'stone',c:0x5a6e78,j:0.14,b:0.08});for(let i=0;i<12;i++)K.rock(K.r(0.15,0.4),K.r(0.12,0.3),K.r(0.15,0.35),(i%2?1:-1)*K.r(3.2,4.6),0.06,K.r(0,1.2),{c:0x5a6e78});},0,0,0);mk(BX(3.6,3.6,0.2),M(0x050a14),0,1.8,-0.3,rn,false);rn.position.set(0,0,-56);g.add(rn);mp.blocks.push([-3,3,-57,-55.4]);}
  addNPC(mp,{style:'short',hair:0x2a4a8a,top:0x2a8ab0,topD:0x1a6a90,pants:0xf4f4f4},3.6,-52.6,Math.PI,F.sazanami?['海の 神さまに 認められた 人か……！','遺跡は、いつでも 入って いいぞ。']:F.ruinsOpen?['わかしおさまの お連れさまだな。気を つけて。']:['この 先は 深海の 遺跡。','勝手に 入っては いけない 決まり なんだ。']);
  // 光る 魚と サンゴ・海そう（ドームの 外）
  mp.fish=[];const fm=[0x6af0ff,0xffd84a,0xff80c0,0x9aff9a];for(let i=0;i<22;i++){const f=new THREE.Group(),m=M(fm[i%4],{emissive:fm[i%4],emissiveIntensity:0.7});mk(SP(0.4,8,6),m,0,0,0,f,false).scale.set(1.6,0.8,0.8);mk(new THREE.ConeGeometry(0.3,0.5,4),m,-0.7,0,0,f,false).rotation.z=Math.PI/2;g.add(f);mp.fish.push({g:f,r:rnd(36,48),y:rnd(3,12),sp:rnd(0.1,0.25)*(i%2?1:-1),a:rnd(0,6.28)});}
  const coral=(x,z,col)=>{const c=new THREE.Group();pkPut(c,'coral'+col+(Math.abs(Math.round(x))%3),K=>{const br=(p,a,t,L,r,d)=>{const q=[p[0]+Math.cos(a)*Math.sin(t)*L,p[1]+Math.cos(t)*L,p[2]+Math.sin(a)*Math.sin(t)*L];K.bar(p,q,r,6,{k:'paint',c:col,r2:r*0.72});if(d>0){const n=d>1?3:2;for(let i=0;i<n;i++)br(q,a+i*6.283/n+K.r(-0.4,0.4),Math.min(1.1,t*0.5+K.r(0.3,0.7)),L*0.68,r*0.72,d-1);}else K.ball(r*0.85,q[0],q[1],q[2],{k:'paint',c:pkTone(col,0.8,1.25),lo:0});};br([0,0,0],0,0.05,0.6,0.16,3);for(let i=0;i<4;i++)K.rock(K.r(0.2,0.4),K.r(0.14,0.26),K.r(0.2,0.36),K.r(-0.5,0.5),0.04,K.r(-0.5,0.5),{c:0x5a7a84});},0,0,0);c.position.set(x,0,z);g.add(c);};
  for(let i=0;i<40;i++){const a=rnd(0,6.28),r=rnd(34,46);coral(Math.cos(a)*r,-29+Math.sin(a)*r,[0xff7a6a,0xff9ac0,0xffd84a,0xb06ad8][i%4]);}
  mp.weeds=[];for(let i=0;i<14;i++){const a=i/14*6.28,x=Math.cos(a)*26,z=-29+Math.sin(a)*29;if((Math.abs(x)<4&&z>-6)||blockedPt(mp,x,z,0.8))continue;const w=mk(spWeedGeo(2.4),M(0x3a9a5a,{side:THREE.DoubleSide}),x,0,z,g);mp.weeds.push(w);mp.circles.push([x,z,0.3]);}
  addNPC(mp,{style:'bun',hair:0x3a2a1a,top:0x3ab0a0,topD:0x2a9080,dress:true,pants:0xffd2a8},-4.4,-22,Math.PI/2,['この 町は 空気の ドームで 守られて いるの。','ドームの 外を 光る 魚が 泳いで いくのよ。きれいでしょ？']);
  addNPC(mp,{style:'short',hair:0xdddddd,top:0x2a4a80,topD:0x1a3a60,beard:true,pants:0x3a3a4a},6,-28,Math.PI,['わしらの 先祖は 海の 神に 守られて、この 町を つくった。','海の 神は 心を 見る。うそは 通じんよ。']);
  addNPC(mp,{style:'spiky',hair:0x2a1a12,top:0x40c0e0,topD:0x20a0c0,pants:0x3b3b5c,scale:0.8},-20,-30,0,['ジムの うずしおは ぐるぐる 動いて いるんだ！']);
  yhItems(mp,[['kma',-24,-40,0,'maxrevive',1],['kmb',22,-24,0,'ballultra',3]]);
  yhSign(mp,-4,-3,0,'カモガワシティ','海の 底の 町',['看板に書いてある。','「カモガワシティ」 空気の ドームの 町']);
  mp.triggers.push({r:[-1.8,1.8,3.4,4],go:()=>goMap('kamogawa','elev')});
  mp.spawns={elev:[0,1.6,Math.PI],center:CT.spawn,shop:SH.spawn,gym:GY.spawn,h1:H1.spawn,trade:TR.spawn,ruins:[0,-53,0]};
  mp.update=(dt,t)=>{mp.fish.forEach(f=>{f.a+=f.sp*dt;f.g.position.set(Math.cos(f.a)*f.r,f.y+Math.sin(t+f.r)*0.5,-29+Math.sin(f.a)*f.r);f.g.rotation.y=-f.a+(f.sp>0?-Math.PI/2:Math.PI/2);});mp.weeds.forEach((w,i)=>{w.rotation.z=Math.sin(t*1.2+i)*0.25;});};
  mp.camOff=[0,11,12];mp.song='kamogawa';fsRuinGate(mp);return mp;}
function buildKamoCenter(){return buildCenterFor({key:'kamoC',area:'カモガワシティ',back:'kamoSea',sp:'center',lines:['カモガワジムは みずと ドラゴン。でんきや くさ、ドラゴンの 技が 効くよ。']});}
function buildKamoShop(){return buildShopFor({area:'カモガワシティ',back:'kamoSea',sp:'shop',wall:0xeef8fb,lines2:['海の 底でも、品ぞろえは 地上に 負けないわよ。']});}
function buildKamoHouse(){return buildSimpleHouse({back:'kamoSea',sp:'h1',area:'カモガワシティ',wall:0xeef4fb,rug:0x2a6ab0,people:[
  {look:{style:'bun',hair:0xdddddd,top:0x2a6ab0,topD:0x1a4a90,dress:true,pants:0xffd2a8},lines:['海の 神 さざなみさまは、遺跡の 奥で ねむって おられる。','さざなみさまが みとめた 者だけが、マウントフジの 空へ 飛べると いうよ。']},
  {look:{style:'spiky',hair:0x2a1a12,top:0x40c0e0,topD:0x20a0c0,scale:0.78},lines:['地上って、空が あるんでしょ？ いいなあ。']}]});}

/* ---------- カモガワジム：動く うずしお。ふれると 入口に もどされる ---------- */
function buildKamoGym(){const mp=newMap();mp.interior=true;mp.battleVenue='gym';mp.area='カモガワシティ';mp.bounds=[-7,7,-14,11];const g=mp.g,F=G.flags;
  const tileT=tex(64,64,(c,w,h)=>{c.fillStyle='#1a3a5a';c.fillRect(0,0,w,h);c.strokeStyle='rgba(120,200,255,.3)';c.lineWidth=2;for(let i=0;i<=w;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke();}},4,6);
  const fl=mk(new THREE.PlaneGeometry(15,26),M(0xffffff,{map:tileT,flatShading:false}),0,0,-1.5,g,false);fl.rotation.x=-Math.PI/2;
  const wm=M(0x2a5a8a,{flatShading:false});mk(BX(15.4,3,0.4),wm,0,1.5,-14.6,g);mk(BX(0.4,3,26),wm,-7.6,1.5,-1.5,g);mk(BX(0.4,3,26),wm,7.6,1.5,-1.5,g);[[-4.3],[4.3]].forEach(([x])=>mk(BX(6.2,1,0.3),wm,x,0.5,11.6,g));
  const L=new THREE.PointLight(0xa0d8ff,1.1,30,1.4);L.position.set(0,4,-2);g.add(L);
  // うずしお：{z,sp,ph}。左右に 行ったり 来たり
  const wM=M(0x6ac8ff,{emissive:0x2a8ad8,emissiveIntensity:0.6,transparent:true,opacity:0.8,flatShading:false});
  mp.whirls=[{z:5.5,sp:1.3,ph:0},{z:5.5,sp:1.3,ph:Math.PI},{z:1,sp:1.7,ph:1},{z:-3.5,sp:1.1,ph:2},{z:-3.5,sp:1.1,ph:2+Math.PI},{z:-8,sp:1.9,ph:0.5}];
  mp.whirls.forEach(w=>{const m=new THREE.Group();for(let k=0;k<3;k++){const r=mk(new THREE.TorusGeometry(0.4+k*0.25,0.06,6,20),wM,0,0.08+k*0.04,0,m,false);r.rotation.x=Math.PI/2;}g.add(m);w.m=m;});
  mp.whirlX=(w,t)=>Math.sin(t*w.sp+w.ph)*5.6;
  mp.cp=[0,9.4];const back=async()=>{G.mode='trans';sfx('bump');toast('うずしおに のまれて、もどされてしまった！');await fade(1);const c=mp.cp;player.grp.position.set(c[0],0,c[1]);player.st.y=null;player.st.v=[0,0];if(typeof camT!=='undefined')camT.set(c[0],0,c[1]);await fade(0);G.mode='field';};
  mp.update=(dt,t)=>{const p=player.grp.position;mp.whirls.forEach(w=>{const x=mp.whirlX(w,t);w.m.position.set(x,0,w.z);w.m.rotation.y=t*4;if(G.mode==='field'&&Math.hypot(p.x-x,p.z-w.z)<0.9)back();});
    [9.4,3.2,-1.2,-5.8].forEach(z=>{if(p.z<z+0.6&&p.z>z-1.2)mp.cp=[p.x,z];});};
  mp.solids.push({r:[-3,3,-14,-11],top:0.5});mk(BX(6,0.5,3),M(0x1a4a7a),0,0.25,-12.5,g);
  const statue=(x)=>{spGymStatue(mp,x,9.6,0x1a4a7a,'water',0x5ab0ff);};statue(-2.2);statue(2.2);
  mp.inter.push({x:2.2,z:10.5,fz:9.6,r:1,act:()=>say(F.badges&&F.badges.kamogawa?['カモガワジム','リーダー わかしお','勝った トレーナー： きみの 名前が 刻まれている！']:['カモガワジム','リーダー わかしお','海の 神に 仕える トレーナー'])});
  addNPC(mp,{style:'short',hair:0x2a2a2a,top:0xf0f0f0,topD:0xd0d0d0,pants:0x3b3b5c},4.4,8.6,-Math.PI/2,gymGuide('kg_wakashio',['ようこそ カモガワジムへ！','リーダーの わかしおさんは みずと ドラゴンの 使い手。','うずしおは 左右に 動いている。のまれないように 通りぬけよう！']));
  addTrainer(mp,'kg_umi',-5.6,3.2,Math.PI/2,3.5);addTrainer(mp,'kg_kairi',5.6,-1.2,-Math.PI/2,3.5);addTrainer(mp,'kg_minato',-5.6,-5.8,Math.PI/2,3.5);
  const wk=addTrainer(mp,'kg_wakashio',0,-12.6,0,0);wk.grp.position.y=0.5;wk.trainer.sight=0;
  mp.triggers.push({r:[-1,1,10.8,12],go:()=>goMap('kamoSea','gym')});mp.spawns={door:[0,9.9,Math.PI]};mp.camOff=[0,10,10];mp.song='gym';return mp;}

/* ---------- マウントフジ ちゅうふく：溶岩の 川と 石の 橋、湯気の 出る 坂 ---------- */
function fjGround(mp,w,d,cx,cz){const t=rockT('#5e4c44',w/5,d/5);const f=mk(new THREE.PlaneGeometry(w,d),M(0xffffff,{map:t,flatShading:false,roughness:1}),cx,0,cz,mp.g,false);f.rotation.x=-Math.PI/2;}
const fjLavaM=()=>lkFx(M(0xff5a10,{emissive:0xff3a00,flatShading:false}),'lava');
function buildFuji1(){const mp=newMap();mp.area='マウントフジ ちゅうふく';mp.deepArea='マウントフジ ちゅうふく';mp.battleVenue='cave';mp.bounds=[-30,30,-92,0.6];mp.sky=0x8a6a6a;mp.fog=[0x8a6a6a,24,58];mp.noBirds=true;mp.nature=false;fjGround(mp,64,96,0,-46);const g=mp.g,F=G.flags;
  const C=(ax,az,bx,bz,w)=>({a:[ax,az],b:[bx,bz],w}),E=(x,z,rx,rz)=>({e:[x,z,rx,rz]});
  // 溶岩の 川（2本）と 石の 橋
  mp.water.push({r:[-30,30,-26,-22]},{r:[-30,30,-60,-56]});mk(BX(60,0.06,4),fjLavaM(),0,0.03,-24,g,false);mk(BX(60,0.06,4),fjLavaM(),0,0.03,-58,g,false);
  const stone=M(0x7a7268);[[-14,-24],[16,-58]].forEach(([x,z])=>{mp.solids.push({r:[x-1.6,x+1.6,z-2.6,z+2.6],top:0.3});mk(BX(3.2,0.4,5.2),stone,x,0.1,z,g);});
  // 段（坂）：2つの 高台
  tkBox(mp,[-28,28,-92,-66],1.2,rockT('#5e4c44',1,1));tkStairs(mp,0,-66,0);
  mp.tall.push(E(10,-12,6,4),E(-18,-40,6,4),E(16,-44,6,4),E(-14,-50,5,3));mp.deep.push({a:E(-16,-80,6,4),y:1.2},{a:E(16,-82,6,4),y:1.2});
  addTrainer(mp,'fj_seiya',-8.6,-16,-Math.PI/2,5);addTrainer(mp,'fj_miyabi',12,-52.6,Math.PI/2,5);addTrainer(mp,'fj_masato',4.6,-84,-Math.PI/2,5.5);addTrainer(mp,'fj_ren',6,-36,-Math.PI/2,5);addTrainer(mp,'fj_aya',-10,-78,Math.PI/2,5);
  // 湯気の 穴・岩
  mp.steam=[];const stM=M(0xffffff,{transparent:true,opacity:0.3,flatShading:false});[[-22,-8],[22,-30],[-24,-62],[24,-74],[8,-42]].forEach(([x,z])=>{thVent(g,x,z,0x4a3c38);mp.circles.push([x,z,0.8]);for(let i=0;i<5;i++){const s=thPuff(g,0.4);mp.steam.push({m:s,x,z,ph:i/5});}});
  const rk=M(0x4a3c36);for(let i=0;i<26;i++){const x=rnd(-28,28),z=rnd(-90,-2);if(z>-22&&x<3&&x>-19)continue;/* 入口から 橋までの 道は あけておく */if(Math.abs(x)<5||Math.abs(x+14)<4.5||Math.abs(x-16)<4.5||Math.abs(z+50)<3||Math.abs(z+24)<4||Math.abs(z+58)<4||Math.abs(z+66)<3)continue;const r=rnd(0.7,1.4);const s=mk(new THREE.DodecahedronGeometry(r,0),rk,x,r*0.5+(z<-66?1.2:0),z,g);mp.circles.push([x,z,r*0.9]);}
  yhItems(mp,[['fja',26,-10,0,'maxrevive',1],['fjb',-26,-46,0,'hyperpotion',3],['fjc',26,-88,1.2,'ballultra',3]]);
  yhSign(mp,4,-4,0,'マウントフジ','ちゅうふく',['看板に書いてある。','「マウントフジ ちゅうふく」 溶岩の 川は 石の 橋を わたること']);
  {const fj=new THREE.Group();mk(new THREE.ConeGeometry(50,40,8),M(0x5a4a4a),0,10,0,fj,false);mk(new THREE.ConeGeometry(14,10,8),M(0xffffff),0,26,0,fj,false);fj.position.set(0,0,-150);g.add(fj);}
  mp.blocks.push([-31,-28.6,-93,1],[28.6,31,-93,1],[-31,31,0.2,1.2],[-31,-2,-93,-91.6],[2,31,-93,-91.6]);
  addTall(mp,null,16);addDeep(mp);
  entranceGate(mp,0,-90.6,0,'マウントフジ','さんちょう','ちゅうふく','');
  mp.triggers.push({r:[-1.8,1.8,-92,-91.6],go:()=>goMap('fuji2','south')});
  mp.inter.push({x:0,z:-0.6,r:1.6,act:()=>say(['ここから 下は、けわしい がけに なっている。','……歩いて 下りるのは むりそうだ。']).then(async()=>{if(fjCanFly()!=='ok')return;const c=await choose(['さざなみに 乗って もどる','やめておく']);if(c===0)await fjFly();})});
  mp.spawns={south:[0,-2.4,Math.PI],north:[0,-89.4,0]};mp.camOff=[0,11,12];mp.song='fuji';
  mp.update=(dt,t)=>{mp.steam.forEach(s=>{const k=(t*0.35+s.ph)%1;s.m.position.set(s.x,0.5+k*4,s.z);s.m.scale.setScalar(0.6+k*1.4);s.m.material.opacity=0.35*(1-k);});};return mp;}

/* ---------- マウントフジ さんちょう：火口の まわりの 雪の 輪と、三神の 祭だん ---------- */
function buildFuji2(){const mp=newMap();mp.area='マウントフジ さんちょう';mp.deepArea='マウントフジ さんちょう';mp.battleVenue='cave';mp.bounds=[-30,30,-64,0.6];mp.sky=G.flags.ending?0x8fc4ee:0x4a4a6a;mp.fog=[mp.sky,24,60];if(G.flags.ending)mp.light=[0.75,1.1];mp.noBirds=true;mp.nature=false;const g=mp.g,F=G.flags;
  const E=(x,z,rx,rz)=>({e:[x,z,rx,rz]});
  const snowT=sandMap('#c8d0dc',16,16);{const f=mk(new THREE.PlaneGeometry(64,68),M(0xffffff,{map:snowT,flatShading:false}),0,0,-32,g,false);f.rotation.x=-Math.PI/2;}
  // 火口（まん中は 溶岩の 湖。ふちを ぐるりと 歩ける）
  mp.water.push({e:[0,-34,12,10]});{const lv=mk(CY(1,1,0.06,32),fjLavaM(),0,0.03,-34,g,false);lv.scale.set(12,1,10);const rim=mk(new THREE.TorusGeometry(1,0.06,6,40),M(0x3a3030),0,0.1,-34,g);rim.rotation.x=Math.PI/2;rim.scale.set(12.4,10.4,6);}
  // 三神の 祭だん（北）
  const al=new THREE.Group();pkPut(al,'fjaltar',K=>{const c=0x8a8a98;for(let i=0;i<9;i++)for(let j=0;j<4;j++)K.box(1.13,0.60,1.0,-4.56+i*1.14,0.30+K.r(-0.012,0.012),-1.5+j*1.0,{k:'stone',c,j:0.12,b:0.035});K.box(4.0,0.20,0.5,0,0.10,2.2,{k:'stone',c:0x9a9aa6,b:0.04});K.box(3.6,0.40,0.4,0,0.20,1.95,{k:'stone',c:0x9a9aa6,b:0.04});[-3.4,0,3.4].forEach((x,q)=>{K.box(1.44,0.18,1.44,x,0.69,0,{k:'stone',c:0x9c9caa,b:0.04});K.box(1.10,1.02,1.10,x,1.28,0,{k:'stone',c:0x8e8e9c,b:0.05});[[0,1],[1,0],[-1,0]].forEach(([a,b])=>{K.box(a?0.03:0.74,0.68,a?0.74:0.03,x+a*0.555,1.28,b*0.555,{k:'stone',c:0x72727f,b:0.01});K.lathe([[0.22,0],[0.22,0.03],[0.16,0.03]],12,x+a*0.565,1.30,b*0.565,{rx:b?Math.PI/2:0,rz:a?-a*Math.PI/2:0,k:'gold',c:[0x7ab8d8,0x9ac860,0xe0905a][q]});});K.box(1.36,0.16,1.36,x,1.87,0,{k:'stone',c:0xa4a4b0,b:0.04});for(let i=0;i<4;i++){const a=i*1.571+0.785;K.bar([x+Math.cos(a)*0.34,1.95,Math.sin(a)*0.34],[x+Math.cos(a)*0.50,2.42,Math.sin(a)*0.50],0.045,5,{k:'gold',c:0xb8904a,r2:0.015});}});[-1,1].forEach(s=>{K.box(0.7,0.7,0.7,s*4.7,0.95,-1.4,{k:'stone',c,b:0.05});for(let i=0;i<5;i++)K.rock(K.r(0.14,0.34),K.r(0.12,0.26),K.r(0.14,0.3),s*K.r(4.6,5.6),0.05,K.r(-1.6,2.2),{c:0x82828e});});},0,0,0);[[-3.4,0x6ac8ff],[0,0x9ad84a],[3.4,0xff8a4a]].forEach(([x,c])=>{mk(new THREE.OctahedronGeometry(0.45,0),M(c,{emissive:c,emissiveIntensity:0.5,roughness:0.15}),x,2.7,0,al,false);});al.position.set(0,0,-56);g.add(al);mp.blocks.push([-5.2,5.2,-58.2,-53.8]);
  mp.inter.push({x:0,z:-52.6,fz:-53.8,r:1.8,act:()=>say(['三つの 台座が ならんでいる。','「空の 神 ミネゾーウ」「森の 神」「海の 神 さざなみ」','……台座の 宝石が、かすかに 光っている。'])});
  mp.tall.push(E(-20,-14,5,4),E(20,-14,5,4));mp.deep.push({a:E(-22,-44,4,6),y:0},{a:E(22,-44,4,6),y:0});
  const rk=M(0x6a6268);for(let i=0;i<18;i++){const a=i/18*6.28,x=Math.cos(a)*26,z=-32+Math.sin(a)*28;if((Math.abs(x)<4&&z>-6)||blockedPt(mp,x,z,0.8))continue;const r=rnd(1.2,2);mk(new THREE.DodecahedronGeometry(r,0),rk,x,r*0.6,z,g);mp.circles.push([x,z,r*0.9]);}
  yhItems(mp,[['fk1',-24,-56,0,'maxrevive',2],['fk2',24,-56,0,'candy',1]]);
  mp.snow=[];const snM=M(0xffffff,{flatShading:false});for(let i=0;i<80;i++){const s=mk(SP(0.06,4,3),snM,rnd(-30,30),rnd(0,12),rnd(-64,0),g,false);mp.snow.push(s);}
  mp.blocks.push([-31,-28.6,-65,1],[28.6,31,-65,1],[-31,31,-65,-63.6],[-31,-2,0.2,1.2],[2,31,0.2,1.2]);
  addTall(mp,null,16);addDeep(mp);
  entranceGate(mp,0,-1.2,0,'マウントフジ','さんちょう','','');
  mp.triggers.push({r:[-1.8,1.8,0.2,0.6],go:()=>goMap('fuji1','north')});
  mp.spawns={south:[0,-2.4,Math.PI]};mp.camOff=[0,11,12];mp.song='fuji';
  mp.update=(dt,t)=>{mp.snow.forEach((s,i)=>{s.position.y-=dt*(0.8+i%3*0.3);s.position.x+=Math.sin(t+i)*dt*0.3;if(s.position.y<0)s.position.y=12;});};fsSummit(mp);if(typeof hzFuji==='function')hzFuji(mp);return mp;}
