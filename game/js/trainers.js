// trainers: トレーナー（目が合ったら勝負）
// team は [モンスターid, レベル]。rate は賞金の倍率（賞金＝いちばん高いレベル × rate）
const TRAINERS={
  r1_kenta:{cls:'むしとり',name:'ケンタ',rate:20,team:[['denmushi',3],['piyotto',3]],look:{style:'short',hair:0x3a2a1a,top:0x8ad04a,topD:0x6ab03a,pants:0x6a5a3a,cap:0xf0c040},
    pre:['あ！ きみ、トレーナーだね！','つかまえたばかりの むしモンスターで 勝負だ！'],win:'うわー！ まけちゃった！',after:['むしモンスターは 進化すると すごいんだぞ。','もっと 草むらで さがしてみよう！']},
  r1_takumi:{cls:'しょうねん',name:'タクミ',rate:30,team:[['piyotto',6],['koroishi',7]],look:{style:'spiky',hair:0x2a2a2a,top:0x2f6fd1,topD:0x2457a8,pants:0x3b3b5c},
    pre:['町に 着く前に、ひと勝負 どうだい？'],win:'くっそー、きみ 強いな！',after:['ハナサキジムも いわタイプだよ。','みずや くさの 仲間がいると 心強いぞ！']},
  r1_miho:{cls:'おねえさん',name:'ミホ',rate:40,team:[['mizutama',5],['happaru',5]],look:{style:'bun',hair:0x8a4a2a,top:0xe86a8a,topD:0xc85070,dress:true,pants:0xffd2a8,boot:0x8a5a32},
    pre:['あら、かわいい モンスターね。','わたしの 子たちと 勝負しましょ！'],win:'まあ、お見事！',after:['この先は ハナサキタウン。','町には モンスターを 回復できる 施設が あるのよ。']},
  r1_test:{cls:'テスト用',name:'トレーナー',rate:20,team:[['piyotto',4],['denmushi',4]],look:{style:'short',hair:0x2a2a2a,top:0xff8a3a,topD:0xe06a1a,pants:0x3b3b5c,cap:0xff8a3a},
    pre:['テスト用の トレーナーだよ。','手持ちと レベルは、開発モードの「トレーナー」で 変えられるよ！'],win:'テスト おわり！',after:['開発モードの「トレーナー」で「倒した記録を消す」と、また 戦えるよ。']},
  hs_gorou:{cls:'ジムトレーナー',name:'ゴロウ',rate:40,team:[['koroishi',7],['kirakoro',8]],look:{style:'short',hair:0x3a2a1a,top:0x8a7a5a,topD:0x6a5a3a,pants:0x4a3a2a,band:true},
    pre:['イワイさんに 挑む 前に、おれの 岩を 砕いてみろ！'],win:'くっ……！ 砕かれたか！',after:['イワイさんの いわは、おれより ずっと かたいぞ。','みずや くさの 技を 用意しておけ！']},
  hs_iwai:{cls:'ジムリーダー',name:'イワイ',rate:100,team:[['kirakoro',9],['koroishi',10],['iwamogu',12]],look:{style:'short',hair:0x5a4a3a,top:0xa0805a,topD:0x806040,pants:0x4a3a2a,boot:0x3a2a1a,beard:true},
    pre:['よく来たな。わしが ハナサキジムの リーダー、イワイだ。','岩は かたく、動じない。','おまえの モンスターとの きずな、この岩で ためさせてもらおう！'],win:'……見事！ わしの 岩が 砕かれるとはな。',
    after:['ガンセキバッジは、おまえが 一人前の トレーナーに なった 証だ。','北の まよいの もりは、道が 入り組んでおる。','モンスターと 力を 合わせて 進むのだぞ。'],
    onWin:async()=>{const N='ジムリーダーの イワイ';G.flags.badges=G.flags.badges||{};G.flags.badges.hanasaki=1;await say(['見事な 戦いだった。','この ガンセキバッジを 受け取るがよい。'],N);sfx('get');await say(['ガンセキバッジを 手に入れた！']);
      G.bag.superpotion=(G.bag.superpotion||0)+2;await say(['それと、これも 持っていけ。']);sfx('get');await say(['いいくすりを 2個 もらった！']);await say(['バッジが 増えるほど、どうぐやの 品ぞろえも 増える。','また 強くなったら、いつでも 顔を 見せに来い。'],N);}},
  // 2ばんどうろ
  r2_hana:{cls:'ピクニックガール',name:'ハナ',rate:30,team:[['happaru',7],['mizutama',7]],look:{style:'bun',hair:0xd89a5a,top:0xffa0b8,topD:0xe080a0,dress:true,pants:0xffd2a8,cap:0xfff0c0},
    pre:['ひまわり畑で お弁当 食べてたの。','食後の 運動に 勝負しましょ！'],win:'あーん、負けちゃった！',after:['ひまわりの 種は、モンスターも 大好きなのよ。']},
  r2_kouta:{cls:'むしとり',name:'コウタ',rate:22,team:[['denmushi',7],['kamaleaf',8]],look:{style:'short',hair:0x3a2a1a,top:0x8ad04a,topD:0x6ab03a,pants:0x6a5a3a,cap:0xf0c040},
    pre:['風車の 下は、むしモンスターの 通り道なんだ！'],win:'うわっ、ぼくの カマリーフが！',after:['カマリーフは 進化すると、さむらいみたいに なるらしいよ。']},
  r2_tsubasa:{cls:'とりつかい',name:'ツバサ',rate:32,team:[['piyotto',7],['tsubametto',8]],look:{style:'spiky',hair:0x2a2a2a,top:0x4ab0e0,topD:0x2a90c0,pants:0x3b3b5c},
    pre:['小川を こえる 風を 感じるかい？','ぼくの 鳥たちは、風に 乗って 戦うんだ！'],win:'風が……止んだ……。',after:['ひこうタイプは、くさタイプに 強いんだ。','森の 中では、たよりに なるよ。']},
  r2_souta:{cls:'キャンパー',name:'ソウタ',rate:30,team:[['koroishi',8],['piyotto',8],['denmushi',8]],look:{style:'short',hair:0x5a3a1e,top:0xe07a3a,topD:0xc05a20,pants:0x5a4a3a,cap:0x3a8a4a},
    pre:['森に 入る 前の 腕だめしだ！'],win:'まいった！ その 調子なら 森も だいじょうぶ！',after:['森で 迷ったら、いったん 引き返すのも 手だよ。']},
  // まよいの もり
  fo_yuuta:{cls:'むしとり',name:'ユウタ',rate:22,team:[['denmushi',10],['kamaleaf',10],['kamaleaf',11]],look:{style:'short',hair:0x2a1a12,top:0x8ad04a,topD:0x6ab03a,pants:0x5a4a3a,cap:0x4a8a2a},
    pre:['霧の 中でも、むしの 羽音は 聞こえるんだ！'],win:'うう、霧で よく 見えなかった……。',after:['この 行き止まりは、霧の 谷の はずれだよ。','青い キノコが 光っている 道が 正解さ。','……そういえば、道から はずれた しげみの 奥でも、青い 光を 見た 気がするんだ。']},
  fo_aya:{cls:'もりガール',name:'アヤ',rate:30,team:[['happaru',11],['piyotto',12]],look:{style:'bun',hair:0x8a5a3a,top:0x7ab05a,topD:0x5a9040,dress:true,pants:0xffd2a8,cap:0xf0e0c0},
    pre:['ほこらの まわりは、森で いちばん 空気が きれいなの。','邪魔は させないわ！'],win:'森の 神さま、ごめんなさい……。',after:['森の 神さまは、心の やさしい 人の 前にだけ 現れるんですって。']},
  fo_gonzou:{cls:'きこり',name:'ゴンゾウ',rate:30,team:[['koroishi',12],['koroishi',13]],look:{style:'short',hair:0x3a2a1a,top:0xc04a3a,topD:0xa03a2a,pants:0x3a3a4a,beard:true},
    pre:['この 森の 木は、神さまの ものだ。','切るのは 倒れた 木だけと 決めておる。勝負じゃ！'],win:'わっはっは、たいした ものだ！',after:['北の 出口の 先は 3ばんどうろ。川ぞいの 道じゃよ。']},
  fo_hayato:{cls:'とりつかい',name:'ハヤト',rate:32,team:[['piyotto',11],['tsubametto',13]],look:{style:'spiky',hair:0x5a3a1e,top:0x3a6ad0,topD:0x2a4ab0,pants:0x3b3b5c},
    pre:['高い ところは 鳥の なわばりさ！'],win:'落ちそうに なったぜ……！',after:['千年樹の 上からだと、森ぜんぶが 見わたせるんだ。','東の 大きな キノコは、乗ると はねるらしいぞ。','いちばん 上の 岩にも、キノコが 生えてた ような……。']},
  fo_misaki:{cls:'たんけんか',name:'ミサキ',rate:36,team:[['mizutama',12],['kagebasa',12],['hinokon',13]],look:{style:'bun',hair:0x2a1a12,top:0xc8a060,topD:0xa88040,pants:0x6a5a3a,boot:0x5a3a1e,cap:0x8a6a3a},
    pre:['この 滝の 音、なにか 隠していそうじゃない？','探検の じゃまは させないよ！'],win:'さすがね！ 探検家 失格かも……。',after:['滝の 裏には、昔から 何かが あるって 言われてるのよ。','でも 岩が 低くて、わたしの 荷物じゃ 通れないの。']},
  // 3ばんどうろ・セセラギジム
  r3_tarou:{cls:'つりびと',name:'タロウ',rate:30,team:[['hasagani',13],['rakkoro',14]],look:{style:'short',hair:0x3a2a1a,top:0x6a8a5a,topD:0x4a6a3a,pants:0x4a4a3a,cap:0xd8c090,beard:true},
    pre:['おっ、いい 釣り日和！ ひとつ 勝負と いこう！'],win:'にがした 魚は 大きい……。',after:['川の 近くの 草むらには、みずの モンスターが 多いぞ。']},
  r3_nana:{cls:'みずべの',name:'ナナ',rate:32,team:[['mizutama',13],['rakkoro',14]],look:{style:'bun',hair:0x5a9ae0,top:0x5ab0ff,topD:0x3a90df,dress:true,pants:0xffd2a8},
    pre:['水辺の モンスターって かわいいでしょ！ 勝負よ！'],win:'かわいいだけじゃ だめかぁ。',after:['セセラギの ジムリーダーは、みずの 使い手よ。']},
  sg_yuki:{cls:'ジムトレーナー',name:'ユキ',rate:40,team:[['rakkoro',14],['mizutama',14]],look:{style:'bun',hair:0xe8f0ff,top:0x5ab0ff,topD:0x3a90df,pants:0x3a5a8a},
    pre:['みずの ジムへ ようこそ！ まずは わたしが 相手よ！'],win:'つめたい 水を あびた 気分……。',after:['ハンドルを 回すと、水の 高さが 変わるのよ。','ここからは 水を 低くして、石の 道を 進むの。']},
  sg_kai:{cls:'ジムトレーナー',name:'カイ',rate:40,team:[['hasagani',15],['rakkoro',15]],look:{style:'spiky',hair:0x2a3a5a,top:0x2a6ab0,topD:0x1a4a90,pants:0x2a2a3a},
    pre:['波に のまれる 覚悟は いいか！'],win:'くっ、流された……！',after:['シズクさんは 奥に いるぞ。','もう一度 水を 高くすれば、いかだで 行ける。']},
  sg_shizuku:{cls:'ジムリーダー',name:'シズク',rate:100,team:[['rakkoro',16],['hasagani',17],['namitama',19]],look:{style:'bun',hair:0x3a86e0,hair2:0x5aa0f0,top:0x1c3c90,topD:0x142c70,dress:true,pants:0xffd2a8,boot:0x1c1820},
    pre:['ようこそ セセラギジムへ。わたしが リーダーの シズク。','水のように しなやかな わたしの 戦い、受けてみて！'],win:'……見事な 流れ だったわ。',
    after:['強い 水は 形を 変えて、どこまでも 流れていくのよ。','あなたの 旅も、きっと そう。'],
    onWin:async()=>{const N='ジムリーダーの シズク';G.flags.badges=G.flags.badges||{};G.flags.badges.seseragi=1;await say(['あなたの 戦い、流れるようで きれいだった。','この アクアバッジを 受け取って。'],N);sfx('get');await say(['アクアバッジを 手に入れた！']);
      G.bag.ballplus=(G.bag.ballplus||0)+3;await say(['それと、これも どうぞ。']);sfx('get');await say(['ボールプラスを 3個 もらった！']);await say(['帰りは 石の 道も いかだも 使えるように しておくわね。'],N);if(G.map&&G.map.openAll)G.map.openAll();}},
  // セセラギビーチ
  bc_gou:{cls:'海の男',name:'ゴウ',rate:34,team:[['umidory',17],['hasagani',18]],look:{style:'short',hair:0x2a2a2a,top:0xf0f0f0,topD:0xd0d0d0,pants:0x2a4a8a,cap:0x2a4a8a},
    pre:['海で きたえた 力、見せてやるぜ！'],win:'海は 広いな……。',after:['桟橋の おじさんの 釣りで 5回 続けて 釣れると、いいものが もらえるぞ。']},
  bc_marin:{cls:'ビーチの',name:'マリン',rate:34,team:[['yadoiwa',17],['rakkoro',18]],look:{style:'bun',hair:0xf0c060,top:0xff6a8a,topD:0xe04a6a,dress:true,pants:0xffd2a8},
    pre:['日焼け止め ぬった？ じゃあ 勝負！'],win:'あーん、焼けちゃう～！',after:['見張り台の 上から、沖の 小島が よく 見えるわよ。']},
  bc_tanaka:{cls:'サラリーマン',name:'タナカ',rate:40,team:[['puraguru',18],['hononyan',19]],look:{style:'short',hair:0x2a2a2a,top:0xf0f0f0,topD:0xd8d8d8,pants:0x3a3a4a},
    pre:['……はっ！ 寝てない！ 休けい中なだけだ！','仕事の じゃまを しないで くれたまえ！'],win:'有給 なのに……。',after:['砂浜で 寝ると、背中に 砂の あとが つくんだ……。']},
  // 4ばんどうろ・ミライポート・ミライの おか
  r4_emi:{cls:'ガール',name:'エミ',rate:34,team:[['hononyan',19],['umidory',19]],look:{style:'bun',hair:0xd89a5a,top:0xff9ac0,topD:0xe07aa0,dress:true,pants:0xffd2a8},
    pre:['町へ 行くの？ その 前に 勝負 しよ！'],win:'えー、負けちゃった！',after:['ミライポートは、すっごく 大きい 町なんだよ。']},
  r4_shou:{cls:'ランナー',name:'ショウ',rate:34,team:[['tsubametto',19],['puraguru',20]],look:{style:'spiky',hair:0x2a2a2a,top:0xf0f0f0,topD:0xd0d0d0,pants:0x2a6ab0},
    pre:['速さで 負けない ぞ！'],win:'息が……切れた……。',after:['灯台まで 走るのが、毎朝の 日課なんだ。']},
  mg_nana:{cls:'ジムトレーナー',name:'ナナ',rate:40,team:[['powan',21],['yumemi',21]],look:{style:'bun',hair:0x9a7ae0,top:0x6a4ab0,topD:0x4a2a90,dress:true,pants:0xffd2a8},
    pre:['ワープパネルの 先へは、かんたんに 行かせないわ！'],win:'見えて いたのに……。',after:['パネルは、乗るたびに 決まった 場所へ 運んでくれるの。']},
  mg_rui:{cls:'ジムトレーナー',name:'ルイ',rate:40,team:[['powan',22],['hononyan',23]],look:{style:'short',hair:0x2a2a4a,top:0x6a4ab0,topD:0x4a2a90,pants:0x2a2a3a},
    pre:['サトリさまの もとへは 行かせない！'],win:'ここは 行き止まりだよ……ぼくも ね……。',after:['この 部屋は 行き止まり。パネルで 入口へ もどれるよ。']},
  mg_ren:{cls:'ジムトレーナー',name:'レン',rate:40,team:[['yumemi',22],['puraguru',22]],look:{style:'spiky',hair:0x4a2a6a,top:0x6a4ab0,topD:0x4a2a90,pants:0x2a2a3a},
    pre:['ぼくの ねんりきを 受けてみろ！'],win:'ねんりきが……とどかない……。',after:['下の パネルが、サトリさまの 部屋への 道だよ。']},
  mg_satori:{cls:'ジムリーダー',name:'サトリ',rate:110,team:[['yumemi',24],['powan',25],['lunapowan',27]],look:{style:'bun',hair:0x8a6ae0,hair2:0xa88af0,top:0x3a2a6a,topD:0x2a1a4a,dress:true,pants:0xffd2a8,boot:0x1c1820},
    pre:['……きみが 来ることは、ずっと 前から 見えていたわ。','わたしは ミライジムの リーダー サトリ。心の 力、見せて！'],win:'……この 未来は、見えなかった。',
    after:['未来は 決まっているようで、決まっていないの。','あなたの 選ぶ 道が、未来を 作るのよ。'],
    onWin:async()=>{const N='ジムリーダーの サトリ';G.flags.badges=G.flags.badges||{};G.flags.badges.mirai=1;await say(['見事だったわ。この ミライバッジを 受け取って。'],N);sfx('get');await say(['ミライバッジを 手に入れた！']);
      G.bag.hyperpotion=(G.bag.hyperpotion||0)+2;await say(['それと、これも。']);sfx('get');await say(['すげーくすりを 2個 もらった！']);await say(['……近いうちに、あなたの 大切な 場所で 何かが 起きる。','気を つけて。'],N);}},
  mh_miko:{cls:'エスパー',name:'ミコ',rate:34,team:[['powan',20],['yumemi',21]],look:{style:'bun',hair:0x3a2a4a,top:0x8a5ad0,topD:0x6a3ab0,dress:true,pants:0xffd2a8},
    pre:['あなたが 来ることは、わかっていたわ……'],win:'……そこまでは 見えなかった。',after:['石の 輪の 石は、順番が 大事なの。']},
  mh_haru:{cls:'ピクニック',name:'ハル',rate:32,team:[['umidory',20],['yumemi',21]],look:{style:'short',hair:0x5a3a1e,top:0x5ac04a,topD:0x3aa02a,pants:0x6a5a3a,cap:0xf0e0b0},
    pre:['お弁当の 前に 一勝負！'],win:'おなか すいた……。',after:['丘の 上の 天文台、星が よく 見えるんだって。']},
  fo_tatsuya:{cls:'ライバル',name:'タツヤ',rate:50,get team(){return [['tsubametto',11],['koroishi',11],[rivalStarter(),12]];},look:{model:'tatsuya',style:'spiky',hair:0xd86a2a,hair2:0xf08a3a,top:0x2a2a3a,topD:0x1a1a2a,pants:0x3a5ad0,boot:0xe8e8e8},
    pre:[],win:'……へえ。やるじゃん。',loss:'ふっ、まだまだ だな。',after:['……']},
};
// ライバル（タツヤ）の最初の1匹：主人公の1匹が有利になるタイプ
// タツヤの相棒：主人公の相棒に有利なタイプを選ぶ（ほのお→みず、みず→くさ、くさ→ほのお）。長老の家で持っていったものがあればそれ
function rivalStarter(){if(typeof G.flags.rivalTook==='string')return G.flags.rivalTook;return {hinokon:'mizutama',mizutama:'happaru',happaru:'hinokon'}[G.flags.starter]||'mizutama';}
function trainerDone(id){return !!(G.flags.trainers&&G.flags.trainers[id]);}
// マップにトレーナーを置く。ry はトレーナーが向いている方向（この方向に視線が伸びる）
function addTrainer(mp,id,x,z,ry,sight){const T=TRAINERS[id];const c=addNPC(mp,T.look,x,z,ry,null,(c,dt)=>{if(!c.trWalking)turnTo(c,c.trRy,dt,4);});
  c.trainer=Object.assign({id,sight:sight||5.5},T);c.trRy=ry;c.onTalk=async()=>trainerTalk(c);return c;}
