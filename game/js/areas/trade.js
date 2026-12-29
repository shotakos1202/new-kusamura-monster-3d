// areas/trade：ミライポートから 先の 6つの 町の「交換の家」（2026-12-29 オーナー依頼「交換の家 追加して」）。しくみは homes.js の npcTrade
// ジムの ある 8つの 町 ぜんぶに 1軒ずつ（ハナサキ＝hsLaugh、セセラギ＝sesTrade は 前から）。ほしい モンスターは、町に つくまでに 会える ものだけに する
/* 建てる：外の 家（看板つき）と スポーン。戸口の 前の 石畳は 町ごとに しく。go は 町の ほうに そのまま 書く（テストが 行き先を 文字で 読むため） */
function tradeHouse(mp,o){return townHouse(mp,Object.assign({w:6,d:5,h:3.2,face:'s',label:'交換の家',label2:'モンスターを 交換'},o));}
/* 部屋の まん中の 人が 交換する。o.deco で 町らしい 家具、o.who で ほかの 家の人 */
function tradeRoom(o){const mp=hmRoom({wall:o.wall,back:o.back,sp:'trade',area:o.area});hmRug(mp,1.6,1.2,1.4,o.rug);o.deco(mp);
  addNPC(mp,o.look,1.6,-1.2,0,null,(c,dt)=>turnTo(c,0,dt,3)).onTalk=()=>npcTrade(o.trade);
  if(o.who)addNPC(mp,o.who.look,o.who.x,o.who.z,o.who.ry,o.who.lines,(c,dt)=>turnTo(c,o.who.ry,dt,3));return mp;}

/* ミライポート：氷屋さん。ホノニャン → ペンチビ「ツルリン」 */
function buildMiraiT(){return tradeRoom({back:'mirai',area:'ミライポート',wall:0xeaf4fb,rug:0x6ab8e0,look:{style:'short',hair:0x2a3a5a,top:0xf4f8ff,topD:0xc8dcf0,cap:0x4a9ad0,pants:0x2a4a7a},
  deco:mp=>{hmTable(mp,-2.2,-1.2);hmShelf(mp,3.3,-3.7);hmKitchen(mp,-2.9,-3.75,true);hmPlant(mp,4.1,2.9);},
  who:{look:{style:'bun',hair:0x6a4a2a,top:0xe0a050,topD:0xc08030,dress:true,pants:0xffd2a8},x:-3.2,z:0.9,ry:Math.PI/2,lines:['うちの 人、手が 氷みたいに 冷たいの。','あったかい モンスターが いて くれたら、助かるんだけどねえ。']},
  trade:{key:'miTsururin',N:'氷屋さん',want:'hononyan',give:'penchibi',nick:'ツルリン',lv:20,
    ask:['港の 魚に つかう 氷を つくって いるんだ。おかげで、手が いつも かじかんでね……。','ホノニャンを だっこ できたら、あったかい だろうなあ。','ぼくの ペンチビの「ツルリン」と 交換しない？'],
    none:['ホノニャンは、4ばんどうろの 草むらに いるよ。','つかまえたら、また 来てくれ。'],decline:['そうか……。気が 変わったら 声を かけてね。'],
    thanks:['おお、あったかい……！ これで 仕事が はかどるよ！','ツルリンは、氷の 上を すべるのが 大好きなんだ。たのんだよ！'],
    after:['ホノニャンの おかげで、手が ぽかぽかだよ。','氷が 少し とけるのが、こまりものだけどね。']}});}

