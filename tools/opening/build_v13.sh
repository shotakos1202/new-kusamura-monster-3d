#!/bin/sh
# オープニング v13：v12 の 0〜65.0秒 ＋ 夕やけの丘 ＋ 星空の丘（伝説の影）＋ 新しいタイトル。詳しくは docs/opening.md
# 前もって：$C に dusk.mp4（v13/dusk.py）・night.mp4（v13/night.py）・ttl13.mp4（タイトル）、$O/bgm13.wav（bgm13.py）
set -e
R=$(cd "$(dirname "$0")/../.." && pwd);O=${O:-/tmp/op};C=${C:-$O/c13};V="$R/assets/video"
# scale=…：色が くすまないように、ブラウザの 読み方（bt709）に 合わせる
ENC="-c:v libx264 -preset slow -tune animation -profile:v high -level 4.1 -pix_fmt yuv420p -g 96"
# 63.29秒の キーフレームまでは v12 を そのまま 写す（画質を 落とさない）。のこりを 1回だけ 書き出す
ffmpeg -v error -y -i "$V/opening-v12.mp4" -map 0:v -c copy -frames:v 3038 $O/q1.mp4
ffmpeg -v error -y -i "$V/opening-v12.mp4" -i $C/dusk.mp4 -i $C/night.mp4 -i $C/ttl13.mp4 -filter_complex "[0:v]trim=start_frame=3038:end_frame=3120,setpts=PTS-STARTPTS,settb=1/48[a];[1:v]scale=in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,settb=1/48[b];[2:v]scale=in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,settb=1/48[c];[3:v]scale=in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,settb=1/48[d];[a][b][c][d]concat=n=4:v=1:a=0[v]" -map "[v]" -an $ENC -crf ${CRF:-24} $O/q2.mp4
printf "file '$O/q1.mp4'\nfile '$O/q2.mp4'\n" > $O/l3
ffmpeg -v error -y -f concat -safe 0 -i $O/l3 -i $O/bgm13.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -movflags +faststart -shortest "$V/opening-v13.mp4"