async function trainerTalk(c){const T=c.trainer;if(trainerDone(T.id)){await say(T.after,T.cls+'の '+T.name);return;}await trainerBattle(c);}
// 「！」の吹き出し
function exclaim(c){const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d');g.fillStyle='#fff';g.strokeStyle='#222';g.lineWidth=4;g.beginPath();g.arc(32,30,24,0,6.3);g.fill();g.stroke();g.fillStyle='#e23';g.font='bold 40px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('！',32,31);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:false}));s.scale.set(0.6,0.6,1);s.position.set(0,2.2,0);s.renderOrder=10;c.grp.add(s);return s;}
// 視線のチェック（フィールドの毎フレーム）
function trainerSight(){if(G.mode!=='field'||dlg.open||!G.map||!G.team.some(m=>m.hp>0))return;const p=player.grp.position;
  for(const c of G.map.npcs){const T=c.trainer;if(!T||trainerDone(T.id)||c.trBusy)continue;const dx=p.x-c.grp.position.x,dz=p.z-c.grp.position.z;const fx=Math.sin(c.trRy),fz=Math.cos(c.trRy);
    const along=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx);if(along>0.3&&along<T.sight*(inp.crouch?0.55:1)&&side<0.9&&Math.abs((player.st.y||0)-(c.grp.position.y||0))<1){c.trBusy=true;trainerSpot(c);return;}}}
async function trainerSpot(c){G.mode='trans';inp.keys.clear();inp.jx=inp.jz=0;const ex=exclaim(c);sfx('enc');await wait(700);c.grp.remove(ex);
  const p=player.grp.position,d=Math.hypot(p.x-c.grp.position.x,p.z-c.grp.position.z);if(d>1.3){c.trWalking=true;const k=(d-1.1)/d;await walkTo(c,c.grp.position.x+(p.x-c.grp.position.x)*k,c.grp.position.z+(p.z-c.grp.position.z)*k,3.2);c.trWalking=false;}
  lookAt(player,c);c.talking=true;await trainerBattle(c);c.talking=false;c.trBusy=false;}
async function trainerBattle(c){const T=c.trainer;G.mode='trans';
  const team=T.team.map(([id,lv])=>newMon(id,lv));const who=T.cls+'の '+T.name;const res=await startBattle(team[0],false,{id:T.id,who,cls:T.cls,name:T.name,look:T.look,pre:T.pre,team,i:0,win:T.win,prize:Math.max(...T.team.map(x=>x[1]))*T.rate});
  if(res==='win'&&T.onWin){G.mode='trans';c.talking=true;lookAt(player,c);await T.onWin(c);c.talking=false;G.mode='field';}}
