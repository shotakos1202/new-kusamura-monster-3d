"""後編3の音（おかえり〜春の朝）。使い方：python3 tools/ura/sound5.py 出力.wav（66秒）"""
import sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
S=48000;TT=66;N=int(TT*S);t=np.arange(N)/S;rg=np.random.default_rng(21);dry=np.zeros(N);wet=np.zeros(N)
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
air=flt(rg.normal(0,1,N),'band',[220,900])
# だきしめる 0〜7.6：静かに。短調のまま 始まって
wet+=air*.012*(1-ss(14,15.5,t));pad(.2,4.0,(38,50,57,62),.75,1.6);pad(3.8,7.8,(43,50,59,62,66),.8)
for k in range(4):x=u(.18);add(dry,.65+k*.55,flt(rg.normal(0,1,len(x)),'band',[300,2600])*np.exp(-x*26)*.05)
x=u(.8);add(wet,2.7,flt(rg.normal(0,1,len(x)),'band',[200,1500])*np.sin(np.pi*x/.8)**2*.05)
for a,m in((1.0,74),(2.0,77),(2.6,76),(3.2,72)):add(wet,a,bell(m,.050))
for a,m,d in((4.2,74,1.0),(5.3,78,.9),(6.3,81,1.5)):add(wet,a,string(m,d,.026));add(wet,a,bell(m,.032))
# おかえり 7.6〜14.8：長調へ とける
for a,b,L in((7.7,10.4,(40,52,59,62,67)),(10.2,12.6,(45,52,57,62,64)),(12.4,15.2,(45,55,61,64,69))):pad(a,b,L,.9)
for a,m,d in((8.0,79,.9),(9.0,78,.7),(9.8,76,.7),(10.6,74,1.6),(12.4,76,.8),(13.3,78,.5),(13.8,79,.5),(14.3,81,.9)):add(wet,a,string(m,d,.034));add(wet,a,string(m-12,d,.018))
for a in(9.5,11.0,12.7):
  add(wet,a,bell(98,.026));add(wet,a+.12,bell(102,.018))
# 花が ひらく 14.8〜24.4：いちばん 大きく
R=14.8;e=ss(R-1.5,R+.35,t)*(1-ss(R+.4,R+.9,t));wet+=flt(rg.normal(0,1,N),'band',[1800,8000])*e*.045
x=u(3.0);add(dry,R+.4,np.sin(2*np.pi*(41*x+16*(1-np.exp(-x*8))/8))*np.exp(-x*1.7)*.42);add(wet,R+.4,flt(rg.normal(0,1,len(x)),'band',[3000,11000])*np.exp(-x*1.6)*np.minimum(1,x/.02)*.09)
for k,m in enumerate((74,78,81,86,90,93,98)):add(wet,R+.4+k*.10,bell(m,.05))
bar=2.3;ch=[(38,50,57,62,66,69),(45,52,57,61,64,69),(47,50,59,62,66,71),(43,50,55,59,62,67)]
B=R+.4
for i,L in enumerate(ch):
  pad(B+i*bar-.15,B+(i+1)*bar,L,1.5,.5)
  for k in range(8):add(wet,B+i*bar+k*bar/8,pluck(sorted(L)[1:][(0,2,3,4,3,2,4,3)[k]]+12,.055))
th=[(0,86,.9),(.95,90,.5),(1.5,88,.5),(2.05,85,1.0),(3.1,86,.55),(3.7,81,1.6),(5.4,86,.65),(6.1,90,.5),(6.65,93,1.3),(8.1,91,.45),(8.6,90,.55)]
for a,m,d in th:add(wet,B+a,string(m-12,d,.050));add(wet,B+a,string(m-24,d,.030));add(wet,B+a,flute(m-12,d,.050))
for k in range(26):add(wet,B+.6+rg.uniform(0,8),bell(int(rg.choice([86,90,93,98])),.011))
# 春の朝 24.4〜34.0：ふるさとの 音（笛と つまびき）
H=24.4;am=ss(H-.2,H+1,t);wet+=air*.012*am
def bird(a,q,g):
  for j in range(3):x=u(.13);add(wet,a+j*.17,np.sin(2*np.pi*(q*x+1500*x*x*(1 if j%2 else -1)))*np.sin(np.pi*x/.13)**2*g)
