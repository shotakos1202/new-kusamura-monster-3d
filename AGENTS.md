# 開発ルール（AIエージェント向け）

- 返答・コメント・コミットメッセージの説明は日本語で書く。
- 名前の方針：一般的な言葉（レポート、ずかん、マップなど）はOK。ポケモン固有の造語と同じ名前は避ける。既存名を変えるときは変えすぎず原型を残す。
- 元のくさモン（shotakos1202/kusamura-monster）のリポジトリには、このプロジェクトのファイルを置かない。
- 3Dモデル：小物・地形・建物はコード生成や無料素材（CC0：KayKit / Quaternius / Kenney など）。モンスターや主要キャラは外部生成サービスの .glb を `assets/models/` に置き、ゲーム側で大きさ・色味・陰影を統一する。
- 素材を追加したら、出典とライセンスを `docs/credits.md` に記録する。
- 外部の素材（建物・木・小物など）は、取り込むときに**必ずくさモン3Dのサイズ感に合わせる**（本人の決定・2026-12-07）。地面 y=0・中心を原点にそろえ（建物は `tools/fix_building.py`）、ゲーム側で高さを決める。目安：民家・センターの壁 高さ2.8〜4.6、木 高さ約5、低層ビル（5階）高さ16（幅約9.7。建物は見た目の面積も民家・センターより小さくならないように）。建物を置くときは歩道・縁石・植え込み・街灯など床まわりの装飾も付ける（world.js の cityBldGround）。色や質感もまわりの建物になじむように調整する。
- スマホ（Galaxy Z Fold7 など）で快適に動くことを優先する。重い処理は区画ごとの描画・自動画質調整で抑える。
- 画面表示は**スマホ縦・スマホ横・Fold7（開いた状態）の3つを常に最適化**する。画面に手を入れたら `tools/screens.py` で各サイズのスクリーンショットを撮って確認する。あわせて `tools/check_text.py` で文字の表示くずれ（1行のはずのボタンの改行、最後の行が1〜2文字、行頭の「ー」「っ」など、はみ出し）を調べ、0件にしてから push する。新しい画面やメッセージを作ったら check_text.py の場面にも足す。視界をできるだけ広く取る（常時表示は最小限・小さく・半透明に）。
- メニューや ショップ・バッグ・ボックスなどを 変えたら `python3 tools/check_menu.py`（スクロール・検索・入れかえなど、動きの 確認）も 実行する。
- 看板・門・旗など 文字の ある 物を 足したり 動かしたりしたら `python3 tools/check_signs.py`（はみ出し・向き・かくれ・書き方。0件に してから push）。
- 花壇・植木ばち・ベンチ・街灯・小物を足したり、石畳（paveRect）を動かしたら `python3 tools/check_ground.py [マップ名,…]`（地面への めりこみ・浮き・花壇の 道ふさぎ。0件に してから push）。
- 段差・台・階段（`mp.solids`）や 当たり（`blocks`・`circles`）を足したり 動かしたら `python3 tools/check_traps.py [マップ名 …]`（落ちたら 出られない すき間さがし。0 に なること。丸い 台を ならべると つなぎ目に すき間が できる：千年樹の らせん階段で 起きた）
- 建物の入口はプレイ中のカメラから見える向きにする。**北向きだけは避ける**（南向きが基本、横向きも見えればよい）。道路・町の出入口は門を立て、まわりの木を減らしてわかりやすくする。

## 進め方
- 方向性・決定事項は `docs/concept.md` にまとめる。決まったら随時更新する。
- ストーリー・シナリオで決まったことは `game/js/story_plan.js`（ストーリー管理ツール storytool.html のデータ）にも反映する（章の場面・実装済み／予定／案・人物・ひみつ・伏線・未決・決定ログ）。台本とフラグはビルド時に `tools/story_index.py` がゲームのコードから自動で集める。新しい場面を作ったら `game/js/scenes.js` の DEV_SCN（シナリオワープ）にも足し、story_plan.js の場面に `scn` で番号をつなぐ。
- 確認の頻度：重要な案件（方向性・ストーリー・大きな仕様変更・元に戻しにくい変更）以外は、ある程度まとめて進めてから報告する。
- 品質の基準：動作確認してから push する（構文チェック・自動テスト・到達確認など。実機での見た目確認が必要な点は報告で明記する）。
- 試作のテスト開始設定：`prototype/index.html` の `TEST_START`（true＝OPなし・御三家3体所持）。

