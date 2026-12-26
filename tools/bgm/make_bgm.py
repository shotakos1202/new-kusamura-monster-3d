#!/usr/bin/env python3
# くさモン3D の BGM を つくる：songs.py の 楽譜 → 編曲（MIDI）→ 生楽器の音源で 演奏 → 響き・音量の 仕上げ → assets/bgm/*.m4a
# 使い方：python3 tools/bgm/make_bgm.py [曲名 ...]（省くと ぜんぶ）
# 必要なもの：apt の fluidsynth・musescore-general-soundfont、pip の mido・numpy・scipy、ffmpeg
import sys,os,re,random,subprocess,json,math
import numpy as np, mido
from scipy.io import wavfile
from scipy.signal import fftconvolve,butter,sosfilt
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(HERE,'..','..');OUT=os.path.join(ROOT,'assets','bgm');sys.path.insert(0,HERE)
from songs import S,J
SF='/usr/share/sounds/sf3/MuseScore_General_Full.sf3';SR=44100;TPB=480
NN={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def pc(s):return (NN[s[0]]+s[1:].count('#')-s[1:].count('b'))%12
def midi(t):m=re.match(r'([A-G][#b]*)(-?\d)$',t);return NN[t[0]]+m[1].count('#')-m[1].count('b')+12*(int(m[2])+1)
Q={'':[0,4,7],'m':[0,3,7],'7':[0,4,7,10],'maj7':[0,4,7,11],'m7':[0,3,7,10],'m7b5':[0,3,6,10],'m6':[0,3,7,9],'sus':[0,5,7],'7sus':[0,5,7,10],'dim':[0,3,6],'dim7':[0,3,6,9],'6':[0,4,7,9],'add9':[0,2,4,7]}
def chord(c):
  b=None
  if '/' in c:c,b=c.split('/')
  m=re.match(r'([A-G][#b]?)(.*)$',c);r=pc(m[1]);return dict(root=r,pcs=[(r+i)%12 for i in Q[m[2]]],bass=pc(b) if b else r)
# 楽器：(GM番号, 残響の量, 音の のばし方, 音量の 補正)
I=dict(flute=(73,1,.98,1),oboe=(68,1,.98,.95),english=(69,1,.98,1),clarinet=(71,1,.98,1),bassoon=(70,1,.95,1),recorder=(74,1,.97,1),whistle=(74,1,.92,.9),shaku=(77,1.2,.98,1.05),alto=(65,.7,.95,.95),tenor=(66,.7,.93,.95),soprano=(64,.8,.96,.9),
 trumpet=(56,1,.92,.9),mute=(59,.8,.6,.9),trombone=(57,1,.93,.95),horn=(60,1.2,.98,1.05),brass=(61,.9,.85,.85),synbrass=(62,.5,.8,.8),violins=(48,1,1.02,1.0),violinsolo=(40,1,1,1),strings=(48,1,1.04,.9),trem=(44,1,1,1),pizz=(45,1,.4,1.15),cello=(42,1,1,1.05),fiddle=(110,.8,.95,.85),harp=(46,1.1,1.6,1.1),timpani=(47,1,1.2,1.05),
 choir=(52,1.3,1.03,1),ooh=(53,1.3,1.02,1),organ=(19,1,.98,.8),piano=(0,.7,.95,1),ep=(4,.7,1,1),celesta=(8,1.1,1.5,1.1),glock=(9,1.1,1.5,.9),musicbox=(10,1.1,1.6,1),vibes=(11,1.1,1.5,1.05),marimba=(12,.9,1,1.15),xylo=(13,.8,.6,1),tubular=(14,1.2,2,.9),accordion=(21,.7,.95,.8),nylon=(24,.6,1.1,1.1),steel=(25,.5,1,1),jazzgtr=(26,.5,.5,1),clean=(27,.6,.7,.9),ostmute=(28,.3,.4,1),od=(29,.3,.9,.7),dist=(30,.3,.9,.65),
 acbass=(32,.15,.9,1.1),fbass=(33,.08,.92,1.05),pick=(34,.08,.85,1.0),fretless=(35,.15,1,1.05),slap=(36,.08,.6,1),contrabass=(43,.5,.95,1.1),synlead=(81,.5,.9,.6),warm=(89,1,1.03,1),shamisen=(106,.6,.8,1.05),koto=(107,.9,1.4,1.05),steeldrum=(114,.8,1.1,1),taiko=(116,.8,1,1.05),mutegtr=(28,.3,.4,1),
 synbass=(38,.1,.8,1.05),synbass2=(39,.12,.85,1),harpsi=(6,.7,.8,.9),clav=(7,.4,.6,.95),square=(80,.6,.85,.6),orchhit=(55,.6,.5,.8),glass=(92,1.3,1.05,.9),halo=(94,1.3,1.05,.9),metalpad=(93,1.2,1.05,.85),sweep=(95,1.3,1.05,.85),crystal=(98,1.2,1.2,.85),atmos=(99,1.1,1.1,.95),bright=(100,.8,.7,.8),echo=(102,1.1,1,.8),kalimba=(108,.9,1.2,1.1),tuba=(58,.8,.85,1.1),bari=(67,.6,.85,1),ensemble=(49,1.1,1.05,.95))
RNG={'violins':(55,100),'flute':(60,96),'horn':(43,74),'trumpet':(54,87),'cello':(38,67),'bassoon':(38,64),'clarinet':(50,88),'trombone':(41,70),'oboe':(58,89),'english':(52,81),'recorder':(65,96),'shaku':(57,88),'fiddle':(55,95),'choir':(48,84),'ooh':(50,82),'tuba':(28,55),'bari':(37,68),'mute':(54,87),'cello2':(38,67)}
KIT=dict(k=36,s=38,r=37,h=42,o=46,c=49,d=51,b=53,t1=50,t2=47,t3=45,t4=41,m=70,w=76,W=77,g=81,T=54,p=39,C=63,D=64,B=60,y=65,L=75,q=56,S=40,v=58,N=52,Z=57)
# 16分の 並び（X強・x中・o弱）。ワルツと ジグは 12こ
DR=dict(
 soft=[('r','....x.......x...'),('k','x.......x.o.....'),('m','x.o.x.o.x.o.x.o.')],march=[('k','X..o..x.x..o....'),('s','o.oox.o.o.oox.oo'),('h','x.x.x.x.x.x.x.x.')],pop=[('k','X.....x.x.......'),('s','....X.......X..o'),('h','x.o.x.o.x.o.x.o.'),('T','..x...x...x...x.')],
 drive=[('k','X...x.x.X...x...'),('s','....X..o.o..X...'),('d','x.o.x.o.x.o.x.o.')],rock=[('k','X..x..x.X.x.....'),('s','....X.......X..o'),('h','x.x.x.x.x.x.x.x.')],heavy=[('k','X.xxX.xxX.xxX.xx'),('s','....X..o....X.oo'),('d','x.x.x.x.x.x.x.x.')],
 funk=[('k','X..o..x...x..o..'),('s','....X..o.o..X..o'),('h','x.oox.oox.ooxxo.'),('p','............x...')],latin=[('k','x..x..x.x..x..x.'),('r','..x...x...x..x..'),('q','x...x.o.x...x.o.'),('C','..o.o..x..o.x..x'),('D','......x.......x.')],bossa=[('k','x..xx..xx..xx..x'),('r','x..x..x...x..x..'),('m','x.o.x.o.x.o.x.o.')],
 swing=[('k','x.......x.......'),('d','x...x..xx...x..x'),('r','....x.......x...')],waltz=[('k','x...........'),('r','....o...o...'),('g','x...........')],jig=[('k','X.....x.....'),('T','..o.x...o.x.'),('s','......o.....'),('B','x.oox.x.oox.')],
 sneak=[('k','X.....x.X.....x.'),('r','....x..o....x.o.'),('m','xooxxooxxooxxoxo'),('v','..............x.')],
 indus=[('k','X..x..X...X..x..'),('s','....X.......X...'),('h','xoxoxoxoxoxoxoxo'),('N','X.......o.....x.'),('p','............X...')],half=[('k','X.....x...X.....'),('s','........X.....o.'),('d','x...x...x...x...')],
 blast=[('k','X.xxX.xxX.xxXxxx'),('s','....X.o.o.o.X.oo'),('d','x.x.x.x.x.x.x.x.'),('N','X.........x.....')],parade=[('S','X.ooX.ooX.ooXooo'),('b','X.......X..x....'),('Z','X.......x.......'),('T','..x...x...x...x.')],
 wa=[('W','x.......x..x....'),('w','....x.......x.x.'),('m','x...x...x...x...')],mist=[('g','x...............'),('m','..o...o...o...o.')],orch=[('S','X.oox.o.X.oox.oo'),('b','........o.......')])
LAY=lambda s:s
def build(name,s):
  R=random.Random(name);bt=s['beats'];ev=[];secs=[];step=4*bt
  chA,mA=s['A'];chB,mB=s['B'];pos=0
  sect={k:(s[k][0].split('|'),s[k][1].split('|')) for k in 'ABCD' if k in s}
  notes={i:[] for i in range(len(s['lay']))}  # (開始拍, 長さ, 音, 強さ)
  form=s['form'].split()
  for fi,f in enumerate(form):
    lv=f[1];tr=int(f[2:] or 0);ch,ml=sect['A' if f[0]=='V' else f[0]]
    if f[0]=='V':ch=ch[:s.get('intro',4)];ml=None
    nb=len(ch);bars=[]
    for b,c in enumerate(ch):
      cs=[chord(x) for x in c.split()];cs=[dict(root=(x['root']+tr)%12,pcs=[(q+tr)%12 for q in x['pcs']],bass=(x['bass']+tr)%12) for x in cs] if tr else cs;n=len(cs);w=bt/n
      for i,x in enumerate(cs):bars.append((pos+b*bt+i*w,w,x))
    def at(t):
      for t0,w,x in bars:
        if t0-1e-6<=t<t0+w-1e-6:return x
      return bars[-1][2]
    mel=[]
    if ml:
      for b,m in enumerate(ml):
        t=pos+b*bt;d=1
        for k in m.split():
          if ':' in k:k,x=k.split(':');d=float(x)
          if k!='R':mel.append((t,d,midi(k)+tr))
          t+=d
    end=pos+nb*bt;last=fi==len(form)-1
    for li,L in enumerate(s['lay']):
      ins,pat,vol,pan,on,sh=L[:6]
      if lv not in on:continue
      N=notes[li];lo,hi=RNG.get(ins,(21,108));kind,_,arg=pat.partition(':')
      fold=lambda m:m if lo<=m<=hi else (m-12 if m>hi else m+12)
      mx=max([m[2] for m in mel],default=0)
      if kind=='mel':
        # 楽器の 音域に 収まるように、場面ぜんたいを オクターブ単位で 動かす
        o=sh
        while mel and mx+o>hi:o-=12
        for i,(t,d,m) in enumerate(mel):
          acc=1.06 if abs(t%bt)<1e-6 else (1.0 if abs(t%1)<1e-6 else .92);arc=.90+.14*math.sin(math.pi*((t-pos)%(4*bt))/(4*bt));top=1.05 if m==mx else 1
          N.append((t,d,m+o,acc*arc*top))
      elif kind=='har':
        o=sh
        for t,d,m in mel:
          x=at(t);cand=[m-k for k in range(3,10) if (m-k)%12 in x['pcs']];h=(cand[0] if cand else m-12)+o
          while h>hi:h-=12
          N.append((t,d,h,.9))
      elif kind=='cnt':
        # 対旋律：和音の 音を 近い ほうへ つなぎ、旋律が のばしている 間に 動く
        prev=None;c0=(max(lo,48)+min(hi,72))//2
        for t0,w,x in bars:
          tones=[m for m in range(lo,min(hi,74)+1) if m%12 in x['pcs']]
          tgt=prev if prev is not None else c0
          mm=[m for tt,dd,m in mel if tt-1e-6<=t0<tt+dd]
          tones=[m for m in tones if not mm or (mm[0]-m)%12!=0] or tones
          cand=sorted(tones,key=lambda m:abs(m-tgt)+.6*abs(m-c0)/4+(1.5 if m==prev else 0));a=cand[0]
          longm=[(tt,dd) for tt,dd,m in mel if t0-1e-6<=tt<t0+w and dd>=1.5]
          if longm and w>=3:
            up=[m for m in tones if m>a][:2];q=t0+w-1
            N.append((t0,w-1,a,.95))
            if len(up)>1:N.append((q,.5,up[0],.9));N.append((q+.5,.5,up[1],.95));prev=up[1]
            else:N.append((q,1,cand[1] if len(cand)>1 else a,.9));prev=a
          elif w>=3:
            nx=[m for m in cand if m!=a][:1] or [a];N.append((t0,w/2,a,.95));N.append((t0+w/2,w/2,nx[0],.9));prev=nx[0]
          else:N.append((t0,w,a,.95));prev=a
      elif kind=='pad':
        prev=None
        for t0,w,x in bars:
          ps=x['pcs'][:4] if len(x['pcs'])<4 else [x['pcs'][1],x['pcs'][2],x['pcs'][3],x['pcs'][0]]
          best=None
          for inv in range(len(ps)):
            for base in (52,55,58,60):
              v=[];m=base+sh
              for k in range(len(ps)):
                p=ps[(inv+k)%len(ps)];m+=((p-m)%12);v.append(m);m+=1
              if v[-1]>77+max(0,sh):continue
              cst=sum(abs(a-b) for a,b in zip(v,prev)) if prev else abs(sum(v)/len(v)-63-sh)
              if best is None or cst<best[0]:best=(cst,v)
          v=best[1];prev=v
          for m in v:N.append((t0,w,fold(m),.85))
      elif kind in('arp8','arp16','ost'):
        st=.5 if kind=='arp8' else .25
        for t0,w,x in bars:
          tn=[m for m in range(55+sh,86+sh) if m%12 in x['pcs']][:6]
          if kind=='ost':tn=[m for m in range(57+sh,76+sh) if m%12 in x['pcs']][:3];pt=[0,1,2,1,0,2,1,2]
          elif kind=='arp8':pt=[0,2,3,4,5,4,3,2]
          else:pt=[0,1,2,3,4,5,4,3,2,3,4,5,4,3,2,1]
          st2=.5 if kind=='ost' and s['bpm']>=140 else (.25 if kind=='ost' else st)
          for i in range(int(round(w/st2))):N.append((t0+i*st2,st2*(1 if kind!='ost' else .7),tn[pt[i%len(pt)]%len(tn)],1.0 if i%4==0 else .8))
      elif kind=='ostmute':
        for t0,w,x in bars:
          for i in range(int(round(w*4))):
            if 'x.xxx.x.xx.xx.x.'[i%16]=='x':N.append((t0+i*.25,.2,fold(48+(x['root'])%12+(7 if i%8==6 else 0)),1 if i%4==0 else .78))
      elif kind in('pick','waltz','jig','strum','stab','power'):
        for t0,w,x in bars:
          g=[m for m in range(52+sh,77+sh) if m%12 in x['pcs']]
          root=[m for m in range(40+sh,53+sh) if m%12==x['bass']][0]
          if kind=='pick':
            sq=[root,g[1],g[2],g[3 if len(g)>3 else 2],root+7 if (root+7)%12 in x['pcs'] else root,g[1],g[3 if len(g)>3 else 2],g[2]]
            for i in range(int(w*2)):N.append((t0+i*.5,1,sq[i%8],1 if i%4==0 else .82))
          elif kind=='waltz':
            for i in range(1,int(w)) if w>=2 else [0]:
              for m in g[1:4]:N.append((t0+i,.6,m,.85))
          elif kind=='jig':
            for i,(q,a) in enumerate([(0,1),(1,.75),(1.5,.9),(2.5,.75)]):
              if q<w:
                for j,m in enumerate(g[:4]):N.append((t0+q+j*.012,.5,m,a))
          elif kind=='strum':
            for q,a,dn in [(0,1,1),(1,.85,1),(1.5,.7,0),(2.5,.75,0),(3,.9,1),(3.5,.7,0)]:
              if q<w:
                gg=g[:5];gg=gg if dn else gg[::-1][:3]
                for j,m in enumerate(gg):N.append((t0+q+j*.018,.5,m,a))
          elif kind=='power':
            r=40+(x['root']-4)%12
            for q,d in [(0,1.4),(1.5,.4),(2,1.4),(3.5,.4)] if s['bpm']<150 else [(0,.9),(1,.4),(1.5,.9),(2.5,.4),(3,.9)]:
              if q<w:
                for m in (r,r+7,r+12):N.append((t0+q,min(d,w-q),m,1))
          else:
            for i in range(int(round(w*4))):
              k=(int(round((t0-pos)*4))+i)%16
              if arg[k]=='x':
                nx=1
                while nx<4 and i+nx<w*4 and arg[(k+nx)%16]!='x':nx+=1
                top=g[1:5] if len(g)>5 else g[:4]
                for m in top:N.append((t0+i*.25,nx*.25*.9,fold(m),1 if k%8==0 else .86))
      elif kind=='bass':
        low=28 if ins not in('cello',) else 36
        for bi,(t0,w,x) in enumerate(bars):
          r=[m for m in range(low,low+12) if m%12==x['bass']][0];r=r+12 if r<31 and ins!='contrabass' else r
          fifth=r+7 if (x['bass']+7)%12 in x['pcs'] else r+12;nxt=bars[bi+1][2]['bass'] if bi+1<len(bars) else bars[0][2]['bass']
          ns=int(round(w*4));hits=[i for i in range(ns) if arg[(int(round((t0-pos)*4))+i)%len(arg)] in 'xo'] or [0]
          for j,i in enumerate(hits):
            gap=(hits[j+1] if j+1<len(hits) else ns)-i;m=r
            if j and arg[(int(round((t0-pos)*4))+i)%len(arg)]=='o':m=r+12 if j%2 else fifth
            elif j and j%4==2 and len(hits)>2:m=fifth
            elif j and j==len(hits)-1 and len(hits)>3:
              # 次の 和音へ 半音か 全音で つなぐ
              n=[q for q in range(r-7,r+8) if q%12==nxt][0];m=n-1 if n>r else n+1 if n<r else fifth
              if (m%12) not in x['pcs'] and w<2:m=fifth
            N.append((t0+i*.25,gap*.25,m,1.05 if i==0 else .9))
      elif kind in('riff','rbass'):
        # リフ：和音の 根音からの 半音の 数を 16分で ならべる（. は のばす、_ は 休み）
        low={'rbass':28}.get(kind,52)+sh;pt=arg.split(',')
        for t0,w,x in bars:
          root=[m for m in range(low,low+12) if m%12==x['bass']][0]
          if kind=='rbass' and root<31:root+=12
          ns=int(round(w*4));off=int(round((t0-pos)*4))
          for i in range(ns):
            v=pt[(off+i)%len(pt)]
            if v in '._':continue
            g=1
            while i+g<ns and pt[(off+i+g)%len(pt)]=='.':g+=1
            # 和音に 合わせて 直す：3度は 長短を そろえ、長調の 和音では とがった音（半音上・増4度）を やわらげる
            v=int(v);has=lambda k:(x['bass']+k)%12 in x['pcs']
            if v==3:v=next((k for k in(3,4,5) if has(k)),3)
            elif has(4) and v in(1,6):v={1:1 if has(10) else 2,6:7}[v]
            N.append((t0+i*.25,g*.25,fold(root+v),1.08 if (off+i)%8==0 else .92 if (off+i)%4==0 else .84))
      elif kind=='timp':
        for bi,(t0,w,x) in enumerate(bars):
          r=[m for m in range(40,52) if m%12==x['bass']][0]
          if bi%2==0:N.append((t0,1,r,1))
          if abs(t0+w-end)<1e-6:
            for i in range(8):N.append((end-2+i*.25,.25,r,.45+i*.07))
      elif kind=='bell':
        for bi,(t0,w,x) in enumerate(bars):
          if (t0-pos)%(4*bt)<1e-6:N.append((t0,4,[m for m in range(60,72) if m%12==x['root']][0],1))
      elif kind=='taiko':
        P='X..x..x.X..xx...' if s['bpm']>120 else 'X.....x.X..x..x.'
        t=pos
        while t<end-1e-6:
          fl=end-t<=bt+1e-6
          for i in range(16):
            c=('X.xxX.xxXxxxXxxx' if fl else P)[i]
            if c!='.':N.append((t+i*.25,.5,48 if c=='X' else 55,1.1 if c=='X' else .72))
          t+=bt
      elif kind in('dr','perc'):
        st=[('T','x.o.x.o.x.o.x.o.')] if kind=='perc' else DR[arg];t=pos;b=0
        if kind=='dr' and arg not in('mist','soft','waltz','wa','bossa') and (fi or form[0][0]=='V'):N.append((pos,2,KIT['c'],.72))
        while t<end-1e-6:
          fl=(end-t<=bt+1e-6) and kind=='dr' and arg in('march','pop','drive','rock','heavy','funk','orch','latin','indus','blast','sneak','half','parade')
          for dn,p in st:
            for i in range(step):
              c=p[i%len(p)]
              if c=='.' or (fl and i>=step//2 and dn in 'shSd'):continue
              N.append((t+i*.25,.25,KIT[dn],{'X':1.1,'x':.88,'o':.5}[c]*(.72 if dn in 'hdTmg' else 1)))
          if fl:
            for i,dn in zip(range(step//2,step),['s','s','t1','t1','t2','t2','t3','t4']):N.append((t+i*.25,.25,KIT['S' if arg in('orch','parade') else dn],.7+.05*(i-step//2)))
          t+=bt;b+=1
    pos=end
  return notes,pos
# 役割ごとの 目標の 音量（主旋律＝0dB）：(目標, songs.py の 音量の 基準, 効きぐあい)
ROLE=dict(mel=(0,84,1.3),har=(-7,55,1),cnt=(-5,64,1),pad=(-12,52,1),arp8=(-10,58,1),arp16=(-10,52,1),ost=(-11,54,1),ostmute=(-12,54,1),stab=(-9,55,1),pick=(-8,60,1),waltz=(-9,66,1),jig=(-8,70,1),strum=(-9,58,1),power=(-12,42,1),bass=(-1,90,1),rbass=(-1,90,1),riff=(-7,60,1),timp=(-8,68,1),bell=(-9,50,1),taiko=(-3,90,1),dr=(-2,80,1.6),perc=(-13,46,1),jg=(0,84,1))
def target(l):
  t,r,k=ROLE[l[1].split(':')[0]]
  if l[1]=='dr:mist':t-=8 # すずと マラカスだけの 太鼓は ひかえめに（高い音が 耳に つくため）
  return -22+t+20*k*math.log10(l[2]/r)
def level(x,l):
  # 0.4秒ごとの 大きさの 上位5%。低音と 太鼓は 低い音も ふくめて はかる
  k=l[1].split(':')[0];y=x.mean(1);y=sosfilt(butter(2,[45,9000] if k in('bass','rbass','dr','taiko','timp') else [250,8000],'band',fs=SR,output='sos'),y);w=int(.4*SR);n=max(1,len(y)//w);e=(y[:n*w].reshape(n,-1)**2).mean(1);return 10*math.log10(np.percentile(e,95)+1e-10)
def render(name,notes,total,s,lays,loop=True):
  # くり返しの つなぎ目が 自然に なるよう、2周ぶん＋α 演奏して 2周めを 切り出す
  tempo=int(round(60e6/s['bpm']));spb=tempo/1e6;L=total*spb;R=random.Random(name+'h');tmp=f'/tmp/bgm_{name}';stems=[]
  sw=s.get('swing',0);stems=[]
  for gn in range(len(lays)):
    if not notes[gn]:continue
    ls=[gn]
    mf=mido.MidiFile(ticks_per_beat=TPB);tt=mido.MidiTrack();tt.append(mido.MetaMessage('set_tempo',tempo=tempo));mf.tracks.append(tt);chs=[c for c in range(16) if c!=9];ci=0
    for li in ls:
      ins,pat,vol,pan=lays[li][:4];E=[];perc=ins in('kit','tamb')
      if perc:c=9;prog={'orch':48,'jazz':32}.get('orch' if pat in('dr:orch','dr:parade') else 'jazz' if pat in('dr:soft','dr:swing','dr:waltz','dr:bossa') else '',16 if pat in('dr:heavy','dr:blast','dr:half') else 24 if pat=='dr:indus' else 0);cal=1;ln=1
      else:
        c=chs[ci];ci+=1;prog,_,ln,cal=I[ins]
      E+=[(0,0,mido.Message('program_change',channel=c,program=prog)),(0,0,mido.Message('control_change',channel=c,control=10,value=int(64+pan*58))),(0,0,mido.Message('control_change',channel=c,control=91,value=0)),(0,0,mido.Message('control_change',channel=c,control=93,value=0))]
      if not perc:E.append((0,0,mido.Message('control_change',channel=c,control=7,value=100)))
      sus=ins in('violins','strings','flute','oboe','clarinet','horn','cello','choir','ooh','english','recorder','shaku','trumpet','soprano','alto','tenor','fiddle','bassoon','trombone','brass','warm','accordion','whistle')
      hum=[(R.uniform(-.006,.008),R.uniform(-5,5)) for _ in notes[li]]
      reps=[0,1,2] if loop else [0]
      for rp in reps:
        for (t,d,m,v),(jt,jv) in zip(notes[li],hum):
          if rp==2 and t>2.5:continue
          if sw and abs(t%1-.5)<1e-6:t+=sw
          t0=max(0,(t+rp*total)+(jt/spb if t or rp else 0));dl=d*ln
          if pat.startswith('mel') and d<=.5 and sus:dl=d*(.90 if ins in('trumpet','brass') else 1.0)
          vel=int(max(18,min(122,(88*v if perc else 84*v)+jv)))
          a=int(t0*TPB);z=max(a+20,int((t0+max(.08,dl-.01))*TPB));E.append((a,2,mido.Message('note_on',channel=c,note=int(m),velocity=vel)));E.append((z,1,mido.Message('note_off',channel=c,note=int(m),velocity=0)))
          # 長い音は ふくらませる・ビブラート
          if sus and not perc and d>=1.5 and pat!='pad' and 'stab' not in pat:
            for k in range(7):q=k/6;E.append((a+int(q*d*TPB*.95),0,mido.Message('control_change',channel=c,control=11,value=int(96+26*math.sin(math.pi*min(1,q*1.15))))));
            for k in range(5):E.append((a+int((.35+.13*k)*d*TPB),0,mido.Message('control_change',channel=c,control=1,value=int(12*k))))
            E.append((a+int(d*TPB*.97),0,mido.Message('control_change',channel=c,control=1,value=0)));E.append((a+int(d*TPB*.98),0,mido.Message('control_change',channel=c,control=11,value=110)))
      E.sort(key=lambda e:(e[0],e[1]));tr=mido.MidiTrack();p=0
      for a,_,msg in E:tr.append(msg.copy(time=a-p));p=a
      tr.append(mido.MetaMessage('end_of_track',time=TPB*4));mf.tracks.append(tr)
    mf.save(f'{tmp}_{gn}.mid')
    subprocess.run(['fluidsynth','-ni','-q','-g','0.55','-R','0','-C','0','-r',str(SR),'-o','synth.polyphony=512','-o','synth.dynamic-sample-loading=1','-F',f'{tmp}_{gn}.wav',SF,f'{tmp}_{gn}.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    _,x=wavfile.read(f'{tmp}_{gn}.wav');os.remove(f'{tmp}_{gn}.wav');os.remove(f'{tmp}_{gn}.mid');x=x.astype(np.float32)/32768
    g=10**((target(lays[gn])-level(x,lays[gn]))/20);stems.append((lays[gn],x*g))
  n=int((2*L+3)*SR) if loop else int((L+3.2)*SR)
  dry=np.zeros((n,2),np.float32);wet=np.zeros((n,2),np.float32)
  for lay,x in stems:
    m=min(n,len(x));dry[:m]+=x[:m];wet[:m]+=x[:m]*(.28 if lay[0] in('kit','tamb') else I[lay[0]][1])
  # ホールの 響き（左右で ちがう 減衰ノイズ＋初期反射）
  rv=s.get('rev',.22);rt=1.2+3.0*rv;g=np.random.default_rng(5);m=int(rt*1.3*SR);tm=np.arange(m)/SR;ir=g.normal(size=(m,2))*np.exp(-6.9*tm/rt)[:,None];ir[:int(.018*SR)]=0
  sos=butter(2,[220,6200],'band',fs=SR,output='sos');ir=sosfilt(sos,ir,axis=0)
  for k,(dt,a) in enumerate([(.011,.5),(.017,.42),(.023,.36),(.031,.3),(.041,.24)]):ir[int(dt*SR),k%2]+=a*6
  ir/=np.sqrt((ir**2).sum(0));w=np.stack([fftconvolve(wet[:,c],ir[:,c])[:n] for c in (0,1)],1)
  mix=dry+w*rv*1.05
  mix=sosfilt(butter(2,30,'high',fs=SR,output='sos'),mix,axis=0)
  # こもり（300Hz 前後）を 少し 引き、輪かく（2.5k〜）と 空気感（7k〜）を 足す。明るすぎる曲は 控えめに
  mud=sosfilt(butter(1,[200,480],'band',fs=SR,output='sos'),mix,axis=0);pre=sosfilt(butter(1,2600,'high',fs=SR,output='sos'),mix,axis=0);hi=sosfilt(butter(1,7000,'high',fs=SR,output='sos'),mix,axis=0)
  air=sosfilt(butter(4,[4000,9000],'band',fs=SR,output='sos'),mix,axis=0);e2=lambda y:10*np.log10((y**2).mean()+1e-12)
  dull=float(np.clip((-15-(e2(air)-e2(mix)))/10,0,1));mix=mix-mud*(.12+.06*dull)+pre*(.13+.17*dull)+hi*(.62+.5*dull)
  # 音量を ならす（ゆっくりした コンプレッサー）
  e=np.sqrt(fftconvolve((mix**2).mean(1),np.ones(int(.12*SR))/int(.12*SR),mode='same').clip(1e-9));th=np.percentile(e,70);gn=np.where(e>th,(th/e)**.35,1.0);mix*=gn[:,None]
  if loop:
    # 2周めの 終わりを「2周めの 直前の 音」へ とかして、頭と 終わりを ぴったり つなげる（弦の ゆれ方は 周ごとに ちがうため）
    P=int(round(L*SR));X=int(.09*SR);c=mix[P:2*P].copy();k=(np.sin(np.linspace(0,np.pi/2,X))**2)[:,None];c[-X:]=c[-X:]*(1-k)+mix[P-X:P]*k
    mix=np.concatenate([c[-int(.03*SR):],c,c[:int(.75*SR)]]);L=P/SR
  wavfile.write(f'{tmp}_m.wav',SR,(mix/np.abs(mix).max()*.9*32767).astype(np.int16))
  o=subprocess.run(['ffmpeg','-hide_banner','-i',f'{tmp}_m.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;lu=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',o)[-1]);gain=-17-lu
  os.makedirs(OUT,exist_ok=True)
  subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-i',f'{tmp}_m.wav','-af',f'volume={gain:.2f}dB,alimiter=limit={s.get("lim",.72)}:level=false'+('' if loop else f',afade=t=out:st={L+1.6:.2f}:d=1.4'),'-c:a','aac','-b:a','128k','-movflags','+faststart',os.path.join(OUT,('' if loop else 'j_')+name+'.m4a')],check=True)
  os.remove(f'{tmp}_m.wav')
  return round(L,5),round(gain,1)
def one(name):
  if name in S:
    s=S[name];notes,total=build(name,s);L,g=render(name,notes,total,s,s['lay']);return name,dict(t=s['title'],L=L)
  bpm,parts=J[name[2:]];n=name[2:];notes={};lays=[];tot=0
  for i,(ins,vol,m) in enumerate(parts):
    lays.append((ins,'jg',vol,[-.05,.3,0,.4,0,0][i],'1',0));notes[i]=[]
    for k in m.split():p,a,d=k.split(':');notes[i].append((float(a),float(d),midi(p),1));tot=max(tot,float(a)+float(d))
  render(n,notes,tot,dict(bpm=bpm,rev=.3),lays,loop=False);return name,None
if __name__=='__main__':
  from multiprocessing import Pool
  want=sys.argv[1:] or list(S)+['j:'+k for k in J]
  p=os.path.join(OUT,'songs.json');meta=json.load(open(p)) if os.path.exists(p) else {}
  with Pool(2) as po:
    for n,m in po.imap_unordered(one,want):
      if m:meta[n]=m
      print(n,m,flush=True)
  import hashlib
  h=lambda f:hashlib.md5(open(os.path.join(OUT,f),'rb').read()).hexdigest()[:6]
  meta={k:dict(meta[k],v=h(k+'.m4a')) for k in S if k in meta};json.dump(meta,open(p,'w'),ensure_ascii=False,indent=0)
  js=[j for j in J if os.path.exists(os.path.join(OUT,'j_'+j+'.m4a'))]
  open(os.path.join(ROOT,'game','js','bgm_list.js'),'w').write('// bgm_list：曲の 一覧（tools/bgm/make_bgm.py が 書きだす。t=曲名 L=1周の 秒数 v=ファイルの 版）\nconst BGM_LIST='+json.dumps(meta,ensure_ascii=False)+';\nconst BGM_JINGLES='+json.dumps(js)+',BGM_JV='+json.dumps(hashlib.md5(''.join(h('j_'+j+'.m4a') for j in js).encode()).hexdigest()[:6])+';\n')
