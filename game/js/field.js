// field
function makeBall(){const g=new THREE.Group();const top=new THREE.Mesh(new THREE.SphereGeometry(0.16,16,12,0,Math.PI*2,0,Math.PI/2),M(0xe03030,{flatShading:false,roughness:0.35}));const bot=new THREE.Mesh(new THREE.SphereGeometry(0.16,16,12,0,Math.PI*2,Math.PI/2,Math.PI/2),M(0xf4f4f4,{flatShading:false,roughness:0.35}));const band=new THREE.Mesh(new THREE.TorusGeometry(0.16,0.018,6,24),M(0x222222));band.rotation.x=Math.PI/2;const btn=new THREE.Mesh(CY(0.045,0.045,0.03,12),M(0xffffff));btn.rotation.x=Math.PI/2;btn.position.z=0.16;[top,bot,band,btn].forEach(m=>{m.castShadow=true;g.add(m);});return g;}
const BUILD={suiA:buildSuiA,suiB:buildSuiB,suiC:buildSuiC,home:buildHome,elder:buildElder,village:buildVillage,route:buildRoute,hanasaki:buildHanasaki,hanasakiC:buildHanasakiCenter,hanasakiS:buildHanasakiShop,hanasakiH:buildHanasakiHouse,hanasakiG:buildHanasakiGym,hsLaugh:buildHsLaugh,hsFlower:buildHsFlower,hsDex:buildHsDex,hsNap:buildHsNap,hsWood:buildHsWood,tatsuya:buildTatsuya,villageGuide:buildVillageGuide,forest:buildForest,hisui:buildHisuiHollow,seseragi:buildSeseragi,sesC:buildSesCenter,sesS:buildSesShop,sesG:buildSesGym,sesCanal:buildSesCanal,sesTrade:buildSesTrade,miraiT:buildMiraiT,yunoT:buildYunoT,takaneT:buildTakaneT,oamiT:buildOamiT,bousouT:buildBousouT,kamoT:buildKamoT,sesOld:buildSesOld,beach:buildBeach,beachHouse:buildBeachHouse,cove:buildCove,mirai:buildMirai,miraiC:buildMiraiCenter,miraiS:buildMiraiShop,miraiG:buildMiraiGym,miraiH1:buildMiraiH1,miraiH2:buildMiraiH2,miraiHill:buildMiraiHill,route5:buildRoute5,sea5:buildSea5,yunohama:buildYunohama,yunoC:buildYunoCenter,yunoS:buildYunoShop,yunoG:buildYunoGym,yunoOnsen:buildYunoOnsen,yunoH1:buildYunoH1,yunoH2:buildYunoH2,route6:buildRoute6,miraiTw:buildMiraiTw,dp1:buildDp1,dp2:buildDp2,dp3:buildDp3,dp4:buildDp4,dpHall:buildDpHall,ht1:buildHt1,ht2:buildHt2,ht3:buildHt3,htS:buildHtS,tv1:buildTv1,tv2:buildTv2,tv3:buildTv3,of1:buildOf1,of2:buildOf2,of3:buildOf3,of4:buildOf4,dpRoof:buildDpRoof,miraiV:buildMiraiV,cave:buildCave,caveSho:buildCaveSho,takane:buildTakane,takaneC:buildTakaneCenter,takaneS:buildTakaneShop,takaneG:buildTakaneGym,takaneH1:buildTakaneH1,takaneH2:buildTakaneH2,route7:buildRoute7,oami:buildOami,oamiC:buildOamiCenter,oamiS:buildOamiShop,oamiG:buildOamiGym,oamiH1:buildOamiH1,oamiH2:buildOamiH2,oamiW:buildOamiWaza,route8:buildRoute8,bousou:buildBousou,bousouC:buildBousouCenter,bousouS:buildBousouShop,bousouG:buildBousouGym,bousouH:buildBousouHouse,crag:buildCrag,kamoRuins:buildKamoRuins,skyway:buildSkyway,kamogawa:buildKamogawa,kamoSea:buildKamoSea,kamoC:buildKamoCenter,kamoS:buildKamoShop,kamoH:buildKamoHouse,kamoG:buildKamoGym,fuji1:buildFuji1,fuji2:buildFuji2,tower1:()=>buildTower('tower1'),tower50:()=>buildTower('tower50'),tower51:()=>buildTower('tower51'),tower52:()=>buildTower('tower52'),tower53:()=>buildTower('tower53'),tower54:()=>buildTower('tower54'),tower55:()=>buildTower('tower55'),towerRoof:buildTowerRoof,route9:buildRoute9,route10:buildRoute10,route11:buildRoute11,stadium:buildStadium,stadiumIn:buildStadiumIn,lg1:()=>buildLeague('lg1'),lg2:()=>buildLeague('lg2'),lg3:()=>buildLeague('lg3'),lg4:()=>buildLeague('lg4'),lgF:()=>buildLeague('lgF'),isleA:()=>buildIsle('isleA'),isleB:()=>buildIsle('isleB'),isleC:()=>buildIsle('isleC'),hazama:buildHazama,hz1:buildHz1,hz2:buildHz2,hz3:buildHz3,hz4:buildHz4,twBase:buildTwBase,twFloor:buildTwFloor};