- `game/js/monsters.js`（モンスターの読み込み・動き）を変えたら `node tools/check_mon_anim.js` で全モデルを動かして確認する（エラー0件にしてから push）。1行に詰めて書いたコードの途中に `//` コメントを入れると、その行の残りが消えるので、行の途中のコメントは `/* */` にする。
- **モンスター・技・3Dモデル・動きを 変えたら、図鑑（アーティファクト「くさむらモンスター3D モンスター管理」）も その日の うちに 出し直す**（本人の 希望）。`python3 tools/build_game.py && python3 tools/build_viewer.py` → `dist/viewer` の 変わった ファイルだけを publish_files で 出す（list_files の sha256 と くらべる）。ページの もとは `prototype/viewer.html`（動きと 痛い顔は ゲームの js から 自動で 取りこむので、ここに 書きうつさない）。出す 前に 図鑑側の 書きこみ（データベースの edits）が 残っていないか 見る。
- モンスターの 大きさ（2026-12-31〜）：モデル自体は ほぼ 高さ1前後。**バトルと 図鑑での 倍率は data/monsters.json の `vsize`**（`monSize(id)` → `makeMon(id,倍率)`）。進化したら 前より 2割以上 大きく、最終進化で 高さ1.4〜1.8、伝説・神は 1.5〜2.6 が めやす。イベントの 場面は 倍率を わたさない（場面ごとに 大きさを 決めて いる）。`bsize` は どこでも 効く 古い 倍率（ユイラだけ）。連れ歩きは follower.js の folHeight（横・奥行きは 2.1 まで）。縦横の 比を 直す ときは `tools/fix_proportion.py`（同じ モデルに 2回 かけない）。
- モンスターのモデルを コードで 作り直す とき（2026-12-31〜）：道具は `tools/monkit.py`（体＝距離関数、岩トゲ＝rock、ツノ・歯＝horn、よろい＝plate、目＝eye、書き出し＝Model）。使用例は `tools/make_tsuno.py`（ツノリュウ・オオツノリュウ）・`tools/make_hisui.py`（ヒスイコ・ヒスイリュウ・ヒスイジン）・`tools/make_gods.py`（ウッピー・ミネゾーウ・さざなみ・邪神ミネゾーウ。羽・葉＝feather、つばさ＝fan）・`tools/make_beasts.py`（コウメ・コタロー・サスケ。毛の ふさ＝tuft、炎の 舌＝tear、稲妻＝bolt、足＝legs、耳＝ear）・`tools/make_rare.py`（ショウノーン・リンシオン・レイオウ。もとの .glb を 部品ごとに 読みこんで 一部だけ 作り直す＝load、長い 毛＝lock）。.glb を 直接 いじらず スクリプトを 直して 作り直し、`python3 tools/build_game.py` → `python3 tools/make_icons.py <id>` で アイコンも 作り直す。三角形は 進化前 8千・最終進化 1万1千くらいまで（伝説と 幻は 1万6千〜3万1千、三神は 1万4千〜1万8千、邪神は 2万6千）。**三神と 邪神は ムービーで 人が 乗り、顔も 大写しに なる**ので、大きさ・背中と 目の 高さ・部位の 名前は 変えない。変えたら `tools/film_movie.py` の tower・yuno・terui・saza・rescue・dawn を 見て、スタッフロールの 映像（場面 4〜7）も `film_roll.py`→`film_roll_patch.py` で 撮り直す。**作りこみすぎない**（本人の決定・2026-12-31）：もとの モデルの 丸い 頭・色・ずんぐりした 体つきを 残し、目・ツノ・背びれ・体の つながりを カッコよく する。うろこの よろいや 結晶で うめつくさない。もとの **目の 形も 残す**（ヒスイコの 系統は 濃い 緑の 目玉に 明るい 光。ひとみを 足さない）。竜は 腰を くびれさせない（人の 体に 見える）。**先に 画像（もとと 並べた もの）を 見せて、OKを もらってから ゲームに 入れる**。ゲームの 光では 暗く 写るので 色は 明るめに。顔が 暗い 子は Eye ノードの extras `painCol` で「＞＜」の 色を 変える。動きは 部位の 名前で 決まる（monsters.js の glbMon）：背中の トゲ・よろいは 名前に Armor を 入れると 体と いっしょに 動くだけに なる。しっぽの 先は TailEnd＋ANIM_OVR の nest。 通常モンスターは「よほど バランスが 悪い ものだけ」直す（本人の 決まり・2027-01-01）。134体を 見て 6体を `tools/make_normals.py` で 直した。ほかは 頼まれない かぎり さわらない。 ウミボウズは 本人の 希望で `tools/make_umibouzu.py`（2027-01-01）。痛い顔の 印は 目の extras（painK・painCol）で 決まる。目の 素材が 2つだと 親の まとまりに つくので、`fx.js` の painFace は 親も 見る。
- 技の演出（NFX）でカメラを寄せた（camGo / c.camA / c.camD）ときは、最後に `await camBack(0.4)` で戻す。忘れても fxPlay が戻すが、演出を足したら `python3 tools/check_cam.py` で確認する。
- 技の演出の描き方（2026-12-27 作り直し）：土台は `game/js/elem.js`。絵は `game/fx/*.webp`（白黒の絵。色は `EPAL` のタイプごとの4色で付ける）で、作り直すときは `tools/fxbake/make.sh`。粒は `elSp({k:'flame',p:'fire',pos,vel,life,s0,s1,…})`、流れは `elTube / elJet`、稲妻は `elBolt / elArcs`、斬撃は `elSlash`、地面の跡は `elGround`、体の動きは `elBody / elHurt`、音は `elSnd`。技ごとの演出は `fx13.js`（ほのお・みず・くさ・でんき と 共通部品 k〜）・`fx14.js`（そのほかのタイプ）・`fx15.js`（強い技・専用技・状態異常などの `BEV`）・`fx16.js`（そらのおう・けもののおう・ひゃっきやこう。形を1つにまとめる `kMerge`）。昔の `sp()` などを使った演出も、技の間は自動でタイプの形になる。ぼんやりした光だけの演出を新しく足さない。URL に `?oldfx` を付けると前の描き方と見くらべられる（作り直した技は新しいまま）。
- 演出を足したり直したりしたら `python3 tools/check_moves.py`（全技を両側から実際に出して、エラー・終わらない・消し忘れ・位置やカメラの戻し忘れを見る。0件にしてから push。`--hz 120` で 120Hz）。見た目は `python3 tools/fx_sheet.py dist/game 出力先 技の名前など`（1技1行の静止画。`--size 198x440` で縦画面。`bev:status/e/brn` の形で状態異常なども撮れる）。
- 人物モデルの質感は基本カクカク（面ごとの陰影）で統一する。主要人物（主人公・タツヤなど）は顔だけ滑らか、モブは顔もカクカク。読み込み時に gfx.js の personLook が切り替える（顔＝Head の中の肌・目・口などのマテリアル）。主要人物（ライバル・ジムリーダー・長老・黒服の集団）は主人公と同じ4〜5頭身・0.70倍、モブは従来のNPCの背（大人約1.45、子どもは look の scale が掛かって約1.0〜1.2）に合わせて NPC_SC で縮める。モブ（mob_*）は look の top・hair・apron・pants（ワンピースは topD）で色替えされる（gfx.js の mobTint）。
- 黒服の集団の人物モデル（assets/models/npc/ の kuro_m・kuro_f・kodama・osugi・kamen・morita・ueno・kiyoshi・anokata）は `tools/make_kurofuku.py` で組み立てている。見た目を変えるときは .glb を直接いじらず、スクリプトを直して作り直す（部品は `tools/npc_build.py`。ほかの人物にも使える）。コートのすそは Leg.L / Leg.R に付けて歩きに合わせてゆらす。外せる部品は別の関節にしてある（kamen の Mask、anokata の Hood・Flute）。
- 人物の表情：モデルの頭の中に `Eyes` と `Face_normal / angry / sad / smile / surprise / shut` のノードを入れる（主人公・タツヤ・長老は `tools/add_faces.py`、黒服とジムリーダーは作成スクリプトが付ける）。ゲームでは `setFace(c,'angry')` で切りかえ、まばたきは自動。主人公・タツヤ・長老のモデルを差し替えたら `add_faces.py` をもう一度動かす。
- 物語の場面は `game/js/areas/kurofuku.js` の書き方（`kfZone`＝まだ終わっていなければ、その場所に入ると始まる）にそろえる。負けたとき・途中で中断したとき・先のエリアまで進んだセーブでも話がつながるようにし、`tools/check_kurofuku.py` に確認を足す。セリフの改行は `tools/check_text.py` が kurofuku.js とトレーナーの分を自動で調べる。
- 終盤〜エンディングの場面は `game/js/areas/shumaku.js`。表情を見せるときは `fsCut(見る所, カメラのずらし)`・`fsHim(相手)`・`fsMe()`（低いカメラ）、もどすときは `fsWide`。`G.noFol=true` の間は連れ歩きをかくす（`kfEnd` でもどる）。三神との勝負は `startBattle(…,{boss:HP倍率,intro,end})`。確認は `tools/check_shumaku.py`。
- 街・道路のお願いごと（サブミッション）：しくみは `game/js/quests.js`、中身は `game/js/areas/side.js`。`QUESTS.id` に題名・場所・段階ごとの「やること」・ごほうびを書き、`qOn('マップ',mp=>{…})` で人（`qNpc`）と物（`qThing`）を置く。受けられる人の頭に「！」、報告できる人に「？」が出て、メニューの「お願い帳」に自動で載る。足したら `tools/check_side.py`（届くか・最後まで進めるか・2回もらえないか）を通し、`story_plan.js` の「追加シナリオ」にも書く。
- 建物・小物の見た目（2026-12-23 作り直し）：`game/js/props.js`＝部品を積み上げて1つの形にまとめる `PK`（`K.box / cyl / lathe / bar / rock / leaf / flower`。`k:'wood'|'stone'|'metal'|'plaster'|'tile'|'cloth'|'glow'…` で木目・石はだ・さびなどが自動でのる）。`objects.js`＝家・看板・街灯・ベンチ・花だん・柵・門、`setpieces.js`＝噴水・屋台・船・風車・石碑など、`rooms.js`＝部屋と家具、`dress.js`＝家のまわりの生活の道具・道のふち石・芝生のしげみ・がけの岩・ジムの柱を自動で足す（道・出入口・人・調べる物は `dressFree` でさける）。
- 新しい物を作るときは、箱や丸をそのまま置かず `pkPut(親,'名前',K=>{…},x,y,z,向き)` で作りこむ（同じ名前の形は使い回し・1つの物＝1回の描画）。昔の書き方 `mk(BX(…),M(色))` も、マップに入るときに自動で角が落ちて質感がつく。動く部分だけ別の部品にし、`spTick(mp,f)` で動かす。
- メニューのマップ（2026-12-26 作り直し）：`game/js/worldmap.js`。場所は `WMAP`（名前・位置0〜100・種類・アイコン）、道のつながりは `WLINK`、曲がり方は `WROAD`。名札の置き場所は自動。背景の絵 `game/map/land.webp` とアイコン `game/map/icons.webp` は `tools/worldmap/` で作る：`film_map.py icons／sprites 出力先`（3Dの家や木を撮る。先に build_game.py）→ `layout.py`（地形・森・山・道の設計図）→ `Q=1.2 land.py スプライト 出力.png` → `pack.py アイコン 出力.png`。位置を動かしたら worldmap.js と layout.py の両方をそろえて背景も作り直す。確認は `tools/check_menu.py`（名札の重なりも見る）。 街の 見た目を 変えて 一部の アイコンだけ 撮り直す ときは `tools/worldmap/repack.py`。
- **都会の街の床（2026-12-26 本人「都会がモチーフな街は 地面が 草ではなく 石畳や コンクリートに」）**：`game/js/city.js` の `cityGround(mp,{style,r,roads,water,parks,trees,props,quay…})` を、建物や石畳より **先に** 呼ぶ。`style`＝'conc'（コンクリートの板：ミライポート）・'dark'（暗い石板：オオアミシティ）・'sett'（古い石畳：セセラギシティ）・'plaza'（明るい石板：スタジアム）。`r` の中は草が消えて歩道になり、`roads:[{r,d:'x'か'z',open}]` が車道（横断歩道・信号・車止め・街路樹は自動）、`parks` が石のふちでかこんだ芝生。広場や戸口への道は `cityPave(mp,r,'plaza'か'brick')`、車は `cityCars`、駐車場は `cityLot`。conc と dark では家・街灯・看板・門も都会の形になる（makeSign などはそのまま呼べばよい）。置けなかった小物は `mp.city.miss` に出る。
- **カモガワシティ（海の 底）の 見た目（2026-12-31）**：`game/js/areas/kamo_city.js`。床は 1まいの 板に 式で 描くので、道を 動かす ときは `paveRect` では なく `KM_PATH`・`KM_RING` を 直す。建物・看板は `CITY_ON='sea'`。くわしくは docs/areas.md。確認：`film_movie.py` の kamo・kamowin、`check_shumaku.py`
- **街ごとの 景色（2026-12-31）**：ユノハマは `yuno_city.js`（`YH_PATH`）、タカネは `takane_city.js`（`TK_PATH`）、オオアミは `oami_city.js`（いつも 夜＝`mp.night`。家を 動かしたら `OA_BL` も）、ぼうそうむらは `bousou_city.js`（`BO_PATH`）、ハナサキは `hana_city.js`（`HN_PATH`）、セセラギは `sese_city.js`（`SE_R`）、とよっちょむらは `sato_city.js`（`VI_PATH`）、ミライポートの 足した 物は `mirai_city.js`。道を 動かす ときは `paveRect` では なく この 表を 直す。共通の 道具は `town_fx.js`。くわしくは docs/areas.md「街ごとの 景色づくり」。確認：`film_movie.py` の yunoc・takanec・oamic・bousouc・hanac・sesec・satoc・miraic、`check_shumaku.py`・`check_ground.py`
- さび・しみ：`PK_RUST`（props.js）。都会 0・町 0.12・道 0.35・どうくつや遺跡 0.9。都会のビルは `cityBuilding(mp,x,z,{wall,ty})`（ty 0＝格子・1＝横長の窓・2＝ガラス張り）。**茶色の外壁は さびに 見えるので 使わない**（青・灰・白）。
- バトルの背景（2026-12-23 作り直し）：`game/js/venues.js`。`BV.名前={bg,L,top,dirt,cloud,b(v){…}}` で1つの場所。`battleVenueFor` がマップ名と場所の名前から選ぶ（新しい町や道を作ったら、ここに足す）。まん中から8より内がわには背の高い物を置かない。確認は `python3 tools/check_venue.py`。

