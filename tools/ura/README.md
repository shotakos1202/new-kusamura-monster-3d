# 裏エンディングのムービー（前編）の作り方
1. `npm i three@0.128.0`（置き場を THREE_NPM に入れる）、`python3 tools/build_game.py`
2. `assets/models/monsters/R5-memory.glb` を `dist/game/models/R5-memory.gltf.json` に変換して置く（まだデータに登録していないため。build_game.py の glb_to_gltf と同じ形）
3. 池の場面 15.0秒：`python3 tools/ura/film.py ura.mp4`、音 `sound.py`
4. 階段〜目を開く 30.4秒：`python3 tools/ura/film.py ura2.mp4 --set altar`、音 `sound2.py`。`--from --to` で一部のコマだけ、`--at 秒,秒` で静止画
5. ffmpeg でつなぐ（全部で45.4秒）
- 撮ったら、前後のコマの差を調べて、場面の切りかえ以外で大きく飛ぶ所がないか見る（ふるえ・ちらつきの発見）
- 動きの速さを途中で変えるときは、時間に掛けずに足し合わせる

## 後編1「灯がとける → しあわせな日々」（32.6秒）
- 祭壇（勝ったあと）11.8秒：`film.py b1.mp4 --set after`（altar.js の URA_AFTER）
- 思い出 20.8秒：`film.py b2.mp4 --set memory`（夏の池・春の草原・雪の夜。約48分）。音 `sound3.py`
- 草や石の並びは memory.js で乱数を固定している（毎回ちがうと、撮るまで じゃまな物に気づけない）
- 目の大きさなどは、毎コマ 掛け算で変えない（たまって巨大になる）。必ず値を入れなおす

## 後編2「あの日 → ひとりの年月」（48.2秒）
- `film.py c1.mp4 --set memory2`（memory.js も自動で読む。約47分）。音 `sound4.py`
- 7場面：凍った池 6.8／とび出す 3.0／だきしめる 9.0／はなれる手 7.6／雪の夜の長老 6.8／雨の夜 7.0／氷の中 8.0（秒）

## 後編3「おかえり」（46.4秒・字幕あり）
- 祭壇 24.4秒：`film.py f1.mp4 --set fin`（altar.js の URA_FIN。花・金色の波は uniform `gr` の半径で広がる）
- 春の朝 22.0秒：`film.py h1.mp4 --set home`（home.js。memory.js も自動で読む）。音 `sound5.py`
- 字幕：uraLook が `cap:[文字, 濃さ]` を返すと film.py が焼きこむ（Noto Serif CJK Bold）
- 2本同時に撮ると どちらも約45分。途中で止まったら `--from コマ番号` で続きだけ撮れる

## さいごの 感謝の 言葉と、ゲームへの 組みこみ（2026-12-26）
- home.js の さいごの 場面を 32秒に のばし、空だけ 撮る（`--set home --from 440`）→ `thanks.py` で 文字を のせる（文字だけなら 撮り直さずに 変えられる）。後編3は 66秒、音は sound5.py
- 4本を つないで 1280x720・約34MB に したものが `assets/video/ura-ending.mp4`（約3分12秒）。build_game.py が video/ に 置き、areas/ura.js の urMovie が 流す
- 確認：`python3 tools/check_ura.py`（本物の three.js で、長老に 話す ところから ゲットまで）

## 願いが かさなる（ユイラが 生まれる・12.5秒）
- 後編2の つづき。memory2.js の さいごの 場面：`film.py w1.mp4 --set memory2 --from 1157`（約19分）。音は `sound6.py`
- つなぐ 順：前編 → 後編1 → 後編2 → これ → 後編3。全部で 約3分25秒
- 設定：父が 消えた 三年前の 雨の 夜、主人公の「だれかに、会いたい」と ミナモリの「もう一度、会いたい」が 重なって ユイラが 生まれた。主人公は 目を とじて いたので 知らない

## 2026-12-31 村の 場面の 撮り直し

ハナヒラむらを 里山の 村に 作りかえたので、村が 映る 5つの カットだけを 撮り直して 入れかえた。長さ（4910コマ）・音・ほかの カットは 前の まま。

| 場面 | 映像の コマ | 撮り方（film.py） |
|---|---|---|
| 上から 見る 池 | 102〜221 | `pond.mp4 --from 101 --to 221` |
| 春の 草原 | 1551〜1699 | `mem.mp4 --set memory --from 178 --to 327` |
| 雪の日（2カット） | 1872〜2107 | `mem2.mp4 --set memory2 --from 0 --to 236`（はじめの 14コマは 黒から 明ける） |
| 家族で 池に 集まる | 3912〜4142 | `home.mp4 --set home --from 0 --to 231` |

- 入れかえ：`python3 tools/ura/patch.py 作業フォルダ` → `out.mp4` を `assets/video/ura-ending.mp4` へ。キーフレームで 切って、変える 所だけ 作り直す
- 村の 飾りの 出し入れは `pond.js` の `U.town({rice,bloom,paddy,hasa,snow})`。夜と 雪の日は 稲と 花を 消し、雪の日は 屋根に 雪を のせる
- 撮影中は `dist/game` を 作り直さない（別の フォルダへ 写して 撮ると 安全）