// 光る落とし物：屋外エリアごとに0〜2個。進行順で抽選内容が変わる。
const DROP_AREAS=['とよっちょむら','1ばんどうろ','ハナサキタウン','2ばんどうろ','まよいの もり','3ばんどうろ','セセラギシティ','セセラギビーチ','セセラギかいがん','4ばんどうろ','ミライポート','ミライの おか','5ばんどうろ','5ばんどうろ（うみ）','ユノハマシティ','6ばんどうろ','ひびきの どうくつ','タカネシティ','7ばんどうろ','オオアミシティ','8ばんどうろ','ぼうそうむら','とがった いわの やま','カモガワシティ','マウントフジ'];
/* 段：0〜4＝進む順、5＝クリア後（9〜11ばんどうろ・スタジアム・3つの 島・クリア後の 水路） */
function dropTier(area){const a=area||'';if(/^(9|10|11)ばんどうろ|^チャンピオンスタジアム|(おきの しま|かくれす|にしの しま)$/.test(a))return 5;if(/水路$/.test(a))return G.flags.gameClear?5:3;let i=DROP_AREAS.indexOf(a);/* 「ひびきの どうくつ おく」などは、名前の はじめで 見る */if(i<0)i=DROP_AREAS.reduce((b,n,k)=>a.startsWith(n+' ')&&(b<0||n.length>DROP_AREAS[b].length)?k:b,-1);return i<1?0:i<3?1:i<8?2:i<15?3:4;}
function dropReward(tier,random=Math.random){
  const weights=[
    [45,35,15,3,1,0,0,0,1,0],
    [38,30,16,7,4,2,0,0,2.8,.2],
    [32,23,18,10,6,4,2,1,3.5,.5],
    [26,18,17,13,8,6,4,2,5,1],
    [20,14,15,15,10,8,6,4,6,2],
    [15,7,12,16,13,11,8,6,8,4]
  ][tier];
  const keys=['money','copperShard','silverShard','goldShard','copperNugget','silverNugget','goldNugget','maxrevive','candy','rareCard'];
  let v=random()*weights.reduce((a,b)=>a+b,0),i=0;
  for(;i<weights.length-1;i++){if(v<weights[i])break;v-=weights[i];}
  return {kind:keys[i],n:i===0?(1+Math.floor(random()*5))*100*(tier+1)/* 村 100〜500円 … クリア後 600〜3,000円 */:1};
}
function dropRegion(mp,name,area){
  if(mp.interior)return null;
  if(name==='village')return area==='とよっちょむら'?mp.bounds:area==='1ばんどうろ'?[-26,26,-164,-16]:null;
  if(mp.zones){const zn=mp.zones.find(q=>q.area===area);return zn?zn.r:mp.bounds;}
  return mp.bounds;
}
function dropPositionOK(mp,x,z,region){
  if(!region||!inR(region,x,z,-.9)||!walkable(x,z,player)||blockedPt(mp,x,z,.65)||inWaterM(mp,x,z,.7))return false;
  if(mp.triggers.some(t=>inR(t.r,x,z,1.4))||mp.npcs.some(c=>Math.hypot(x-c.grp.position.x,z-c.grp.position.z)<2)||mp.inter.some(o=>Math.hypot(x-o.x,z-o.z)<1.8))return false;
  if(mp.lowPassages.some(r=>inR(r,x,z,1))||mp.deep.some(d=>inA(d.a,x,z,.7))||mp.tall.some(r=>inA(r,x,z,.4)))return false;
  return true;
}
/* 石畳や 道が ない 所（どうくつ・山・ビーチ・島）：主人公の いる 所と 乗り場から、歩いて 行ける 場所だけを しらべて 置く */
const DROP_OPEN=/^(beach|cove|sea5|cave|crag|fuji[12]|kamoRuins|isle[ABC]|sui[ABC])$/;
function dropCells(mp){if(mp.dropC)return mp.dropC;const S=0.6,seen=new Set(),Q=[],out=[],p=player.grp.position,add=(x,z,y)=>{const i=Math.round(x/S),j=Math.round(z/S),k=i*4096+j;if(seen.has(k))return;const X=i*S,Z=j*S;seen.add(k);if(!canStand(X,Z,player,y==null?1e3:y,false))return;const g=groundAt(X,Z);if(y!=null&&Math.abs(g-y)>0.42)return;Q.push([X,Z,g]);};
  [[p.x,p.z],...(mp.docks||[]).map(d=>d.land)].forEach(([x,z])=>{for(const [a,b] of [[0,0],[S,0],[-S,0],[0,S],[0,-S]])add(x+a,z+b,null);});
  for(let h=0;h<Q.length&&h<30000;h++){const [x,z,y]=Q[h];out.push(Q[h]);add(x+S,z,y);add(x-S,z,y);add(x,z+S,y);add(x,z-S,y);}
  return mp.dropC=out;}
function dropOpenOK(mp,x,z,y,region){if(!inR(region,x,z,-.6)||!walkable(x,z,player)||mp.blocks.some(r=>inR(r,x,z,.55))||mp.circles.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r+.55)||inWaterM(mp,x,z,.4)&&solidTop(mp,x,z)<.05)return false;
  for(let i=0;i<8;i++){const a=i*.7854,X=x+Math.cos(a)*.55,Z=z+Math.sin(a)*.55;if(Math.abs(groundAt(X,Z)-y)>.12||isWater(X,Z))return false;}
  if((mp.noDrop||[]).some(a=>inA(a,x,z,.6))||(mp.docks||[]).some(d=>Math.hypot(x-d.land[0],z-d.land[1])<1.5)||mp.ladders.some(l=>inR(l.r,x,z,.8))||(mp.bouncers||[]).some(b=>Math.hypot(x-b.c[0],z-b.c[1])<b.c[2]+.8))return false;
  return !(mp.triggers.some(t=>inR(t.r,x,z,1.4))||mp.npcs.some(c=>Math.hypot(x-c.grp.position.x,z-c.grp.position.z)<1.8)||mp.inter.some(o=>Math.hypot(x-o.x,z-o.z)<1.7)||mp.lowPassages.some(r=>inR(r,x,z,1))||mp.deep.some(d=>inA(d.a,x,z,.5))||mp.tall.some(r=>inA(r,x,z,.3)));}
