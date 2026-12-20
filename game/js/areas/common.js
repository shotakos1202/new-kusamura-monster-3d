// areas/common：どの町でも使う建物の中（かいふくセンター・どうぐや・かんたんな民家）
function buildCenterFor(o){const mp=newMap();interiorRoom(mp,o.wall||0xf0f6ff);const g=mp.g;mp.area=o.area;
  mk(BX(5.2,1.0,0.8),M(0xf0e8e0),0,0.5,-2.0,g);mk(BX(5.4,0.08,1.0),M(0x3a8ad8),0,1.04,-2.0,g);mp.blocks.push([-2.8,2.8,-4.3,-1.5]);
  {const mc=new THREE.Group();mk(BX(1.4,0.9,0.6),M(0xe8e8f0),0,0.45,0,mc);for(let i=0;i<6;i++)mk(SP(0.12,8,6),M(i%2?0x3a8ad8:0xffffff),-0.45+(i%3)*0.45,0.98,-0.12+Math.floor(i/3)*0.24,mc);mk(BX(1.0,0.5,0.05),M(0x5ac8fa,{emissive:0x2a8ad8,emissiveIntensity:0.7}),0,1.35,-0.28,mc);mc.position.set(-1.6,0,-3.6);g.add(mc);}
  const nurse=addNPC(mp,{model:'mob_nurse',style:'bun',hair:0x5a9ae0,top:0xffffff,topD:0xe0e8f8,dress:true,apron:0xcfe4ff,pants:0xffd2a8,boot:0xffffff},0,-2.9,0,null,(c,dt)=>turnTo(c,0,dt,3));
  nurse.onTalk=async()=>{const N='センターの お姉さん';await say(['こんにちは！ かいふくセンターへ ようこそ。','モンスターを 元気に しますか？'],N);const i=await choose(['回復する','やめておく']);
    if(i!==0){await say(['またの ご来店を お待ちしています。'],N);return;}await say(['では、モンスターを お預かりしますね。'],N);await healAll({map:o.key,spawn:'nurse'});await say(['お待たせしました！','モンスターは みんな 元気に なりましたよ。'],N);};
  mp.inter.push({x:0,z:-1.1,fz:-1.5,r:1.2,act:()=>nurse.onTalk()});
  {const pc=new THREE.Group();mk(BX(0.9,0.78,0.6),M(0xd8d8e0),0,0.39,0,pc);mk(BX(0.62,0.42,0.06),M(0x2a2e36),0,1.12,-0.18,pc);mk(BX(0.54,0.34,0.02),M(0x5ac8fa,{emissive:0x2a8ad8,emissiveIntensity:0.8}),0,1.12,-0.145,pc);pc.position.set(4.1,0,-1.6);pc.rotation.y=-Math.PI/2;g.add(pc);mp.blocks.push([3.6,4.6,-2.2,-1]);
    mp.inter.push({x:3.4,z:-1.6,r:1.3,act:async()=>{sfx('sel');await say(['パソコンを つけた。','モンスターの ボックスに つなぎます……']);openBox();}});}
  {const so=new THREE.Group();mk(BX(2.4,0.45,0.9),M(0x5a9ad8),0,0.22,0,so);mk(BX(2.4,0.6,0.25),M(0x4a8ac8),0,0.6,-0.35,so);so.position.set(-3.4,0,1.2);so.rotation.y=Math.PI/2;g.add(so);mp.blocks.push([-4.6,-2.9,-0.1,2.5]);}
  addNPC(mp,{style:'short',hair:0x3a2a1a,top:0x4a9a5a,topD:0x2a7a3a,pants:0x3b3b5c},2.6,1.6,Math.PI/2,o.lines||['メニューの マップで、いままで 行った 場所が 見られるよ。']);
  mp.triggers.push({r:[-1,1,3.55,5],go:()=>goMap(o.back,o.sp)});mp.spawns={door:[0,2.9,Math.PI],nurse:[0,-0.8,Math.PI]};mp.camOff=[0,8,8];mp.song='inside';return mp;}
function buildShopFor(o){const mp=newMap();interiorRoom(mp,o.wall||0xeefaf6);const g=mp.g;mp.area=o.area;
  mk(BX(3.4,1.0,0.8),M(0x8a5a32),-2.2,0.5,-2.2,g);mk(BX(3.6,0.08,1.0),M(0x3ab0a0),-2.2,1.04,-2.2,g);mp.blocks.push([-4.4,-0.3,-4.3,-1.7]);
  [[1.2,-3.7],[3.4,-3.7]].forEach(([x,z])=>{const sh=new THREE.Group();mk(BX(1.9,2.2,0.6),M(0x8a5a32),0,1.1,0,sh);[0.5,1.2,1.9].forEach(y=>mk(BX(1.8,0.06,0.55),M(0x6b4422),0,y,0.02,sh));for(let i=0;i<6;i++)mk(i%2?SP(0.13,8,6):BX(0.22,0.3,0.22),M([0xd23a3a,0x2f6fd1,0x6cc04a,0xe6b84a,0xffffff,0x3ab0a0][i]),-0.6+(i%3)*0.6,0.68+Math.floor(i/3)*0.7,0.05,sh);sh.position.set(x,0,z);g.add(sh);mp.blocks.push([x-1,x+1,-4.3,-3.2]);});
  const clerk=addNPC(mp,{style:'short',hair:0x2a2a2a,top:0x3ab0a0,topD:0x2a9080,apron:0xffffff,pants:0x3b3b5c},-2.2,-3.1,0,null,(c,dt)=>turnTo(c,0,dt,3));
  clerk.onTalk=async()=>{await say(['いらっしゃいませ！ なにを お探しですか？'],'どうぐやの 店員');openShop('town');};
  mp.inter.push({x:-2.2,z:-1.2,fz:-1.7,r:1.2,act:()=>clerk.onTalk()});
  addNPC(mp,{style:'bun',hair:0x8a4a2a,top:0x5ab0ff,topD:0x3a90df,dress:true,pants:0xffd2a8},2.4,0.6,-Math.PI/2,o.lines2||['バッジが 増えると、ここの 品ぞろえも 増えるわ。']);
  mp.triggers.push({r:[-1,1,3.55,5],go:()=>goMap(o.back,o.sp)});mp.spawns={door:[0,2.9,Math.PI]};mp.camOff=[0,8,8];mp.song='inside';return mp;}

/* ---------- かんたんな民家（家具と住人の会話だけ。サブイベントはあとで） ---------- */
function buildSimpleHouse(o){const mp=hmRoom({wall:o.wall||0xf6ead0,back:o.back,sp:o.sp,area:o.area});
  hmTable(mp,-1.8,-1.4,true);hmShelf(mp,3.3,-3.7,true);if(o.kitchen)hmKitchen(mp,-2.9,-3.75);hmPlant(mp,4.1,2.9);hmRug(mp,1.6,1.2,1.4,o.rug||0xd08a3a);
  (o.people||[]).forEach((q,i)=>{const c=addNPC(mp,q.look,q.x!=null?q.x:[1.9,-2.6][i%2],q.z!=null?q.z:[-1.2,1.2][i%2],q.ry!=null?q.ry:[0,Math.PI/2][i%2],q.talk?null:q.lines,q.ry!=null?null:(c,dt)=>turnTo(c,[0,Math.PI/2][i%2],dt,3));if(q.talk)c.onTalk=q.talk;});
  return mp;}