## 主人公の動き（hero.js）
- 移動の速さ・ジャンプの高さは field.js のまま。hero.js は見た目の動きだけ。
- 足：かかとから着き、つま先で蹴る（heroRoll が支点を地面に止める）。歩幅と歩数は heroAnim の beta・Dmax・cad、上下のはずみは bob。
- ジャンプの形は HERO_JS（その場）と HERO_JR（走りながら）の表。上がる速さ 1→-1 の順。
- 直したら `THREE_DIR=... python3 tools/check_hero.py` で足滑り・めりこみ・マントを確認する。

## 街の人・トレーナー（mobs.js）
- model を指定しない人（と、昔の mob_boy / mob_girl / mob_nurse / mob_staff）は、mobs.js がコードで組む。主要人物だけ .glb。
- 見た目は mobSpec が決める：トレーナーは肩書き（MOB_CLS）、町の人は場所（MOB_AREA）と look の色・dress・beard・scale から、服・髪型・帽子・持ち物を選ぶ。同じ人はいつも同じ姿。
- 新しい肩書きを足したら MOB_CLS と switch に服を足す。新しいマップ名は MOB_AREA に足す（なければ村の服）。
- 頭の大きさは MOB_HEAD（0.90。本人が決めた大きさ）。大人の背は約1.45、子どもは look の scale。
- 顔もふくめてカクカク。1人 約5,000三角形・6メッシュ。形は MOB_GEO に40人ぶんまでおぼえる。
- 表情：setFace(c,'normal|angry|sad|smile|joy|surprise|shut')。joy は街の人だけ。setFace で決めていない街の人は、話すことばから faceMood（gfx.js）が自動で選ぶ。まばたきと口の動きは faceTick。話し手は kfSay なら dlg.who、ふつうの say なら talking の人。名前を '' にすると地の文になり、口は動かない。
- 街の人とトレーナーの形・PROPM は使い回し。dispose しない（removeBattleTrainer 参照）。

