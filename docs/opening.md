# オープニングムービー

> 2026-12-31 本人の決定：前半の アニメ絵（緑の 屋根の 洋風の 村）は、街の 景色を 作り直した あとも **そのまま 残す**。38〜43秒の 3Dの 部分（村の 道・ハナサキ・ミライポート）は 古い 景色の ままで、撮り直しは まだ（場面は shots.js の a1・a5・a4）。

## いまの版（v13・2026-12-24）
- 公開ファイル：`assets/video/opening-v13.mp4` → 公開時に `video/kusamon3d-opening-v13.mp4`（1280×720・48fps・約80秒・約21MB）
- 0〜65.0秒：v12 と 同じ（63.3秒までは 画質を 落とさず そのまま 写した）
- 65.0〜68.3秒：夕やけの丘。主人公と 進化した 相棒たち（オーナー提供の動画から。ゆっくりに した）
- 68.3〜71.7秒：星空の丘。伝説の4体（ヴォイドレム → レイオウ → リンシオン → ユイラ）が 2拍ごとに 1体ずつ あらわれる。**影と 光る目だけ**（リンシオンは 光の輪、レイオウは ランタンも 光る）
- 71.7〜80.1秒：新しいタイトル。ロゴ → キャッチコピー「育てて、戦って、家族を探す。」→ そのまま 見せて、最後の 2秒で 静かに 暗くなる（オーナーの希望「余韻を 持たせたい」）
- BGM：65.0秒から 静かに なり、星空で 盛り上がって タイトルへ（`bgm13.py`）

### 作り方（v13で 足した所。tools/opening/）
1. `v13/legend.py`：伝説の4体を ゲームのモデルで 影絵にする
2. `v13/night.py`：星空の丘（`v13/plate.jpg` は 伝説を 消した 背景）。`v13/dusk.py`：夕やけの丘（元の動画を 大きくしたものが いる。リポジトリには 入れていない）
3. タイトルは `opening-v13.mp4` の 71.67秒〜 が 元になる（作った素材は リポジトリに 入れていない）
4. `bgm13.py` → `build_v13.sh`。動画を変えたら `tools/build_game.py` の sha256 も 書きかえる

## v12（2026-12-24）※ v13 の 0〜65秒の 元
- 公開ファイル：`assets/video/opening-v12.mp4` → 公開時に `video/kusamon3d-opening-v12.mp4`（1280×720・48fps・約71.5秒・約20.7MB）
- 0〜38.3秒：アニメの場面（v9の映像を そのまま。村 → 父さん → 兄さん → 長老の話 → 三柱の神 → 最初の相棒）
- 38.3〜65.0秒：ゲームの3Dモデルで撮った名場面（144BPM・16小節。1小節＝1.667秒で、場面の切り替えは ぜんぶ 拍に合わせてある）
  - 1〜4小節：3びきの相棒と走る（海辺で 大ジャンプ）→ ハナサキタウンで 町の人たちに 見おくられる → ミライポート → ライバル タツヤ
  - 5〜8小節：ジムリーダー8人（2拍ずつ。属性の漢字と名札つき）
  - 9〜12小節：黒服の集団 → 仮面の男 → 塔の上の「あの方」（うしろ姿だけ）→ 邪神ミネゾーウ
  - 13〜16小節：わざ4つ → 邪神ミネゾーウとの戦い → 主人公のアップ
- 65.0秒〜：タイトル（v8の最後の場面）。字幕「父さんと兄さんが歩いた道を、今度はぼくが行く。」は 走る場面へ移した。新しい字幕は「神さまの力をねらう、黒い影。」
- v11 → v12：3Dの場面を 全部 撮りなおした（主人公の 新しい 走りと ジャンプ、作りこんだ 町の人、町・道・バトルの 新しい 背景）。曲・字幕・場面の切り替えの 時間は v11 と 同じ。バトルは 草原 → 海 → 森 → でんきジム → どうくつ
- v10 → v11：邪神ミネゾーウを 影だけにした（オーナーの希望。暗闇に うっすら浮かぶ 輪郭と 光る目だけ。わざが当たって 白く光る 前で切る）
- **ネタバレをしない**：邪神ミネゾーウは 影だけ、「あの方」は うしろ姿だけ、仮面の男は 仮面のまま、名札も出さない
- 主人公の色は、アニメの絵に近づけるため 撮影のときだけ 暗くしてある（ゲームの中の色は 変えていない）

### 作り方（tools/opening/）
1. `python3 tools/build_game.py` で ゲームを組み立てる
2. `film.py 出力フォルダ 場面…`：ゲームを 1コマずつ 進めて撮る。場面の中身は `shots.js`、しくみは `film.js`。`--probe 0.2,0.8` で 静止画の下見
3. `bgm10.py /tmp/op/bgm10.wav`：BGM（オリジナル。主題「くさむらのテーマ」を 場面ごとに 編曲）
4. `build_v12.sh`：つないで書き出す。動画を変えたら `tools/build_game.py` の sha256 も 書きかえる
- 人物やモンスターのモデルを 直したときは、その場面だけ 撮りなおせば よい

