#!/usr/bin/env python3
# オープニング v13 の BGM（すべて オリジナル）。tools/bgm/make_bgm.py の 演奏の しくみで 場面ごとに 演奏し、時刻に 合わせて 重ねる
# 使い方：python3 tools/opening/bgm13.py 出力.wav。必要なものは make_bgm.py と 同じ
import sys,os,subprocess
import numpy as np
from scipy.io import wavfile
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(H,'..','bgm'))
import make_bgm as M
TMP='/tmp/op/mus';os.makedirs(TMP,exist_ok=True);M.OUT=TMP;END=82.4
# (名前, 始まる 秒, 長さ 秒, 小節, 和音, 旋律, 層, 音量dB, 響き)
P=[]
def seg(n,t,L,ch,mel,lay,db,rev=.3,crash=False):P.append((n,t,L,ch,mel,lay,db,rev,crash))
one=lambda *l:[tuple(x[:4])+('1',x[4] if len(x)>4 else 0) for x in l]
seg('vil',0.35,6.55,'D|G|Em7 A7','F#5:1.5 E5:.5 E5 D5 A4:1|B4:1.5 D5:.5 D5:1 E5|G5:1 F#5:.5 E5 C#5:2',one(('flute','mel',96,-.1),('harp','arp8',70,-.45),('strings','pad',58,0),('cello','bass:x.......x.......',76,.2),('glock','mel',30,.5,12)),-5)
seg('ame',6.9,13.3,'Bm|G|Em7|F#','B4:1.5 C#5:.5 D5:1 F#5|D5:2.5 B4:.5 A4 B4|G4:1.5 B4:.5 E5:1 D5|C#5:3 A#4:1',one(('english','mel',92,.1),('violinsolo','har',48,-.3),('strings','pad',66,0),('harp','arp8',50,-.4),('contrabass','bass:x...............',80,.1)),-4.5,.42)
seg('dan',20.2,4.0,'G|A','D5:1 G5:.5 A5 B5:2|A5:1.5 G5:.5 E5:1 C#5',one(('clarinet','mel',88,-.1),('horn','cnt',66,.3),('strings','pad',62,0),('harp','arp8',64,-.4),('cello','bass:x.......x.......',78,.2)),-4.5)
seg('kami',24.2,6.0,'Bm|G A','B4:1 F#5 B5:1.5 A5:.5|G5:1 D6 C#6 E6',one(('choir','mel',94,0),('horn','mel',84,.3,-12),('trombone','pad',60,.2,-12),('strings','ost',62,.2),('strings','pad',64,0),('timpani','timp',84,0),('tubular','bell',56,-.3),('contrabass','bass:x...x...x...x...',90,0),('taiko','taiko',70,0)),-1.5,.4)
seg('tabi',30.2,8.133,'D|G|Em|A7sus A7','A4:.5 D5 E5 F#5:1.5 E5:1|D5:1.5 B4:.5 G5:1 B5|G5:1 A5:.5 B5 E6:1 D6|D6:1 E6 C#6:.5 D6 E6:1',one(('violins','mel',90,-.2),('flute','mel',60,.2),('horn','cnt',76,.3),('strings','pad',62,0),('harp','arp16',56,-.4),('contrabass','bass:x...x...x...x...',84,.1),('timpani','timp',84,0),('kit','dr:march',48,0)),-2.5)
D=lambda k:[('violins','mel',92,-.2),('trumpet','mel',74,.1),('horn','cnt',82,.3),('strings','ost',58,.2),('strings','pad',56,0),('piano','arp16',44,-.35),('od','power',44,.4,-12),('trombone','stab:x.....x.x.......',54,.3,-12),('fbass','bass:x.xxx.xxx.xxx.xx',92,0),('timpani','timp',66,0),('kit','dr:drive',84,0)]+k
B=60/144*4;T0=38.3333
seg('run',T0,8*B,'D|A/C#|Bm|G A|G|A|F#m|Bm','A4:.5 D5 E5 F#5:1 D5:.5 A5:1|A5:1.5 G5:.5 F#5 E5 C#5:1|B4:.5 D5 E5 F#5:1 D5:.5 B5:1|B5:1 A5:.5 G5 A5:1 C#6|D6:1.5 C#6:.5 B5:1 A5|C#6:1.5 B5:.5 A5:1 E5|A5:1.5 G5:.5 F#5:1 C#5|F#5:.5 G5 A5 B5 D6:2',one(*D([])),0,.2,True)
seg('kuro',T0+8*B,4*B,'Bm|G|Em|F#7','B4:1.5 F#5:.5 D5:1 B4|D5:1 B4 G5:2|G5:1.5 B5:.5 F#5 E5 G5:1|F#5:1 A#5 C#6:2',one(('horn','mel',94,.2,-12),('trombone','mel',84,-.2,-12),('choir','mel',84,0),('strings','ost',68,.2),('od','power',52,.4,-12),('contrabass','bass:x..x..x.x..x..x.',94,0),('fbass','bass:x..x..x.x..x..x.',84,0),('taiko','taiko',92,0),('timpani','timp',84,0),('tubular','bell',56,-.3),('kit','dr:heavy',70,0)),0,.26,True)
seg('ketsu',T0+12*B,4*B,'G|A|Bm|A7sus A7','B5:.5 D6 E6 F#6:1 D6:.5 B5:1|E6:1.5 C#6:.5 A5:1 C#6|D6:1.5 C#6:.5 B5 C#6 D6 F#6|E6:2 A5:.5 B5 C#6 E6',one(*D([('choir','pad',60,0),('taiko','taiko',70,0)])),.6,.24,True)
# 夕やけの 丘：いったん 静かに → 星空の 丘：伝説の 影が 1体ずつ → タイトル
seg('oka',T0+16*B,2*B,'Bm7|G','F#5:1.5 E5:.5 D5:1 A5|G5:2.5 F#5:.5 E5 D5',one(('flute','mel',92,-.1),('violinsolo','mel',56,.2),('strings','pad',62,0),('harp','arp8',68,-.4),('horn','cnt',58,.3),('contrabass','bass:x...............',74,.1)),-3.5,.44)
seg('hoshi',T0+18*B,2*B,'Em|A7sus A7','B4:1 E5 G5 B5|D6:2 C#6:1 E6',one(('choir','mel',92,0),('horn','mel',84,.3,-12),('trombone','pad',62,.2,-12),('strings','ost',68,.2),('trem','pad',62,0),('tubular','bell',58,-.3),('taiko','taiko',82,0),('timpani','timp',84,0),('contrabass','bass:x...x...x.x.xxxx',90,0)),-1.0,.40)
seg('dai',T0+20*B,8.4,'D|G A|Bm G|D','F#6:1.5 E6:.5 F#6:1 A6|G6:1 F#6:.5 E6 E6:1 C#6|D6:1.5 F#6:.5 B5:1 C#6|D6:4',one(('violins','mel',94,-.2),('trumpet','mel',76,.1),('horn','cnt',86,.3),('choir','pad',70,0),('strings','pad',66,0),('trombone','pad',60,.2,-12),('harp','arp16',60,-.4),('glock','mel',40,.5),('contrabass','bass:x...x...x...x...',92,0),('timpani','timp',90,0),('kit','dr:orch',70,0)),.8,.42,True)
def play(p):
  n,t,L,ch,mel,lay,db,rev,crash=p;bars=len(ch.split('|'));s=dict(title=n,bpm=bars*4*60/L,beats=4,A=(ch,mel),B=(ch,mel),lay=lay,form='A1',rev=rev)
  notes,tot=M.build('op_'+n,s)
  if crash:
    for i,l in enumerate(lay):
      if l[0]=='kit':notes[i].append((0,2,M.KIT['c'],1.0));notes[i].append((0,2,M.KIT['k'],1.1))
  M.render('op_'+n,notes,tot,s,lay,loop=False);f=f'{TMP}/j_op_{n}.m4a'
  r=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar','44100','-'],capture_output=True).stdout;return np.frombuffer(r,np.float32).reshape(-1,2)
if __name__=='__main__':
  only=sys.argv[2:];SR=44100;mix=np.zeros((int(END*SR),2),np.float32)
  for i,p in enumerate(P):
    x=play(p)*10**(p[6]/20);t=p[1]
    # つぎの 場面が 始まったら、前の 余韻は 早めに 引く
    a=int(t*SR);e=int((p[2]+.05)*SR);d=np.ones(len(x),np.float32)
    if i<len(P)-1:q=np.arange(max(0,len(x)-e))/SR;d[e:]=np.exp(-q*2.2)
    x=x*d[:,None];n=min(len(x),len(mix)-a);mix[a:a+n]+=x[:n];print(p[0],round(t,2),round(p[2],2),flush=True)
  f=int(2.0*SR);mix[-f:]*=np.linspace(1,0,f)[:,None]**1.5
  wavfile.write('/tmp/op/mus/raw.wav',SR,mix);subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/op/mus/raw.wav','-af','volume=1.5dB,alimiter=limit=0.84:level=false','-c:a','pcm_s16le',sys.argv[1]],check=True)
