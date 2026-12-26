"""後編2の つづきの 音（願いが かさなる）。使い方：python3 tools/ura/sound6.py 出力.wav（12.5秒）"""
import sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
S=48000;TT=12.5;N=int(TT*S);t=np.arange(N)/S;rg=np.random.default_rng(33);dry=np.zeros(N);wet=np.zeros(N)
f=lambda m:440*2**((m-69)/12)
def ss(a,b,x):k=np.clip((x-a)/(b-a),0,1);return k*k*(3-2*k)
def flt(x,k,w,o=2):return sosfilt(butter(o,w,k,fs=S,output='sos'),x)
def add(buf,a,y):
  i=int(a*S);n=min(len(y),N-i)
  if n>0 and i>=0:buf[i:i+n]+=y[:n]
def u(d):return np.arange(int(d*S))/S
def bell(m,g):x=u(2.8);return (np.sin(2*np.pi*f(m)*x)+.30*np.sin(2*np.pi*f(m)*2*x)*np.exp(-x*2)+.16*np.sin(2*np.pi*f(m)*4.07*x)*np.exp(-x*7))*np.exp(-x*1.8)*np.minimum(1,x/.004)*g
def flute(m,d,g):
  x=u(d+.25);e=np.minimum(1,x/.08)*np.clip((d+.2-x)/.24,0,1)**1.3;v=1+.006*np.sin(2*np.pi*5.0*x)*ss(.2,.6,x);p=2*np.pi*np.cumsum(f(m)*v)/S
  return (np.sin(p)+.24*np.sin(2*p)+.12*np.sin(3*p)+flt(rg.normal(0,1,len(x)),'band',[f(m)*.8,min(9000,f(m)*3)])*.15)*e*g
def string(m,d,g):
  x=u(d+.6);e=ss(0,.35,x)*(1-ss(d-.1,d+.6,x));v=1+.004*np.sin(2*np.pi*5.4*x)*ss(.3,.9,x);p=2*np.pi*np.cumsum(f(m)*v)/S;return sum(np.sin(p*h+h)*(1/h**1.35) for h in range(1,9))*e*g
def pad(a,b,L,g=1,up=1.4):
  e=ss(a,a+up,t)*(1-ss(b-.3,b+1.0,t))
  for m in L:
    for d in(-.07,.05,.11):
      for h,q in((1,1),(2,.36),(3,.15),(4,.06)):wet[:]+=np.sin(2*np.pi*f(m+d)*h*t+d*50+h)*e*q*.0095*g*(1.6 if m<45 else 1)
def pluck(m,g):x=u(1.8);return sum(np.sin(2*np.pi*f(m)*h*x)*np.exp(-x*(2.0+1.3*h))/h**1.3 for h in range(1,8))*np.minimum(1,x/.004)*g
rain=flt(rg.normal(0,1,N),'band',[900,7000]);wet+=rain*.030*ss(0,1.0,t)*(1-ss(5.6,7.6,t))
for k in range(70):
  a=rg.uniform(.2,6.0);x=u(.05);add(wet,a,np.sin(2*np.pi*(rg.uniform(900,2200)*x+4000*x*x))*np.exp(-x*90)*.012)
pad(.2,3.2,(38,50,57,62,65),.6);pad(3.0,5.9,(34,46,53,58,62),.75)
# 主人公の 願い（笛）→ ミナモリの 願い（弦と オルゴール）→ 重なる
for a,m,d in((1.0,74,.7),(1.7,77,.5),(2.2,76,.9)):add(wet,a,flute(m,d,.070))
for a,m,d in((3.2,74,.7),(3.9,77,.5),(4.4,76,1.2)):add(wet,a,string(m-12,d,.040));add(wet,a,bell(m,.045))
R=5.75;e=ss(R-1.2,R,t)*(1-ss(R+.05,R+.5,t));wet+=flt(rg.normal(0,1,N),'band',[1800,8000])*e*.030
x=u(2.4);add(dry,R,np.sin(2*np.pi*(44*x+14*(1-np.exp(-x*8))/8))*np.exp(-x*2.0)*.24)
for k,m in enumerate((74,78,81,86,90,93,98)):add(wet,R+k*.09,bell(m,.052))
pad(R,8.3,(43,50,55,59,62,66),1.0);pad(8.1,12.4,(45,52,57,61,64,69),1.0)
for a,m,d in((6.6,74,.7),(7.3,78,.5),(7.8,81,1.3),(9.2,79,.5),(9.7,78,.5),(10.2,76,1.7)):add(wet,a,flute(m,d,.062));add(wet,a,string(m-12,d,.034))
for a in(6.9,8.4,9.9):
  add(wet,a,bell(98,.022));add(wet,a+.13,bell(102,.016))
for k in range(9):add(wet,9.5+k*.26,bell((74,78,81,86,90,93,98,102,105)[k],.026))
x=u(4.4);out=[]
for c in(0,1):ir=np.random.default_rng(50+c).normal(0,1,len(x))*np.exp(-x*1.45);ir=flt(ir,'low',4800,1);ir/=np.sqrt((ir**2).sum());out.append(dry+wet*.8+fftconvolve(wet,ir)[:N]*.95)
y=np.stack(out,1)*(np.minimum(1,t/.4)*(1-ss(11.7,12.5,t)))[:,None];y=np.tanh(y/np.percentile(np.abs(y),99.8)*.9);y=y/np.abs(y).max()*.62;wavfile.write(sys.argv[1],S,(y*32767).astype(np.int16))
