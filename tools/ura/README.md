# 裏エンディングのムービー（前編）の作り方
1. `npm i three@0.128.0`（置き場を THREE_NPM に入れる）、`python3 tools/build_game.py`
2. `assets/models/monsters/R5-memory.glb` を `dist/game/models/R5-memory.gltf.json` に変換して置く（まだデータに登録していないため。build_game.py の glb_to_gltf と同じ形）
3. 池の場面 15.0秒：`python3 tools/ura/film.py ura.mp4`、音 `sound.py`
4. 階段〜目を開く 30.4秒：`python3 tools/ura/film.py ura2.mp4 --set altar`、音 `sound2.py`。`--from --to` で一部のコマだけ、`--at 秒,秒` で静止画
5. ffmpeg でつなぐ（全部で45.4秒）
- 撮ったら、前後のコマの差を調べて、場面の切りかえ以外で大きく飛ぶ所がないか見る（ふるえ・ちらつきの発見）
- 動きの速さを途中で変えるときは、時間に掛けずに足し合わせる