function clearFieldDrops(mp){
  for(const d of mp.drops||[]){mp.g.remove(d.sprite);d.sprite.material.dispose();mp.inter=mp.inter.filter(o=>o!==d.inter);}
  mp.drops=[];
}
let dropTexture=null;
function getDropTexture(){
  if(dropTexture)return dropTexture;
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
  const glow=g.createRadialGradient(32,32,1,32,32,30);glow.addColorStop(0,'rgba(255,250,215,1)');glow.addColorStop(.25,'rgba(240,150,10,.95)');glow.addColorStop(.6,'rgba(205,95,0,.55)');glow.addColorStop(1,'rgba(190,80,0,0)');/* 白い 砂の 上でも 見える 金色 */g.fillStyle=glow;g.fillRect(0,0,64,64);
  g.fillStyle='#fffbe5';g.beginPath();g.moveTo(32,3);g.lineTo(36,27);g.lineTo(61,32);g.lineTo(36,37);g.lineTo(32,61);g.lineTo(27,37);g.lineTo(3,32);g.lineTo(27,27);g.closePath();g.lineWidth=5;g.lineJoin='round';g.strokeStyle='rgba(190,92,0,.95)';g.stroke();g.fill();
  dropTexture=new THREE.CanvasTexture(c);return dropTexture;
}
function showFieldDrops(mp,records){
  for(const r of records){
    if(r.taken)continue;
    const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:getDropTexture(),transparent:true,depthWrite:false}));sprite.position.set(r.x,groundAt(r.x,r.z)+.16,r.z);sprite.scale.set(.55,.55,1);mp.g.add(sprite);
    const inter={x:r.x,z:r.z,y:groundAt(r.x,r.z),r:1.05,act:async()=>{
      if(r.taken)return;r.taken=true;sprite.visible=false;mp.inter=mp.inter.filter(o=>o!==inter);
      if(r.kind==='money')G.money+=r.n;else G.bag[r.kind]=(G.bag[r.kind]||0)+r.n;
      sfx('get');updHud();await say([r.kind==='money'?r.n.toLocaleString()+'円を 拾った！':ITEMS[r.kind].n+'を 見つけた！']);
    }};
    mp.inter.push(inter);mp.drops.push({sprite,inter,phase:Math.random()*6.28});
  }
}
function dropArea(){return G.mapName==='village'?(player.grp.position.z<-15.2?'1ばんどうろ':'とよっちょむら'):areaName();}
function refreshFieldDrops(area,restore=false){
  const mp=G.map;if(!mp)return;const region=dropRegion(mp,G.mapName,area),key=G.mapName+':'+area;
  clearFieldDrops(mp);if(!region){G.fieldDrops=null;return;}/* 建物に 入っても dropMem は のこす */
  const open=DROP_OPEN.test(G.mapName),okAt=(x,z)=>open?dropOpenOK(mp,x,z,groundAt(x,z),region):dropPositionOK(mp,x,z,region),keep=()=>{if(!G.dropMem||G.dropMem.map!==G.mapName)G.dropMem={map:G.mapName,a:{}};G.dropMem.a[area]=G.fieldDrops.records;};
  /* 同じ マップに いる あいだ（建物の 出入り・となりの 道との 行き来）は 置き直さない。べつの マップへ 行くと 新しくなる */
  const mem=!restore&&G.dropMem&&G.dropMem.map===G.mapName&&G.dropMem.a[area];if(mem){G.fieldDrops={key,records:mem};showFieldDrops(mp,mem.filter(r=>okAt(r.x,r.z)));return;}
  if(restore&&G.fieldDrops?.key===key&&Array.isArray(G.fieldDrops.records)){
    const records=G.fieldDrops.records.filter(r=>Number.isFinite(r.x)&&Number.isFinite(r.z)&&(r.kind==='money'||ITEMS[r.kind])&&Number.isFinite(r.n)&&r.n>0).slice(0,2);
    G.fieldDrops={key,records};keep();showFieldDrops(mp,records.filter(r=>okAt(r.x,r.z)));return;
  }
  const records=[],count=Number(Math.random()<.60)+Number(Math.random()<.30);
  const nearRoad=(x,z)=>{for(let i=0;i<12;i++){const a=i*Math.PI/6;let ok=true;for(let j=1;j<=10;j++){const px=x+Math.cos(a)*j*.5,pz=z+Math.sin(a)*j*.5;if(!inR(region,px,pz)||!walkable(px,pz,player)||blockedPt(mp,px,pz,.35)){ok=false;break;}if(onRoad(mp,px,pz,.15))return true;}if(!ok)continue;}return onRoad(mp,x,z,.15);};
  const inRg=()=>dropCells(mp).filter(c=>inR(region,c[0],c[1]));let cells=open&&count?inRg():null;if(cells&&!cells.length){mp.dropC=null;cells=inRg();}/* はしごや 扉の 先へ 進んだ とき：いまの 場所から しらべ直す */
  if(cells)for(let n=0;n<count&&cells.length;n++)for(let attempt=0;attempt<160;attempt++){const [x,z,y]=cells[Math.random()*cells.length|0];if(!dropOpenOK(mp,x,z,y,region)||records.some(r=>Math.hypot(r.x-x,r.z-z)<4))continue;records.push({x,z,...dropReward(dropTier(area))});break;}
  else for(let n=0;n<count;n++)for(let attempt=0;attempt<100;attempt++){
    const x=rnd(region[0]+1,region[1]-1),z=rnd(region[2]+1,region[3]-1);
    if(!dropPositionOK(mp,x,z,region)||!nearRoad(x,z)||records.some(r=>Math.hypot(r.x-x,r.z-z)<5))continue;
    records.push({x,z,...dropReward(dropTier(area))});break;
  }
  G.fieldDrops={key,records};keep();showFieldDrops(mp,records);
}
function tickFieldDrops(mp,t){for(const d of mp.drops||[]){const k=Math.pow(Math.max(0,Math.sin(t*2.8+d.phase)),6);d.sprite.material.opacity=.25+.75*k;d.sprite.scale.setScalar(.28+.5*k);}}

