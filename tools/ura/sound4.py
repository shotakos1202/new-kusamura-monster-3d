"""後編2の音（あの日〜ひとりの年月）。使い方：python3 tools/ura/sound4.py 出力.wav（48.2秒）"""
import sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
S=48000;TT=48.2;N=int(TT*S);t=np.arange(N)/S;rg=np.random.default_rng(12);dry=np.zeros(N);wet=np.zeros(N)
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
wind=flt(rg.normal(0,1,N),'band',[220,900])*(1+.5*np.sin(2*np.pi*.13*t))
# あの日 0〜9.8
e1=1-ss(9.0,9.8,t);wet+=wind*.030*e1;pad(.3,9.3,(38,45),.7,2.5);pad(4.0,9.4,(39,51),.55,3)
for k in range(8):x=u(.16);add(dry,.35+k*.44,flt(rg.normal(0,1,len(x)),'band',[900,5200])*np.exp(-x*30)*.045)
for a,g in((3.36,.30),(4.22,.34),(5.22,.42),(5.55,.22),(6.0,.26),(6.35,.18)):
  x=u(.5);add(wet,a,(flt(rg.normal(0,1,len(x)),'band',[1500,7500])*np.exp(-x*32)+np.sin(2*np.pi*(1500*x-1300*x*x))*np.exp(-x*20)*.35)*g);add(wet,a+.03,np.sin(2*np.pi*(260*x-150*x*x))*np.exp(-x*9)*g*.25)
e=ss(6.9,9.55,t)*(1-ss(9.62,9.85,t));wet+=(np.sin(2*np.pi*np.cumsum(f(50)*2**(ss(6.9,9.6,t)))/S)*.05+flt(rg.normal(0,1,N),'band',[400,2600])*.06)*e
x=u(1.6);add(wet,9.55,flt(rg.normal(0,1,len(x)),'low',2600)*np.exp(-x*3)*np.minimum(1,x/.02)*.34);add(dry,9.55,np.sin(2*np.pi*(38*x+30*(1-np.exp(-x*7))/7))*np.exp(-x*2.4)*.45)
# 水の中 9.8〜26.4
uw=ss(9.8,11,t)*(1-ss(26,26.7,t));wet+=flt(rg.normal(0,1,N),'low',240)*uw*.10
for k in range(34):a=10.3+rg.uniform(0,15.4);x=u(.12);q=rg.uniform(380,900);add(wet,a,np.sin(2*np.pi*(q*x+1700*x*x))*np.sin(np.pi*x/.12)*.018)
for a,b,L in((10.0,13.4,(46,53,58,62,65)),(13.2,16.4,(41,53,57,60,65)),(16.2,19.2,(43,50,58,62,67)),(19.0,22.4,(39,51,55,58,63)),(22.2,24.4,(41,53,57,62)),(24.2,26.8,(38,50,57,61))):pad(a,b,L,1.05)
mel=[(11.0,74,.9),(11.95,77,.5),(12.45,76,.5),(12.95,72,1.0),(14.05,74,.5),(14.6,69,1.7),(16.6,74,.7),(17.3,77,.6),(17.9,82,1.7),(19.8,81,.7),(20.5,79,.6),(21.1,77,.6),(21.8,79,1.0),(23.0,77,.6),(23.7,76,.6),(24.3,74,1.9)]
for a,m,d in mel:add(wet,a,string(m,d,.030));add(wet,a,string(m-12,d,.016))
for a,m,d in mel[6:]:add(wet,a,bell(m+12,.020))
# 心臓の音：灯が生まれるまで
for a in np.arange(12.6,25.6,1.28):
  for d,g in((0,.20),(.25,.13)):x=u(.4);add(dry,a+d,np.sin(2*np.pi*(46*x+9*(1-np.exp(-x*22))/22))*np.exp(-x*11)*g)
for j,m in enumerate((81,86,90,93)):add(wet,22.0+j*.09,bell(m,.034))
# 雪の夜・長老の 笛（ゆっくり、低く）26.4〜33.2
n1=ss(26.2,27.2,t)*(1-ss(32.8,33.5,t));wet+=wind*.014*n1
for a,m,d in((26.9,62,.95),(27.95,65,.5),(28.5,64,.5),(29.05,60,1.0),(30.15,62,.6),(30.8,57,2.0)):add(wet,a,flute(m,d,.105))
pad(27.0,33.0,(38,50),.55)
# 雨の夜 33.2〜40.2（氷の中では くぐもる）
rn=flt(rg.normal(0,1,N),'band',[900,9000]);r1=ss(32.9,33.6,t)*(1-ss(39.9,40.4,t));wet+=rn*.030*r1;dry+=rn*.030*r1
for k in range(150):a=33.1+rg.uniform(0,7);x=u(.05);q=rg.uniform(1200,3200);add(wet,a,np.sin(2*np.pi*(q*x+5000*x*x))*np.exp(-x*70)*.012)
r2=ss(40.1,40.8,t)*(1-ss(47,48.1,t));wet+=flt(rn,'low',420)*r2*.55+flt(rg.normal(0,1,N),'low',220)*r2*.08
for a,b,L in((33.6,36.8,(34,46,53,58)),(36.6,40.0,(36,48,55,58)),(40.0,43.4,(43,50,58,62)),(43.2,47.4,(38,50,57,62))):pad(a,b,L,.85)
for a,m in((34.2,74),(35.2,77),(35.75,76),(36.3,72),(37.4,74),(37.95,69)):add(wet,a,bell(m,.050))
for a,m,d in((40.7,74,.9),(41.7,77,.6),(42.35,81,1.6),(44.2,79,.6),(44.85,77,.6),(45.5,74,1.9)):add(wet,a,string(m,d,.022));add(wet,a,bell(m+12,.024))
x=u(4.4);out=[]
for c in(0,1):ir=np.random.default_rng(50+c).normal(0,1,len(x))*np.exp(-x*1.45);ir=flt(ir,'low',4800,1);ir/=np.sqrt((ir**2).sum());out.append(dry+wet*.8+fftconvolve(wet,ir)[:N]*.95)
y=np.stack(out,1)*(np.minimum(1,t/.4)*(1-ss(47.2,48.2,t)))[:,None];y=np.tanh(y/np.percentile(np.abs(y),99.8)*.9);y=y/np.abs(y).max()*.62;wavfile.write(sys.argv[1],S,(y*32767).astype(np.int16))
