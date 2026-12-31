#!/usr/bin/env python3
"""裏エンディングの 映像の 一部の カットだけを 入れかえる（ほかの コマと 音は そのまま 写す）。2026-12-31 里山の 村に 合わせて 撮り直したとき に 作った
使い方：python3 tools/ura/patch.py 作業フォルダ（pond.mp4・mem.mp4・mem2.mp4・home.mp4 が ある 所）
撮り方：film.py pond.mp4 --from 101 --to 221 ／ mem.mp4 --set memory --from 178 --to 327 ／ mem2.mp4 --set memory2 --from 0 --to 236 ／ home.mp4 --set home --from 0 --to 231"""
import subprocess as sp,os,sys
W=os.path.abspath(sys.argv[1]);os.chdir(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))));I='assets/video/ura-ending.mp4'
# (はじめ, おわり, 新しい 映像, その はじめの コマ, かざり)。はじめと おわりは キーフレーム（ここで 切れば 前後は そのまま 写せる）
SEG=[(96,222,'pond',102,''),(1473,1699,'mem',1551,''),(1795,2107,'mem2',1872,'fade=in:0:14,'),(3912,4143,'home',3912,'')]
ENC='-c:v libx264 -preset fast -profile:v high -level 3.1 -crf 25 -maxrate 3500k -bufsize 7000k -g 96 -pix_fmt yuv420p'.split()
run=lambda *a:sp.check_call(['ffmpeg','-v','error','-y',*map(str,a)])
P=[];c=0
def copy(a,b):
  f=f'{W}/k{a}.mp4';run('-ss',f'{a/24:.6f}','-i',I,'-map','0:v','-c','copy',*(['-frames:v',b-a] if b else []),f);P.append(f)
for a,b,n,s,x in SEG:
  copy(c,a);f=f'{W}/e{a}.mp4';N=b-s
  fc=f'[1:v]trim=end_frame={N},{x}scale=1280:720:flags=lanczos,format=yuv420p,setsar=1,settb=1/24,setpts=N[n]'
  if s>a:fc+=f';[0:v]trim=start_frame={a}:end_frame={s},format=yuv420p,setsar=1,settb=1/24,setpts=N[o];[o][n]concat=n=2:v=1:a=0[v]'
  run('-i',I,'-i',f'{W}/{n}.mp4','-filter_complex',fc,'-map','[v]' if s>a else '[n]','-r','24',*ENC,f);P.append(f);c=b
copy(c,None)
open(f'{W}/list','w').write(''.join(f"file '{p}'\n" for p in P));run('-f','concat','-safe','0','-i',f'{W}/list','-i',I,'-map','0:v','-map','1:a','-c','copy','-movflags','+faststart',f'{W}/out.mp4')
print([(os.path.basename(p),sp.check_output(['ffprobe','-v','error','-select_streams','v','-count_packets','-show_entries','stream=nb_read_packets','-of','csv=p=0',p],text=True).strip()) for p in P])