/* ---------- field ---------- */
const sun=new THREE.DirectionalLight(0xfff4e0,1.25);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:70});sun.shadow.bias=-0.0006;sun.shadow.normalBias=0.02;fieldScene.add(sun,sun.target);
// 影の格子に合わせて太陽を動かす（なめらかに動かすと、歩くたびに道や建物の影のふちがちらつく）
const SUN_OFF=new THREE.Vector3(10,18,8),SUN_L=SUN_OFF.clone().normalize(),SUN_R=new THREE.Vector3(0,1,0).cross(SUN_L).normalize(),SUN_U=SUN_L.clone().cross(SUN_R),SUN_P=new THREE.Vector3();
function sunFollow(c){if(G.map&&G.map.sunFix){G.map.sunFix();return;}/* 展望台：町 ぜんぶに 影 */const sc=sun.shadow.camera,tx=(sc.right-sc.left)/sun.shadow.mapSize.x,q=v=>Math.round(v/tx)*tx;const a=q(c.x*SUN_R.x+c.y*SUN_R.y+c.z*SUN_R.z),b=q(c.x*SUN_U.x+c.y*SUN_U.y+c.z*SUN_U.z),l=c.x*SUN_L.x+c.y*SUN_L.y+c.z*SUN_L.z;
  SUN_P.copy(SUN_R).multiplyScalar(a).addScaledVector(SUN_U,b).addScaledVector(SUN_L,l);sun.target.position.copy(SUN_P);sun.position.copy(SUN_P).add(SUN_OFF);}
