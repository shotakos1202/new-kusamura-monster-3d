// areas/homes：町の民家の中（サブイベント・交換・言い伝え）
// 決まり：町の建物は基本的にすべて入れる（入れないのは一部のランドマークだけ）。民家には必ず何かひとつ（イベント・道具・交換・言い伝え）を入れる。
// 部屋は interiorRoom（9×7m、入口は南）。出口は o.back のマップの o.sp に戻る。

/* ---------- 家具 ---------- */
function hmBed(mp,x,z,col,ry){const b=new THREE.Group();mk(BX(1.4,0.45,2.2),M(0x8a5a32),0,0.22,0,b);mk(BX(1.3,0.2,2.0),M(0xffffff),0,0.55,0,b);mk(BX(1.32,0.14,1.3),M(col||0x4a7ad8),0,0.66,0.3,b);mk(BX(0.8,0.16,0.4),M(0xfff4e0),0,0.7,-0.75,b);mk(BX(1.4,0.9,0.15),M(0x8a5a32),0,0.45,-1.05,b);
  b.position.set(x,0,z);b.rotation.y=ry||0;mp.g.add(b);const ns=Math.abs(Math.sin(ry||0))>0.5;mp.blocks.push(ns?[x-1.2,x+1.2,z-0.8,z+0.8]:[x-0.8,x+0.8,z-1.2,z+1.2]);return b;}
function hmTable(mp,x,z,round){const t=new THREE.Group();if(round){mk(CY(0.8,0.8,0.08,12),M(0xa8743f),0,0.8,0,t);mk(CY(0.1,0.16,0.8,6),M(0x7a5232),0,0.4,0,t);}else{mk(BX(1.6,0.08,1.0),M(0xa8743f),0,0.8,0,t);[[-0.7,-0.4],[0.7,-0.4],[-0.7,0.4],[0.7,0.4]].forEach(([a,b])=>mk(BX(0.08,0.8,0.08),M(0x7a5232),a,0.4,b,t));}
  mk(CY(0.1,0.08,0.16,8),M(0xffffff),0.25,0.92,0.1,t);t.position.set(x,0,z);mp.g.add(t);mp.blocks.push([x-0.9,x+0.9,z-0.6,z+0.6]);return t;}
function hmShelf(mp,x,z,books){const s=new THREE.Group(),wd=M(0x8a5a32);mk(BX(1.8,2.2,0.08),wd,0,1.1,-0.26,s);[-0.86,0.86].forEach(sx=>mk(BX(0.08,2.2,0.6),wd,sx,1.1,0,s));mk(BX(1.8,0.08,0.6),wd,0,2.16,0,s);[0.08,0.5,1.2,1.9].forEach(y=>{mk(BX(1.64,0.06,0.5),M(0x6b4422),0,y,0.02,s);if(books&&y<1.5)for(let i=0;i<6;i++)mk(BX(0.2,0.42,0.4),M([0x8a2a2a,0x2a4a8a,0x3a6a2a,0x8a6a2a,0x6a3a8a,0x2a7a7a][i]),-0.6+i*0.24,y+0.24,0.05,s,false);});
  s.position.set(x,0,z);mp.g.add(s);mp.blocks.push([x-1,x+1,z-0.5,z+0.5]);return s;}