for a,q in((24.9,3100),(27.6,3500),(30.7,2900),(33.1,3300),(37.4,3200),(41.9,3000)):bird(a,q,.028)
for k in range(9):a=25.1+k*.47;x=u(.35);add(wet,a,np.sin(2*np.pi*(520*x+500*x*x))*np.exp(-x*14)*.05);add(wet,a,bell((74,78,81,86,81,78,81,86,90)[k],.030))
sc=[(38,57,62,66),(43,59,62,67),(40,59,64,67),(45,57,61,64)]
for i in range(16):
  L=sc[i%4];a=H+.2+i*bar;pad(a-.1,a+bar,L,.62 if i<4 else .8 if i<12 else .95,.6)
  for k in range(8):
    if a+k*bar/8<61.3:add(wet,a+k*bar/8,pluck(L[(0,2,3,2,1,2,3,2)[k]]+12,.075))
for a,m,d in((24.7,74,.9),(25.7,78,.5),(26.25,76,.5),(26.8,73,1.0),(27.9,74,.55),(28.5,69,1.7),(30.4,74,.65),(31.1,78,.5),(31.7,81,1.2),(33.1,79,.4),(33.6,76,.5)):add(wet,a,flute(m,d,.090))
# 手が ふれる 37.1 → 空へ
T=37.1
for j,m in enumerate((74,81,86,90)):add(wet,T+j*.08,bell(m,.075))
x=u(1.2);add(wet,T,np.sin(2*np.pi*(300*x+60*x*x))*np.exp(-x*6)*.10)
for a,m,d in((34.3,78,1.1),(35.5,76,1.2),(37.2,86,1.0),(38.3,90,.6),(38.95,88,.55),(39.55,85,1.0),(40.65,86,.6),(41.3,93,2.3)):add(wet,a,string(m-12,d,.042));add(wet,a,string(m-24,d,.022));add(wet,a,flute(m-12,d,.050))
# 空と 感謝の 言葉 43.7〜：しらべを もう一度、ゆっくり
for a,m,d in((44.3,74,1.1),(45.5,78,.7),(46.3,76,.7),(47.1,73,1.5),(48.9,74,.8),(49.8,69,2.2),(53.0,74,.8),(53.9,78,.7),(54.7,81,1.6),(56.6,79,.6),(57.3,78,.6),(58.0,76,1.3),(59.4,73,.8),(60.3,76,.8),(61.5,74,3.2)):add(wet,a,flute(m,d,.080));add(wet,a,string(m,d,.018 if a<53 else .034));add(wet,a,string(m-12,d,.012 if a<53 else .024))
for a in(44.7,49.2,54.0):
  for j,m in enumerate((86,90,93)):add(wet,a+j*.13,bell(m,.030))
pad(61.4,64.6,(38,50,57,62,66,74),1.1,.8)
for j,m in enumerate((74,78,81,86,90,93,98,102)):add(wet,61.5+j*.17,bell(m,.044))
x=u(4.4);out=[]
for c in(0,1):ir=np.random.default_rng(50+c).normal(0,1,len(x))*np.exp(-x*1.45);ir=flt(ir,'low',4800,1);ir/=np.sqrt((ir**2).sum());out.append(dry+wet*.8+fftconvolve(wet,ir)[:N]*.95)
y=np.stack(out,1)*(np.minimum(1,t/.4)*(1-ss(63.6,65.9,t)))[:,None];y=np.tanh(y/np.percentile(np.abs(y),99.8)*.9);y=y/np.abs(y).max()*.62;wavfile.write(sys.argv[1],S,(y*32767).astype(np.int16))
