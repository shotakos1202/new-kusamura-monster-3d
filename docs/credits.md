# 素材の出典

| ファイル | 内容 | 作成 |
|---|---|---|
| assets/models/monsters/*.glb | 元のくさモンの全95体（No.001〜095）。ファイル名は「ずかん番号-元のID」 | ChatGPTで作成（本人提供） |
| assets/models/monsters/N??-*.glb | 新規モンスター（仮コードN01〜）。V2修正版 | ChatGPTで作成（本人提供） |
| prototype/models/*.gltf.json | 試作の6体（公開ページ用にglTF JSONへ変換） | 変換のみ |
| game/props/CommonTree_1.glb・CommonTree_5.glb・Willow_5.glb | 木（屋外の森に元の木と混ぜて使う。大きさと色はゲーム側で合わせる） | Quaternius「LowPoly Models」CC0 1.0 |
| game/props/building_low_5F.glb | 街のビル（低層5階）。セセラギシティの背景の建物に使う。地面 y=0・中心を原点にそろえた（tools/fix_building.py）。壁の色はゲーム側で場所ごとに変える | Geminiで作成（本人提供） |
| game/props/gym_water.glb・gym_grass.glb・gym_fire.glb | ジムの外観（本人提供・2026-12-20）。ハナサキ＝くさ、セセラギ・カモガワ＝みず、ユノハマ＝ほのお。町の家の幅に合わせて縮めて置く（world.js の GYM_MODELS）。 | 本人提供 |
| assets/models/monsters/069-tsunoryuu.glb・070-ootsunoryuu.glb | ツノリュウ・オオツノリュウ（2026-12-31 作り直し） | Claude がコードで作ったもの（`tools/make_tsuno.py`。外の素材は使っていない） |
| assets/models/monsters/089-hisuiko.glb・090-hisuiryu.glb・091-hisuijin.glb | ヒスイコ・ヒスイリュウ・ヒスイジン（2026-12-31 作り直し） | Claude がコードで作ったもの（`tools/make_hisui.py`。外の素材は使っていない） |
| assets/models/monsters/093-uppy.glb・094-minezou.glb・094-minezou-jashin.glb・095-sazanami.glb | ウッピー・ミネゾーウ・邪神ミネゾーウ・さざなみ（2026-12-31 作り直し） | Claude がコードで作ったもの（`tools/make_gods.py`。外の素材は使っていない） |
| assets/models/monsters/086-koume.glb・087-kotarou.glb・088-sasuke.glb | コウメ・コタロー・サスケ（2026-12-31 作り直し） | Claude がコードで作ったもの（`tools/make_beasts.py`。外の素材は使っていない） |
| assets/models/monsters/092-shounon.glb | ショウノーン（2027-01-01 作り直し） | Claude がコードで作ったもの（`tools/make_rare.py`。外の素材は使っていない） |
| assets/models/monsters/R2-rinshion.glb・R3-reiou.glb | リンシオンの 頭・たてがみ・足・しっぽ、レイオウの 頭巾と 仮面（2027-01-01 作り直し） | その 部分は Claude がコードで作ったもの（`tools/make_rare.py`）。のこりは もとの モデル（`tools/rare_base/`） |
| assets/models/monsters/N43-kiyoshi-panther.glb・N40-armored-hound.glb・N16-dojo-lion.glb | ゲッカヒョウ・ヨロイケン・ハカマジシ（2027-01-01 作り直し） | Claude がコードで作ったもの（`tools/make_normals.py`。外の素材は使っていない） |
| assets/models/monsters/N23-spored-button.glb・N24-spore-parasol.glb・N27-leaf-cocoon.glb | ポツダケ・パラソダケの 目・口・かさの 点、ハマキマユの 目（2027-01-01 直し） | その 部分は Claude がコードで作ったもの（`tools/make_normals.py`）。のこりは もとの モデル（`tools/rare_base/`） |
| assets/models/monsters/085-umibouzu.glb | ウミボウズ（2027-01-01 作り直し） | Claude がコードで作ったもの（`tools/make_umibouzu.py`。外の素材は使っていない） |
| game/fx/flame・boom・smoke・splash・bits.webp | 技の演出の絵（炎・爆発・煙・水しぶき・葉や雪の結晶などの小さな形） | Claude が計算で描いたもの（`tools/fxbake/`。外の素材は使っていない） |
| assets/models/hero/kusamon2-hero-motion.glb | 主人公（動きの確認用デモ・マントの焼き込み変形つき。ゲームでは動きもマントもその場で計算し、デモの動きとマントの変形は使わない）。剣の柄は Quaternius（CC0）の素材をもとにしたもの | 本人提供 |
| assets/models/hero/cape-physics.mjs・cape-input.json | 主人公のマントの物理と格子（game/js/cape_physics.js にそのまま入れ、同じ計算の高速版を追加） | 本人提供 |
| assets/models/npc/tatsuya.glb | タツヤ（ChatGPT で作成。主人公のモデルを土台にした作り。確認用の動きはビルドで外す） | 本人提供（2026-12-07） |

## モデル作成ルール（外部サービス向け）
- 地面が y=0、正面が +z、高さはおよそ 1。
- 動かしたい部位は別ノードにして、回転の中心をノード位置にする。
- ノード名で動きが決まる：Body・Base（呼吸）/ Flame・Fire（炎のゆらめき）/ Tentacle・Crescent・Prong（揺れ）/ Dream・Bubble・Ember（浮遊）/ Skirt（布の揺れ）/ Body（呼吸）/ Head（首振り）/ Arm・Wing・Fin・Claw・Blade・Vine（.L/.R で振る）/ Foot / Tail（しっぽ振り）/ Antenna・Crest・Sprout・Leaf・Ear・Bloom・Crown（揺れ）/ Mantle・Pendant・Cape（布の揺れ）/ Drop・Orb・Spark（浮遊）/ Vortex・Ring・Halo（回転）。
- ファイル名は「ずかん番号3桁-元のくさモンのID.glb」（例：002-homurakon.glb）。綴りが違っても tools/ingest_models.py が元のIDに直す。
- 別の姿（形態違い）は「番号-ID-形態.glb」（例：094-minezou-jashin.glb＝ミネゾーウ邪神形態）。
- 目は顔の左右に対になった黒っぽい別パーツにする（痛がる表情が自動で付く）。
- 光らせたい部分はマテリアルに emissive を設定する（自動で明滅する）。
- モデル内蔵のアニメーション（例：鬼火が周りを回る）はそのまま再生する。その部位には自動の動きを付けない。
- 追加の部位名：Chassis（呼吸）/ Forelimb（脚）/ Frill・Pod（揺れ）/ Pectoral（胸ビレ、腕と同じ）/ Foam（浮遊）/ Spine（揺れ）

## モデルの自動修正
- `tools/ingest_new.py`：新規（N01〜）の取り込み。保存・顔パーツ修正・検査・Web用変換・monsters.json の更新をまとめて行う。
- `tools/fix_snake_tail.py`：ヘビ系のしっぽを胴体の先端につなぎ、胴体の向きに沿わせる（しっぽノードに回転が入る）。
- `tools/fix_face_parts.py`：左右逆のノードに入ってしまった顔・体のパーツ（例：右の角が Wing.L に入っている）を、頭か体のノードへ移す。形は変えずに、動きだけ正しくする。新しいモデルを取り込んだら最後に実行する。
- 2026-11-30：27体を修正（コロイシ、ガンセキドン、カゲバサ系、カニ系、ヤドイワ、ポワン系、カガリビ、ツララン系、ホタデン系、ツルギドラ、ザンテツリュウ、ハネトカゲ、ソウテンリュウ、フクロウジイ、ヒスイ系、ショウノーン、ウッピー、さざなみ）。
- ChatGPTへの依頼時の注意：右側（+X）のパーツを .L のノードに入れない。顔のパーツは必ず Head の子にする。

- tools/hq_pass.py：高品質化パス（なめらか法線・目の分離・光沢調整）
- tools/preview.py：陰影つきプレビュー

## オープニング動画

- `assets/video/opening-v8.part00〜09` — プロジェクトオーナー提供の v8（v9 の元素材。公開には使わない）。
- `assets/video/opening-v14.mp4`（公開時に `video/kusamon3d-opening-v14.mp4`） — v13 の 3カット（村・ハナサキ・ミライポート）を、今の 街の 3Dモデルで 撮り直した版。
- `assets/video/opening-v13.mp4`（公開時に `video/kusamon3d-opening-v13.mp4`） — v12 の最後を 差しかえた版。夕やけの丘・星空の丘の 背景は プロジェクトオーナー提供の 動画から。伝説の4体の影は ゲーム内モデル。BGMは `tools/opening/bgm13.py`（音源は MuseScore_General）。
- `assets/video/opening-v12.mp4`（v13 の元。公開には使わない） — v9 のアニメの場面に、ゲーム内の3Dモデルで撮った場面と 新しく作曲した BGM（`tools/opening/bgm10.py`、音源は MuseScore_General）を合わせた版。
- `assets/video/opening-v9.mp4`（v12 の元。公開には使わない） — v8 を編集した版。三柱の神のシルエットはゲーム内モデル（ウッピー・ミネゾーウ・さざなみ）から作成、字幕は Noto Serif CJK JP（SIL Open Font License）。BGMは tools/opening/bgm.py でコードから合成したオリジナル（外部の音源は使っていない）。作り方は docs/opening.md。

| 黒服の集団 9体の3Dモデル（kuro_m・kuro_f・kodama・osugi・kamen・morita・ueno・kiyoshi・anokata） | Claude が作成（tools/make_kurofuku.py で組み立て。顔の土台と 仮面の男の髪は 主人公のモデルから） | assets/models/npc/ |
| 兄テルイ（ふだん着 terui）の3Dモデル | Claude が作成（tools/make_kurofuku.py。顔・髪は 仮面の男と 共通） | assets/models/npc/ |
| ジムリーダー8人（iwai・shizuku・satori・hibana・fuuka・shirasato・matsunaga・wakashio）、父コニシ（konishi）の3Dモデル | Claude が作成（tools/make_leaders.py・tools/make_kurofuku.py） | assets/models/npc/ |
| 主人公・タツヤ・長老の 表情（怒り・悲しみ・笑い・驚き・目を閉じる） | Claude が追加（tools/add_faces.py。元のモデルの形は変えていない） | assets/models/hero/, npc/ |
| 長老の3Dモデル | Muse（本人の依頼で作成）。tools/npc_style.py でカクカク・色を調整 | assets/models/npc/elder.glb |

## BGM（2026-12-22）

- `assets/bgm/*.m4a`（公開時に `audio/`） — 47曲と 短い曲7つ（2026-12-27 に 15曲を 足した）。作曲・編曲は すべて このゲームの ための オリジナル（楽譜は `tools/bgm/songs.py`）。くわしくは docs/bgm.md。
- 演奏の 楽器の音：MuseScore_General SoundFont（MIT License。© 2018-2021 S. Christian Collins。Fluid (R3) Mono GM © 2014-2017 Michael Cowgill、Fluid R3 GM © 2000-2002, 2008 Frank Wen、Temple Blocks © 2002 Ethan Winer を 土台に したもの。一部は CC0／パブリックドメイン）。音源ファイルそのものは リポジトリに 入れていない（録音した 曲だけ）。

- `assets/models/monsters/R5-memory.glb`（151体目・仮の名前）：Claude がコードで作成（`tools/make_r5.py`）。外部の素材は使っていない。