function hmPlant(mp,x,z,pot){const p=new THREE.Group();mk(CY(0.3,0.22,0.5,8),M(pot||0xc87a4a),0,0.25,0,p);mk(new THREE.IcosahedronGeometry(0.5,0),M(0x3f9e44),0,0.9,0,p);p.position.set(x,0,z);mp.g.add(p);mp.circles.push([x,z,0.45]);return p;}
function hmKitchen(mp,x,z){const k=new THREE.Group();mk(BX(2.4,0.95,0.7),M(0xe8e0d0),0,0.47,0,k);mk(BX(2.5,0.08,0.8),M(0x9a958a),0,0.98,0,k);mk(CY(0.18,0.15,0.22,10),M(0x555a60,{metalness:0.6}),-0.5,1.12,0,k);k.position.set(x,0,z);mp.g.add(k);mp.blocks.push([x-1.3,x+1.3,z-0.5,z+0.5]);return k;}
function hmRug(mp,x,z,r,col){mk(CY(r,r,0.03,20),M(col,{flatShading:false}),x,0.02,z,mp.g,false);}
function hmSofa(mp,x,z,ry,col){const s=new THREE.Group();mk(BX(2.2,0.45,0.9),M(col),0,0.22,0,s);mk(BX(2.2,0.6,0.25),M(col,{emissive:0x000000}),0,0.6,-0.35,s);s.position.set(x,0,z);s.rotation.y=ry||0;mp.g.add(s);const ns=Math.abs(Math.sin(ry||0))>0.5;mp.blocks.push(ns?[x-0.55,x+0.55,z-1.2,z+1.2]:[x-1.2,x+1.2,z-0.55,z+0.55]);return s;}
function hmPots(mp,x,z,cols){const g=new THREE.Group();for(let i=0;i<5;i++){const px=-0.8+i*0.4;mk(CY(0.15,0.11,0.26,8),M(0xc87a4a),px,0.93,0,g);mk(SP(0.14,8,6),M(cols[i%cols.length],{flatShading:false}),px,1.16,0,g,false);}mk(BX(2,0.8,0.5),M(0x9a7a52),0,0.4,0,g);g.position.set(x,0,z);mp.g.add(g);mp.blocks.push([x-1.05,x+1.05,z-0.35,z+0.35]);return g;}
function hmZzz(mp,x,y,z){const zs=[0,1,2].map(i=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#fff';g.font='bold 48px sans-serif';g.fillText('Z',12,50);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));s.scale.setScalar(0.3);mp.g.add(s);return s;});
  const prev=mp.update;mp.update=(dt,t)=>{if(prev)prev(dt,t);zs.forEach((s,i)=>{const k=(t*0.35+i/3)%1;s.position.set(x+k*0.5,y+k*0.9,z);s.material.opacity=Math.sin(k*Math.PI);s.scale.setScalar(0.18+k*0.22);});};}
function hmRoom(o){const mp=newMap();interiorRoom(mp,o.wall||0xf6ead0);mp.area=o.area||'ハナサキタウン';
  mp.triggers.push({r:[-1,1,3.55,5],go:()=>goMap(o.back,o.sp),to:o.back,sp:o.sp});mp.spawns={door:[0,2.9,Math.PI]};mp.camOff=[0,8,8];mp.song='inside';return mp;}
function hmGive(k,n){G.bag[k]=(G.bag[k]||0)+n;sfx('get');return say([ITEMS[k].n+'を '+n+'個 もらった！']);}

/* ---------- 交換（ニックネーム付き・経験値1.5倍） ---------- */
async function npcTrade(o){const F=G.flags;F.trades=F.trades||{};const N=o.N;
  if(F.trades[o.key]){await say(o.after,N);return;}
  await say(o.ask,N);if(await choose(['交換する','やめておく'])!==0){await say(o.decline,N);return;}
  const idx=G.team.map((m,j)=>m.id===o.want?j:-1).filter(j=>j>=0);if(!idx.length){await say(o.none,N);return;}
  let j=idx[0];if(idx.length>1){await say(['どの '+MON[o.want].n+'と 交換する？']);const c=await choose(idx.map(k=>mName(G.team[k])+'　Lv'+G.team[k].lv).concat(['やめる']));if(c>=idx.length){await say(o.decline,N);return;}j=idx[c];}
  const old=G.team[j],nw=newMon(o.give,Math.max(o.lv||5,old.lv));nw.nick=o.nick;nw.ot='trade';nw.fr=40;
  G.mode='trans';await fade(1);G.team[j]=nw;dexCaught(o.give);F.trades[o.key]=1;sfx('get');await wait(500);if(typeof folSync==='function')folSync();updHud();await fade(0);
  await say([mName(old)+'と '+MON[o.give].n+'の「'+o.nick+'」を 交換した！','交換で来た モンスターは、もらえる 経験値が 多めだ。']);await say(o.thanks,N);G.mode='field';}

/* ---------- 1. 笑い声の家（交換の家） ---------- */
function buildHsLaugh(){const mp=hmRoom({wall:0xfff1dc,back:'hanasaki',sp:'laugh'});
  hmTable(mp,-1.8,-1.4,true);hmShelf(mp,3.3,-3.7,true);hmKitchen(mp,-2.9,-3.75);hmPlant(mp,4.1,2.9);hmRug(mp,1.6,1.2,1.4,0xe09a3a);
  const boy=addNPC(mp,{model:'mob_boy',style:'spiky',hair:0x3a2414,top:0x4ab0e0,topD:0x2a90c0,scale:0.8},1.9,-1.2,0,null,(c,dt)=>turnTo(c,0,dt,3));
  boy.onTalk=()=>npcTrade({key:'hsGorota',N:'男の子',want:'piyotto',give:'koroishi',nick:'ゴロタ',
    ask:['ねえねえ、ピヨットって 持ってない？','ぼく、空を飛ぶ モンスターに あこがれてるんだ！','ぼくの コロイシの「ゴロタ」と 交換しない？'],
    none:['ピヨットは 1ばんどうろの 草むらに いるよ！','つかまえたら また 来てね！'],decline:['そっかあ……。気が変わったら 言ってね。'],
    thanks:['やったー！ ピヨット、よろしくね！','ゴロタは がんばりやさんだから、大事に してあげてね！'],
    after:['ピヨットと 毎日 かけっこ してるんだ！','ゴロタは 元気？']});
  addNPC(mp,{model:'mob_girl',style:'bun',hair:0x3a2414,top:0x7a5ad0,topD:0x5a3ab0,dress:true,pants:0xffd2a8,scale:0.72},-0.4,0.6,Math.PI*0.7,['おにいちゃん、モンスター 交換するの すきなの。','この町の人は みんな、交換が すきなんだって。'],(c,dt,t)=>{c.grp.rotation.y=Math.PI*0.7+Math.sin(t*1.3)*0.5;});
  addNPC(mp,{style:'short',hair:0x3a2414,top:0xd8a040,topD:0xb88020,pants:0x3b3b5c},-3.4,0.8,Math.PI/2,['子どもたちが にぎやかで、毎日 笑い声が たえないよ。','モンスターを 交換すると、そのモンスターは 新しい 仲間から いろんなことを 学ぶ。','だから、早く 強く なるんだ。']);
  return mp;}

/* ---------- 2. 花屋の家（花の水やり・交換） ---------- */
function buildHsFlower(){const mp=hmRoom({wall:0xf4ecf8,back:'hanasaki',sp:'flower'});
  hmPots(mp,-2.6,-3.6,[0xff6a8a,0xffd84a,0xffffff,0xc89aff]);hmPots(mp,2.6,-3.6,[0xff9a3a,0xff6a8a,0xffffff]);hmTable(mp,-2.4,0.4);hmPlant(mp,4.1,2.9,0xb07ac0);hmPlant(mp,-4.1,2.9,0xb07ac0);hmRug(mp,1.8,0.8,1.2,0xc89aff);
  const F=G.flags,N='花屋さん';
  const fl=addNPC(mp,{model:'mob_staff',style:'bun',hair:0x8a4a2a,top:0xe86a8a,topD:0xc85070,dress:true,apron:0xffffff,pants:0xffd2a8},-0.4,-2.4,0,null,(c,dt)=>turnTo(c,0,dt,3));
  fl.onTalk=async()=>{
    if(F.fwDone){await say(['町の 花たち、とっても 元気よ。','また 花壇が しおれたら、お願いね。'],N);return;}
    if(!F.fwQ){await say(['いらっしゃい。ここは 花屋の家よ。','……実はね、町の 花壇の 花が しおれちゃって 困ってるの。','水を あげたくても、腰を いためてしまって……','みずタイプの モンスターが いたら、町の 花壇 6か所に 水を まいて くれないかしら？'],N);
      if(await choose(['引き受ける','あとにする'])!==0){await say(['そう……。手が空いたら お願いね。'],N);return;}F.fwQ=1;F.fw=0;sfx('sel');await say(['ありがとう！','花壇は 広場の まわりに 4か所、町の 入口の 近くに 2か所 あるわ。','花壇を 調べると、みずタイプの 子が 水を まいて くれるはずよ。'],N);return;}
    const n=[0,1,2,3,4,5].filter(i=>F.fw&(1<<i)).length;
    if(n<6){await say(['水やりは '+n+'か所 おわったのね。','あと '+(6-n)+'か所、お願いね。'],N);return;}
    await say(['まあ！ 町じゅうの 花が 元気に なったわ！','本当に ありがとう。これは お礼よ。'],N);F.fwDone=1;await hmGive('revive',2);await hmGive('ballplus',3);await say(['ボールプラスは、ふつうの ボールより 捕まえやすいの。'],N);};
  addNPC(mp,{model:'mob_girl',style:'bun',hair:0xe0b060,hair2:0xf0c878,top:0xffd84a,topD:0xe0b830,dress:true,pants:0xffd2a8,scale:0.82},2.2,0.6,-Math.PI/2,null,(c,dt)=>turnTo(c,-Math.PI/2,dt,3)).onTalk=()=>npcTrade({key:'hsJouro',N:'花屋の むすめ',want:'happaru',give:'mizutama',nick:'ジョウロ',
    ask:['わたし、くさタイプの モンスターが ほしいの！','花の お世話を 手伝って くれそうでしょ？','わたしの ミズタマの「ジョウロ」と、ハッパルを 交換して くれない？'],
    none:['ハッパルは 1ばんどうろの 草むらで 見かけるわ。'],decline:['うーん、ざんねん。'],
    thanks:['わあい！ ハッパル、いっしょに 花を 育てようね！','ジョウロは 水まきが 得意なの。花壇の 水やりにも ぴったりよ！'],
    after:['ハッパルが 来てから、お店の 花が もっと きれいに なったの！']});
  return mp;}
// 町の花壇（6か所）を調べたとき：水やりの途中なら、みずタイプの仲間が水をまく
function flowerBedAct(i,bed){const F=G.flags;return async()=>{
  if(!F.fwQ||F.fwDone||(F.fw&(1<<i))){await say(F.fwQ&&!F.fwDone?['この花壇は、水やり ずみだ。']:['色とりどりの 花が さいている。']);return;}
  const w=G.team.find(m=>m.hp>0&&(MON[m.id].t==='water'||MON[m.id].t2==='water'));
  if(!w){await say(['花が しおれている……。','みずタイプの モンスターが いれば、水を まけそうだ。']);return;}
  sfx('heal');await say([mName(w)+'が 花壇に 水を まいた！','しおれていた 花が 元気に なった！']);F.fw|=(1<<i);if(bed)bed.revive();
  const n=[0,1,2,3,4,5].filter(k=>F.fw&(1<<k)).length;await say(n>=6?['これで 6か所 ぜんぶだ！','花屋さんに 知らせに 行こう。']:['（あと '+(6-n)+'か所）']);};}

/* ---------- 3. ずかんの家 ---------- */
const DEX_REWARD=[[10,'ballplus',3],[20,'superpotion',3],[30,'revive',2],[45,'candy',1],[60,'ballultra',5],[80,'maxrevive',1],[100,'candy',3],[130,'candy',5]];
function buildHsDex(){const mp=hmRoom({wall:0xeef6f4,back:'hanasaki',sp:'dex'});
  hmShelf(mp,-3.3,-3.7,true);hmShelf(mp,3.3,-3.7,true);hmTable(mp,2.4,-0.6);hmPlant(mp,-4.1,2.9);hmRug(mp,-1.6,1,1.3,0x3a8a9a);
  {const bd=new THREE.Group();mk(BX(1.4,1.0,0.06),M(0xf3ecd8),0,0,0,bd);for(let i=0;i<24;i++)mk(CY(0.05,0.05,0.02,8),M([0xd84848,0x3a6ad0,0x4a9a5a,0xe0b030][i%4]),-0.55+(i%8)*0.157,0.32-Math.floor(i/8)*0.3,0.04,bd,false).rotation.x=Math.PI/2;bd.position.set(1.3,1.7,-4.0);mp.g.add(bd);}
  const N='ずかんの お兄さん';const br=addNPC(mp,{style:'short',hair:0x2a2a2a,top:0xffffff,topD:0xe8e8e8,apron:0x3a8a9a,pants:0x3b3b5c},0.6,-1.6,0,null,(c,dt)=>turnTo(c,0,dt,3));
  br.onTalk=async()=>{const F=G.flags,d=dexCount();F.dexRw=F.dexRw||0;
    if(!G.party){await say(['やあ。モンスターを 持ったら また おいで。','ずかんの 話を しよう！'],N);return;}
    await say(['やあ！ ぼくは モンスターずかんが 大好きなんだ。','どれどれ、きみの ずかんを 見せて。','見つけた数 '+d.s+'、つかまえた数 '+d.c+'……'],N);
    let got=false;while(F.dexRw<DEX_REWARD.length&&d.s>=DEX_REWARD[F.dexRw][0]){const [need,k,n]=DEX_REWARD[F.dexRw];await say([need+'種類も 見つけたんだね！ これは ごほうびだよ。'],N);await hmGive(k,n);F.dexRw++;got=true;}
    const nx=DEX_REWARD[F.dexRw];await say((nx?['次は '+nx[0]+'種類 見つけたら、また ごほうびを あげるよ。'+(got?'':'（あと '+(nx[0]-d.s)+'種類）')]:['もう あげられる ものが ないや……。きみは 本物の ずかんマスターだね！']).concat(['ぼくの いとこたちも、ほかの町で ずかんの 研究を しているんだ。会ったら よろしくね。']),N);};
  addNPC(mp,{style:'bun',hair:0x6a6a6a,top:0x3a8a9a,topD:0x2a6a7a,dress:true,pants:0xffd2a8},-2.6,0.4,Math.PI/2,['うちの 息子ったら、ずかんの ことに なると 夜も ねないのよ。','見つけた モンスターは、メニューの ずかんで 見られるわ。']);
  return mp;}

/* ---------- 4. 寝顔の家（なかよし判定） ---------- */
function buildHsNap(){const mp=hmRoom({wall:0xfbefe4,back:'hanasaki',sp:'nap'});
  hmSofa(mp,-3.4,-1,Math.PI/2,0xc85a5a);hmTable(mp,2.6,-2.6,true);hmShelf(mp,-3.4,-3.7);hmPlant(mp,4.1,2.9);hmRug(mp,1.4,0.8,1.5,0xe8c8a0);
  // 寝ているユメミ（クッションの上）
  const cu=mk(CY(0.7,0.75,0.2,16),M(0xffb0c0,{flatShading:false}),1.4,0.1,0.8,mp.g);mp.circles.push([1.4,0.8,0.75]);
  const nap=new THREE.Group();nap.position.set(1.4,0.22,0.8);nap.rotation.set(0,-0.6,0);mp.g.add(nap);
  loadModel('yumemi').then(()=>{if(!mp.g.parent&&mp!==G.map)return;const m=makeMon('yumemi');m.scale.setScalar(0.55);nap.add(m);mp.napMon=m;});
  hmZzz(mp,1.6,1.0,0.8);{const prev=mp.update;mp.update=(dt,t)=>{if(prev)prev(dt,t);const k=1+Math.sin(t*1.6)*0.03;nap.scale.set(1,k,1);};}
  mp.inter.push({x:1.4,z:1.9,fz:0.8,r:1.3,act:async()=>{const L=[['むにゃむにゃ……','「もう 食べられないよぉ……」'],['すやすや……','「……きのみ、ぜんぶ ぼくの……」'],['くうくう……','「……まって、ボール……いやだぁ……」'],['ぐっすり 眠っている。','起こすのは かわいそうだ。']];await say(['ユメミは 眠っている。'].concat(L[Math.floor(Math.random()*L.length)]));}});
  const N='おばあさん';const ob=addNPC(mp,{style:'bun',hair:0xdddddd,top:0xc85a5a,topD:0xa04040,dress:true,pants:0xffd2a8},-1.6,-1.6,0,null,(c,dt)=>turnTo(c,0,dt,2));
  ob.onTalk=async()=>{if(!G.party){await say(['あら、いらっしゃい。','あの子は ユメミ。いつも 寝てばかりなのよ。'],N);return;}
    const m=G.team[0],f=m.fr==null?40:m.fr;
    const v=f>=200?['まあ……！ こんなに なかよしな 子は 見たことが ないわ。','あなたのことが 心から 大好きなのね。']:f>=140?['とっても なかよしね。','あなたと いっしょに いるのが うれしくて たまらない みたい。']:f>=90?['なかよしに なってきたわね。','あなたのことを 信じて いるのが わかるわ。']:f>=55?['少しずつ なかよしに なってきてるわ。','いっしょに バトルを すると、もっと 仲良く なれるわよ。']:['まだ ちょっぴり 緊張してるみたい。','いっしょに 旅を すれば、きっと 仲良く なれるわ。'];
    await say(['わたしは むかし、トレーナー だったの。','モンスターを 見れば、どれだけ なかよしか わかるのよ。','どれどれ、'+mName(m)+'は……'],N);await say(v,N);await say(['バトルで がんばったり、レベルが 上がったりすると、なかよしに なるのよ。'],N);};
  return mp;}

/* ---------- 5. 森のそばの家（森の言い伝え） ---------- */
function buildHsWood(){const mp=hmRoom({wall:0xf0f0ff,back:'hanasaki',sp:'wood'});
  hmTable(mp,2.3,-1.2);hmShelf(mp,3.3,-3.7);hmBed(mp,-3.5,-2.5,0x6a7ad0);hmPlant(mp,4.1,2.9,0x6a7ad0);hmRug(mp,1,1,1.2,0x7a9a5a);
  {const lg=new THREE.Group(),wd=M(0x8a5a32),ct=M(0xd8b07a);for(let i=0;i<5;i++){const y=0.22+(i>2?0.38:0),x=-0.45+(i%3)*0.45+(i>2?0.22:0);const l=mk(CY(0.2,0.2,1.1,10),wd,x,y,0,lg);l.rotation.x=Math.PI/2;mk(CY(0.17,0.17,0.02,10),ct,x,y,0.56,lg,false).rotation.x=Math.PI/2;}lg.position.set(-3.6,0,1.6);lg.rotation.y=Math.PI/2;mp.g.add(lg);mp.blocks.push([-4.4,-2.8,0.9,2.3]);}
  {const ax=new THREE.Group();mk(BX(0.06,0.9,0.06),M(0x8a5a32),0,0,0,ax);mk(BX(0.3,0.2,0.04),M(0x9aa0a8,{metalness:0.6}),0.14,0.38,0,ax);ax.position.set(1.6,1.6,-4.0);ax.rotation.z=0.3;mp.g.add(ax);}
  const N='きこりの おじさん';const wj=addNPC(mp,{style:'short',hair:0x5a3a1e,top:0x6a7ad0,topD:0x4a5ab0,pants:0x5a4a3a,beard:true},0.6,-2.6,0,null,(c,dt)=>turnTo(c,0,dt,2));
  wj.onTalk=async()=>{const F=G.flags;if(F.woodHeard){await say(['森の 神さまは、きっと 今も 森を 見守って いなさる。','森に 入ったら、わしの 話を 思い出すんじゃぞ。'],N);return;}
    await say(['わしは 北の「まよいの もり」で 木を 切って くらしとる。','森の 道は 入るたびに 変わる。わしも 若いころ、3日 迷ったことが あってな。'],N);
    await say(['そのとき……森の 奥で、大きな 葉っぱの 翼を 持った なにかを 見たんじゃ。','そいつは わしを じっと 見て、森の 出口まで 風で 道を ひらいて くれた。'],N);
    await say(['村の 長老さまの 家には、森と 空と 海の 神さまの 古い 言い伝えが あるらしい。','神さまは、人の 心の おくを 見ている……とな。'],N);F.woodHeard=1;};
  addNPC(mp,{style:'bun',hair:0x3a2a1a,top:0x7a9a5a,topD:0x5a7a3a,dress:true,pants:0xffd2a8},2.6,0.6,-Math.PI/2,['うちの人の 森の 話、また 聞かされたの？','でも あの人、森で 迷った あの日から、木を 切る 前に かならず 森に おじぎを するのよ。']);
  return mp;}

/* ---------- 6. とよっちょむら：タツヤの家 ---------- */
const TATSU_GIFT=[['potion',2],['revive',1],['superpotion',3],['ballplus',5],['hyperpotion',2],['ballultra',3],['maxrevive',1],['candy',1],['candy',2]];
function buildTatsuya(){const mp=hmRoom({wall:0xe8eefc,back:'village',sp:'tatsuDoor',area:'とよっちょむら'});
  hmBed(mp,3.5,-2.5,0xd84848);hmKitchen(mp,-2.8,-3.75);hmTable(mp,-1.6,0.2);hmShelf(mp,0.9,-3.7,true);hmPlant(mp,-4.1,2.9);hmRug(mp,1.6,1,1.4,0x4a6ad0);
  // タツヤの部屋のポスター「さいきょー！」
  {const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#ffd84a';g.fillRect(0,0,256,128);g.fillStyle='#d83a2a';g.font='bold 52px sans-serif';g.textAlign='center';g.fillText('さいきょー！',128,84);
    const ps=mk(new THREE.PlaneGeometry(1.4,0.7),new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(c)}),3.4,1.9,-3.98,mp.g,false);
    mp.inter.push({x:3.4,z:-0.9,fz:-3.9,r:1.0,act:()=>say(['ポスターに 大きく 書いてある。','「さいきょー！」','……タツヤの 字だ。'])});}
  const N='タツヤの ママ';const tm=addNPC(mp,{style:'bun',hair:0x2a1a12,top:0x4a9ad0,topD:0x2a7ab0,dress:true,apron:0xffffff,pants:0xffd2a8},-2.4,-2.6,0,null,(c,dt)=>turnTo(c,0,dt,3));
  tm.onTalk=async()=>{const F=G.flags,b=badgeCount();
    if(!G.party){await say(['あら、いらっしゃい。','タツヤ？ まだ 寝てるのよ、あの子ったら。','今日は 長老さまの ところへ 行く 大事な 日なのにねえ。'],N);return;}
    const L=[['タツヤも 旅に 出ちゃったわ。','「さいきょー！」って さけびながら、走って 行ったのよ。','あなたが いっしょだと 思うと 安心だわ。'],
      ['バッジを もらったの？ すごいわね！','タツヤからも 「バッジ ゲット！ さいきょー！」って 電話が あったわ。'],
      ['バッジ 2つ目なのね。','タツヤったら、「あいつには 負けない」って 張り切ってるみたい。'],
      ['もう バッジ 3つ！ りっぱね。','タツヤも 負けずに がんばってる みたいよ。電話の 声が 大きくて 大きくて。'],
      ['バッジ 4つ……。あなたも タツヤも、たくましく なったわね。','でも 最近、タツヤが 黒い服の 人たちの 話を するの。気をつけてね。'],
      ['バッジ 5つ。立派な トレーナーね。','タツヤが 言ってたわ。「あいつと 戦うのが いちばん 楽しい」って。'],
      ['バッジ 6つ……。','おじいさまのこと、聞いたわ。タツヤも すごく 心配してた。あなたも 無理しないでね。'],
      ['バッジ 7つ！','タツヤ、「次に 会ったら 全力で いく」って。ふふ、楽しみね。'],
      ['バッジ 8つ……！ おめでとう！','タツヤも あなたのことを、本当に 誇りに 思ってるはずよ。']][Math.min(8,b)];
    await say(L,N);F.tmG=F.tmG==null?-1:F.tmG;const st=Math.min(8,b);if(st>F.tmG){const [k,n]=TATSU_GIFT[st];await say(['そうそう、これ 持って いって。タツヤにも 同じのを 送ったのよ。'],N);await hmGive(k,n);F.tmG=st;}};
  addNPC(mp,{model:'mob_girl',style:'spiky',hair:0x2a1a12,top:0xff8a4a,topD:0xe06a2a,dress:true,pants:0xffd2a8,scale:0.7},1.8,0.8,-Math.PI/2,null,(c,dt,t)=>{c.grp.rotation.y=-Math.PI/2+Math.sin(t*0.8)*0.6;}).onTalk=async()=>{
    await say(G.party?(badgeCount()?['おにいちゃん、バッジ いっぱい あつめてるかな？','「さいきょー！」って いつも 言ってるけど、ほんとに さいきょーなのかなあ。']:['おにいちゃん、行っちゃった……。','ねえ、おにいちゃんに 会ったら、「ちゃんと ごはん 食べて」って 言っといて！']):['おにいちゃん、ゆうべ ワクワクして ねむれなかったんだって。','だから 今 ぐっすり なの。'],'タツヤの いもうと');};
  return mp;}