## ムービー（movie.js・areas/fuji_movie.js）
- ゲームの中で自動で進む場面。動画ファイルではないので、モデルや背景を直すとムービーの中も新しくなる（オープニングだけは動画：tools/opening/）。
- 道具は movie.js：cineStart → cineCam（カメラ）・cineCap（字幕）・cinePose（姿勢）・cT（秒つきの動き）→ cineEnd。待ちは必ず cT・cW を使う（wait や tween はスキップで止まらない）。
- スキップすると CINE.skip になり、残りの cT はすぐ終わる。読み込みやくり返しは CINE.skip を見て抜け、最後の形は必ず作る。
- 画面の形：cineCam の w（横に入れたい半分の幅 m）に足りないと、カメラが自動で下がる。縦画面では、下がった先に人がいないか確かめる。
- エンディング：areas/ending_movie.js。edDawn（朝の 村）・edHome（目を 覚ます）・edRoll（スタッフロール。場面は ED_VIEW、文字は shumaku.js の FS_CREDIT）・edFin（相棒たちと 旅の 記録）・edDinner（ごはん）。家の 天井や 手前の かべは edRoom が ムービーの 間だけ 足す。 手を 相手に ふれさせる ときは edReach（かたと ひじを 計算）、起き上がりは edRise と ED_UP の 表。 スタッフロールの 背景は 撮っておいた 映像（assets/video/roll-wide・square・tall.mp4、edRollVideo が 流す）。ED_VIEW や 出てくる 人・町の 見た目を 直したら tools/film_roll.py で 撮り直す。映像が 使えない ときだけ edRoll が その場で 描く。ロールの 間は G.bgmHold で 曲を 切らない。
- ムービーで 止まらない ために：明るく する 前に cineWarm（cF(0) が 自動で よぶ）が 描き方を 用意する。新しい 種類の 光や つぶを 足したら cineKit にも 足す。場面の つなぎは cineSnap（いまの 画面を 絵に して 見せておく）。
- 山頂「あの方」：anReveal（areas/anokata_movie.js。思い出の 声＝anVoice、三年前の 夜＝anPast、涙＝anTears。止まる 雪は anSnow）。1回目だけ 流れ、負けて やり直すと 短い 登場に なる。
- 山頂「仮面が 外れる」：kmMask（areas/mask_movie.js。仮面は mkGrab で 手に うつす。思い出は route7_movie.js の rmMemory の 続き。返り値 true＝ムービーの 中で 答えを えらんだ）。
- 深海の遺跡：sgWake（areas/ruins_movie.js。紋様は sgRunes、あわは sgBubbles、鳴き声は cineSfx('song')）。
- ブラックタワー屋上：tmRoof（areas/tower_movie.js。キヨシの 過去は tmPast、雨は tmRain、いなずまは tmFlash、人を 影にするのは tmShade）。
- ユノハマ：ymFly（areas/yuno_movie.js。ジムの あと、ミネゾーウが 影で 飛んでいく。影だけに するのは ymShade、湯けむりは ymMist）。
- 村の襲撃：rdArrive（着いた とき）・rdTaken（勝った あと）＝areas/raid_movie.js。炎と 煙は rdFire。
- 7ばんどうろ：rmTerui（areas/route7_movie.js。キヨシが「……テルイ。」と 呼び、仮面の男を 連れ去る）。シナリオワープの「7ばんどうろ（仮面の男の前）」で 勝つと 見られる。
- 歩かせるのは cineWalk（スキップしても すぐ 着く）、土けむりは cinePuff。見た目の 確認は `python3 tools/film_movie.py 出力 場面 --every 2`（画面の 大きさは --size。横・縦 390x844・Fold 882x980 を 見る）。新しい ムービーは film_movie.py の SC に 足す。
- 新章「三つ星の夜」：stNight（はじまり）・stFinal（夜明け）＝areas/star_movie.js。物語と はざまの塔は docs/areas.md の「新章」。変えたら `tools/check_hazama.py`。
- 山頂：fmFather（父さんの最後）→［笛を 吹く］→ fmRescue（三神）。シナリオワープの「エンディング」で見られる。
- 裏エンディング：areas/ura.js（図鑑 150体 → 長老 → 最初の 相棒と ユイラ → 動画 → ミナモリ。バトルなし）。151体目は 出会うまで 図鑑に 出さない ので、図鑑の 数は `dexList()`・`dexCount()` を 使う。変えたら `tools/check_ura.py`。動画の 作り方は tools/ura/README.md。
- 重さ（2026-12-27）：three.js r128 の InstancedMesh は、はじめから「画面の外でも 描く」設定。`game/js/cull.js` が 区画ごとの 正確な 範囲を 覚えて、うつらない 物を とばす（毎コマ 書きかわる 物は いつも 描く）。シェーダーで 1.2m より 大きく 動かす まとめ描きを 作る ときは `CULL.pad` に 注意。マップの 準備は 暗転中の `warmMap()`。くらべる ときは アドレスに `?nocull`。`inst`・`chunkInst` は 形を 共有する ので、わたした 形を あとから 書きかえない。
- かんいボート（2026-12-27）：`game/js/boat.js`。水の 上へ 出す マップは `mp.boat`＝true か 形の 配列、野生の 表は `mp.boatArea`。乗り場は `boatDock(mp,{x,z,d:向き,len,sign})`（板の 先で A）。水の 上の `spawns` に 出ると 自動で 乗っている。水の 上の トレーナーは `addBoatTrainer`（勝負の あと もとの 所へ もどる。本道の まん中に 置かない）。流れは `suiFlow`、当たると もどす しかけは `suiBack`。水の 四角を 並べる ときは 少し 重ねる（ちょうど さかい目は 水と みなされない）。変えたら `tools/check_boat_play.py`。バッジの 町だけで 売る 物は items.js の `only`。
- ジェットパック（2026-12-28）：`game/js/jet.js`。町を 足したら `JET_TO`（着く マップと 出てくる所）にも 足す。外でも 飛ばせたくない マップは `JET_NG`。その町の 店だけで 売る 物は items.js の `shop`、別の 道具を 持っていると 並ぶ 物は `need`。変えたら `tools/check_jet_play.py`。
- 光る落とし物（field.js）：道の ない マップを 足したら `DROP_OPEN` に、新しい エリアの 名前は `DROP_AREAS`（進む順）か `dropTier` に 足す。行けなくなる 所は `mp.noDrop`。変えたら `tools/check_drops.py`。
- 暗転（2026-12-31 本人「ヴォイドレムを たおした あと 暗転した まま 戻らない」）：`fade(1)` の あとは、会話や 報告（say・kfSay・choose・qEnd・fsJoin）より 先に `fade(0)` で 明るくする。足したら `python3 tools/check_black.py`（0件）。戦いの あと 画面が 明ける までは `G.mode='trans'` の まま（'field' に すると 同じ `kfZone` が もう一度 はじまる）。`kfZone` の 話は 終わるまで 次を はじめない（`mp.kzRun`）。会話中に 来た 会話は 順番待ち（`dlg.wq`）。着いた ときの 話 `mp.onEnter` は、つづきから の ときは 明るく なってから（`enterLate`）。それでも 止まった ときの 安全網は `game/js/guard.js`（25秒 黒い まま・話の とちゅうの エラー → 歩ける 状態に もどす）。
