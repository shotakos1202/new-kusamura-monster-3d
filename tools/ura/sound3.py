"""後編1の音（灯がとける〜雪の夜）。使い方：python3 tools/ura/sound3.py 出力.wav（32.6秒：祭壇11.8＋思い出20.8）"""
import sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
S=48000;TT=32.6;N=int(TT*S);t=np.arange(N)/S;rg=np.random.default_rng(8);dry=np.zeros(N);wet=np.zeros(N)
f=lambda m:440*2**((m-69)/12)
def ss(a,b,x):k=np.clip((x-a)/(b-a),0,1);return k*k*(3-2*k)
def flt(x,k,w,o=2):return sosfilt(butter(o,w,k,fs=S,output='sos'),x)
def add(buf,a,y):
  i=int(a*S);n=min(len(y),N-i)
  if n>0 and i>=0:buf[i:i+n]+=y[:n]
def u(d):return np.arange(int(d*S))/S
def bell(m,g):x=u(2.4);return (np.sin(2*np.pi*f(m)*x)+.30*np.sin(2*np.pi*f(m)*2*x)*np.exp(-x*2)+.16*np.sin(2*np.pi*f(m)*4.07*x)*np.exp(-x*7))*np.exp(-x*2.1)*np.minimum(1,x/.004)*g
def pluck(m,g):x=u(1.6);return sum(np.sin(2*np.pi*f(m)*h*x)*np.exp(-x*(2.4+1.5*h))/h**1.25 for h in range(1,8))*np.minimum(1,x/.003)*g
def flute(m,d,g):
  x=u(d+.25);e=np.minimum(1,x/.07)*np.clip((d+.2-x)/.24,0,1)**1.3;v=1+.006*np.sin(2*np.pi*5.1*x)*ss(.2,.55,x);p=2*np.pi*np.cumsum(f(m)*v)/S
  return (np.sin(p)+.24*np.sin(2*p)+.12*np.sin(3*p)+flt(rg.normal(0,1,len(x)),'band',[f(m)*.8,min(9000,f(m)*3)])*.13)*e*g
def pad(a,b,L,g=1,up=1.2):
  e=ss(a,a+up,t)*(1-ss(b-.3,b+.9,t))
  for m in L:
    for d in(-.07,.05,.11):
      for h,q in((1,1),(2,.36),(3,.15),(4,.06)):wet[:]+=np.sin(2*np.pi*f(m+d)*h*t+d*50+h)*e*q*.0095*g*(1.6 if m<45 else 1)
# 祭壇：灯がとける
pad(0,3.2,(38,50,57,62),.8);pad(3.0,7.2,(34,46,53,58,62,65),1.0);pad(7.0,11.4,(36,48,55,60,64,67),1.25)
for j in range(9):add(wet,2.75+j*.055+rg.uniform(0,.03),bell(86+int(rg.choice([0,3,5,7,10,12])),.028))
x=u(.5);add(wet,2.72,flt(rg.normal(0,1,len(x)),'high',3500)*np.exp(-x*15)*.16)
for a,m,d in((3.6,74,.8),(4.45,77,.4),(4.85,81,1.5),(6.9,79,.5),(7.4,77,.5),(7.9,79,.6),(8.5,81,1.9)):add(wet,a,flute(m,d,.085))
e=ss(9.2,11.6,t)*(1-ss(11.75,12.2,t));wet+=flt(rg.normal(0,1,N),'high',3800)*e**2*.05
for j,m in enumerate((74,78,81,86,90,93,98)):add(wet,11.3+j*.07,bell(m,.05))
# 思い出：長調になった しらべ（夏・春）
B=11.8;bt=.40
ch=[(38,(62,66,69)),(43,(62,67,71)),(45,(61,64,69)),(38,(62,66,69)),(43,(62,67,71)),(45,(64,69,73)),(38,(62,66,69))]
for i in range(34):
  b=i//5 if False else i//4;c=ch[min(b,len(ch)-1)] if i<28 else ch[-1];a=B+i*bt
  if a>B+13.4:break
  if i%4==0:add(wet,a,pluck(c[0]+12,.075));add(dry,a,pluck(c[0],.05))
  for k,q in enumerate(((0,1),(2,),(1,),(2,0))[i%4]):add(wet,a+k*.012,pluck(c[1][q],.042))
  add(wet,a+bt/2,pluck(c[1][(i+1)%3]+12,.020))
for i in range(4):pad(B+i*3.2,B+i*3.2+3.0,(50,57,62,66) if i%2==0 else (47,55,62,67),.75)
mel=[(0,74,.75),(.8,78,.36),(1.2,76,.36),(1.6,73,.75),(2.4,74,.38),(2.8,69,1.1),(4.0,74,.55),(4.6,78,.55),(5.2,81,1.1),(6.4,79,.38),(6.8,78,.38),(7.2,79,.55),(7.8,81,.38),(8.2,83,.95),(9.2,81,.55),(9.8,78,.55),(10.4,76,.55),(11.0,78,.38),(11.4,74,1.7)]
for a,m,d in mel:add(wet,B+a,flute(m,d,.082))
for a,m,d in mel[6:]:add(wet,B+a,bell(m+12,.016))
# 水しぶき・小鳥・足音
x=u(1.1);add(wet,B+1.15,flt(rg.normal(0,1,len(x)),'band',[500,5200])*np.exp(-x*5.5)*np.minimum(1,x/.012)*.15)
for a in(.4,3.3,4.9,8.4,10.9):
  for j in range(3):x=u(.09);add(wet,B+a+j*.12,np.sin(2*np.pi*(3300+500*np.sin(j*2+a))*x+5*np.sin(2*np.pi*38*x))*np.sin(np.pi*x/.09)*.012)
for k in range(17):x=u(.12);add(dry,B+7.5+k*.355,flt(rg.normal(0,1,len(x)),'band',[300,2600])*np.exp(-x*42)*.045)
# 雪の夜：しずかな オルゴール
W=B+13.6;pad(W-.2,W+7.0,(38,50,57,62,66),.85);pad(W+3.4,W+7.2,(43,55,62,67),.5)
for a,m in((.5,74),(1.3,78),(1.7,76),(2.1,73),(2.9,74),(3.3,69),(4.6,74),(5.1,78),(5.6,81)):add(wet,W+a,bell(m+12,.048));add(wet,W+a,bell(m,.018))
wet+=flt(rg.normal(0,1,N),'band',[260,700])*ss(W-.3,W+1,t)*.010
x=u(4);out=[]
for c in(0,1):ir=np.random.default_rng(40+c).normal(0,1,len(x))*np.exp(-x*1.7);ir=flt(ir,'low',5200,1);ir/=np.sqrt((ir**2).sum());out.append(dry+wet*.85+fftconvolve(wet,ir)[:N]*.85)
y=np.stack(out,1)*(np.minimum(1,t/.4)*(1-ss(31.6,32.6,t)))[:,None];y=np.tanh(y/np.percentile(np.abs(y),99.8)*.9);y=y/np.abs(y).max()*.62;wavfile.write(sys.argv[1],S,(y*32767).astype(np.int16))
