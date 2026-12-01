# くさむらモンスター3D（new-kusamura-monster-3d）

ブラウザで遊べる育成冒険RPG「くさむらモンスター」の3Dリメイク版。
元のくさモンのメインストーリーを軸に、シナリオの大幅追加・イベントムービー・作り込んだ街と道路・通信機能を目指す。

## いまの中身
- `prototype/index.html` … 試作版（オープニング〜1番道路・バトル・捕獲）。1ファイルで動く。
- `docs/concept.md` … ゲームの方向性（決定事項）
- `docs/new-monster-brief.md` … 追加モンスター51体のデザイン依頼（ChatGPT向け）
- `docs/plan.md` … 開発の進め方
- `assets/models/monsters/` … モンスターの3Dモデル（.glb、ずかん番号-名前）
- `prototype/viewer.html` … モンスター管理ツール（3Dモデル・ずかん・一覧表・バランス）
- `data/monsters.json` … 151枠のモンスターデータ（前作95体＋新規51枠＋予備5）
- `data/moves.json` … 技データ（前作から）
- `docs/balance-check.md` … バランス検証の結果
- `docs/dex-order.md` … ずかん番号の並び（案）

## 遊び方（試作版）
`prototype/index.html` をブラウザで開く（three.js をCDNから読み込むためネット接続が必要）。
