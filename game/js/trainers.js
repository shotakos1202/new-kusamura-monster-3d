// trainers: トレーナー（目が合ったら勝負）
// team は [モンスターid, レベル]。rate は賞金の倍率（賞金＝いちばん高いレベル × rate）
const kfLook=(m,o)=>Object.assign({model:m,style:'short',hair:0x2a2a2a,top:0x1a1a1e,topD:0x0e0e12,pants:0x1a1a1e,boot:0x111111},o||{});
const kfTatsuya=()=>({model:'tatsuya',style:'spiky',hair:0xd86a2a,hair2:0xf08a3a,top:0x2a2a3a,topD:0x1a1a2a,pants:0x3a5ad0,boot:0xe8e8e8});
function kfEvo(id,lv){for(let k=0;k<3&&MON[id]&&MON[id].evo&&MON[id].evo.lv&&lv>=MON[id].evo.lv&&MON[MON[id].evo.to];k++)id=MON[id].evo.to;return id;}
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
  hs_iwai:{cls:'ジムリーダー',name:'イワイ',rate:100,team:[['kirakoro',9],['koroishi',10],['iwamogu',12]],look:{model:'iwai',style:'short',hair:0x5a4a3a,top:0xa0805a,topD:0x806040,pants:0x4a3a2a,boot:0x3a2a1a,beard:true},
    pre:['よく来たな。わしが ハナサキジムの リーダー、イワイだ。','岩は かたく、動じない。','おまえの モンスターとの きずな、この岩で ためさせてもらおう！'],win:'……見事！ わしの 岩が 砕かれるとはな。',
    after:['ガンセキバッジは、おまえが 一人前の トレーナーに なった 証だ。','北の まよいの もりは、道が 入り組んでおる。','モンスターと 力を 合わせて 進むのだぞ。'],
    onWin:async()=>{const N='ジムリーダーの イワイ';G.flags.badges=G.flags.badges||{};G.flags.badges.hanasaki=1;await say(['見事な 戦いだった。','この ガンセキバッジを 受け取るがよい。'],N);sfx('badge');await say(['ガンセキバッジを 手に入れた！']);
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
  sg_shizuku:{cls:'ジムリーダー',name:'シズク',rate:100,team:[['rakkoro',16],['hasagani',17],['namitama',19]],look:{model:'shizuku',style:'bun',hair:0x3a86e0,hair2:0x5aa0f0,top:0x1c3c90,topD:0x142c70,dress:true,pants:0xffd2a8,boot:0x1c1820},
    pre:['ようこそ セセラギジムへ。わたしが リーダーの シズク。','水のように しなやかな わたしの 戦い、受けてみて！'],win:'……見事な 流れ だったわ。',
    after:['強い 水は 形を 変えて、どこまでも 流れていくのよ。','あなたの 旅も、きっと そう。'],
    onWin:async()=>{const N='ジムリーダーの シズク';G.flags.badges=G.flags.badges||{};G.flags.badges.seseragi=1;await say(['あなたの 戦い、流れるようで きれいだった。','この アクアバッジを 受け取って。'],N);sfx('badge');await say(['アクアバッジを 手に入れた！']);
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
  mg_satori:{cls:'ジムリーダー',name:'サトリ',rate:110,team:[['yumemi',24],['powan',25],['lunapowan',27]],look:{model:'satori',style:'bun',hair:0x8a6ae0,hair2:0xa88af0,top:0x3a2a6a,topD:0x2a1a4a,dress:true,pants:0xffd2a8,boot:0x1c1820},
    pre:['……きみが 来ることは、ずっと 前から 見えていたわ。','わたしは ミライジムの リーダー サトリ。心の 力、見せて！'],win:'……この 未来は、見えなかった。',
    after:['未来は 決まっているようで、決まっていないの。','あなたの 選ぶ 道が、未来を 作るのよ。'],
    onWin:async()=>{const N='ジムリーダーの サトリ';G.flags.badges=G.flags.badges||{};G.flags.badges.mirai=1;await say(['見事だったわ。この ミライバッジを 受け取って。'],N);sfx('badge');await say(['ミライバッジを 手に入れた！']);await say(['……見えるわ。あなたは、これから 海を こえて いく。','5ばんどうろの 海を わたるなら、町の どうぐやで「かんいボート」を 買うと いいわ。','ミライバッジを 持つ 人にだけ、売って くれるの。'],N);
      G.bag.hyperpotion=(G.bag.hyperpotion||0)+2;await say(['それと、これも。']);sfx('get');await say(['すげーくすりを 2個 もらった！']);await say(['……近いうちに、あなたの 大切な 場所で 何かが 起きる。','気を つけて。'],N);}},
  mh_miko:{cls:'エスパー',name:'ミコ',rate:34,team:[['powan',20],['yumemi',21]],look:{style:'bun',hair:0x3a2a4a,top:0x8a5ad0,topD:0x6a3ab0,dress:true,pants:0xffd2a8},
    pre:['あなたが 来ることは、わかっていたわ……'],win:'……そこまでは 見えなかった。',after:['石の 輪の 石は、順番が 大事なの。']},
  mh_haru:{cls:'ピクニック',name:'ハル',rate:32,team:[['umidory',20],['yumemi',21]],look:{style:'short',hair:0x5a3a1e,top:0x5ac04a,topD:0x3aa02a,pants:0x6a5a3a,cap:0xf0e0b0},
    pre:['お弁当の 前に 一勝負！'],win:'おなか すいた……。',after:['丘の 上の 天文台、星が よく 見えるんだって。']},
  r5_riku:{cls:'たんぱんこぞう',name:'リク',rate:30,team:[['koromagu',26],['kazekirio',26]],look:{style:'spiky',hair:0x3a2a1a,top:0xe8e8e8,topD:0xc8c8c8,pants:0x3060c0,scale:0.82},
    pre:['ここから 先は 長い 道だぞ！'],win:'負けた～！',after:['海の 向こうに 温泉の 町が あるんだって。']},
  r5_sakura:{cls:'ピクニック',name:'サクラ',rate:30,team:[['bakumu',26],['umidory',27]],look:{style:'bun',hair:0x7a4a2a,top:0xf0a0c0,topD:0xd080a0,dress:true,pants:0xffd2a8},
    pre:['お弁当の 前に 勝負よ！'],win:'おなか すいちゃった……。',after:['この 道、ほんとうに 長いわね。']},
  r5_yamada:{cls:'サラリーマン',name:'ヤマダ',rate:36,team:[['hidane',26],['puraguru',26],['lunapowan',27]],look:{style:'short',hair:0x2a2a2a,top:0x3a3a48,topD:0x2a2a38,pants:0x2a2a30},
    pre:['出張の とちゅうだが、一勝負！'],win:'会議に おくれる……。',after:['ユノハマシティの 温泉で、つかれを とりたいよ。']},
  r5_misa:{cls:'エリート',name:'ミサ',rate:40,team:[['lunapowan',28],['tobiuon',28]],look:{style:'bun',hair:0x4a2a5a,top:0xe080e0,topD:0xc060c0,dress:true,pants:0xffd2a8},
    pre:['わたしの モンスターは、えりすぐりよ！'],win:'うそ……！',after:['進化した モンスターは、やっぱり 強いわね。']},
  r5_gen:{cls:'つりびと',name:'ゲン',rate:32,team:[['fuwakura',27],['rakkoole',27],['yoroigani',28]],look:{style:'short',hair:0xdddddd,top:0x2a4a80,topD:0x1a3a60,beard:true,cap:0xf4f4f4,pants:0x3a3a4a},
    pre:['海の モンスターの こわさを 教えてやる！'],win:'にげられた……。',after:['海には めずらしい モンスターが いるぞ。']},
  s5_kana:{cls:'しまの むすめ',name:'カナ',rate:32,team:[['fuwakura',28],['namigame',28]],look:{style:'bun',hair:0x2a1a14,top:0x40c0e0,topD:0x20a0c0,dress:true,pants:0xf0d060},
    pre:['島の 上で 勝負 しかけるなんて！'],win:'海に 落ちちゃう～！',after:['ナミガメは とっても かたいの。']},
  s5_jin:{cls:'ふなのり',name:'ジン',rate:36,team:[['tobiuon',28],['rakkoole',29]],look:{style:'short',hair:0x3a2a1a,top:0xf4f4f4,topD:0xd4d4d4,cap:0x2a4a80,beard:true,pants:0x2a4a80},
    pre:['海の 男の 力を 見せてやる！'],win:'波に のまれた……。',after:['ユノハマは もうすぐだ。湯けむりが 見えるだろう？']},
  yg_yui:{cls:'ジムトレーナー',name:'ユイ',rate:42,team:[['kazandori',29],['kagaribi',31]],look:{style:'bun',hair:0x5a2a1a,top:0xf08040,topD:0xd06020,dress:true,pants:0xffd2a8},
    pre:['もえあがれ！'],win:'まっくろこげ……。',after:['ヒバナさんの グレンコンは、ほんとうに 強いの。']},
  yg_tsubasa:{cls:'ジムトレーナー',name:'ツバサ',rate:42,team:[['koromagu',30],['magumajiro',31]],look:{style:'spiky',hair:0x7a1a0a,top:0xf8c030,topD:0xd8a010,pants:0x3a2a1a},
    pre:['ヒバナさんの 前に、おれを こえてみろ！'],win:'熱く なりすぎた……。',after:['きみなら ヒバナさんに 勝てるかもな。']},
  yg_hibana:{cls:'ジムリーダー',name:'ヒバナ',rate:120,team:[['kagaribi',31],['magumajiro',31],['hyouen',32],['glencon',33]],look:{model:'hibana',style:'bun',hair:0xe84828,hair2:0xf86838,top:0xf8c030,topD:0xd8a010,dress:true,pants:0x7a1a0a,boot:0x3a1a0a},
    pre:['ようこそ ユノハマジムへ！ あたしが リーダーの ヒバナ！','この 町の 温泉より 熱い 勝負に しようね！'],win:'あちち……！ 負けちゃった！',
    after:['もえる 心が あれば、どこまでも 行けるよ！'],
    onWin:async()=>{const N='ジムリーダーの ヒバナ';G.flags.badges=G.flags.badges||{};G.flags.badges.yunohama=1;await say(['かった あかしに、この ホムラバッジを あげる！'],N);sfx('badge');await say(['ホムラバッジを 手に入れた！']);
      G.bag.hyperpotion=(G.bag.hyperpotion||0)+2;sfx('get');await say(['すげーくすりを 2個 もらった！']);await say(['そうだ、北の 山道の 岩！ 出発の 前に、あたしが なんとか するね。','先に 外で 待ってて。すぐ 行くから！'],N);}},
  r6_gou:{cls:'やまおとこ',name:'ゴウ',rate:34,team:[['goroiwa',31],['ishigaeru',33]],look:{style:'short',hair:0x3a2a1a,top:0x8a5a2a,topD:0x6a3a1a,beard:true,cap:0x5a7a3a,pants:0x4a4a3a},
    pre:['山道で 鍛えた 足腰を 見せてやる！'],win:'まいった！',after:['この 先の どうくつは、声が よく ひびくんじゃ。']},
  r6_miyu:{cls:'ピクニック',name:'ミユ',rate:32,team:[['miminaga',32],['kokedama',32],['mofutanu',33]],look:{style:'bun',hair:0x7a4a2a,top:0x9ad84a,topD:0x7ab82a,dress:true,pants:0xffd2a8},
    pre:['山の 上で お弁当 なの。その 前に 勝負！'],win:'うう、おなか すいた……。',after:['モフタヌって、もふもふで かわいいでしょ？']},
  r6_souta:{cls:'とりつかい',name:'ソウタ',rate:36,team:[['kazekirio',32],['umidory',32],['kazandori',33]],look:{style:'short',hair:0x3a3a5a,top:0x78c8f0,topD:0x58a8d0,pants:0x3a3a4a},
    pre:['山の 風に 乗って、ぼくの 鳥たちが 飛ぶ！'],win:'風が やんだ……。',after:['タカネシティの フウカさんは、ぼくの あこがれ なんだ。']},
  c_daichi:{cls:'やまおとこ',name:'ダイチ',rate:34,team:[['goroiwa',32],['iwamogu',34]],look:{style:'short',hair:0x3a2a1a,top:0x8a5a2a,topD:0x6a3a1a,beard:true,cap:0x5a7a3a,pants:0x4a4a3a},
    pre:['どうくつで 声を 出すと、ひびいて おもしろいぞ！'],win:'声も 出ない……。',after:['でこぼこの 地面には、モンスターが ひそんでおる。']},
  c_mio:{cls:'たんけんか',name:'ミオ',rate:36,team:[['miminaga',33],['hotaden',33],['kirakoro',34]],look:{style:'bun',hair:0x3a2a1a,top:0xe0b060,topD:0xc09040,cap:0xe8d8a8,dress:false,pants:0x6a5a3a},
    pre:['たんけんの じゃまは させないよ！'],win:'たんけんは まだ 終わらない！',after:['おおひろまには、地底の 湖が あるんだ。']},
  c_tetsu:{cls:'やまおとこ',name:'テツ',rate:36,team:[['iwamogu',33],['tsuraran',33],['gansekidon',34]],look:{style:'short',hair:0x3a2a1a,top:0x8a5a2a,topD:0x6a3a1a,beard:true,cap:0x5a7a3a,pants:0x4a4a3a},
    pre:['岩の モンスターなら、まかせとけ！'],win:'岩が くだけた……。',after:['つらら みたいな モンスターは、天井から 落ちてくるぞ。']},
  c_ganji:{cls:'やまおとこ',name:'ガンジ',rate:38,team:[['ishigaeru',35],['gansekidon',35],['iwamogu',35]],look:{style:'short',hair:0x3a2a1a,top:0x8a5a2a,topD:0x6a3a1a,beard:true,cap:0x5a7a3a,pants:0x4a4a3a},
    pre:['おおひろまへ ようこそ！ 一勝負 いくぞ！'],win:'ガハハ、強いのう！',after:['ひびき石を 3つ つづけて 鳴らすと、何かが 起きるらしい。']},
  c_hiro:{cls:'たんけんか',name:'ヒロ',rate:38,team:[['tsuraran',35],['mofutanu',34],['kagamiko',35]],look:{style:'spiky',hair:0x2a1a12,top:0xe0b060,topD:0xc09040,cap:0xe8d8a8,pants:0x6a5a3a},
    pre:['この どうくつの なぞは、ぼくが とく！'],win:'なぞが とけない……。',after:['ひびき石は、鳴らしてから しばらくすると しずまって しまうんだ。']},
  c_nagi:{cls:'つりびと',name:'ナギ',rate:36,team:[['namigame',35],['ishigaeru',36]],look:{style:'short',hair:0xdddddd,top:0x2a4a80,topD:0x1a3a60,beard:true,cap:0xf4f4f4,pants:0x3a3a4a},
    pre:['地底の 湖でも、つりは できるんじゃ！'],win:'糸が 切れた……。',after:['この 湖の 水は、とても つめたいぞ。']},
  c_kaname:{cls:'エリート',name:'カナメ',rate:44,team:[['kirakoro',36],['hibikimimi',36],['tsuraragi',37]],look:{style:'short',hair:0x2a2a4a,top:0x4a4a8a,topD:0x2a2a6a,pants:0x2a2a3a},
    pre:['ここまで 来たか。でも、ぼくは ちがうよ。'],win:'……ひびきが 足りなかった。',after:['おくの さらに おくには、ふしぎな 気配が ある。']},
  tg_kaito:{cls:'ジムトレーナー',name:'カイト',rate:44,team:[['kazekirio',38],['umidory',38]],look:{style:'spiky',hair:0x3a5a8a,top:0x78c8f0,topD:0x58a8d0,pants:0xf4f4f4},
    pre:['風に 飛ばされないように 気を つけな！'],win:'風向きが 変わった……。',after:['風の 床は、向きを よく 見るんだ。']},
  tg_aoi:{cls:'ジムトレーナー',name:'アオイ',rate:44,team:[['kazekirio',38],['kazandori',39]],look:{style:'bun',hair:0x3a5a8a,top:0x78c8f0,topD:0x58a8d0,dress:true,pants:0xf4f4f4},
    pre:['空の 上の 勝負よ！'],win:'落ちちゃった……。',after:['フウカさんは、いつも 空を 見ているの。']},
  tg_haruto:{cls:'ジムトレーナー',name:'ハルト',rate:44,team:[['kazekirio',39],['tsuraragi',39]],look:{style:'short',hair:0x2a2a2a,top:0x78c8f0,topD:0x58a8d0,pants:0xf4f4f4},
    pre:['フウカさんの 前に、ぼくを こえていけ！'],win:'見事な 風さばきだ……。',after:['フウカさんの 鳥たちは、空の 王者だよ。']},
  tg_fuuka:{cls:'ジムリーダー',name:'フウカ',rate:130,team:[['umidory',39],['kazandori',40],['umidory',41],['kazekirio',42]],look:{model:'fuuka',style:'bun',hair:0x78c8f0,hair2:0x98e0ff,top:0xf4f4f4,topD:0xd4d4d4,dress:true,pants:0x3a5a8a,boot:0x3a5a8a},
    pre:['ようこそ、風の ジムへ。わたしは フウカ。','空を 飛ぶ ものたちの 力、見せてあげる！'],win:'……いい 風が ふいたわ。',
    after:['風は 目に 見えないけれど、たしかに そこに ある。','あなたの 強さも、きっと そういう ものね。'],
    onWin:async()=>{const N='ジムリーダーの フウカ';G.flags.badges=G.flags.badges||{};G.flags.badges.takane=1;await say(['あなたに この ツバサバッジを。'],N);sfx('badge');await say(['ツバサバッジを 手に入れた！']);
      G.bag.ballultra=(G.bag.ballultra||0)+3;sfx('get');await say(['ボールウルトラを 3個 もらった！']);await say(['さいきん、空を 黒い 影が 飛ぶのを よく 見るの。','それと……北の がけくずれは、わたしの 子たちで かたづけたわ。','7ばんどうろを ぬければ オオアミシティよ。気を つけてね。'],N);}},
  r7_ryuji:{cls:'ドラゴンつかい',name:'リュウジ',rate:44,team:[['tsurugidora',41],['kazekirio',42]],look:{style:'spiky',hair:0x8a2a2a,top:0x5a2a6a,topD:0x3a1a4a,pants:0x2a2a3a,boot:0x1c1820},
    pre:['ドラゴンの 力、思い知れ！'],win:'ドラゴンが……負けた……。',after:['東の ぼうそうむらには、ドラゴンの 使い手が いるらしい。']},
  r7_sayaka:{cls:'エリート',name:'サヤカ',rate:44,team:[['inabikari',41],['makyou',42]],look:{style:'bun',hair:0x2a2a4a,top:0x4a4a8a,topD:0x2a2a6a,dress:true,pants:0xffd2a8},
    pre:['ここまで 来るなんて、なかなかね。'],win:'……くやしい！',get after(){return kfWhen(['オオアミシティの 黒い 塔、近づかない ほうが いいわ。'],['オオアミシティの 黒い 塔を、ひとりで 上りきった 子が いるんですって。','……まさか、あなたじゃ ないわよね？']);}},
  r7_genji:{cls:'やまおとこ',name:'ゲンジ',rate:40,team:[['gansekidon',41],['gamaiwa',42],['ganmogura',42]],look:{style:'short',hair:0x3a2a1a,top:0x8a5a2a,topD:0x6a3a1a,beard:true,cap:0x5a7a3a,pants:0x4a4a3a},
    pre:['がけくずれの 岩より、わしの モンスターの ほうが かたいぞ！'],win:'ガハハ、まいった！',after:['フウカさんの 鳥たちが、岩を どかして くれたんじゃ。']},
  r7_yuzu:{cls:'ピクニック',name:'ユズ',rate:38,team:[['tanuoyabun',41],['kokenonushi',42]],look:{style:'bun',hair:0x7a4a2a,top:0xf0d040,topD:0xd0b020,dress:true,pants:0xffd2a8},
    pre:['湖の そばで ピクニック中よ！ 勝負しましょ！'],win:'お弁当、ひっくりかえしちゃった……。',after:['この 湖、夕方に なると きれいなの。']},
  og_raita:{cls:'ジムトレーナー',name:'ライタ',rate:46,team:[['puraguru',47],['raidenga',47]],look:{style:'spiky',hair:0xf0c830,top:0x2a2a3a,topD:0x1a1a2a,pants:0xf0c830},
    pre:['ビリビリ いくぞ！'],win:'しびれた……。',after:['でんきの ゲートは、スイッチで 開け閉め できるんだ。']},
  og_miku:{cls:'ジムトレーナー',name:'ミク',rate:46,team:[['hibikimimi',47],['inabikari',48]],look:{style:'bun',hair:0xf0c830,top:0x2a2a3a,topD:0x1a1a2a,dress:true,pants:0xffd2a8},
    pre:['シラサトさんの ところへは、行かせない！'],win:'ゲートが 開いちゃった……。',after:['スイッチを ふむと、開いてた ゲートが しまるから 気を つけてね。']},
  og_gouki:{cls:'ジムトレーナー',name:'ゴウキ',rate:46,team:[['tanuoyabun',48],['raidenga',48]],look:{style:'short',hair:0x2a2a2a,top:0xf0c830,topD:0xd0a810,pants:0x2a2a3a},
    pre:['ノーマルの 底力、見せてやる！'],win:'ふつうに 負けた……。',after:['シラサトさんは、だれにでも やさしいんだ。']},
  og_shirasato:{cls:'ジムリーダー',name:'シラサト',rate:140,team:[['hibikimimi',49],['puraguru',49],['tanuoyabun',50],['raidenga',51],['inabikari',52]],look:{model:'shirasato',style:'short',hair:0xf0c830,hair2:0xf8e060,top:0xf0c830,topD:0xd0a810,pants:0x2a2a3a},
    pre:['ようこそ オオアミジムへ。ぼくは シラサト。','ふつうの 力と、ひらめきの でんき。両方 見せて あげるよ！'],win:'……まいった。きみの 力は ほんもの だね。',
    get after(){const a=['この 町は、むかしから 道が 集まる 町なんだ。','いろんな 人と 出会って、きみは 強く なったんだね。'];return G.flags.matsunagaTold?a:a.concat('次は 東の 8ばんどうろの 先、ぼうそうむらだ。マツナガさんに よろしくね！');},
    onWin:async()=>{const N='ジムリーダーの シラサト';G.flags.badges=G.flags.badges||{};G.flags.badges.oami=1;await say(['この イナズマバッジを 受け取って。'],N);sfx('badge');await say(['イナズマバッジを 手に入れた！']);
      G.bag.maxrevive=(G.bag.maxrevive||0)+1;sfx('get');await say(['げんきのけっしょうを 1個 もらった！']);await say(['あの 黒い 塔の こと……何か あったら、いつでも 力を 貸すよ。'],N);await say(['そうだ。マウントフジへ 行く 手がかりを さがすなら、東の ぼうそうむらを たずねて みて。','ジムリーダーの マツナガさんは、とよっちょむらの 長老の 古い 友だちなんだ。','三神の ことにも くわしい。きっと、力に なって くれるよ。'],N);}},
  r8_shion:{cls:'つりびと',name:'シオン',rate:40,team:[['daiogani',48],['tobiuon',49]],look:{style:'short',hair:0xdddddd,top:0x2a4a80,topD:0x1a3a60,beard:true,cap:0xf4f4f4,pants:0x3a3a4a},
    pre:['大物が かかった……と 思ったら、トレーナーか！'],win:'ボウズだ……。',after:['この 海は、ぼうそうむらの 漁場なんだ。']},
  r8_nagisa:{cls:'サーファー',name:'ナギサ',rate:40,team:[['umidory',48],['rakkoole',49]],look:{style:'spiky',hair:0xe8c070,top:0x40c0e0,topD:0x20a0c0,pants:0xf0d060},
    pre:['いい 波 来てる！ 勝負も のっていこう！'],win:'波に のまれた～！',after:['ぼうそうむらの 先の 山は、ドラゴンの すみかさ。']},
  r8_gorou:{cls:'ベテラン',name:'ゴロウ',rate:48,team:[['tanuoyabun',49],['hyouen',49],['inabikari',50]],look:{style:'short',hair:0xaaaaaa,top:0x5a5a3a,topD:0x3a3a2a,beard:true,pants:0x3a3a2a},
    pre:['長年の 経験、なめるなよ！'],win:'わしも まだまだ じゃ。',after:['マツナガさんは、わしの 若いころからの 目標じゃ。']},
  cr_kaede:{cls:'ドラゴンつかい',name:'カエデ',rate:46,team:[['hanetokage',49],['tsunoryuu',50]],look:{style:'bun',hair:0x8a2a2a,top:0x5a2a6a,topD:0x3a1a4a,dress:true,pants:0x2a2a3a},
    pre:['ドラゴンの 山へ ようこそ。力を ためさせて もらうわ！'],win:'りゅうの 心が……ゆらいだ。',after:['山の てっぺんには、りゅうの 祭だんが あるの。']},
  cr_gouzan:{cls:'やまおとこ',name:'ゴウザン',rate:44,team:[['gansekidon',49],['tsuraragi',49],['gamaiwa',50]],look:{style:'short',hair:0x3a2a1a,top:0x8a5a2a,topD:0x6a3a1a,beard:true,cap:0x5a7a3a,pants:0x4a4a3a},
    pre:['とがった 岩より、わしは かたいぞ！'],win:'くだけた……。',after:['はしごは、上から 見ると 場所が わかりやすいぞ。']},
  bg_homura:{cls:'ジムトレーナー',name:'ホムラ',rate:48,team:[['hyouen',49],['kagaribi',49]],look:{style:'spiky',hair:0xd84a2a,top:0x5a2a6a,topD:0x3a1a4a,pants:0x2a2a3a},
    pre:['ドラゴンじゃ なくても 強いんだぜ！'],win:'もえつきた……。',after:['マツナガさんは ドラゴン ひとすじ。おれたちは いろんな タイプで 修行してるのさ。']},
  bg_konoha:{cls:'ジムトレーナー',name:'コノハ',rate:48,team:[['kokenonushi',49],['kamasamurai',50]],look:{style:'bun',hair:0x3a6a2a,top:0x5a2a6a,topD:0x3a1a4a,dress:true,pants:0xffd2a8},
    pre:['りゅうの 像の 前で、勝負よ！'],win:'りゅうに しかられちゃう……。',after:['像の 目が 光る 順番、見ていた？']},
  bg_raizou:{cls:'ジムトレーナー',name:'ライゾウ',rate:48,team:[['inabikari',50],['makyou',50]],look:{style:'short',hair:0x2a2a2a,top:0x5a2a6a,topD:0x3a1a4a,pants:0x2a2a3a},
    pre:['ここを 通りたければ、ぼくを たおせ！'],win:'見事……。',after:['マツナガさんは、きみの おじいさんの 古い 友だち なんだって。']},
  bg_matsunaga:{cls:'ジムリーダー',name:'マツナガ',rate:150,team:[['tsunoryuu',50],['zantetsuryu',51],['mizuchi',51],['gankenou',52],['soutenryuu',52],['ootsunoryuu',53]]/* ガンケンオウだけ ドラゴンでは ない（こおり対策） */,look:{model:'matsunaga',style:'short',hair:0xdddddd,top:0x5a2a6a,topD:0x3a1a4a,beard:true,pants:0x2a2a3a,boot:0x1c1820},
    pre:['ほう……おまえが あいつの まごか。','わしは マツナガ。この 村で りゅうと ともに 生きてきた。','りゅうの 力を、受けとめて みせい！'],win:'……見事じゃ。りゅうも おまえを みとめたようじゃ。',
    get after(){return G.flags.ending?['じいさんも おまえの 父も、無事に 帰ったそうじゃな。','……よう やった。あいつに、また 茶でも 飲もうと 伝えて くれ。']:['じいさんを たのんだぞ。'];},
    onWin:async()=>{const N='ジムリーダーの マツナガ';G.flags.badges=G.flags.badges||{};G.flags.badges.bousou=1;G.flags.matsunagaTold=1;await say(['この リュウバッジを 持っていけ。'],N);sfx('badge');await say(['リュウバッジを 手に入れた！']);
      await say(['三神の 言い伝えを 知っておるか。','空の 神、森の 神、そして 海の 神……。','海の 神は、海の 底の 町 カモガワシティの 遺跡に ねむると いう。','ミライポートから カモガワシティへ フェリーが 出ておる。船長には わしから 話して おこう。'].concat(jetHas()?[]:['ミライポートまでは、ジェットパックが べんりじゃ。','オオアミシティの どうぐやで 売っておるぞ。']),N);}},
  kg_umi:{cls:'ジムトレーナー',name:'ウミ',rate:50,team:[['daiogani',53],['tobiuon',54]],look:{style:'bun',hair:0x2a4a8a,top:0x2a8ab0,topD:0x1a6a90,dress:true,pants:0xf4f4f4},
    pre:['うずしおに のまれないでね！'],win:'あわあわ……。',after:['うずしおは 動いているの。すきまを ねらって！']},
  kg_kairi:{cls:'ジムトレーナー',name:'カイリ',rate:50,team:[['rakkoole',53],['umidory',54]],look:{style:'spiky',hair:0x2a4a8a,top:0x2a8ab0,topD:0x1a6a90,pants:0xf4f4f4},
    pre:['海の 底の 勝負、受けてたて！'],win:'しずんだ……。',after:['わかしおさんは、海の 神さまに 仕える 家の 人なんだ。']},
  kg_minato:{cls:'ジムトレーナー',name:'ミナト',rate:50,team:[['namigame',54],['mizuchi',54]],look:{style:'short',hair:0x2a4a8a,top:0x2a8ab0,topD:0x1a6a90,pants:0xf4f4f4},
    pre:['ここまで 来るとは……でも ここで 終わりだ！'],win:'波が ひいた……。',after:['わかしおさんは、すぐ そこだよ。']},
  kg_wakashio:{cls:'ジムリーダー',name:'わかしお',rate:160,team:[['namigame',55],['daiogani',55],['tobiuon',55],['mizuchi',56],['ootsunoryuu',57],['soutenryuu',58]],look:{model:'wakashio',style:'bun',hair:0x2a6ab0,hair2:0x4a8ad0,top:0xf4f4f4,topD:0xd4d4d4,dress:true,pants:0x2a6ab0,boot:0x1c1820},
    pre:['ようこそ、海の 底の ジムへ。わたしは わかしお。','海の 神さまに 仕える 者として……あなたの 心、見せて もらいます！'],win:'……あなたの 心は、すきとおった 海のよう。',
    after:['海の 神さまは、心を 見る。うそは 通じないの。','あなたなら……きっと。'],
    onWin:async()=>{const N='ジムリーダーの わかしお';G.flags.badges=G.flags.badges||{};G.flags.badges.kamogawa=1;await say(['この シオサイバッジを。'],N);sfx('badge');await say(['シオサイバッジを 手に入れた！']);
      G.bag.maxrevive=(G.bag.maxrevive||0)+2;sfx('get');await say(['げんきのけっしょうを 2個 もらった！']);await say(['町の 奥の 深海の 遺跡……あそこには、海の 神さまが ねむっているの。'],N);}},
  fj_ren:{cls:'エリート',name:'レン',rate:56,team:[['zantetsuryu',59],['hyouen',59],['inabikari',60]],look:{style:'short',hair:0x2a2a4a,top:0x8a2a2a,topD:0x6a1a1a,pants:0x2a2a3a},
    pre:['ここまで 登って くるとはな。'],win:'……山の 上は、やっぱり 甘くない。',after:['山頂には、三神の 祭だんが ある。']},
  fj_aya:{cls:'エリート',name:'アヤ',rate:56,team:[['kiraseki',59],['makyou',60],['soutenryuu',60]],look:{style:'bun',hair:0x6a2a4a,top:0x8a2a2a,topD:0x6a1a1a,dress:true,pants:0xffd2a8},
    pre:['火の 山の 力、思い知りなさい！'],win:'熱く なりすぎたわ……。',after:['溶岩の 川は、石の 橋を わたってね。']},
  fj_seiya:{cls:'エリート',name:'セイヤ',rate:56,team:[['hyouteigin',59],['tsuraragi',59],['hyougaia',60]],look:{style:'spiky',hair:0x3a5a8a,top:0x8a2a2a,topD:0x6a1a1a,pants:0x2a2a3a},
    pre:['足もとは 溶岩、頭の 上は 雪。この 山は、おもしろいだろ？','おれの 氷は、この 熱さでも とけないぜ！'],win:'……とけちまった。',after:['ドラゴンが こわいなら、氷の 仲間を つれて いけ。','山の 上では、きっと たよりに なる。']},
  fj_miyabi:{cls:'エリート',name:'ミヤビ',rate:56,team:[['kagaribi',59],['hakamajishi',59],['kamikakushi',60]],look:{style:'bun',hair:0x3a2a2a,top:0x8a2a2a,topD:0x6a1a1a,dress:true,pants:0xffd2a8},
    pre:['この 山はね、ひとりで 登る 人には きびしいの。','あなたと 仲間の きずな、見せて ちょうだい！'],win:'すてきな きずなね……。',get after(){return G.flags.ending?['あの 仮面の 人に、また 会ったの。仮面は、もう つけて いなかったわ。','「弟に 会えた」って、うれしそうに 笑ってた。']:['このあいだ、仮面を つけた 人が 登って いったの。','声を かけたら、少しだけ ふりむいて……なんだか、さびしそうだったわ。'];}},
  fj_masato:{cls:'エリート',name:'マサト',rate:56,team:[['kokenonushi',60],['narukaminagi',60],['kokuyouou',60],['gankenou',61]],look:{style:'short',hair:0x1a1a1a,top:0x8a2a2a,topD:0x6a1a1a,pants:0x2a2a3a},
    pre:['この 先は、さんちょうだ。','中途半端な 覚悟なら、ここで 止めて やる！'],win:'……その 覚悟、本物だな。',get after(){return G.flags.ending?['おまえなら やりとげると、おれは わかって いたぞ。','……いや、すまん。少し 心配だった。']:['さんちょうでは、つづけて 戦う ことに なるかも しれん。','薬は 足りて いるか？ 入口から 町へ もどって、ととのえて くるのも 手だぞ。'];}},
  fo_tatsuya:{cls:'ライバル',name:'タツヤ',rate:50,get team(){return [['tsubametto',11],['koroishi',11],[rivalStarter(),12]];},look:{model:'tatsuya',style:'spiky',hair:0xd86a2a,hair2:0xf08a3a,top:0x2a2a3a,topD:0x1a1a2a,pants:0x3a5ad0,boot:0xe8e8e8},
    pre:[],win:'……へえ。やるじゃん。',loss:'ふっ、まだまだ だな。',after:['……']},
  // 黒服の集団・タツヤ2回目（場面は js/areas/kurofuku.js）
  kf_kiyoshi1:{cls:'なぞの',name:'男',rate:70,bgm:'kiyoshi',team:[['yamibasa',28],['goroiwa',28],['bakumu',29],['lunapowan',30]],look:kfLook('kiyoshi'),pre:['神の モンスターを 知っているな。','力ずくで 聞きだして やろう！'],win:'……ほう。やるな。',loss:'ばかじゃね…',after:['……']},
  yh_kodama:{cls:'下っ端の',name:'コダマ',rate:40,team:[['yamibasa',29],['koromagu',29],['goroiwa',30]],look:kfLook('kodama'),pre:['見られたからには しょうがねえ！','おれさまの 強さに ビビるなよ！'],win:'まって？ おれ悪い？',loss:'へっ、見たか！',after:['……']},
  yh_tatsuya:{cls:'ライバル',name:'タツヤ',rate:60,get team(){return [['kazekirio',32],['gansekidon',32],['raidenga',33],[kfEvo(rivalStarter(),34),34]];},look:kfTatsuya(),pre:['いくぜ、さいきょー バトル！'],win:'うおっ……まじかよ！',loss:'よっしゃー！ さいきょー！',after:['……']},
  c_osugi:{cls:'下っ端の',name:'オオスギ',rate:46,team:[['ishigaeru',36],['magumajiro',34],['gansekidon',37]],look:kfLook('osugi'),pre:['おう、ちっこいの！ ここは 通行止めだ！','オレは 元 幹部だぞ！ 元！'],win:'ぐぬぬ……！ カチカチカチ……',after:['（オオスギは イライラして 爪を かんでいる……）','チッ！ 幹部の 座さえ とられなきゃ、今ごろ オレは……！','あの 仮面の 野郎……。こそこそ 何か 調べてやがるしよ。'],
    onWin:async c=>{setFace(c,'angry');await say(['まだだ！ オレは まだ 本気を 出してねえ！','おう モリタ！ 相棒！ そっちに 行ったぞー！'],'下っ端の オオスギ');await say(['……誰が 相棒だ。'],'おくから 聞こえる 声');}},
  c_kuro:{cls:'黒服の',name:'女',rate:44,team:[['gansekidon',37],['maobasa',37]],look:kfLook('kuro_f'),pre:['あら、子どもが 迷いこんだの？'],win:'うそでしょ……！',after:['モリタさまは、岩より かたい おかた。','でも、キヨシさまの 前だと、いつも ふるえて いるのよね……']},
  c_morita:{cls:'幹部の',name:'モリタ',rate:80,bgm:'kanbu',team:[['tsuraragi',38],['gamaiwa',39],['kiraseki',40],['ganmogura',40]],look:kfLook('morita'),pre:['じゃまを する ものは、','石の ように くだいて やるッ！！'],win:'……ばかな。この わたしが……',loss:'……しょせんは 子どもか。',after:['……']},
  r7_kamen:{cls:'幹部の',name:'仮面の男',rate:90,bgm:'kamen',team:[['maobasa',42],['makyou',43],['ganmogura',43],['tsurugidora',44]],look:kfLook('kamen'),pre:['どうしても 行くと いうなら……','力ずくで 止めるまでだ！！'],win:'……強く なったな。',loss:'……これで いい。ひきかえせ。',after:['……']},
  oa_guard:{cls:'黒服の',name:'男',rate:46,team:[['maobasa',44],['magumajiro',44]],look:kfLook('kuro_m'),pre:['じいさんを 返せ だと？','つまみ出して やる！'],win:'な、なんだ こいつ……',after:['……']},
  t1_kuro:{cls:'黒服の',name:'男',rate:46,team:[['yamihabu',44],['maobasa',45]],look:kfLook('kuro_m'),pre:['侵入者だ！ つかまえろ！'],win:'ぐっ……！',after:['上には 幹部たちが いるんだぞ……！']},
  t50_kuro:{cls:'黒服の',name:'女',rate:46,team:[['tsuraragi',45],['hyouen',45]],look:kfLook('kuro_f'),pre:['エレベーターから 出てきたのは だれ？'],win:'うそでしょ……',after:['この先は 階段よ。','キヨシさまは いちばん 上。']},
  t51_kodama:{cls:'下っ端の',name:'コダマ',rate:52,team:[['maobasa',45],['tsuraragi',45],['magumajiro',46]],look:kfLook('kodama'),pre:['あーっ！ また おまえか！','ここは おれさまが まかされた フロアだ！','今日こそ ぜったいに 通さねえからな！'],win:'まって？ おれ悪い？',after:['……'],onWin:c=>towerKodama(c)},
  t51_kuro:{cls:'黒服の',name:'女',rate:46,team:[['bakumu',45],['maobasa',45]],look:kfLook('kuro_f'),pre:['コダマなんかに まかせて られないわ！'],win:'……やるじゃない。',after:['コダマは へっぽこだけど、なぜか にくめないのよね。']},
  t52_a:{cls:'黒服の',name:'男',rate:46,team:[['gamaiwa',45],['kazandori',45]],look:kfLook('kuro_m'),pre:['階段は この先だ。通れる ものなら な！'],win:'ぐっ……',after:['53階には ウエノさまが いる。','近づくと、すごい ニオイが するぞ……']},
  t52_b:{cls:'黒服の',name:'女',rate:46,team:[['lunapowan',45],['ganmogura',45]],look:kfLook('kuro_f'),pre:['待ちなさい！'],win:'きゃあっ！',after:['……「あの方」の ことは、わたしたちも 知らないの。']},
  t52_osugi:{cls:'下っ端の',name:'オオスギ',rate:52,team:[['gamaiwa',46],['gansekidon',46],['magumajiro',46]],look:kfLook('osugi'),pre:['おう、待ってたぜ ちっこいの！','モリタの ところへは 行かせねえ！ 相棒だからな！'],win:'だああっ！ カチカチカチ……！',after:['……上の 階の モリタに 伝えとけ。','「相棒の オレは よく やった」ってな！']},
  t53_kuro:{cls:'黒服の',name:'女',rate:46,team:[['makyou',46],['parasodake',46]],look:kfLook('kuro_f'),pre:['ウエノさまの じゃまは させないわ！'],win:'ウエノさまに しかられる……',after:['この階に 長く いると、鼻が まがりそう……','あなたも 早く 出た ほうが いいわよ。']},
  t53_ueno:{cls:'幹部の',name:'ウエノ',rate:100,bgm:'kanbu',team:[['kerodokuou',45],['sumiregasa',46],['parasodake',46],['yamihabu',47]],look:kfLook('ueno'),pre:['ガハハハ！ いい ニオイだろう？','オレさま 特製の 毒ガスよ！','モリタの やつが てこずった こぞう……','オレさまが たおせば、オレさまの 勝ちだ！'],win:'ぐおお……！ この オレさまが……！',loss:'ガハハ！ ねんねしな！',after:['……'],onWin:c=>towerUeno(c)},
  t54_a:{cls:'黒服の',name:'男',rate:46,team:[['ganmogura',47],['maobasa',47]],look:kfLook('kuro_m'),pre:['モリタさまの ところへは 行かせねえ！'],win:'くそっ……',after:['モリタさま、さっきから ずっと ふるえて いるんだ……']},
  t54_b:{cls:'黒服の',name:'女',rate:46,team:[['lunapowan',47],['tsuraragi',47]],look:kfLook('kuro_f'),pre:['ここまで 来るなんて……！'],win:'なんて 子……',after:['キヨシさまは 屋上に、黒い 鳥を 待たせて いるわ。']},
  t54_morita:{cls:'幹部の',name:'モリタ',rate:110,bgm:'kanbu',team:[['tsuraragi',47],['kiraseki',48],['gamaiwa',48],['ganmogura',49]],look:kfLook('morita'),pre:['キ、キヨシさまが すぐ 上に いらっしゃるのだ……','ま、負ける わけには いかんのだ……！'],win:'……ま、また しても……',loss:'……た、たすかった……',after:['……'],onWin:c=>towerMorita(c)},
  t55_a:{cls:'黒服の',name:'男',rate:46,team:[['maobasa',48],['ganmogura',47]],look:kfLook('kuro_m'),pre:['キヨシさまの 前で、ぶざまな まねは できねえ！'],win:'も、申しわけ ありません、キヨシさま……',after:['仮面の 幹部？ キヨシさまに こっぴどく しかられてたぜ。','今は どこに いるのやら……']},
  t55_b:{cls:'黒服の',name:'女',rate:46,team:[['makyou',48],['hyouen',47]],look:kfLook('kuro_f'),pre:['ここは 最上階。あなたの 旅も ここまでよ！'],win:'……っ！',after:['……この 子、いったい 何者なの？']},
  t55_kiyoshi:{cls:'黒服の ボス',name:'キヨシ',rate:150,bgm:'kiyoshi',team:[['maobasa',48],['gansekidon',48],['makyou',49],['bakumu',49],['lunapowan',51]],look:kfLook('kiyoshi'),pre:['とよっちょむらでは 遊んで やったが……','今日は ちがう。本気で 行くぞ！'],win:'……ばかな……！',loss:'……身の ほどを 知れ。',after:['……']},
  // 終章（場面は js/areas/shumaku.js）
  mp_tatsuya:{cls:'ライバル',name:'タツヤ',rate:110,get team(){return [['kazekirio',52],['gansekidon',52],['yamaoroshi',52],['raidenga',53],['maobasa',53],[kfEvo(rivalStarter(),55),55]];},look:kfTatsuya(),pre:['いくぜ！ さいきょー バトルだ！！'],win:'くっそー！ また 負けたー！',loss:'よっしゃー！ さいきょー！！',after:['……']},
  kr_ueno:{cls:'幹部の',name:'ウエノ',rate:120,bgm:'kanbu',team:[['yoroiken',56],['gekkahyou',56],['kerodokuou',57],['sumiregasa',57],['parasodake',58],['yamihabu',59]],look:kfLook('ueno'),pre:['オレさまの 毒は、海の 水より 深いぜえ！'],win:'ぐおお……！ また こいつかよ……！',loss:'ガハハ！ 海の 底で ねんねしな！',after:['……']},
  fj_terui:{cls:'幹部の',name:'仮面の男',rate:150,bgm:'kamen',team:[['hakutouou',61],['raidenga',62],['ganmogura',62],['makyou',63],['zantetsuryu',63],['uppy',64]],look:kfLook('kamen'),pre:['手かげんは しない。……来い！'],win:'……ここまで だな。',loss:'……まだ、行かせる わけには いかない。',after:['……']},
  fj_kiyoshi:{cls:'黒服の ボス',name:'キヨシ',rate:200,bgm:'kiyoshi',team:[['maobasa',62],['gansekidon',62],['kazandori',63],['lunapowan',63],['bakumu',64],['minezou',66,'minezouJ']],look:kfLook('kiyoshi'),pre:['あの方の 世界に、おまえの 居場所は ない！'],win:'……ばかな……！ ミネゾーウまで……！',loss:'……終わりだ、小僧。',after:['……']},
  fj_father:{cls:'',name:'父さん',rate:0,bgm:'last',team:[['daiogani',65],['suishouou',65],['hyouen',66],['kokenonushi',66],['mizuchi',67],['soutenryuu',69]],look:kfLook('anokata',{bare:1}),pre:['わたしの 願いの 重さ……その 身で 知るがいい！'],win:'……なぜだ……。',loss:'……ねむれ。目が 覚めれば、涙の ない 世界だ。',after:['……']},
  ed_terui:{cls:'',name:'兄さん',rate:200,bgm:'kamen',team:[['hakutouou',68],['raidenga',68],['ganmogura',68],['makyou',69],['suishouou',69],['zantetsuryu',71]],look:kfLook('terui'),pre:['さあ、思いっきり 来い！'],win:'ははっ、まいった まいった！',loss:'まだまだ、兄ちゃんの 勝ちだな！',after:['……']},
  // お願いごと（js/areas/side.js）
  sq_cargo1:{cls:'黒服の',name:'男',rate:50,team:[['yamibasa',25],['koishikuro',21]],look:kfLook('kuro_m'),pre:['見られたからには、ただじゃ おかねえ！'],win:'なっ……！',after:['……']},
  sq_cargo2:{cls:'黒服の',name:'女',rate:50,team:[['dokushima',17],['goroiwa',26]],look:kfLook('kuro_f'),pre:['じゃまを しないで！ 急ぎの 荷物なのよ！'],win:'うそでしょ……！',after:['……']},
  of_bucho:{cls:'黒服の',name:'部長',rate:56,team:[['maobasa',47],['yoroiken',48]],look:kfLook('kuro_m'),pre:['新人！ 遠慮は いらん！'],win:'……採用！！',after:['……']},
  of_kodama:{cls:'副所長代理の',name:'コダマ',rate:54,team:[['maobasa',48],['tsuraragi',48]],look:kfLook('kodama'),pre:['しょ、所長代理の 命令だから！ おれ 悪くないからな！'],win:'まって？ おれ悪い？',after:['……']},
  of_osugi:{cls:'所長代理の',name:'オオスギ',rate:70,bgm:'kanbu',team:[['gamaiwa',49],['gansekidon',49],['magumajiro',50]],look:kfLook('osugi'),pre:['来い、ちっこいの！','下の 階の 連中の めしは、オレが 守る！'],win:'……くそっ。……くそおっ！',after:['……']},
  tv_grunt:{cls:'黒服の',name:'女',rate:58,team:[['maobasa',52],['yoroiken',52]],look:kfLook('kuro_f'),pre:['生放送の じゃまは、させないわ！'],win:'テ、テレビの 前で……！',after:['……']},
  tv_morita:{cls:'幹部の',name:'モリタ',rate:120,bgm:'kanbu',team:[['tsuraragi',53],['kiraseki',53],['gamaiwa',54],['gansekidon',54],['ganmogura',55]],look:kfLook('morita'),pre:['ぜ、全国の 前だろうと……！','岩は、くだけん！！'],win:'……くだけた、か。',after:['……']},
  of_re:{cls:'社長の',name:'オオスギ',rate:120,bgm:'kanbu',team:[['gamaiwa',69],['gansekidon',69],['maobasa',69],['tsuraragi',69],['yoroiken',70],['magumajiro',71]],look:kfLook('osugi'),pre:['床を よごしたら、そうじさせるからな！'],win:'だあーっ！ 負けた！',after:['……']},
  sh_kodama:{cls:'悪役の',name:'コダマ',rate:30,team:[['yamibasa',26],['koromagu',26]],look:kfLook('kodama'),pre:['お、おれは 悪の 手下、コダマさまだ！','……これ、台本 あるの？'],win:'まって？ おれ悪い？',loss:'え、勝っちゃった。……いいの？',after:['……']},
  sh_osugi:{cls:'悪の 幹部',name:'オオスギ',rate:46,bgm:'leader',team:[['ishigaeru',27],['goroiwa',27],['erimakiba',29]],look:kfLook('osugi'),pre:['ふはははは！ くさむら仮面よ！','この 町の 弁当は、ぜんぶ オレが いただいた！'],win:'ぐわああーっ！ お、おぼえて いやがれーっ！',loss:'ふはは……って、おい。ここは おまえが 勝つ とこだろ！',after:['……']},
  sq_ken1:{cls:'剣士',name:'ムサシロウ',rate:70,team:[['kamasamurai',42],['tsujikama',42]],look:{style:'short',hair:0x1a1a22,top:0x2a3a6a,topD:0x1a2a4a,band:true,pants:0x3a3a4a},pre:['一本目！ いざ、尋常に 勝負！'],win:'見事……！',after:['……']},
  sq_ken2:{cls:'剣士',name:'ムサシロウ',rate:90,bgm:'leader',team:[['mushakabuto',43],['tsurugidora',44]],look:{style:'short',hair:0x1a1a22,top:0x2a3a6a,topD:0x1a2a4a,band:true,pants:0x3a3a4a},pre:['二本目！ これが 拙者の 切り札！'],win:'……完敗で ござる。',after:['……']},
  sq_quit1:{cls:'黒服の',name:'男',rate:50,team:[['maobasa',48],['yoroiken',48]],look:kfLook('kuro_m'),pre:['裏切り者の 味方を する 気か！'],win:'ぐっ……！',after:['……']},
  sq_comp1:{cls:'黒服の',name:'男',rate:50,team:[['yamibasa',28],['erimakiba',29]],look:kfLook('kuro_m'),pre:['この 羅針盤は、あの方への みやげだ！ 渡すか！'],win:'ちっ……！',after:['……']},
  sq_comp2:{cls:'黒服の',name:'女',rate:50,team:[['goroiwa',28],['erikurou',30]],look:kfLook('kuro_f'),pre:['しつこい 子ね！ 海に しずめて あげるわ！'],win:'そんな……！',after:['……']},
  sq_quit2:{cls:'黒服の',name:'男',rate:50,team:[['yamihabu',48],['tsuraragi',49]],look:kfLook('kuro_m'),pre:['おれだって、好きで やってる わけじゃ……！ いや、行くぞ！'],win:'……まけた……',after:['……']},
};
// ライバル（タツヤ）の最初の1匹：主人公の1匹が有利になるタイプ
// タツヤの相棒：主人公の相棒に有利なタイプを選ぶ（ほのお→みず、みず→くさ、くさ→ほのお）。長老の家で持っていったものがあればそれ
function rivalStarter(){if(typeof G.flags.rivalTook==='string')return G.flags.rivalTook;return {hinokon:'mizutama',mizutama:'happaru',happaru:'hinokon'}[G.flags.starter]||'mizutama';}
function trainerDone(id){return !!(G.flags.trainers&&G.flags.trainers[id]);}
// マップにトレーナーを置く。ry はトレーナーが向いている方向（この方向に視線が伸びる）
function addTrainer(mp,id,x,z,ry,sight){const T=TRAINERS[id];const c=addNPC(mp,T.look,x,z,ry,null,(c,dt)=>{if(!c.trWalking)turnTo(c,c.trRy,dt,4);});
  c.trainer=Object.assign({id,sight:sight||5.5},T);c.trRy=ry;c.onTalk=async()=>trainerTalk(c);return c;}
function trWho(T){if(!T.cls)return T.name;return T.cls+(/の$/.test(T.cls)?' ':'の ')+T.name;}
async function trainerTalk(c){const T=c.trainer;if(trainerDone(T.id)){const R=GYM_RE[T.id];if(R&&G.flags.gameClear)return gymRematch(c,R);await say(T.after,trWho(T));return;}await trainerBattle(c);}
/* ジムリーダーとの 再戦：クリアの あと、何度でも。6体・Lv74〜84。賞金は 初めての 半分の 割合、バッジや 道具は もう もらえない */
const GYM_RE={
  hs_iwai:{pre:['世界を 救った おまえに、手加減は いらんな。','今の わしの 岩、砕けるものなら 砕いてみろ！'],team:[['yadoiwa',74],['gamaiwa',74],['gansekidon',75],['ganmogura',75],['gankenou',76],['suishouou',76]]},
  sg_shizuku:{pre:['あれから わたしの 流れも、ずっと 深く なったのよ。','さあ、もう一度 受けてみて！'],team:[['rakkoole',75],['fuwakura',75],['namigame',76],['tobiuon',76],['daiogani',77],['uzushion',77]]},
  mg_satori:{pre:['また 来ると、わかっていたわ。','でも、今日の 勝負の 行方は……まだ 見えない。'],team:[['bakumu',76],['lunapowan',76],['fukuroujii',77],['makyou',77],['ichimatsu',78],['yurameki',78]]},
  yg_hibana:{pre:['待ってたよ！ 今の あたしは、前より ずっと 熱いよ！'],team:[['kagaribi',77],['kazandori',77],['hyouen',78],['magumajiro',78],['raiharion',79],['glencon',79]]},
  tg_fuuka:{pre:['また いい 風を 連れて きたのね。','今度は 嵐を 見せて あげる！'],team:[['kazekirio',78],['yuuhibane',78],['maizuru',79],['hakutouou',79],['kokuyouou',80],['kazamidori',80]]},
  og_shirasato:{pre:['やあ、また 会えたね。ぼくも 腕を みがいて いたんだ。','本気で いくよ！'],team:[['tanuoyabun',79],['raidenga',79],['inabikari',80],['goroneko',80],['fukugitsune',81],['raiharion',81]]},
  bg_matsunaga:{pre:['ほう、また 来たか。','りゅうたちも、おまえと 戦いたくて うずうず しておるわ！'],team:[['mizuchi',80],['zantetsuryu',80],['raiharion',81],['hisuijin',81],['soutenryuu',81],['ootsunoryuu',82]]},
  kg_wakashio:{pre:['おかえりなさい。海も あなたを 待って いました。','今の わたしの すべてを、受けとめて ください！'],team:[['uzushion',82],['tobiuon',82],['daiogani',83],['mizuchi',83],['soutenryuu',84],['ootsunoryuu',84]]}
};
/* ジムの 入口の 人：クリアの あとは 再戦の ことを 教えてくれる */
function gymGuide(id,L){if(!G.flags.gameClear)return L;const n=TRAINERS[id].name,q=GYM_RE[id].team.map(x=>x[1]);return['チャンピオンへの 道を 行くなら、うちの リーダーを 忘れちゃ こまるよ！',n+'さんは、あれから さらに 強く なった。今は Lv'+Math.min(...q)+'〜'+Math.max(...q)+'の 6体を つれて いるんだ。','話しかければ、何度でも 再戦 できるよ。腕だめしに どうぞ！'];}
async function gymRematch(c,R){const T=c.trainer,N=trWho(T);await say(T.after,N);await say([T.name+'に もう一度 勝負を 挑みますか？']);if(await choose(['もう一度 勝負する！','また 今度'])!==0)return;
  c.trainer=Object.assign({},T,{team:R.team,pre:R.pre,rate:T.rate/2,onWin:null});try{return await trainerBattle(c);}finally{c.trainer=T;}}
// 「！」の吹き出し
function exclaim(c){const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d');g.fillStyle='#fff';g.strokeStyle='#222';g.lineWidth=4;g.beginPath();g.arc(32,30,24,0,6.3);g.fill();g.stroke();g.fillStyle='#e23';g.font='bold 40px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('！',32,31);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:false}));s.scale.set(0.6,0.6,1);s.position.set(0,2.2,0);s.renderOrder=10;c.grp.add(s);return s;}
// 視線のチェック（フィールドの毎フレーム）
function trainerSight(){if(G.mode!=='field'||dlg.open||!G.map||!G.team.some(m=>m.hp>0))return;const p=player.grp.position;
  for(const c of G.map.npcs){const T=c.trainer;if(!T||trainerDone(T.id)||c.trBusy)continue;const dx=p.x-c.grp.position.x,dz=p.z-c.grp.position.z;const fx=Math.sin(c.trRy),fz=Math.cos(c.trRy);
    const along=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx);if(along>0.3&&along<T.sight*(inp.crouch?0.55:1)&&side<(T.wide||0.9)&&Math.abs((player.st.y||0)-(c.grp.position.y||0))<1){c.trBusy=true;trainerSpot(c);return;}}}
async function trainerSpot(c){G.mode='trans';inp.keys.clear();inp.jx=inp.jz=0;const ex=exclaim(c);sfx('enc');await wait(700);c.grp.remove(ex);
  const p=player.grp.position,d=Math.hypot(p.x-c.grp.position.x,p.z-c.grp.position.z);const gp=c.boatRide?2.5:1.1;if(d>gp+0.2){c.trWalking=true;const k=(d-gp)/d;await walkTo(c,c.grp.position.x+(p.x-c.grp.position.x)*k,c.grp.position.z+(p.z-c.grp.position.z)*k,3.2);c.trWalking=false;}
  lookAt(player,c);c.talking=true;await trainerBattle(c);c.talking=false;c.trBusy=false;if(c.home&&c.grp.parent&&Math.hypot(c.grp.position.x-c.home[0],c.grp.position.z-c.home[1])>0.3){c.trWalking=true;walkTo(c,c.home[0],c.home[1],2.6).then(()=>{c.trWalking=false;});}}
async function trainerBattle(c){const T=c.trainer;G.mode='trans';
  const team=T.team.map(([id,lv,mdl])=>newMon(id,lv,mdl));const who=trWho(T);const res=await startBattle(team[0],false,{id:T.id,who,cls:T.cls,name:T.name,look:T.look,bgm:T.bgm,pre:T.pre,team,i:0,win:T.win,loss:T.loss,prize:Math.max(...T.team.map(x=>x[1]))*T.rate});
  if(res==='win'&&T.onWin){G.mode='trans';c.talking=true;lookAt(player,c);await T.onWin(c);c.talking=false;G.mode='field';}return res;}
/* クリアの あと：9〜11ばんどうろ と チャンピオンリーグ。lg1〜lg4 の 手持ちは 挑戦の たびに 決まる（endgame.js の egRoll） */
Object.assign(TRAINERS,{
  r9_kei:{cls:'ちょうせんしゃ',name:'ケイ',rate:60,team:[['goroneko',65],['raidenga',65],['makyou',66]],look:{style:'spiky',hair:0x1c1820,top:0x2a6ad0,topD:0x1a4aa0,pants:0x3b3b5c},pre:['リーグに 行く 前の 腕だめしだ！'],win:'……まだまだ 修行が 足りないか。',after:['バッジを 8つ 集めた トレーナーだけが、リーグに 出られるんだ。']},
  r9_mio:{cls:'ちょうせんしゃ',name:'ミオ',rate:60,team:[['yurari',64],['kazamidori',66],['uzushion',67]],look:{style:'bun',hair:0x2a1a14,top:0xe05a8a,topD:0xc03a6a,dress:true,pants:0xffd2a8},pre:['スタジアムは もうすぐよ。','でも、ここは 通さない！'],win:'強い……！',after:['スタジアムの 中にも、センターと 店が あるわ。']},
  r10_riki:{cls:'ぶどうか',name:'リキ',rate:62,team:[['hakutaku',67],['gansekidon',67],['ganmogura',68]],look:{style:'short',hair:0x1c1820,top:0xf4f4f4,topD:0xd4d4d4,band:true,pants:0xf0f0ea},pre:['はっ！ その 気合い、ためさせて もらう！'],win:'おす！ まいった！',after:['この 橋の 先に、大きな スタジアムが あるぞ！']},
  r10_ema:{cls:'がくしゃ',name:'エマ',rate:64,team:[['kodamame',64],['lunapowan',68],['yurameki',69]],look:{style:'bun',hair:0x2a1a14,top:0x7a5ac0,topD:0x5a3aa0,dress:true,pants:0xffd2a8},pre:['新しい モンスターの 研究中なの。','あなたの モンスターも 見せて！'],win:'なるほど……いい データが とれたわ。',after:['ユラリは Lv65で 進化するらしいわ。']},
  r11_sora:{cls:'たびびと',name:'ソラ',rate:64,team:[['fukuroujii',68],['kazamidori',68],['maobasa',69]],look:{style:'spiky',hair:0x1c1820,top:0x3aa080,topD:0x2a8060,cap:0xf0e0a0,pants:0x6a5a3a},pre:['空を 見ながら 旅を しているんだ。','さあ、勝負！'],win:'いい 風が 吹いたね。',after:['夕やけの 風車は、旅の 中でも いちばんの けしきさ。']},
  r11_gen:{cls:'ベテラン',name:'ゲン',rate:70,team:[['raiharion',70],['ookodama',70],['suishouou',71]],look:{style:'short',hair:0xe8e0c8,top:0x5a5a6a,topD:0x3a3a4a,beard:true,pants:0x3a3a3a},pre:['わしも 昔は、リーグに 挑戦したものじゃ。'],win:'ほっほっ……たいしたものじゃ。',after:['リーグの 4人は、挑戦の たびに ちがう モンスターを 使うぞ。']},
  lg1:{cls:'リーグせんし',name:'ヤスシ',rate:150,bgm:'leader',team:[['glencon',72]],look:{style:'spiky',hair:0x1c1820,top:0xe05a3a,topD:0xb03a1a,cape:true,pants:0xf4f0e0},pre:['ようこそ、チャンピオンリーグへ！','最初の 相手は おれだ！','熱い 勝負を しようぜ！'],win:'……見事だ。次の 部屋へ 進め！',after:['次の 部屋へ 進みなさい。']},
  lg2:{cls:'リーグせんし',name:'ガンダ',rate:150,bgm:'leader',team:[['glencon',73]],look:{style:'short',hair:0x1c1820,top:0x3a6ad0,topD:0x1a4aa0,beard:true,pants:0x2a2a3a},pre:['おれは ガンダ！','どんな タイプが 来ても、受けて 立つ！'],win:'くっ……おまえ、本物だな！',after:['次の 部屋へ 進みなさい。']},
  lg3:{cls:'リーグせんし',name:'トモコ',rate:150,bgm:'leader',team:[['glencon',75]],look:{style:'bun',hair:0x2a1a14,top:0x6a4ab0,topD:0x4a2a90,dress:true,pants:0xffd2a8},pre:['……あなたの 心、もう 見えているわ。','でも、わたしの 手持ちは 読めないでしょう？'],win:'……予測を こえたわ。',after:['次の 部屋へ 進みなさい。']},
  lg4:{cls:'リーグせんし',name:'イイダ',rate:150,bgm:'leader',team:[['glencon',77]],look:{style:'short',hair:0xe8e8e8,top:0xc89818,topD:0x987010,beard:true,pants:0x5a3a20},pre:['わしが 最後の とりでじゃ。','この先に 進みたければ、わしを こえて 行け！'],win:'……ほっほっ。決勝で 待っている 者が おるぞ。',after:['いよいよ 決勝じゃ。']},
  lgF:{cls:'ライバル',name:'タツヤ',rate:200,bgm:'final',team:[['kazekirio',79]],look:kfTatsuya(),pre:['……へへっ。やっぱり おまえが 来たか！','まよいの もりで 初めて 戦ってから……','ずっと、この日を 待ってたぜ！','さいきょー 決定戦だ！ 全力で 来い！！'],win:'……へへ。やっぱ おまえ、つえーや。',loss:'よっしゃー！ さいきょーは おれだー！',after:['また 勝負しようぜ！']}
});
/* 肩書きで 服が 決まる（mobs.js） */
Object.keys(TRAINERS).forEach(id=>{const T=TRAINERS[id];if(T.look&&!T.look.model){T.look.mobCls=T.cls;T.look.mobId=id;}});
/* 新章「三つ星の夜」：はざまの 世界の かげたち（旅の はじめに 会った 人の 思い出） */
{const D=(o)=>Object.assign({top:0x3a3466,topD:0x282250,pants:0x1c1838,hair:0x1a1630,skin:0xb8b0dc},o);Object.assign(TRAINERS,{
  hz1a:{cls:'かげの',name:'ケンタ',rate:70,team:[['kamasamurai',77],['kazekirio',77],['mushakabuto',78]],look:D({style:'short'}),pre:['……ねえ。むしモンスター、すきだった？','あの日の つづきを、しようよ。'],win:'……そっか。もう、つづきじゃ ないんだね。',after:['きみが 旅に 出た 日の、朝の においが する……。']},
  hz1b:{cls:'かげの',name:'ミホ',rate:70,team:[['hakutaku',78],['sumiregasa',77],['makyou',78]],look:D({style:'bun',dress:true}),pre:['さかさまの 村では、さよならも さかさまなの。','「はじめまして」、チャンピオン。'],win:'「また あした」。……ふふ。',after:['鐘を 鳴らすと、橋が 入れかわるの。来た 道も、ちゃんと おぼえて おいてね。']},
  hz1c:{cls:'かげの',name:'タクミ',rate:74,team:[['gansekidon',78],['raidenga',78],['zantetsuryu',79]],look:D({style:'spiky'}),pre:['オレたち、だれかの 思い出なんだって。','だったら、かっこよく おぼえて もらわないとな！'],win:'……いまの、かっこよかった？',after:['この先に、青い 火の 王さまが いるよ。迷子を まってるんだ。']},
  hz2a:{cls:'かげの',name:'花屋',rate:74,team:[['kokenonushi',78],['kerodokuou',78],['daiogani',79]],look:D({style:'bun',dress:true,top:0x2a4a6a,topD:0x1a3a5a}),pre:['水の 底でも、花は 咲くのよ。','……だれかが、おぼえて いて くれれば。'],win:'きれいな 戦い。花びら みたい。',after:['大きな 貝に ふれると、海流の むきが 変わるわ。']},
  hz2b:{cls:'かげの',name:'つりびと',rate:74,team:[['tobiuon',78],['mizuchi',79],['suishouou',79]],look:D({style:'short',top:0x2a4a6a,topD:0x1a3a5a,cap:0x1a3050}),pre:['ここじゃ、つるのは 魚じゃ ない。思い出さ。','おっ、大物が かかった！'],win:'……にがした 思い出は 大きいねえ。',after:['まちがえて おし流されても、だいじょうぶ。貝は どの 広場にも あるよ。']},
  hz2c:{cls:'かげの',name:'むすめ',rate:78,team:[['lunapowan',79],['hyouen',79],['ootsunoryuu',80]],look:D({style:'bun',dress:true,top:0x3a5a8a,topD:0x2a4a7a}),pre:['しずかに。あの子が、光の わを まわして いるの。','じゃまを するなら、わたしが 相手よ。'],win:'……あなたの 心、まよって いないのね。',after:['リンシオンの わは、まよいが 晴れると なるのよ。']},
  hz3a:{cls:'かげの',name:'旅人',rate:78,team:[['yamihabu',79],['maobasa',80],['gamaiwa',79]],look:D({style:'short',beard:true}),pre:['雨が、やまない。三年前の あの夜から、ずっとだ。','……きみは、朝を 知って いるか？'],win:'……ああ。まぶしいな、きみは。',after:['灯には じゅんばんが ある。石板を さがすと いい。']},
  hz3b:{cls:'かげの',name:'旅人',rate:78,team:[['ganmogura',80],['parasodake',79],['kiraseki',80]],look:D({style:'spiky'}),pre:['この 雨の 中で、灯を ともすのか。','……消えるのが、こわくないのか？'],win:'……消えても、また ともせば いい。そうか。',after:['まちがえると、灯は ぜんぶ 消える。落ちついて いけ。']},
  hz3c:{cls:'かげの',name:'黒服',rate:82,bgm:'kuro',team:[['maobasa',80],['bakumu',80],['kazandori',80],['ganmogura',81]],look:kfLook('kuro_m'),pre:['この先は、あの方が すべてを 捨てた 夜。','……奥から、子どもの 泣き声が 聞こえるんだ。'],win:'……朝に なったら、服を ぬごう。',after:['灯が 4つ そろえば、やみは 消える。']},
  hz4k:{cls:'',name:'キヨシの 影',rate:120,bgm:'kiyoshi',team:[['maobasa',82],['gansekidon',82],['kazandori',83],['lunapowan',83],['bakumu',84],['minezou',85,'minezouJ']],look:kfLook('kiyoshi'),pre:['だれも おまえなど 見て いない……。','だから、力で ふりむかせるのだ！'],win:'……見て……いて……',loss:'……ほら。やはり、ひとりだ。',after:['……']}
});}
