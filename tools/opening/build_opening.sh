#!/bin/sh
# オープニング v9 を作る（v8 を切ってつなぎ、各場面を48fpsに補間する）。詳しくは docs/opening.md
# 前もって：tools/opening/plate.py → render_sil.py → gods.py（/tmp/opw/g2 に神々の場面のコマを書き出す）
# BGM：tools/opening/bgm.py（/tmp/mus/bgm.wav に書き出す。元の音楽は使わない）
# 映像は0.85倍速（各場面を48fpsに補間してから伸ばす）
set -e
R=$(cd "$(dirname "$0")/../.." && pwd)
V=/tmp/opw/v8.mp4
cat "$R"/assets/video/opening-v8.part0* > "$V"
cd /tmp/opw
ffmpeg -v error -y -i "$V" -framerate 48 -i g2/%03d.png -loop 1 -framerate 48 -t 44.42 -i "$R/assets/video/opening-v9-src/lastsub.png" \
  -filter_complex_script "$R/tools/opening/fc48.txt" -map "[vout]" -an -c:v libx264 -crf 12 -preset veryfast slow48.mov
ffmpeg -v error -y -i slow48.mov -i /tmp/mus/bgm.wav -map 0:v -map 1:a -af volume=0.7 -shortest -c:v libx264 -preset slow -crf 22 -tune animation -profile:v high -level 4.1 -pix_fmt yuv420p -g 96 \
  -c:a aac -b:a 128k -movflags +faststart "$R/assets/video/opening-v9.mp4"