const hemi=new THREE.HemisphereLight(0xbfe3ff,0x557733,0.7);fieldScene.add(hemi);
const player=makeHero();player.st.v=[0,0];player.st.jy=0;player.st.vy=0;player.st.sq=1;player.st.cr=1;fieldScene.add(player.grp);
const birds=[];{/* 鳥：からだ・くちばし・尾、2つ折れの つばさ（先が 黒い） */const bd=K=>{K.lathe([[0,-0.20],[0.05,-0.10],[0.062,0.02],[0.05,0.12],[0,0.17]],7,0,0,0,{rx:Math.PI/2,k:'cloth',c:0xf2f0ea,b:0});K.ball(0.044,0,0.022,0.17,{k:'cloth',c:0xf6f4ee});K.lathe([[0.016,0],[0,0.055]],4,0,0.015,0.205,{rx:Math.PI/2,k:'paint',c:0xe09a30,b:0});K.face([[-0.02,0,-0.17],[0.02,0,-0.17],[0.055,0,-0.28],[-0.055,0,-0.28]],K.M,[0,-5,0],pkCol(0xd8d6d0),7.2);K.face([[-0.02,0,-0.17],[0.02,0,-0.17],[0.055,0,-0.28],[-0.055,0,-0.28]],K.M,[0,5,0],pkCol(0xb8b8b8),7.2);},wg=s=>K=>{[[-5,1],[5,0.8]].forEach(([u,k])=>{const c=pkCol(0xf0eee8).map(v=>v*k),d=pkCol(0x4a4c52).map(v=>v*k);K.face([[0,0,0.07],[s*0.17,0.02,0.085],[s*0.16,0.02,-0.055],[0,0,-0.075]],K.M,[0,u,0],c,7.3);K.face([[s*0.17,0.02,0.085],[s*0.33,0.0,0.02],[s*0.30,0.0,-0.05],[s*0.16,0.02,-0.055]],K.M,[0,u,0],c,7.4);K.face([[s*0.33,0,0.02],[s*0.44,-0.015,-0.06],[s*0.30,0,-0.05]],K.M,[0,u,0],d,7.5);});};
for(let i=0;i<6;i++){const g=new THREE.Group();pkPut(g,'bird',bd,0,0,0);const ws=[-1,1].map(s=>{const p=new THREE.Group();pkPut(p,'wing'+s,wg(s),0,0,0);p.position.x=s*0.045;g.add(p);return p;});fieldScene.add(g);birds.push({g,ws,ph:i});}}
async function goMap(name,spawn,noFade){G.mode='trans';if(!noFade)await fade(1);if(G.map&&G.map.leave)G.map.leave();if(G.map){fieldScene.remove(G.map.g);G.map.g.traverse(o=>{if(o.geometry&&o.geometry!==shortBlade&&o.geometry!==tallBlade&&o.geometry!==deepBlade)o.geometry.dispose();});}
G.camAt=null;G.camZoom=1;G.camZ=1;kfDark(0);G.building=name;const mp=BUILD[name]();G.building=null;G.map=mp;G.mapName=name;G.noEnc=false;$('qTimer').style.display='none';if(typeof qSetup==='function'&&!G.fsScene)qSetup(mp,name);if(!mp.interior)try{thRocks(mp);clearSignTrees(mp);}catch(e){console.warn('看板の 木',e);}player.st.y=null;player.st.climb=false;player.st.vy=0;fieldScene.add(mp.g);const sp=mp.spawns[spawn]||Object.values(mp.spawns)[0];player.grp.position.set(sp[0],0,sp[1]);player.grp.rotation.y=sp[2];player.st.v=[0,0];
fieldScene.background=new THREE.Color(mp.sky!=null?mp.sky:mp.interior?0x1a1410:0x9fd8ff);fieldScene.fog=mp.fog?new THREE.Fog(mp.fog[0],mp.fog[1],mp.fog[2]):mp.interior?null:new THREE.Fog(0x9fd8ff,28,60);/* カメラを引く画面（スマホ縦など）では、そのぶん霧も奥へ */if(fieldScene.fog){const fo=(camK-1)*Math.hypot(mp.camOff[1],mp.camOff[2]);fieldScene.fog.near+=fo;fieldScene.fog.far+=fo;}hemi.intensity=mp.light?mp.light[0]:mp.interior?0.55:0.7;sun.color.set(mp.sunC||0xfff4e0);if(hemi.color&&hemi.color.set)hemi.color.set(mp.hemiC||0xbfe3ff);sun.intensity=mp.light?mp.light[1]:mp.interior?0.6:1.25;birds.forEach(b=>b.g.visible=!mp.interior&&!mp.noBirds);if(mp.dressTown)mp.dressTown(()=>{thRocks(mp);clearSignTrees(mp);lookMap(mp);});else lookMap(mp);
G.lastTrig=mp.triggers.map(tr=>inR(tr.r,sp[0],sp[1]));if(!G.restoringDrops&&G.mode!=='title')refreshFieldDrops(dropArea());camT.copy(player.grp.position);bgm(mp.song);updHud();
/* 木の モデルが 読めて いれば 先に 植えて、暗転の あいだに ぜんぶの 準備を すませる（cull.js） */if(!mp.interior&&typeof natureTreePromises!=='undefined'&&natureTreePromises.size)await Promise.race([Promise.all([...natureTreePromises.values()]),new Promise(r=>setTimeout(r,500))]);sunFollow(camT);warmMap();
if(!noFade){await fade(0);}G.mode='field';if(mp.onEnter&&!G.jetIn&&!G.holdEnter)await mp.onEnter();}
const camT=new THREE.Vector3();
function walkable(x,z,self,air){const mp=G.map;if(!(mp.areas||[mp.bounds]).some(b=>x>=b[0]&&x<=b[1]&&z>=b[2]&&z<=b[3])||(mp.walk.length&&!mp.walk.some(w=>inA(w,x,z))))return mp.triggers.some(tr=>inR(tr.r,x,z));if(mp.blocks.some(r=>inR(r,x,z,0.3)))return false;if(mp.circles.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r+0.1))return false;
if(mp.npcs.some(c=>c!==self&&!c.ghost&&Math.hypot(x-c.grp.position.x,z-c.grp.position.z)<0.7))return false;if(self!==player&&Math.hypot(x-player.grp.position.x,z-player.grp.position.z)<0.7)return false;return true;}
const inp={jx:0,jz:0,keys:new Set(),dash:false,crouch:false,jumpQ:0};
function inputVec(){let x=inp.jx,z=inp.jz;const k=inp.keys;if(k.size){const kx=(k.has('r')?1:0)-(k.has('l')?1:0),kz=(k.has('d')?1:0)-(k.has('u')?1:0);if(kx||kz){const l=Math.hypot(kx,kz);x=kx/l;z=kz/l;}}return[x,z];}
function turnTo(c,ang,dt,s){let d=ang-c.grp.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));c.grp.rotation.y+=d*Math.min(1,dt*(s||8));}
let encDist=0;
/* 道の 高さ：丸石の 道 0.08、石畳 0.02、都会の 車道は 一段 低い（city.js） */
function pathY(x,z){const m=G.map;if(!m)return 0;if(m.city){const y=cityY(m.city,x,z);if(y!=null)return y;}const P=m.paths,C=m.paveC;for(let i=0;i<P.length;i++)if(inR(P[i],x,z))return C&&C[i]?0.02:0.08;return 0;}
function groundAt(x,z){const y=pathY(x,z),t=solidTop(G.map,x,z);return t>0?Math.max(y,t):y;}
function isWater(x,z){return inWaterM(G.map,x,z)&&solidTop(G.map,x,z)<0.05;}
function inLowPassage(x,z){return !!G.map?.lowPassages?.some(r=>inR(r,x,z));}
function canStand(x,z,self,y,air){if(self===player&&(!inp.crouch||air)&&inLowPassage(x,z))return false;if(!walkable(x,z,self))return false;const g=groundAt(x,z);if(g>y+0.42)return false;if(!air&&isWater(x,z))return false;return true;}
function toast(t,ms){const e=$('toast');e.textContent=t;e.style.display='block';clearTimeout(e._t);e._t=setTimeout(()=>e.style.display='none',ms||1400);}
function climbPose(c,ph){const r=c.rig;r.armL.rotation.x=-2.7+Math.sin(ph)*0.35;r.armR.rotation.x=-2.7-Math.sin(ph)*0.35;r.legL.rotation.x=-0.4+Math.sin(ph)*0.4;r.legR.rotation.x=-0.4-Math.sin(ph)*0.4;}
// 草むらの押し分け：主人公・連れ歩きの今の位置と、通ったあとの4か所（揺れ戻し）を草のシェーダーへ渡す
const GPUSH={last:null,i:0};
function grassPushTick(t){const P=gUni.gpt.value,p=player.grp.position,v=player.st.v||[0,0],sp=Math.hypot(v[0],v[1]),R=0.9+Math.min(0.35,sp*0.06);gUni.gpon.value=1;P[0].set(p.x,p.z,R,-1);
  if(FOL.g&&FOL.g.visible){const q=FOL.g.position;P[1].set(q.x,q.z,0.6,-1);}else P[1].z=0;
  if(!GPUSH.last||Math.hypot(p.x-GPUSH.last[0],p.z-GPUSH.last[1])>0.45){GPUSH.last=[p.x,p.z];P[2+GPUSH.i].set(p.x,p.z,R*1.1,t);GPUSH.i=(GPUSH.i+1)%4;}}
