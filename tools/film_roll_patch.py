#!/usr/bin/env python3
"""スタッフロールの 映像の 1場面だけを 入れかえる（ほかの 場面は そのまま 写すので、画質が 落ちない）。
使い方：film_roll.py wide|square|tall 作業フォルダ 番号 で その 場面を 3つの 形で 撮ってから、python3 tools/film_roll_patch.py 作業フォルダ 番号"""
import subprocess as sp,os,sys
WD,N=os.path.abspath(sys.argv[1]),int(sys.argv[2]);os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
for sh in('wide','square','tall'):
  f=f'assets/video/roll-{sh}.mp4';T0=N*8.6;t=f'{WD}/{sh}'
  k=[float(x.strip(',')) for x in sp.check_output(['ffprobe','-v','error','-select_streams','v','-skip_frame','nokey','-show_entries','frame=pts_time','-of','csv=p=0',f],text=True).split()]
  a=max(x for x in k if x<=T0+1e-3);b=min(x for x in k if x>=T0+9.5)
  print(sh,a,b,len(k))
  C=['-an','-c:v','libx264','-preset','slow','-crf','26','-maxrate','2400k','-bufsize','6000k','-g','48','-pix_fmt','yuv420p']
  sp.check_call(['ffmpeg','-v','error','-y','-i',f,'-frames:v',str(round(a*24)),'-c','copy',t+'_A.mp4'])
  sp.check_call(['ffmpeg','-v','error','-y','-ss',f'{b:.4f}','-i',f,'-c','copy',t+'_C.mp4'])
  sp.check_call(['ffmpeg','-v','error','-y','-i',f,'-i',f'{WD}/{sh}_{N}.mp4','-filter_complex',f"[1:v]trim=0:9.5,setpts=PTS-STARTPTS,format=yuva420p,fade=in:st=0:d=0.9:alpha=1,fade=out:st=8.6:d=0.9:alpha=1,setpts=PTS+{T0}/TB[n];[0:v][n]overlay=eof_action=pass,trim={a:.4f}:{b-0.001:.4f},setpts=PTS-STARTPTS[v]",'-map','[v]',*C,t+'_B.mp4'])
  open(t+'.txt','w').write(''.join(f"file '{t}_{q}.mp4'\n" for q in 'ABC'))
  sp.check_call(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',t+'.txt','-c','copy','-movflags','+faststart',t+'_out.mp4'])
  sp.check_call(['cp',t+'_out.mp4',f]);print(sh,os.path.getsize(f))