/* ユノハマシティ：ゆあがりの お姉さん。フワクラ → イシガエル「ゲコまる」 */
function buildYunoT(){return tradeRoom({back:'yunohama',area:'ユノハマシティ',wall:0xf6ead0,rug:0xd8804a,look:{style:'bun',hair:0x5a2a1a,top:0xf0a0b0,topD:0xd07a90,dress:true,pants:0xffd2a8},
  deco:mp=>{hmSofa(mp,-2.6,-1.6,0,0x8a5a3a);hmShelf(mp,3.3,-3.7,true);hmPots(mp,-3.4,2.6,[0xe86a8a,0xffd84a]);hmPlant(mp,4.1,2.9);},
  who:{look:{style:'short',hair:0xdddddd,top:0x4a6a8a,topD:0x3a5070,beard:true,pants:0x4a4a3a},x:-3.0,z:0.4,ry:Math.PI/2,lines:['ゲコまるは、温泉の 石に まざって じっと しとる。','わしは もう 3回も、上に すわって しもうた。']},
  trade:{key:'yhGekomaru',N:'ゆあがりの お姉さん',want:'fuwakura',give:'ishigaeru',nick:'ゲコまる',lv:28,
    ask:['フワクラって 知ってる？ 海を ふわふわ ただよう、あの子。','いっしょに 温泉に 入ったら、ぜったい いやされると 思うの！','わたしの イシガエルの「ゲコまる」と 交換しない？'],
    none:['フワクラは、5ばんどうろの 海に いるわ。','ボートで さがして みてね！'],decline:['あら、ざんねん。気が 変わったら 来てね。'],
    thanks:['きゃー、ふわふわ！ さっそく 温泉へ 行かなくちゃ！','ゲコまるは がまん強い子よ。熱い お湯も へっちゃらなの！'],
    after:['フワクラったら、お湯の 上で ぐっすり ねむっちゃうの。','ゲコまるは、元気に してる？']}});}

/* タカネシティ：石集めの 老人。キラコロ → ツルギドラ「シロガネ」 */
function buildTakaneT(){return tradeRoom({back:'takane',area:'タカネシティ',wall:0xeef0f6,rug:0x7a8ab8,look:{style:'short',hair:0xcccccc,top:0x5a7a6a,topD:0x3a5a4a,beard:true,cap:0x6a4a2a,pants:0x4a4a3a},
  deco:mp=>{hmTable(mp,-2.2,-1.2);hmShelf(mp,3.3,-3.7,true);hmShelf(mp,-3.0,-3.7);hmPlant(mp,4.1,2.9);},
  who:{look:{style:'spiky',hair:0x3a2414,top:0x78c8f0,topD:0x58a8d0,pants:0x3b3b5c,scale:0.8},x:-3.2,z:1.0,ry:Math.PI/2,lines:['じいちゃんの 石、もう 部屋に 入りきらないんだ。','シロガネは、つのを とぐのに 石を けずっちゃうんだよ。']},
  trade:{key:'tkShirogane',N:'石集めの 老人',want:'kirakoro',give:'tsurugidora',nick:'シロガネ',lv:36,
    ask:['わしは、きれいな 石を 集めるのが 生きがいでのう。','キラコロの かがやきを、毎日 ながめて みたいんじゃ。','わしの ツルギドラの「シロガネ」と 交換して くれんか？'],
    none:['キラコロは、ひびきの どうくつに おるよ。','足もとが 光ったら、近くに おる しるしじゃ。'],decline:['そうか……。わしは 気が 長い。いつでも 待っとるよ。'],
    thanks:['おお……！ なんと 美しい かがやきじゃ！','シロガネは 気高い りゅうじゃ。だいじに してやって おくれ。'],
    after:['夜に なると、キラコロの 光が かべに おどるんじゃ。','シロガネの つのは、もっと するどく なったかのう。']}});}

/* オオアミシティ：しめきり前の 作家。カタシロ → ゴロネコ「おもち」 */
function buildOamiT(){return tradeRoom({back:'oami',area:'オオアミシティ',wall:0xe6e4ee,rug:0x6a5a8a,look:{style:'spiky',hair:0x2a2a2a,top:0x6a5a7a,topD:0x4a3a5a,pants:0x3a3a4a},
  deco:mp=>{hmTable(mp,-2.2,-1.2);hmShelf(mp,3.3,-3.7,true);hmShelf(mp,-3.0,-3.7,true);hmSofa(mp,-3.2,2.1,Math.PI/2,0x5a6a9a);},
  who:{look:{style:'bun',hair:0x8a4a2a,top:0x4a8a9a,topD:0x3a6a7a,dress:true,pants:0xffd2a8},x:3.4,z:0.6,ry:-Math.PI/2,lines:['わたしは 編集者。原こうを 取りに 来たの。','……もう 3日も 待ってるんだけど。']},
  trade:{key:'oaOmochi',N:'しめきり前の 作家',want:'katashiro',give:'goroneko',nick:'おもち',lv:42,
    ask:['しめきりは あした……なのに、1行も 書けて いないんだ。','ゴロネコの「おもち」が、原こうの 上から どいて くれなくて……。','紙に くわしい カタシロが いれば、書ける 気が する！ 交換しない？'],
    none:['カタシロは、6ばんどうろや ひびきの どうくつに いるそうだ。','たのむ、しめきりまでに……！'],decline:['そうか……。あと 1行、あと 1行だけでも……。'],
    thanks:['おお、紙が ひとりでに めくれる！ これなら 書けるぞ！','おもちは ねてばかり だけど、本気を 出すと すごいんだ。たのんだよ！'],
    after:['書けたよ！ 題名は「おもちの いない 朝」だ。','……おもち、元気かなあ。']}});}

