#!/bin/sh
# オープニング v9 を作る（v8 を切ってつなぎ、各場面を48fpsに補間する）。詳しくは docs/opening.md
# 前もって：tools/opening/plate.py → render_sil.py → gods.py（/tmp/opw/g2 に神々の場面のコマを書き出す）
set -e
R=$(cd "$(dirname "$0")/../.." && pwd)
V=/tmp/opw/v8.mp4
cat "$R"/assets/video/opening-v8.part0* > "$V"
cd /tmp/opw
ffmpeg -v error -y -i "$V" -framerate 48 -i g2/%03d.png -loop 1 -framerate 48 -t 37.75 -i "$R/assets/video/opening-v9-src/lastsub.png" \
  -filter_complex_script "$R/tools/opening/fc48.txt" -map "[vout]" -map "[aout]" -c:v libx264 -crf 12 -preset veryfast -c:a pcm_s16le edit48.mov
ffmpeg -v error -y -i edit48.mov -c:v libx264 -preset slow -crf 22 -tune animation -profile:v high -level 4.1 -pix_fmt yuv420p -g 96 \
  -c:a aac -b:a 128k -movflags +faststart "$R/assets/video/opening-v9.mp4"