function fieldUpdate(dt,t){faceTick(player,dt);const c=player,s=c.st,canMove=G.mode==='field'&&!dlg.open,p=c.grp.position;
if(s.y==null){s.y=groundAt(p.x,p.z);s.vy=0;s.safe=[p.x,p.z];s.hop=0;boatInit();}if(!s.boat)boatOff();
const g0=groundAt(p.x,p.z);let grounded=s.y<=g0+0.03&&s.vy<=0;
// はねるキノコ：上に乗ると高く跳ね上がる
if(grounded&&G.map.bouncers&&canMove){const bo=G.map.bouncers.find(b=>Math.hypot(p.x-b.c[0],p.z-b.c[1])<b.c[2]&&Math.abs(s.y-b.top)<0.08);if(bo){s.vy=bo.v||12.5;s.sq=0.66;grounded=false;sfx('bump');if(bo.hit)bo.hit();}}const lad=G.map.ladders.find(l=>inR(l.r,p.x,p.z));
if(inLowPassage(p.x,p.z)){
  if(!inp.crouch||inp.dash){inp.crouch=true;inp.dash=false;refreshPills();}
  inp.jumpQ=0;
}
if(inp.jumpQ>0&&G.map.noJump){inp.jumpQ=0;if(canMove&&grounded&&!(G.map.noJumpT>t)){G.map.noJumpT=t+2.5;toast(G.map.noJump);}}
if(inp.jumpQ>0){inp.jumpQ-=dt;if((grounded||s.climb)&&canMove){if(inp.crouch){inp.crouch=false;refreshPills();}s.vy=7.2;s.climb=false;inp.jumpQ=0;s.sq=0.82;grounded=false;}}
let ix=0,iz=0;const au=s.auto;if(au){au.t+=dt;const dx=au.x-p.x,dz=au.z-p.z,dd=Math.hypot(dx,dz);if(dd<0.12||au.t>5){s.auto=null;au.res();}else{ix=dx/dd*au.s;iz=dz/dd*au.s;}}else if(canMove){[ix,iz]=inputVec();if(G.map.camRot){/* 展望台：カメラが まわる ので、上＝外、左右＝輪に そって */const a=G.map.camRot(p),x=ix,z=iz,c0=Math.cos(a),s0=Math.sin(a);ix=-z*c0-x*s0;iz=-z*s0+x*c0;}}
const mag=Math.min(1,Math.hypot(ix,iz));const ox=p.x,oz=p.z;
if(lad&&!au){const dot=ix*lad.dir[0]+iz*lad.dir[1];if(!s.climb&&grounded&&dot>0.5&&s.y<lad.top-0.3){s.climb=true;if(lad.dir[0]===0)p.x=(lad.r[0]+lad.r[1])/2;else p.z=(lad.r[2]+lad.r[3])/2;}}else s.climb=false;
if(s.jet)jetStep(dt,t,c);else if(s.boat)boatStep(dt,t,c,ix,iz,mag,au);else if(s.hop){animRig(c,dt,t,0,true,false,false);if(c.hero)heroAnim(c,dt,t,0,true,false,false);}else if(s.climb){const dot=ix*lad.dir[0]+iz*lad.dir[1];s.vy=0;s.v=[0,0];s.y+=dot*2.3*dt;turnTo(c,Math.atan2(lad.dir[0],lad.dir[1]),dt,14);
if(s.y>=lad.top){s.y=lad.top;s.climb=false;p.x+=lad.dir[0]*1.0;p.z+=lad.dir[1]*1.0;}else if(dot<0&&s.y<=groundAt(p.x,p.z)){s.y=groundAt(p.x,p.z);s.climb=false;}
s.cph=(s.cph||0)+Math.abs(dot)*dt*8;if(c.hero)heroClimb(c,dt,s.cph);else{animRig(c,dt,t,0,false,false,false);climbPose(c,s.cph);}c.inner.scale.set(1,1,1);}
else{const air=!grounded,cr=inp.crouch&&!au;const bs=au?3.4:(cr?1.5:(inp.dash?6.2:3.4)),sp=bs*mag,tx=mag>0?ix/Math.hypot(ix,iz)*sp:0,tz=mag>0?iz/Math.hypot(ix,iz)*sp:0;
const a=Math.min(1,dt*(air?(mag>0?5:2):(mag>0?14:18)));s.v[0]+=(tx-s.v[0])*a;s.v[1]+=(tz-s.v[1])*a;
let nx=p.x+s.v[0]*dt,nz=p.z+s.v[1]*dt;const ok=(x,z)=>canStand(x,z,c,s.y,air);
if(ok(nx,nz)){p.x=nx;p.z=nz;}else if(ok(nx,p.z)){p.x=nx;s.v[1]*=0.5;}else if(ok(p.x,nz)){p.z=nz;s.v[0]*=0.5;}else{s.v[0]=s.v[1]=0;}
const g=groundAt(p.x,p.z);
if(grounded&&g<=s.y+0.43&&g>=s.y-0.45){s.y+=(g-s.y)*Math.min(1,dt*22);s.vy=0;}
else{s.vy-=20*dt;s.y+=s.vy*dt;if(s.y<=g){if(s.vy<-7)s.sq=0.72;else if(s.vy<-2)s.sq=0.84;s.y=g;s.vy=0;if(isWater(p.x,p.z)){sfx('bump');toast('ザブン！ 水に落ちてしまった……');p.x=s.safe[0];p.z=s.safe[1];s.y=groundAt(p.x,p.z);s.v=[0,0];}}}
const onG=s.y<=g+0.03;if(onG&&!isWater(p.x,p.z))s.safe=[p.x,p.z];
s.sq+=(1-s.sq)*Math.min(1,dt*10);s.cr+=((cr&&onG?0.7:1)-s.cr)*Math.min(1,dt*12);if(c.hero)c.inner.scale.set(1+(1-s.sq)*0.12,1-(1-s.sq)*0.2,1+(1-s.sq)*0.12);/* 新しい主人公は膝の沈み込みで着地を見せるので、つぶれは控えめ */else c.inner.scale.set(1+(1-s.sq)*0.5+(1-s.cr)*0.2,s.sq*s.cr+(!onG?Math.max(0,s.vy)*0.012:0),1+(1-s.sq)*0.5+(1-s.cr)*0.2);
const spd=Math.hypot(s.v[0],s.v[1]);if(mag>0.05){s.faceT=null;turnTo(c,Math.atan2(ix,iz),dt,16);}else if(s.faceT!=null)turnTo(c,s.faceT,dt,9);
if(c.hero)heroAnim(c,dt,t,spd,!onG,cr,inp.dash&&!au);else animRig(c,dt,t,spd,!onG,cr,inp.dash&&!au);
if(G.mode==='field'&&!dlg.open&&onG&&G.party){const moved=Math.hypot(p.x-ox,p.z-oz);if(moved>0)quietWalk(moved);const deep=G.map.deep.some(d=>inA(d.a,p.x,p.z)&&Math.abs(s.y-d.y)<0.35);const tall=!onRoad(G.map,p.x,p.z,0.1)&&(deep||(s.y<0.3&&G.map.tall.some(r=>inA(r,p.x,p.z))));
if(tall&&moved>0){encDist+=moved;if(encDist>0.55){encDist=0;const rate=(deep?0.16:0.13)*(inp.crouch?0.5:1);if(Math.random()<rate)wildEncounter(deep);}}else if(moved>0&&G.map.waterEnc){const w=G.map.waterEnc.find(q=>inR(q.r,p.x,p.z));if(w){encDist+=moved;if(encDist>0.55){encDist=0;if(Math.random()<w.rate*(inp.crouch?0.5:1))waterEncounter(w);}}}}}
p.y=s.y;if(JET.pf.length)jetSmokeTick(dt);
G.map.npcs.forEach(n=>npcUpdate(n,dt,t));tickFieldDrops(G.map,t);if(G.map.update)G.map.update(dt,t);if(G.map.ticks)G.map.ticks.forEach(f=>f(dt,t));
if(G.mode==='field'&&!dlg.open){G.map.triggers.forEach((tr,i)=>{const now=inR(tr.r,p.x,p.z);if(now&&!G.lastTrig[i]){G.lastTrig[i]=true;tr.go();}else if(!now)G.lastTrig[i]=false;});}
const ca=G.camAt,v=s.v,off=G.map.camFn&&!ca?G.map.camFn(p):G.map.camOff;/* camFn：場所で カメラの 引きが 変わる マップ（スタジアム） */camT.lerp(ca?new THREE.Vector3(ca[0],ca[1],ca[2]):new THREE.Vector3(p.x+v[0]*0.25,s.y*0.75,p.z+v[1]*0.25),Math.min(1,dt*(ca?2.6:4)));/* camAt：イベント中に 見せたい 場所、camZoom：寄り引き、shakeT：画面の ゆれ */G.camZ=(G.camZ||1)+((G.camZoom||1)-(G.camZ||1))*Math.min(1,dt*2.6);const cz=camK*G.camZ;
cam.position.set(camT.x+off[0],camT.y+off[1]*cz,camT.z+off[2]*cz);if(G.shakeT>0){G.shakeT-=dt;const k=Math.min(1,G.shakeT*2)*0.16;cam.position.x+=(Math.random()-0.5)*k;cam.position.y+=(Math.random()-0.5)*k;}cam.lookAt(camT.x,camT.y+0.8+(off[3]||0),camT.z);if(G.map.cam)G.map.cam(dt,p,t);
sunFollow(camT);
birds.forEach(b=>{const a=t*0.12+b.ph*0.06;b.g.position.set(camT.x+Math.cos(a)*14+(b.ph%3-1)*1.3,8+Math.sin(t*0.8+b.ph)*0.4,camT.z-6+Math.sin(a)*10+Math.floor(b.ph/3)*1.2);/* 鳥はカメラの真下を横切らないよう、少し奥（北）を回る */b.g.rotation.y=Math.atan2(-Math.sin(a)*14,Math.cos(a)*10);const f=Math.sin(t*9+b.ph*2)*0.6;b.ws[0].rotation.z=-f;b.ws[1].rotation.z=f;});
G.map.inter.forEach(o=>{});if(G.mapName==='elder')Object.values(G.map.starters).forEach((m,i)=>idleMon(m,t,i));if(G.map.mons)G.map.mons.forEach((m,i)=>idleMon(m,t,i));}
function faceAngle(c,v){return Math.atan2(v.x-c.grp.position.x,v.z-c.grp.position.z);}
function lookAt(c,o){c.st.faceT=faceAngle(c,o.grp.position);}
function walkTo(c,x,z,spd){return new Promise(res=>{c.st.goto={x,z,res,spd:spd||2,t:0};});}
function walkPlayer(x,z,s){return new Promise(res=>{player.st.auto={x,z,res,s:s||0.62,t:0};});}
function npcUpdate(n,dt,t){faceTick(n,dt);const op=n.grp.position.clone(),g=n.st.goto,pp=player.grp.position;
if(g){g.t+=dt;const dx=g.x-n.grp.position.x,dz=g.z-n.grp.position.z,dd=Math.hypot(dx,dz),st=g.spd*dt;turnTo(n,Math.atan2(dx,dz),dt,10);if(dd<=st||g.t>6){n.grp.position.x=g.x;n.grp.position.z=g.z;n.st.goto=null;g.res();}else{n.grp.position.x+=dx/dd*st;n.grp.position.z+=dz/dd*st;}}
else if(n.talking&&n.style!=='glance')turnTo(n,faceAngle(n,pp),dt,8);
else if(!n.talking&&n.behave)n.behave(n,dt,t);
else if(!n.talking&&n.st.faceT!=null)turnTo(n,n.st.faceT,dt,6);
const ms=Math.hypot(n.grp.position.x-op.x,n.grp.position.z-op.z)/Math.max(dt,0.001);animRig(n,dt,t,ms,false,false,false);
let hy=0;if(n.talking&&!g){let d=faceAngle(n,pp)-n.grp.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));hy=Math.max(-1.1,Math.min(1.1,d));}/* 近くに 来た 主人公を 見る */if(!n.talking&&!g&&n.mob&&!n.cook&&ms<0.1){const dx=pp.x-n.grp.position.x,dz=pp.z-n.grp.position.z;if(dx*dx+dz*dz<9){let d=Math.atan2(dx,dz)-n.grp.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)<1.5)hy=Math.max(-0.8,Math.min(0.8,d));}}
n.rig.head.rotation.y+=(hy-n.rig.head.rotation.y)*Math.min(1,dt*6);
if(n.cook&&!g&&!(n.talking&&n.style!=='glance')&&ms<0.2){const r=n.rig;r.armR.rotation.x=-1.25+Math.sin(t*7)*0.18;r.armR.rotation.z=0.3+Math.cos(t*7)*0.18;r.armL.rotation.x=-0.9;r.armL.rotation.z=-0.25;if(!n.talking)r.head.rotation.x=0.2;}
n.grp.position.y=groundAt(n.grp.position.x,n.grp.position.z);}
function pressA(){if(dlg.open){dlgNext();return;}if(G.mode!=='field')return;const p=player.grp.position,ry=player.grp.rotation.y,fx=p.x+Math.sin(ry)*0.95,fz=p.z+Math.cos(ry)*0.95;
let best=null,bd=1.15;G.map.npcs.forEach(c=>{const d=Math.hypot(fx-c.grp.position.x,fz-c.grp.position.z);if(d-(c.boatRide?1.0:0)<bd){bd=d-(c.boatRide?1.0:0);best=c;}});
if(best){best.talking=true;lookAt(player,best);const done=()=>{best.talking=false;};if(best.onTalk)best.onTalk(best).then(done);else say(best.lines).then(done);return;}
const it=(player.st.boat&&G.map.inter.find(o=>o.boat&&Math.hypot(p.x-o.fx,p.z-o.fz)<1.9))/* ボートからは、向きに かかわらず 近くの 乗り場へ 上がれる */||G.map.inter.find(o=>Math.hypot(fx-o.x,fz-o.z)<o.r&&(o.y==null||Math.abs((player.st.y||0)-o.y)<1.1));if(it){player.st.faceT=Math.atan2(it.x-p.x,(it.fz!=null?it.fz:it.z)-p.z);it.act();return;}}
