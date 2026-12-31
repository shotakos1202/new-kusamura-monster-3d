#!/usr/bin/env python3
"""スタッフロールの 映像の 一部の 場面だけを 入れかえる（ほかの 場面は そのまま 写すので、画質が 落ちない）。
使い方：film_roll.py wide|square|tall 作業フォルダ 番号 で その 場面を 3つの 形で 撮ってから、python3 tools/film_roll_patch.py 作業フォルダ 番号
  番号は 6 の ように 1つか、0-2 の ように つづきで（つづきの 場面どうしは きれいに かさねて つなぐ）"""
import subprocess as sp,os,sys
WD,N=os.path.abspath(sys.argv[1]),sys.argv[2].split('-');a0,b0=int(N[0]),int(N[-1]);os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D,X,LAST=8.6,0.9,8
C=['-an','-c:v','libx264','-preset','slow','-crf','26','-maxrate','2400k','-bufsize','6000k','-g','48','-pix_fmt','yuv420p']
for sh in('wide','square','tall'):
  f=f'assets/video/roll-{sh}.mp4';T0=a0*D;t=f'{WD}/{sh}';n=b0-a0+1;L=n*D+X
  k=[float(x.strip(',')) for x in sp.check_output(['ffprobe','-v','error','-select_streams','v','-skip_frame','nokey','-show_entries','frame=pts_time','-of','csv=p=0',f],text=True).split()]
  a=max(x for x in k if x<=T0+1e-3);b=min([x for x in k if x>=T0+L]+[999]);P=[]
  if a>0:sp.check_call(['ffmpeg','-v','error','-y','-i',f,'-frames:v',str(round(a*24)),'-c','copy',t+'_A.mp4']);P.append('A')
  fl,q='','1:v'
  for i in range(1,n):fl+=f'[{q}][{i+1}:v]xfade=transition=fade:duration={X}:offset={i*D:.3f}[x{i}];';q=f'x{i}'
  fl+=f'[{q}]trim=0:{L},setpts=PTS-STARTPTS,format=yuva420p'+(f',fade=in:st=0:d={X}:alpha=1' if a0 else ',fade=in:0:14')+(f',fade=out:st={L-X:.3f}:d={X}:alpha=1' if b0<LAST else '')+f',setpts=PTS+{T0}/TB[n];[0:v][n]overlay=eof_action=pass,trim={a:.4f}:{b-0.001:.4f},setpts=PTS-STARTPTS[v]'
  sp.check_call(['ffmpeg','-v','error','-y','-i',f,*sum((['-i',f'{WD}/{sh}_{i}.mp4'] for i in range(a0,b0+1)),[]),'-filter_complex',fl,'-map','[v]',*C,t+'_B.mp4']);P.append('B')
  if b<999:sp.check_call(['ffmpeg','-v','error','-y','-ss',f'{b:.4f}','-i',f,'-c','copy',t+'_C.mp4']);P.append('C')
  open(t+'.txt','w').write(''.join(f"file '{t}_{q}.mp4'\n" for q in P))
  sp.check_call(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',t+'.txt','-c','copy','-movflags','+faststart',t+'_out.mp4'])
  sp.check_call(['cp',t+'_out.mp4',f]);print(sh,a,b,os.path.getsize(f))
