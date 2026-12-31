# くさむらモンスター3D（new-kusamura-monster-3d）

ブラウザで遊べる育成冒険RPG「くさむらモンスター」の3Dリメイク版。
元のくさモンのメインストーリーを軸に、シナリオの大幅追加・イベントムービー・作り込んだ街と道路・通信機能を目指す。

## いまの中身
- `prototype/index.html` … 試作版（オープニング〜1番道路・バトル・捕獲）。1ファイルで動く。
- `docs/concept.md` … ゲームの方向性（決定事項）
- `docs/new-monster-brief.md` … 追加モンスター51体のデザイン依頼（ChatGPT向け）
- `docs/plan.md` … 開発の進め方
- `assets/models/monsters/` … モンスターの3Dモデル（.glb、ずかん番号-名前）
- `prototype/viewer.html` … モンスター管理ツール（3Dモデル・ずかん・一覧表・バランス）の もと。`tools/build_viewer.py` で 仕上げる
- `maptool.html`（公開サイト）… マップ管理ツール（3D・真上の図・一覧・ワールドマップ）。`game/js/maptool.js` と `game/maptool.css`。`build_game.py` が index.html と同じスクリプトで組み立てるので、マップのコードを直せばそのまま反映される。確認は `python3 tools/check_maptool.py`
- `data/monsters.json` … 151枠のモンスターデータ（前作95体＋新規51枠＋予備5）
- `data/moves.json` … 技データ（前作から）
- `docs/balance-check.md` … バランス検証の結果
- `docs/dex-order.md` … ずかん番号の並び（案）

## 遊び方（試作版）
`prototype/index.html` をブラウザで開く（three.js をCDNから読み込むためネット接続が必要）。

## ゲーム本体（game/）
- `game/index.html` と `game/js/*.js` がゲーム本体。データは `data/*.json` から読み込む（管理ツールで直した内容がそのまま反映される）。
- モデルは戦うときに必要な分だけ読み込む（`models/<model>.gltf.json`）。
- 公開用のまとめ: `python3 tools/build_game.py` → `dist/game/`（game + data + モデルをWeb用に変換）。
- 連れ歩き: 手持ちの先頭の1体がプレイヤーの後ろをついて歩く（follower.js）。開発モード「その他」で切替可。
- メニュー（menu.js）：手持ち・図鑑・バッグ・マップ・レポート・設定。≡ボタン／Xキー。横向き・Fold7を開いた状態では一覧＋詳細の2列。
- セーブ（save.js）：手動（レポート）＋町に入ったときの自動セーブ、タイトルの「つづきから」、引き継ぎコード、図鑑の記録、負けたときは所持金の5分の1を失う。設定のバトル速度（×1〜3）。
- 道具（items.js）：くすり3種・げんきのつぶ／けっしょう・ふしぎなキャンディ・ボール3種・どこでもボックス。ショップ（買う／売る、バッジ数で品ぞろえ）、ボックス（手持ちとの出し入れ・入れかえ）。村では家のパソコン＝ボックス、行商人＝ショップ（町ができるまでの仮）。
- js の分担: core（描画の土台）/ data（JSON読み込み・タイプ相性）/ audio / gfx（草・人・小物）/ monsters（モデル）/ state / world（マップ共通）/ areas/*（村・1ばんどうろ）/ field / dialogue / story / battle・fx・battle_flow（バトル）/ ui / title / main。
- 試作テスト中は `title.js` の `TEST_START=true`。右上の「開発」ボタンで開発モード（手持ち編集・レベル変更・進化・わざ一覧と演出再生・テストバトル・ワープ・野生出現の切替・道具補充）。編集した手持ちはブラウザに保存され次回も使われる。

## ホーム画面にインストール

開発版をスマホのホーム画面に入れる手順は [docs/install.md](docs/install.md)。