/* ぼうそうむら：畑の おばあさん。カマサムライ → ツノリュウ「ドンタ」 */
function buildBousouT(){return tradeRoom({back:'bousou',area:'ぼうそうむら',wall:0xf2e6d0,rug:0x6a8a4a,look:{style:'bun',hair:0xdddddd,top:0x6a8a4a,topD:0x4a6a3a,dress:true,pants:0xffd2a8},
  deco:mp=>{hmTable(mp,-2.2,-1.2,true);hmKitchen(mp,-2.9,-3.75);hmShelf(mp,3.3,-3.7);hmPots(mp,-3.4,2.7,[0xffd84a,0xffffff]);hmPlant(mp,4.1,2.9);},
  who:{look:{style:'short',hair:0xbbbbbb,top:0x8a6a4a,topD:0x6a4a3a,beard:true,pants:0x4a4a3a},x:3.4,z:0.6,ry:-Math.PI/2,lines:['ドンタは、家の 戸口に よく つのを 引っかけてのう。','柱を 直すのは、いつも わしの 役目じゃ。']},
  trade:{key:'boDonta',N:'畑の おばあさん',want:'kamasamurai',give:'tsunoryuu',nick:'ドンタ',lv:50,
    ask:['年を とるとね、畑の 草かりが つらくてねえ。','カマサムライが 手伝って くれたら、あっというま だろうねえ。','うちの ツノリュウの「ドンタ」と 交換して くれないかい？'],
    none:['カマサムライは、5ばんどうろや 6ばんどうろに いるんだってねえ。','遠くて すまないねえ。急がなくて いいんだよ。'],decline:['いいんだよ。気が 向いたら、また 寄って おくれ。'],
    thanks:['まあ、みごとな カマだこと！ 草が みるみる へっていくよ！','ドンタは 食いしんぼうで、力もち。よろしく たのむねえ。'],
    after:['おかげで、畑が 見ちがえる ほど きれいに なったよ。','ドンタは、ちゃんと 食べて いるかい？']}});}

/* カモガワシティ：空を 見た ことの ない 少女。ウミドリー → トビウオン「アオゾラ」 */
function buildKamoT(){return tradeRoom({back:'kamoSea',area:'カモガワシティ',wall:0xe4f2fa,rug:0x3a8ac0,look:{style:'bun',hair:0x3a6a9a,top:0xf4f8ff,topD:0xc8e0f4,dress:true,pants:0xffd2a8,scale:0.85},
  deco:mp=>{hmBed(mp,-3.4,-2.6,0x4a9ad8);hmShelf(mp,3.3,-3.7,true);hmTable(mp,-2.4,1.0,true);hmPlant(mp,4.1,2.9);},
  who:{look:{style:'short',hair:0x2a3a4a,top:0x2a6a90,topD:0x1a4a70,pants:0x3a3a4a},x:3.4,z:0.6,ry:-Math.PI/2,lines:['この子は、生まれてから ずっと 海の 底で くらして いるんだ。','いつか 本物の 空を 見せて やりたいよ。']},
  trade:{key:'kmAozora',N:'海の 底の 少女',want:'umidory',give:'tobiuon',nick:'アオゾラ',lv:54,
    ask:['わたしね、空を 見た ことが ないの。','ウミドリーが いたら、空の お話を たくさん 聞けると 思うんだ。','トビウオンの「アオゾラ」はね、空を とびたがってるの。交換して くれる？'],
    none:['ウミドリーは、海の 近くの 道に いるんだって。','セセラギビーチとか、5ばんどうろとか！'],decline:['そっか……。わたし、ここで 待ってるね。'],
    thanks:['わあ、羽が ふわふわ……！ これが 空の においなんだね！','アオゾラに、本物の 空を いっぱい 見せて あげてね！'],
    after:['ウミドリーが ね、毎晩 空の 歌を うたって くれるの。','アオゾラは、もう 空を とべた？']}});}
