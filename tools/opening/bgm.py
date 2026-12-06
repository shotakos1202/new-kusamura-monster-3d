import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
SR=44100;T=44.42;N=int(SR*T)
rng=np.random.default_rng(5)
bus={k:np.zeros((2,N)) for k in ['str','brs','cho','perc','harp','wind']}
NOTE={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def m(s):
  n=NOTE[s[0]];i=1
  while s[i] in '#b':n+=1 if s[i]=='#' else -1;i+=1
  return n+12*(int(s[i:])+1)
def hz(mi):return 440*2**((mi-69)/12)
def env(n,a,r,sus=1.0):
  e=np.ones(n)*sus;na=min(n,int(a*SR));e[:na]=np.linspace(0,1,na)**1.5*sus if na else e[:na]
  nr=min(n,int(r*SR));e[n-nr:]*=np.linspace(1,0,nr)**2 if nr else 1;return e
def lp(x,fc,o=2):return sosfilt(butter(o,min(fc,SR*0.45),fs=SR,output='sos'),x)
def bp(x,lo,hi):return sosfilt(butter(2,[lo,hi],btype='band',fs=SR,output='sos'),x)
def saw(f,n,ph=0,vib=0,vr=5.2,vd=0.3):
  t=np.arange(n)/SR;fm=f*(1+vib*np.sin(2*np.pi*vr*t+ph)*np.clip(t/vd,0,1))
  p=(np.cumsum(fm)/SR+rng.random())%1;return 2*p-1
def put(b,x,t0,pan=0.0):
  i=int(t0*SR);j=min(N,i+len(x));x=x[:j-i]
  l=np.cos((pan+1)*np.pi/4);r=np.sin((pan+1)*np.pi/4);bus[b][0,i:j]+=x*l;bus[b][1,i:j]+=x*r
def strings(notes,t0,dur,vel=0.5,a=0.5,r=1.0,trem=0,cres=None):
  n=int((dur+r)*SR)
  for k,mi in enumerate(notes):
    f=hz(mi);x=np.zeros(n)
    for v in range(6):x+=saw(f*2**(rng.normal(0,7)/1200),n,ph=rng.random()*6,vib=0.004,vr=5+rng.random())
    x=lp(x/6,1800+1800*vel+f*1.5)
    e=env(n,a,r)
    if cres is not None:e*=np.interp(np.arange(n)/SR,[0,dur],cres)
    if trem:e*=0.75+0.25*np.sin(2*np.pi*trem*np.arange(n)/SR)
    put('str',x*e*vel*0.22,t0,pan=(k/(max(1,len(notes)-1))-0.5)*1.2)
def brass(mi,t0,dur,vel=0.6,a=0.08,r=0.5,pan=0.2,bright=1.0):
  n=int((dur+r)*SR);f=hz(mi);x=sum(saw(f*2**(d/1200),n,vib=0.003,vd=0.4) for d in (-5,0,6))/3
  lo=lp(x,f*2.2,2);hi=lp(x,f*(4+5*vel*bright),2)
  t=np.arange(n)/SR;fe=np.clip(t/0.12,0,1)*np.exp(-t/0.9)*0.6+0.4*vel
  y=lo*(1-fe)+hi*fe;put('brs',y*env(n,a,r)*vel*0.32,t0,pan)
def choir(notes,t0,dur,vel=0.5,a=0.9,r=1.4,vowel='a'):
  F={'a':[(700,1),(1150,0.6),(2600,0.25)],'o':[(450,1),(800,0.5),(2830,0.1)]}[vowel]
  n=int((dur+r)*SR)
  for k,mi in enumerate(notes):
    f=hz(mi);x=sum(saw(f*2**(rng.normal(0,9)/1200),n,ph=rng.random()*6,vib=0.007,vr=5.5) for _ in range(4))/4
    y=sum(g*bp(x,fc*0.85,fc*1.15) for fc,g in F)
    put('cho',y*env(n,a,r)*vel*0.9,t0,pan=(k/(max(1,len(notes)-1))-0.5)*1.4)
def timp(mi,t0,vel=0.7,dec=1.6):
  n=int(dec*2*SR);t=np.arange(n)/SR;f=hz(mi)
  x=np.sin(2*np.pi*f*t*(1+0.02*np.exp(-t*8)))*np.exp(-t/dec)+0.5*np.sin(2*np.pi*f*1.5*t)*np.exp(-t/(dec*0.4))
  x+=lp(rng.normal(0,1,n),900)*np.exp(-t*25)*0.8
  put('perc',x*vel*0.55,t0,-0.1)
def roll(mi,t0,t1,v0,v1):
  t=t0
  while t<t1:
    timp(mi,t,vel=np.interp(t,[t0,t1],[v0,v1])*0.6,dec=0.6);t+=0.065+rng.random()*0.01
def boom(t0,vel=1):
  n=int(2.5*SR);t=np.arange(n)/SR;x=np.sin(2*np.pi*(45+40*np.exp(-t*12))*t)*np.exp(-t/0.7)
  put('perc',x*vel*0.35,t0)
def cym(t0,vel=0.6,dec=3.0,swell=0):
  if swell:
    n=int(swell*SR);t=np.arange(n)/SR;x=sosfilt(butter(2,4000,'high',fs=SR,output='sos'),rng.normal(0,1,n))*(t/swell)**3
    put('perc',x*vel*0.18,t0-swell,0.3);return
  n=int(dec*SR);t=np.arange(n)/SR;x=sosfilt(butter(2,3000,'high',fs=SR,output='sos'),rng.normal(0,1,n))*np.exp(-t/(dec*0.35))
  put('perc',x*vel*0.22,t0,0.3)
def harp(mi,t0,vel=0.4,pan=-0.3):
  n=int(2.5*SR);t=np.arange(n)/SR;f=hz(mi)
  x=sum(np.sin(2*np.pi*f*h*t)*np.exp(-t*(1.2+h*1.1))/h**1.2 for h in range(1,7))
  x*=np.clip(t/0.004,0,1);put('harp',x*vel*0.35,t0,pan)
def flute(mi,t0,dur,vel=0.4):
  n=int((dur+0.3)*SR);t=np.arange(n)/SR;f=hz(mi);fm=f*(1+0.006*np.sin(2*np.pi*5*t)*np.clip(t/0.4,0,1))
  p=np.cumsum(fm)/SR*2*np.pi;x=np.sin(p)+0.25*np.sin(2*p)+0.08*np.sin(3*p)+bp(rng.normal(0,1,n),f,f*3)*0.15
  put('wind',x*env(n,0.08,0.25)*vel*0.3,t0,0.25)
D=lambda r:[m(x) for x in r.split()]
# ===== A 0-9 村（ニ長調、穏やか）=====
cA=[('D3 A3 D4 F#4',0),('C#3 A3 E4 A4',2.25),('B2 F#3 D4 F#4',4.5),('G2 D3 B3 D4',6.75)]
for ch,t in cA:strings(D(ch),t,2.35,vel=0.32,a=0.8,r=1.2)
arp={0:'D4 F#4 A4 D5 F#5 A5 D6 A5',2.25:'C#4 E4 A4 C#5 E5 A5 C#6 A5',4.5:'B3 D4 F#4 B4 D5 F#5 B5 F#5',6.75:'G3 B3 D4 G4 B4 D5 G5 D5'}
for t,ns in arp.items():
  for k,x in enumerate(D(ns)):harp(x,t+k*0.28,vel=0.35)
b=0.5625
for s,d,x in [(2,2,'F#5'),(4,1,'A5'),(5,1,'F#5'),(6,3,'E5'),(9,1,'C#5'),(10,2,'D5'),(12,1,'F#5'),(13,1,'B4'),(14,2.5,'A4')]:flute(m(x),s*b,d*b,0.45)
# ===== B 9-20.2 父と兄（ロ短調）=====
cB=[('B1 B2 F#3 D4',9.0),('G1 G2 D3 B3',11.8),('E2 E3 B3 G4',14.6),('F#1 F#2 C#3 A#3',17.4)]
for ch,t in cB:strings(D(ch),t,2.9,vel=0.55,a=1.0,r=1.4);choir(D(ch)[2:],t,2.9,vel=0.25,vowel='o')
for t,d,x in [(9.2,1.4,'D4'),(10.6,0.7,'C#4'),(11.3,0.5,'B3'),(11.9,1.4,'B3'),(13.3,0.7,'A3'),(14.0,0.6,'G3'),(14.7,1.4,'G3'),(16.1,0.7,'A3'),(16.8,0.6,'B3'),(17.5,1.6,'A#3'),(19.1,1.1,'C#4')]:
  strings([m(x)],t,d,vel=0.85,a=0.25,r=0.7);strings([m(x)+12],t,d,vel=0.35,a=0.3,r=0.7)
roll(m('F#2'),18.6,20.2,0.1,0.55)
# ===== C 20.2-24.1 長老の話（期待のふくらみ）=====
strings(D('G2 D3 G3 B3 D4'),20.2,1.95,vel=0.45,a=0.4,r=0.6,trem=11,cres=[0.5,0.8])
strings(D('A2 E3 A3 C#4 E4'),22.1,2.0,vel=0.55,a=0.3,r=0.6,trem=12,cres=[0.6,1.2])
choir(D('D4 G4 B4'),20.2,1.95,vel=0.2,vowel='o');choir(D('E4 A4 C#5'),22.1,2.0,vel=0.28,vowel='o')
for k,x in enumerate(D('D4 E4 F#4 G4 A4 B4 C#5 D5 E5 F#5 G5 A5 B5 C#6 D6')):harp(x,23.35+k*0.05,vel=0.3)
cym(24.12,swell=1.6,vel=0.8);roll(m('A2'),23.0,24.1,0.2,0.8)
# ===== D 24.1-29.2 三柱の神（壮大）=====
cD=[('D2 A2 D3 F#3 A3 D4',24.12,1.0),('D2 A2 D3 F#3 A3 D4',25.12,0.76),('G2 D3 G3 B3 D4',25.88,0.77),('E2 B2 E3 G3 B3 E4',26.65,1.25),('A2 E3 A3 C#4 E4',27.9,1.3)]
for ch,t,d in cD:strings(D(ch),t,d+0.05,vel=0.7,a=0.12,r=0.5);choir(D(ch)[2:],t,d+0.05,vel=0.45,a=0.2,r=0.6)
for t in (24.12,25.12,25.88,26.65):timp(m('D2') if t<25.8 else m('G2') if t<26.6 else m('E2'),t,vel=0.95);boom(t,0.7)
cym(24.12,0.7);cym(25.88,0.4)
for t,d,x in [(24.12,0.95,'A4'),(25.12,0.38,'D5'),(25.5,0.38,'E5'),(25.88,0.77,'F#5'),(26.65,0.6,'G5'),(27.25,0.6,'F#5'),(27.9,1.3,'E5')]:brass(m(x),t,d,vel=0.75);brass(m(x)-12,t,d,vel=0.55,pan=-0.25)
roll(m('A2'),28.4,29.2,0.2,0.5)
# ===== E 29.2-38.1 母とじいちゃん（あたたかく、旅立ちへ）=====
cE=[('D3 A3 D4 F#4',29.22),('G2 D3 B3 D4',30.7),('B2 F#3 D4 F#4',32.18),('A2 E3 C#4 E4',33.66),('G2 D3 B3 D4',35.14),('A2 E3 A3 C#4 E4',36.62)]
for i,(ch,t) in enumerate(cE):strings(D(ch),t,1.55,vel=0.55+0.06*i,a=0.5,r=0.9)
for i,(ch,t) in enumerate(cE):
  for k,x in enumerate(D(ch)[1:]*2):harp(x+(12 if k>=3 else 0),t+k*0.24,vel=0.25)
for t,d,x in [(29.4,1.1,'F#5'),(30.5,0.37,'A5'),(30.87,0.37,'F#5'),(31.24,1.3,'E5'),(32.6,0.5,'D5'),(33.1,0.5,'F#5'),(33.66,1.4,'E5'),(35.14,0.74,'D5'),(35.88,0.74,'B4'),(36.62,1.4,'C#5')]:brass(m(x),t,d,vel=0.45,a=0.12,bright=0.6)
choir(D('E4 A4 C#5'),36.62,1.5,vel=0.35,a=0.5)
roll(m('A2'),36.7,38.25,0.15,0.9);cym(38.3,swell=2.2,vel=1.0)
# ===== F 38.3-44.4 タイトル（全合奏）=====
cF=[('D2 A2 D3 F#3 A3 D4 F#4',38.3,1.1),('G2 D3 G3 B3 D4 G4',39.4,1.1),('A2 E3 A3 C#4 E4 A4',40.5,1.1),('D2 A2 D3 F#3 A3 D4 F#4 A4',41.6,2.3)]
for ch,t,d in cF:strings(D(ch),t,d,vel=0.85,a=0.08,r=1.6 if d>2 else 0.4);choir(D(ch)[3:],t,d,vel=0.5,a=0.15,r=1.6 if d>2 else 0.4)
for ch,t,d in cF:timp(D(ch)[0]+12,t,vel=1.0);boom(t,0.8)
cym(38.3,1.0,dec=3.5);cym(41.6,0.9,dec=4)
for t,d,x in [(38.3,0.55,'D5'),(38.85,0.55,'F#5'),(39.4,1.1,'A5'),(40.5,0.55,'G5'),(41.05,0.55,'E5'),(41.6,2.3,'F#5')]:
  brass(m(x),t,d,vel=0.9,r=1.2 if d>2 else 0.4);brass(m(x)-12,t,d,vel=0.7,pan=-0.25,r=1.2 if d>2 else 0.4)
for t,x in [(41.6,'A4'),(41.6,'D4')]:brass(m(x),t,2.3,vel=0.55,pan=0.4,r=1.2)
roll(m('D2'),40.9,41.6,0.3,0.9)
# ===== ミックス =====
gain={'str':1.0,'brs':0.95,'cho':0.55,'perc':0.9,'harp':0.8,'wind':0.8}
dry=sum(bus[k]*g for k,g in gain.items())
n=int(2.8*SR);t=np.arange(n)/SR
ir=np.stack([lp(rng.normal(0,1,n),6000)*np.exp(-t/0.55) for _ in range(2)]);ir[:,:int(0.02*SR)]=0;ir/=np.abs(ir).sum(1,keepdims=True)**0.5*30
send=dry-bus['perc']*gain['perc']*0.5
wet=np.stack([fftconvolve(send[c],ir[c])[:N] for c in range(2)])
mix=dry+wet*0.55
mix=sosfilt(butter(2,45,'high',fs=SR,output='sos'),mix)
# 低域を少し抑える
low=lp(mix,140);mix=mix-low*0.35
# ゆるいコンプレッサー（RMS 0.3秒）
lvl=np.sqrt(np.convolve((mix**2).mean(0),np.ones(int(0.3*SR))/int(0.3*SR),'same'))+1e-6
ref=np.percentile(lvl,90);g=np.minimum(1,(lvl/ref)**-0.45)*np.clip((lvl/ref)**0.0,0,1)
g=np.where(lvl<ref*0.25,(ref*0.25/lvl)**0.35,g);g=np.minimum(g,2.5)
mix=mix*g
fade=np.ones(N);fs=int(43.6*SR);fade[fs:]=np.linspace(1,0,N-fs)**1.5
fi=int(0.05*SR);fade[:fi]=np.linspace(0,1,fi)
mix*=fade
mix=np.tanh(mix/np.abs(mix).max()*1.6)/np.tanh(1.6)*0.89
import wave
d=(np.clip(mix.T,-1,1)*32767).astype('<i2')
w=wave.open('/tmp/mus/bgm.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(d.tobytes());w.close()
print('ok',mix.shape, 20*np.log10(np.sqrt((mix**2).mean())))
