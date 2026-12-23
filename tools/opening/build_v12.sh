#!/bin/sh
# オープニング v12：アニメの 場面（v9）＋ ゲームの 3Dの 名場面（film.py）＋ タイトル（v8）。詳しくは docs/opening.md
# 前もって：film.py で 場面を $C に 撮る（a1〜z1）、bgm10.py で $O/bgm10.wav を 作る
set -e
R=$(cd "$(dirname "$0")/../.." && pwd);O=${O:-/tmp/op};C=${C:-$O/c};V="$R/assets/video";S="$R/tools/opening"
ENC="-c:v libx264 -preset slow -tune animation -profile:v high -level 4.1 -pix_fmt yuv420p -g 96"
python3 "$S/sub10.py" $O/sub1.png '父さんと兄さんが歩いた道を、今度はぼくが行く。'
python3 "$S/sub10.py" $O/sub2.png '神さまの力をねらう、黒い影。'
# タイトル：v8 の 最後の 場面を 48fps・0.85倍速に
[ -f $O/ttl.mp4 ] || { cat "$V"/opening-v8.part0* > $O/v8.mp4; ffmpeg -v error -y -i $O/v8.mp4 -vf "trim=start_frame=972:end_frame=1101,setpts=(PTS-STARTPTS)*1.176471,format=yuv420p,minterpolate=fps=48:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1" -an -c:v libx264 -crf 10 -preset veryfast $O/ttl.mp4; }
: > $O/list; for n in a1 a2 a5 a3 a4 b1 l1 l2 l3 l4 l5 l6 l7 l8 k1 k2 k3 k4 m1 m2 m3 m4 m5 z1; do echo "file '$C/$n.mp4'" >> $O/list; done
# 1) アニメの 前半は v9 を そのまま 写す（画質を 落とさない）。2) 残りを 1回だけ 書き出す
K=36.729167
ffmpeg -v error -y -i "$V/opening-v9.mp4" -map 0:v -c copy -frames:v 1763 $O/p1.mp4
W="drawbox=c=white:t=fill"   # 場面の 変わり目に 光らせる（$O の 時刻は この 部品の 中の 秒）
F="[0:v]trim=start=$K:end=38.3334,setpts=PTS-STARTPTS,fps=48,fade=t=out:st=1.354:d=0.25:c=white,format=yuv420p,settb=1/48[a];
[1:v]setpts=PTS-STARTPTS,fps=48,format=yuv420p,settb=1/48[m0];
color=white:s=1280x720:r=48:d=26.6667,format=rgba,geq=r=255:g=255:b=255:a='255*max(0,max(0.9*between(T,0,0.30)*(1-T/0.30),max(0.65*between(T,6.666,6.86)*(1-(T-6.666)/0.2),max(0.8*between(T,13.332,13.55)*(1-(T-13.332)/0.22),max(0.8*between(T,19.999,20.2)*(1-(T-19.999)/0.2),between(T,26.25,27)*min(1,(T-26.25)/0.36))))))'[fl];"
# geq は 重いので 小さく 作って のばす
F=$(echo "$F" | sed 's/s=1280x720:r=48:d=26.6667,format=rgba,/s=16x16:r=48:d=26.6667,format=rgba,/;s/\[fl\];$/,scale=1280:720:flags=neighbor[fl];/')
F="$F [3:v]format=rgba,fade=t=in:st=0.35:d=0.3:alpha=1,fade=t=out:st=4.0:d=0.35:alpha=1[s1];[4:v]format=rgba,fade=t=in:st=13.5:d=0.3:alpha=1,fade=t=out:st=15.45:d=0.3:alpha=1[s2];
[m0][s1]overlay=0:0:enable='lt(t,4.5)':eof_action=pass[m1];[m1][s2]overlay=0:0:enable='between(t,13.4,16.3)':eof_action=pass[m2];[m2][fl]overlay=0:0:eof_action=pass:format=auto,format=yuv420p,trim=end_frame=1280,settb=1/48[m];
[2:v]setpts=PTS-STARTPTS,fps=48,tpad=stop_mode=clone:stop_duration=1,trim=end_frame=310,fade=t=in:st=0:d=0.5:c=white,format=yuv420p,settb=1/48[t];[a][m][t]concat=n=3:v=1:a=0[v]"
echo "$F" > $O/fc10.txt
ffmpeg -v error -y -i "$V/opening-v9.mp4" -f concat -safe 0 -i $O/list -i $O/ttl.mp4 -loop 1 -framerate 48 -t 5 -i $O/sub1.png -loop 1 -framerate 48 -t 17 -i $O/sub2.png -filter_complex_script $O/fc10.txt -map "[v]" -an $ENC -crf ${CRF:-25} $O/p2.mp4
printf "file '$O/p1.mp4'\nfile '$O/p2.mp4'\n" > $O/l2
ffmpeg -v error -y -f concat -safe 0 -i $O/l2 -i $O/bgm10.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -movflags +faststart -shortest "$V/opening-v12.mp4"
