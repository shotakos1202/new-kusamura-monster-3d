"""前編の続きの音（階段〜目を開く）。使い方：python3 tools/ura/sound2.py 出力.wav（30.4秒）"""
import sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
S=48000;TT=30.4;N=int(TT*S);t=np.arange(N)/S;rg=np.random.default_rng(5);dry=np.zeros(N);wet=np.zeros(N)
f=lambda m:440*2**((m-69)/12)
def ss(a,b,x):k=np.clip((x-a)/(b-a),0,1);return k*k*(3-2*k)
def flt(x,k,w,o=2):return sosfilt(butter(o,w,k,fs=S,output='sos'),x)
def add(buf,a,y):
  i=int(a*S);n=min(len(y),N-i)
  if n>0 and i>=0:buf[i:i+n]+=y[:n]
def u(d):return np.arange(int(d*S))/S
# 足音（石）
def step(g):x=u(.35);return (flt(rg.normal(0,1,len(x)),'band',[180,1400])*np.exp(-x*38)*.9+np.sin(2*np.pi*(95*x-60*x*x))*np.exp(-x*30)*.5)*g
for k in range(11):add(wet,.35+k*.505,step(.11 if k%2 else .13))
for k in range(9):add(wet,5.75+k*.49,step(.09*(1-k*.05)))
# しずく
for a,m in((1.4,93),(3.3,88),(4.6,95),(8.2,90),(11.6,96),(16.2,93),(22.4,88)):x=u(.6);add(wet,a,np.sin(2*np.pi*(f(m)*x+18*x*x))*np.exp(-x*14)*.05)
# 低いひびき・弦（和音が ゆっくり かわる）
CH=[(0,5.4,(38,50,57,62)),(5.2,13.4,(34,46,53,58,65)),(13.0,19.8,(31,43,50,58,62)),(19.4,23.8,(36,48,55,60,64)),(23.4,30.4,(38,50,57,62,66,69))]
for a,b,L in CH:
  e=ss(a,a+1.6,t)*(1-ss(b-.4,b+1.0,t))
  for m in L:
    for d in(-.07,.05,.11):
      for h,g in((1,1),(2,.34),(3,.13)):wet+=np.sin(2*np.pi*f(m+d)*h*t+d*50+h)*e*g*.0105*(1.7 if m<45 else 1)
# オルゴール：縦笛と 同じ しらべ（忘れていた 歌）
def bell(m,g):x=u(2.6);return (np.sin(2*np.pi*f(m)*x)+.30*np.sin(2*np.pi*f(m)*2*x)*np.exp(-x*2)+.16*np.sin(2*np.pi*f(m)*4.07*x)*np.exp(-x*7))*np.exp(-x*2.0)*np.minimum(1,x/.004)*g
mel=[(0,74),(.9,77),(1.35,76),(1.8,72),(2.7,74),(3.15,69),(5.0,74),(5.6,77),(6.1,81),(7.3,79),(7.85,77),(8.4,76),(9.0,74)]
for a,m in mel:add(wet,9.6+a,bell(m+12,.050))
for a,m in((0,81),(.45,84),(.9,86),(1.8,89)):add(wet,19.9+a,bell(m,.040))
# 心臓の音（灯と 同じ 速さ）。灯の 明るさ：(t+20)*.78 の 小数部が .10 と .33 のとき
k=0
for n in range(80):
  for ph,g in((.10,1),(.33,.66)):
    a=(n+ph)/.78-20
    if 12.6<a<27.0:x=u(.4);add(dry,a-.03,np.sin(2*np.pi*(48*x+9*(1-np.exp(-x*22))/22))*np.exp(-x*11)*g*.20*float(ss(12.6,15,a))*(1+.7*float(ss(23,26,a))))
# 目を 開く：きらめき
for j,m in enumerate((74,81,86,90,93,98)):add(wet,25.35+j*.075,bell(m,.055))
x=u(2.4);add(wet,25.3,flt(rg.normal(0,1,len(x)),'high',5000)*np.exp(-x*2.2)*.03)
# 羽が ひらく：もり上がり → 光
e=ss(26.9,29.6,t)*(1-ss(29.75,30.0,t));ns=rg.normal(0,1,N);wet+=flt(ns,'band',[300,1800])*e*.10+flt(ns,'high',4200)*e**2*.035
ph=2*np.pi*np.cumsum(f(50)*2**(ss(26.9,29.7,t)*1.0))/S;wet+=(np.sin(ph)+.5*np.sin(2*ph)+.3*np.sin(3*ph))*e*.05
x=u(1.0);add(dry,29.55,np.sin(2*np.pi*(36*x+26*(1-np.exp(-x*7))/7))*np.exp(-x*2.2)*.55);add(wet,29.55,flt(rg.normal(0,1,len(x)),'low',3000)*np.exp(-x*3)*.16)
x=u(4.2);out=[]
for c in(0,1):ir=np.random.default_rng(20+c).normal(0,1,len(x))*np.exp(-x*1.35);ir=flt(ir,'low',4600,1);ir/=np.sqrt((ir**2).sum());out.append(dry+wet*.8+fftconvolve(wet,ir)[:N]*1.15+flt(np.random.default_rng(30+c).normal(0,1,N),'band',[90,420])*.012)
y=np.stack(out,1)*(np.minimum(1,t/.3)*(1-ss(30.05,30.4,t)))[:,None];y=np.tanh(y/np.percentile(np.abs(y),99.8)*.9);y=y/np.abs(y).max()*.62;wavfile.write(sys.argv[1],S,(y*32767).astype(np.int16))
