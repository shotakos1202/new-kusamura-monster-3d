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
  yg_hibana:{cls:'ジムリーダー',name:'ヒバナ',rate:120,team:[['kagaribi',31],['magumajiro',31],['hyouen',32],['glencon',33]],look:{style:'bun',hair:0xe84828,hair2:0xf86838,top:0xf8c030,topD:0xd8a010,dress:true,pants:0x7a1a0a,boot:0x3a1a0a},
    pre:['ようこそ ユノハマジムへ！ あたしが リーダーの ヒバナ！','この 町の 温泉より 熱い 勝負に しようね！'],win:'あちち……！ 負けちゃった！',
    after:['もえる 心が あれば、どこまでも 行けるよ！'],
    onWin:async()=>{const N='ジムリーダーの ヒバナ';G.flags.badges=G.flags.badges||{};G.flags.badges.yunohama=1;await say(['かった あかしに、この ホムラバッジを あげる！'],N);sfx('get');await say(['ホムラバッジを 手に入れた！']);
      G.bag.hyperpotion=(G.bag.hyperpotion||0)+2;sfx('get');await say(['すげーくすりを 2個 もらった！']);await say(['そうそう、北の 山道を ふさいでた 岩、あたしの 子たちで どかしておくね！','6ばんどうろの 先には、ひびきの どうくつが あるよ。'],N);}},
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
  tg_kaito:{cls:'ジムトレーナー',name:'カイト',rate:44,team:[['kazekirio',36],['umidory',36]],look:{style:'spiky',hair:0x3a5a8a,top:0x78c8f0,topD:0x58a8d0,pants:0xf4f4f4},
    pre:['風に 飛ばされないように 気を つけな！'],win:'風向きが 変わった……。',after:['風の 床は、向きを よく 見るんだ。']},
  tg_aoi:{cls:'ジムトレーナー',name:'アオイ',rate:44,team:[['kazekirio',36],['kazandori',37]],look:{style:'bun',hair:0x3a5a8a,top:0x78c8f0,topD:0x58a8d0,dress:true,pants:0xf4f4f4},
    pre:['空の 上の 勝負よ！'],win:'落ちちゃった……。',after:['フウカさんは、いつも 空を 見ているの。']},
  tg_haruto:{cls:'ジムトレーナー',name:'ハルト',rate:44,team:[['kazekirio',37],['tsuraragi',37]],look:{style:'short',hair:0x2a2a2a,top:0x78c8f0,topD:0x58a8d0,pants:0xf4f4f4},
    pre:['フウカさんの 前に、ぼくを こえていけ！'],win:'見事な 風さばきだ……。',after:['フウカさんの 鳥たちは、空の 王者だよ。']},
  tg_fuuka:{cls:'ジムリーダー',name:'フウカ',rate:130,team:[['umidory',37],['kazandori',38],['umidory',39],['kazekirio',40]],look:{style:'bun',hair:0x78c8f0,hair2:0x98e0ff,top:0xf4f4f4,topD:0xd4d4d4,dress:true,pants:0x3a5a8a,boot:0x3a5a8a},
    pre:['ようこそ、風の ジムへ。わたしは フウカ。','空を 飛ぶ ものたちの 力、見せてあげる！'],win:'……いい 風が ふいたわ。',
    after:['風は 目に 見えないけれど、たしかに そこに ある。','あなたの 強さも、きっと そういう ものね。'],
    onWin:async()=>{const N='ジムリーダーの フウカ';G.flags.badges=G.flags.badges||{};G.flags.badges.takane=1;await say(['あなたに この ツバサバッジを。'],N);sfx('get');await say(['ツバサバッジを 手に入れた！']);
      G.bag.ballultra=(G.bag.ballultra||0)+3;sfx('get');await say(['ボールウルトラを 3個 もらった！']);await say(['さいきん、空を 黒い 影が 飛ぶのを よく 見るの。','それと……北の がけくずれは、わたしの 子たちで かたづけたわ。','7ばんどうろを ぬければ オオアミシティよ。気を つけてね。'],N);}},
  r7_ryuji:{cls:'ドラゴンつかい',name:'リュウジ',rate:44,team:[['tsurugidora',39],['kazekirio',40]],look:{style:'spiky',hair:0x8a2a2a,top:0x5a2a6a,topD:0x3a1a4a,pants:0x2a2a3a,boot:0x1c1820},
    pre:['ドラゴンの 力、思い知れ！'],win:'ドラゴンが……負けた……。',after:['東の ぼうそうむらには、ドラゴンの 使い手が いるらしい。']},
  r7_sayaka:{cls:'エリート',name:'サヤカ',rate:44,team:[['inabikari',39],['makyou',40]],look:{style:'bun',hair:0x2a2a4a,top:0x4a4a8a,topD:0x2a2a6a,dress:true,pants:0xffd2a8},
    pre:['ここまで 来るなんて、なかなかね。'],win:'……くやしい！',after:['オオアミシティの 黒い 塔、近づかない ほうが いいわ。']},
  r7_genji:{cls:'やまおとこ',name:'ゲンジ',rate:40,team:[['gansekidon',39],['gamaiwa',40],['ganmogura',40]],look:{style:'short',hair:0x3a2a1a,top:0x8a5a2a,topD:0x6a3a1a,beard:true,cap:0x5a7a3a,pants:0x4a4a3a},
    pre:['がけくずれの 岩より、わしの モンスターの ほうが かたいぞ！'],win:'ガハハ、まいった！',after:['フウカさんの 鳥たちが、岩を どかして くれたんじゃ。']},
  r7_yuzu:{cls:'ピクニック',name:'ユズ',rate:38,team:[['tanuoyabun',39],['kokenonushi',40]],look:{style:'bun',hair:0x7a4a2a,top:0xf0d040,topD:0xd0b020,dress:true,pants:0xffd2a8},
    pre:['湖の そばで ピクニック中よ！ 勝負しましょ！'],win:'お弁当、ひっくりかえしちゃった……。',after:['この 湖、夕方に なると きれいなの。']},
  og_raita:{cls:'ジムトレーナー',name:'ライタ',rate:46,team:[['puraguru',43],['raidenga',43]],look:{style:'spiky',hair:0xf0c830,top:0x2a2a3a,topD:0x1a1a2a,pants:0xf0c830},
    pre:['ビリビリ いくぞ！'],win:'しびれた……。',after:['でんきの ゲートは、スイッチで 開け閉め できるんだ。']},
  og_miku:{cls:'ジムトレーナー',name:'ミク',rate:46,team:[['hibikimimi',43],['inabikari',44]],look:{style:'bun',hair:0xf0c830,top:0x2a2a3a,topD:0x1a1a2a,dress:true,pants:0xffd2a8},
    pre:['シラサトさんの ところへは、行かせない！'],win:'ゲートが 開いちゃった……。',after:['スイッチを ふむと、開いてた ゲートが しまるから 気を つけてね。']},
  og_gouki:{cls:'ジムトレーナー',name:'ゴウキ',rate:46,team:[['tanuoyabun',44],['raidenga',44]],look:{style:'short',hair:0x2a2a2a,top:0xf0c830,topD:0xd0a810,pants:0x2a2a3a},
    pre:['ノーマルの 底力、見せてやる！'],win:'ふつうに 負けた……。',after:['シラサトさんは、だれにでも やさしいんだ。']},
  og_shirasato:{cls:'ジムリーダー',name:'シラサト',rate:140,team:[['hibikimimi',45],['puraguru',45],['tanuoyabun',46],['raidenga',47],['inabikari',48]],look:{style:'short',hair:0xf0c830,hair2:0xf8e060,top:0xf0c830,topD:0xd0a810,pants:0x2a2a3a},
    pre:['ようこそ オオアミジムへ。ぼくは シラサト。','ふつうの 力と、ひらめきの でんき。両方 見せて あげるよ！'],win:'……まいった。きみの 力は ほんもの だね。',
    after:['この 町は、むかしから 道が 集まる 町なんだ。','いろんな 人と 出会って、きみは 強く なったんだね。'],
    onWin:async()=>{const N='ジムリーダーの シラサト';G.flags.badges=G.flags.badges||{};G.flags.badges.oami=1;await say(['この イナズマバッジを 受け取って。'],N);sfx('get');await say(['イナズマバッジを 手に入れた！']);
      G.bag.maxrevive=(G.bag.maxrevive||0)+1;sfx('get');await say(['げんきのけっしょうを 1個 もらった！']);await say(['あの 黒い 塔の こと……何か あったら、いつでも 力を 貸すよ。'],N);}},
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
