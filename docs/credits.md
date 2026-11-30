# 素材の出典

| ファイル | 内容 | 作成 |
|---|---|---|
| assets/models/hinokon-v02.glb | ヒノコン（Body / Head / Arm.L / Arm.R / Tail） | ChatGPTで作成（本人提供） |
| assets/models/mizutama.glb | ミズタマ（Body / Droplet1 / Droplet2） | ChatGPTで作成（本人提供） |
| assets/models/happaru.glb | ハッパル（Body / Sprout） | ChatGPTで作成（本人提供） |
| assets/models/piyotto.glb | ピヨット（Body / Wing / Foot / Crest / Tail） | ChatGPTで作成（本人提供） |
| assets/models/koroishi.glb | コロイシ（Body / Arm.L / Arm.R） | ChatGPTで作成（本人提供） |
| assets/models/denmushi.glb | デンムシ（Body / Head / Antenna.L / Antenna.R） | ChatGPTで作成（本人提供） |
| prototype/models/*.gltf.json | 上と同じモデル（公開ページ用にglTF JSONへ変換） | 変換のみ |

## モデル作成ルール（外部サービス向け）
- 地面が y=0、正面が +z、高さはおよそ 1。
- 動かしたい部位は別ノードにして、回転の中心をノード位置にする。
- ノード名で動きが決まる：Body（呼吸）/ Head（首振り）/ Arm・Wing（.L/.R で羽ばたき）/ Foot / Tail（しっぽ振り）/ Antenna・Crest・Sprout・Leaf・Ear（揺れ）/ Drop・Orb・Spark（浮遊）。
- 光らせたい部分はマテリアルに emissive を設定する（自動で明滅する）。