// とよっちょむら：案内の家（何度でも聞ける任意のチュートリアル）
function buildVillageGuide(){
  const mp=hmRoom({wall:0xffedcf,back:'village',sp:'guideDoor',area:'とよっちょむら'});
  hmShelf(mp,-3.2,-3.2,true);hmShelf(mp,3.2,-3.2,true);hmPlant(mp,-3.8,2.6);hmPlant(mp,3.8,2.6);
  hmTable(mp,2.9,-.8);hmRug(mp,0,.5,1.35,0xc6934c);
  const N='案内人のおじさん';
  const guide=addNPC(mp,{style:'short',hair:0x696057,top:0x8b784b,topD:0x665633,pants:0x454034,beard:true},0,-1.6,0,null,null);
  guide.onTalk=async()=>{
    await say(['ようこそ、案内の家へ。','旅の 役に立つ 話を しよう。'],N);
    const topics=[
      ['基本操作',[
        'スマホなら 左下を スライドして 移動。Aで 話したり 決めたり できるぞ。',
        'Bで ダッシュ、Jで ジャンプ、Cで しゃがむ。≡で メニューを 開けるぞ。',
        'パソコンなら 矢印キーか WASDで 移動。Eか Enterで 決定じゃ。',
        'Shiftで ダッシュ、Spaceで ジャンプ、Ctrlで しゃがむ。Xで メニュー、Qか Escで 戻れるぞ。',
        '低い 岩のすきまは しゃがんで、段差や 飛び石は ジャンプして 進んでみよう。']],
      ['村の歴史',[
        'とよっちょむらは、昔から モンスターと 人が ともに 暮らしてきた 小さな村じゃ。',
        '村の池は 昔は もっと 大きかったと 伝えられておる。',
        '旅立つ 若者は 長老のもとを 訪ね、最初の 相棒と 出会うのじゃ。',
        '北の 1番道路を 進めば、花の町 ハナサキタウンに たどり着くぞ。']],
      ['モンスターについて',[
        '草むらには 野生の モンスターが いる。背の高い 草むらには 強い 仲間が いることも あるぞ。',
        '相手の HPを 減らし、ボールを 投げると 仲間に できる。眠りや まひも 捕獲の 助けに なるぞ。',
        'ほのおは くさに、くさは みずに、みずは ほのおに 強い。技の タイプを よく 見るのじゃ。',
        '戦って 経験値を 得ると レベルが 上がり、技を 覚えたり 進化したり するぞ。',
        '手持ちは 6体まで。入りきらない 仲間は ボックスに 送られるぞ。']]
    ];
    while(true){const c=await choose(topics.map(t=>t[0]).concat(['また今度']));if(c>=topics.length)break;await say(topics[c][1],N);await say(['ほかにも 聞きたいことは あるかの？'],N);}
    await say(['気をつけて 旅を するんじゃぞ。'],N);
  };
  return mp;
}
