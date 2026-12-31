#!/bin/sh
# オープニング v14：v13 の 38.3〜43.3秒に ある 3つの カット（a1 村・a5 ハナサキ・a4 ミライポート）だけを、今の 街で 撮り直した ものに 入れかえる
# 前もって：film.py $C a1 a5 a4、sub10.py $C/sub1.png '父さんと兄さんが歩いた道を、今度はぼくが行く。'
# 前後の キーフレーム（1835コマ目・2081コマ目）までは v13 を そのまま 写す（画質を 落とさない）。海辺・7ばんどうろの カットと 音も v13 の まま
set -e
R=$(cd "$(dirname "$0")/../.." && pwd);C=${C:-/tmp/op2};V="$R/assets/video";I="$V/opening-v13.mp4"
ENC="-c:v libx264 -preset slow -tune animation -profile:v high -level 4.1 -pix_fmt yuv420p -g 96 -colorspace bt709"
S="scale=in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setsar=1,settb=1/48,setpts=N"
O(){ echo "[0:v]trim=start_frame=$1:end_frame=$2,format=yuv420p,setsar=1,settb=1/48,setpts=N[$3];"; }
F="$(O 1835 1840 o0)$(O 1880 1920 o1)$(O 2000 2040 o2)$(O 2080 2081 o3)
color=white:s=1280x720:r=48:d=0.8334,format=rgba,settb=1/48,colorchannelmixer=aa=0.9,fade=t=out:st=0:d=0.30:alpha=1[fl];
[4:v]format=rgba,split=3[p][q][r];[p]fade=t=in:st=0.35:d=0.30:alpha=1[s1];[q]null[s2];[r]colorchannelmixer=aa=0.524,fade=t=out:st=0:d=0.1833:alpha=1[s3];
[1:v]$S[a];[a][s1]overlay=0:0:shortest=1[a1];[a1][fl]overlay=0:0:eof_action=pass,format=yuv420p,trim=end_frame=40,settb=1/48,setpts=N[A];
[2:v]$S[b];[b][s2]overlay=0:0:shortest=1,format=yuv420p,trim=end_frame=80,settb=1/48,setpts=N[B];
[3:v]$S[c];[c][s3]overlay=0:0:shortest=1,format=yuv420p,trim=end_frame=40,settb=1/48,setpts=N[D];
[o0][A][o1][B][o2][D][o3]concat=n=7:v=1:a=0[v]"
ffmpeg -v error -y -i "$I" -map 0:v -c copy -frames:v 1835 $C/x1.mp4
ffmpeg -v error -y -i "$I" -i $C/a1.mp4 -i $C/a5.mp4 -i $C/a4.mp4 -loop 1 -framerate 48 -t 3 -i $C/sub1.png -filter_complex "$F" -map "[v]" -an $ENC -crf ${CRF:-23} $C/x2.mp4
ffmpeg -v error -y -ss 43.354167 -i "$I" -map 0:v -c copy $C/x3.mp4
printf "file '$C/x1.mp4'\nfile '$C/x2.mp4'\nfile '$C/x3.mp4'\n" > $C/lx
ffmpeg -v error -y -f concat -safe 0 -i $C/lx -i "$I" -map 0:v -map 1:a -c copy -movflags +faststart "$V/opening-v14.mp4"
