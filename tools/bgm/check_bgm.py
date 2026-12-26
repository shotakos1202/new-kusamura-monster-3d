#!/usr/bin/env python3
# 耳の かわりの 点検：① 旋律と 和音の ぶつかり ② つなぎ目 ③ 音量・音割れ ④ 低・中・高音の かたより
import sys,os,subprocess,re,json
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from songs import S
import make_bgm as B
def clash(s):
  o=[]
  for sec in [k for k in 'ABCD' if k in s]:
    for b,(c,m) in enumerate(zip(s[sec][0].split('|'),s[sec][1].split('|'))):
      cs=[B.chord(x) for x in c.split()];t=0;d=1
      for k in m.split():
        if ':' in k:k,x=k.split(':');d=float(x)
        if k!='R':
          h=cs[min(len(cs)-1,int(t/(s['beats']/len(cs))))];p=B.midi(k)%12
          if p not in h['pcs'] and any((p-q)%12==1 for q in h['pcs']) and (d>=1.5 or (t%2==0 and d>=1)):o.append(f'{sec}{b+1} {k}:{d} / {c}')
        t+=d
  return o
meta=json.load(open(os.path.join(B.OUT,'songs.json')));bad=0;tot=0
for n in S:
  f=os.path.join(B.OUT,n+'.m4a');tot+=os.path.getsize(f);L=meta[n]['L']
  r=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ar','44100','-ac','2','-'],capture_output=True).stdout;x=np.frombuffer(r,np.float32).reshape(-1,2);sr=44100
  a=int(.3*sr);b=int(round((.3+L)*sr));w=2000
  if len(x)<b+w:print('みじかい',n,len(x)/sr,L);bad+=1;continue
  p,q=x[a:a+w].ravel(),x[b:b+w].ravel();cor=float((p*q).sum()/np.sqrt((p**2).sum()*(q**2).sum()+1e-12))
  jump=float(np.abs(x[b-1]-x[a]).max());usual=float(np.percentile(np.abs(np.diff(x[:b],axis=0)),99.9))
  o=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
  lu=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',o)[-1]);lra=float(re.findall(r'LRA:\s+(-?[\d.]+) LU',o)[-1]);pk=float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',o)[-1])
  F=np.abs(np.fft.rfft(x[:b].mean(1)))**2;fr=np.fft.rfftfreq(b,1/sr);T=F.sum();lo,mi,hi=[100*F[(fr>=u)&(fr<v)].sum()/T for u,v in((0,250),(250,2000),(2000,20000))]
  c=clash(S[n]);ng=cor<.95 or jump>usual*1.5 or pk>0 or bool(c);bad+=ng
  print(('× ' if ng else '○ ')+f'{n:10s} {L:6.1f}秒 {lu:5.1f}LUFS 強弱{lra:4.1f} 最大{pk:5.1f}dB つなぎ目 一致{cor:.3f} 段差{jump:.3f}/{usual:.3f} 低{lo:2.0f} 中{mi:2.0f} 高{hi:2.0f}',*c)
print(len(S),'曲',f'{tot/1e6:.1f}MB','問題',bad);sys.exit(bad>0)