## 前の版（v9）※ アニメの場面の 元として 残している
- 公開ファイル：`assets/video/opening-v9.mp4` → 公開時に `video/kusamon3d-opening-v9.mp4`
- 1280×720・48fps（元の24fpsからコマを補間）・0.85倍速・約44.4秒
- BGM：`tools/opening/bgm.py` で一から作った壮大な管弦楽風の曲（場面に合わせて：村は穏やか → 父と兄はロ短調 → 長老の話でふくらみ → 三柱の神で合唱と金管・ティンパニ → 旅立ちへ → タイトルで全合奏）。元の音楽は使っていない
- 元素材：v8（`assets/video/opening-v8.part00〜09`、プロジェクトオーナー提供）。v9はv8を編集したもの

### v8からの変更
- 三柱の神のシルエットを、ゲーム内の3Dモデル（ウッピー・ミネゾーウ・さざなみ）から作った影絵に差し替え。背景の羊皮紙は元の映像から作り直し、字幕は同じ書体（Noto Serif CJK JP Bold）で入れ直した
- 相棒を受け取る場面（じいちゃんからボールを受け取る）までにして、キツネとのふれあい・家を出る場面（v8の32.4〜40.5秒）を切った。最後の字幕「父さんと兄さんが歩いた道を、今度はぼくが行く。」はタイトルの場面に重ねた
- 場面の切り替えをディゾルブ／黒・白へのフェードにした
- 少し速く感じたので0.85倍速にした（2026-12-07）
- ファイルサイズ 28MB → 約11MB（見た目の近さ SSIM 0.986）

### 作り方（tools/opening/）
1. `plate.py`：v8の24.7秒のコマからシルエットを消して羊皮紙だけの背景を作る
2. `render_sil.py` + `r.html`：3Dモデルを真っ黒で描いたシルエットと、線を拾うための色つき画像を書き出す
3. `gods.py`：シルエットが順に浮かび上がる場面（48fps・208コマ）を作る
4. `bgm.py`：BGMを作る（音源もコードで合成）
5. `build_opening.sh`：v8を切ってつなぎ、各場面を48fpsに補間・0.85倍速にして、BGMをつけて書き出す

## タイトルの場面（v8の40.5秒〜）
キツネが主人公の横に立っているが、2026-12-07 にこのまま使うことにした。主人公ひとりの版に作り直したくなったときは、下の指示文を使う。

### 生成ツールへの指示文（日本語）
> アニメ調の温かい手描き風ファンタジー、柔らかい光。16:9、1280×720、24fps、約5.5秒の1カット（ゲームでは0.85倍速で約6.3秒になる）。
> 丘の上の土の道に、少年が**ひとりで**背中を向けて立ち、眼下の広い谷を見渡している。谷には大きな湖、石橋のかかった川、小さな村、遠くに雪をかぶった山。左手前に大きな木の枝、道ばたに白い花と紫の花、右に岩。青空と大きな白い雲、左上から日の光。
> 少年：15歳くらい、ツンツンした茶色の髪。金のふちどりのある赤いマントと赤いスカーフ、金ボタンの紺の上着、白いシャツの袖、茶色のベルト、こげ茶のズボン、留め金のある茶色のブーツ、茶色のリストバンド。
> 動き：風でマントと髪が右へなびく。少年はほとんど動かず、最後に少しだけ顔を上げる。カメラはゆっくり前へ寄りながら少しだけ上がる。
> 画面の上3分の1は空だけにして、あとでタイトルロゴを重ねられるようにする。
> **入れないもの**：動物・モンスター・相棒・ほかの人物、文字、ロゴ、字幕。

### 生成ツールへの指示文（英語）
> Warm hand-painted anime fantasy style, soft lighting. 16:9, 1280x720, 24fps, one continuous shot of about 5.5 seconds.
> A boy stands **alone** on a dirt path at the top of a hill, seen from behind, looking out over a wide valley with a large lake, a river with a stone bridge, a small village and distant snow-capped mountains. Large tree branches in the left foreground, white and purple wildflowers along the path, a rock on the right. Blue sky with big white clouds, sunlight from the upper left.
> The boy: about 15, spiky brown hair, red cape with gold trim and a red scarf, navy jacket with gold buttons, white shirt sleeves, brown belt, dark brown trousers, brown buckled boots, brown wristbands.
> Motion: the wind blows his cape and hair to the right. He barely moves, lifting his head slightly near the end. The camera slowly pushes in and rises a little.
> Keep the upper third of the frame as open sky for a title logo added later.
> **Do not include**: any animal, monster, companion creature or other person; any text, logo or subtitles.

### 差し替えるとき
- ロゴは今の映像に焼き込まれていて切り出せないので、ロゴの画像ファイル（背景が透明なPNG）があると重ねられる。ロゴ入りで生成できるツールなら、今のタイトル画面の画像を参照として渡す
- 届いた動画を `assets/video/opening-title-src.mp4` に置けば、`build_opening.sh` で最後の場面だけ入れ替える
