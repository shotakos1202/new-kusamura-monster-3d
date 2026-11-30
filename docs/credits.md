# 素材の出典

| ファイル | 内容 | 作成 |
|---|---|---|
| assets/models/monsters/*.glb | 元のくさモンの全95体（No.001〜095）。ファイル名は「ずかん番号-元のID」 | ChatGPTで作成（本人提供） |
| prototype/models/*.gltf.json | 試作の6体（公開ページ用にglTF JSONへ変換） | 変換のみ |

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
