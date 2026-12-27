// areas/common：どの町でも使う建物の中（かいふくセンター・どうぐや・かんたんな民家）
function buildCenterFor(o){const mp=newMap();interiorRoom(mp,o.wall||0xf0f6ff);const g=mp.g;mp.area=o.area;
  rmCounter(mp,0,-2.0,5.2,0x3a8ad8);mp.blocks.push([-2.8,2.8,-4.3,-1.5]);
  rmHealer(mp,-1.6,-3.6,0x3a8ad8);
  const nurse=addNPC(mp,{model:'mob_nurse',style:'bun',hair:0x5a9ae0,top:0xffffff,topD:0xe0e8f8,dress:true,apron:0xcfe4ff,pants:0xffd2a8,boot:0xffffff},0,-2.9,0,null,(c,dt)=>turnTo(c,0,dt,3));
  nurse.onTalk=async()=>{const N='センターの お姉さん';await say(['こんにちは！ かいふくセンターへ ようこそ。','モンスターを 元気に しますか？'],N);const i=await choose(['回復する','やめておく']);
    if(i!==0){await say(['またの ご来店を お待ちしています。'],N);return;}await say(['では、モンスターを お預かりしますね。'],N);await healAll({map:o.key,spawn:'nurse'});await say(['お待たせしました！','モンスターは みんな 元気に なりましたよ。'],N);};
  mp.inter.push({x:0,z:-1.1,fz:-1.5,r:1.2,act:()=>nurse.onTalk()});
  {rmPC(mp,4.1,-1.6,-Math.PI/2);mp.blocks.push([3.6,4.6,-2.2,-1]);
    mp.inter.push({x:3.4,z:-1.6,r:1.3,act:async()=>{sfx('sel');await say(['パソコンを つけた。','モンスターの ボックスに つなぎます……']);openBox();}});}
  {rmPut(mp,'sofaC',K=>RK.sofa(K,2.4,0x5a9ad8),-3.4,1.2,Math.PI/2);hmPlant(mp,-4.1,-1.6,0x5a86a8);hmPlant(mp,4.1,3.0,0x5a86a8);hmRug(mp,0,1.2,1.5,0x5a9ad8);mp.blocks.push([-4.6,-2.9,-0.1,2.5]);}
  addNPC(mp,{style:'short',hair:0x3a2a1a,top:0x4a9a5a,topD:0x2a7a3a,pants:0x3b3b5c},2.6,1.6,Math.PI/2,o.lines||['メニューの マップで、いままで 行った 場所が 見られるよ。']);
  mp.triggers.push({r:[-1,1,3.55,5],go:()=>goMap(o.back,o.sp)});mp.spawns={door:[0,2.9,Math.PI],nurse:[0,-0.8,Math.PI]};mp.camOff=[0,8,8];mp.song='center';return mp;}
function buildShopFor(o){const mp=newMap();interiorRoom(mp,o.wall||0xeefaf6);const g=mp.g;mp.area=o.area;mp.shopIn=o.back;
  rmCounter(mp,-2.2,-2.2,3.4,0x3ab0a0,1);mp.blocks.push([-4.4,-0.3,-4.3,-1.7]);
  rmGoods(mp,1.2,-3.7,0);rmGoods(mp,3.4,-3.7,1);hmPlant(mp,4.1,3.0,0x3a8a7a);hmRug(mp,1.2,0.9,1.5,0x3ab0a0);pkPut(g,'p_crates',PROP.crates.f,-3.7,0,1.6,0.2);mp.blocks.push([-4.4,-3.0,1.1,2.1]);pkPut(g,'p_veg',PROP.veg.f,-3.7,0,2.8,0.1);mp.blocks.push([-4.4,-3.1,2.4,3.2]);
  const clerk=addNPC(mp,{style:'short',hair:0x2a2a2a,top:0x3ab0a0,topD:0x2a9080,apron:0xffffff,pants:0x3b3b5c},-2.2,-3.1,0,null,(c,dt)=>turnTo(c,0,dt,3));
  clerk.onTalk=async()=>{if(o.talk&&await o.talk())return;await say(['いらっしゃいませ！ なにを お探しですか？'],'どうぐやの 店員');openShop('town');};
  mp.inter.push({x:-2.2,z:-1.2,fz:-1.7,r:1.2,act:()=>clerk.onTalk()});
  addNPC(mp,{style:'bun',hair:0x8a4a2a,top:0x5ab0ff,topD:0x3a90df,dress:true,pants:0xffd2a8},2.4,0.6,-Math.PI/2,o.lines2||['バッジが 増えると、ここの 品ぞろえも 増えるわ。']);
  mp.triggers.push({r:[-1,1,3.55,5],go:()=>goMap(o.back,o.sp)});mp.spawns={door:[0,2.9,Math.PI]};mp.camOff=[0,8,8];mp.song='shop';return mp;}

/* ---------- かんたんな民家（家具と住人の会話だけ。サブイベントはあとで） ---------- */
function buildSimpleHouse(o){const mp=hmRoom({wall:o.wall||0xf6ead0,back:o.back,sp:o.sp,area:o.area});
  hmTable(mp,-1.8,-1.4,true);hmShelf(mp,3.3,-3.7,true);if(o.kitchen)hmKitchen(mp,-2.9,-3.75);hmPlant(mp,4.1,2.9);hmRug(mp,1.6,1.2,1.4,o.rug||0xd08a3a);
  (o.people||[]).forEach((q,i)=>{const c=addNPC(mp,q.look,q.x!=null?q.x:[1.9,-2.6][i%2],q.z!=null?q.z:[-1.2,1.2][i%2],q.ry!=null?q.ry:[0,Math.PI/2][i%2],q.talk?null:q.lines,q.ry!=null?null:(c,dt)=>turnTo(c,[0,Math.PI/2][i%2],dt,3));if(q.talk)c.onTalk=q.talk;});
  return mp;}
