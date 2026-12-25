"""試作の音：縦笛・水・ひびき。使い方：python3 tools/ura/sound.py 出力.wav（15秒）"""
import sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
S=48000;N=int(15*S);t=np.arange(N)/S;rg=np.random.default_rng(3);L=np.zeros(N);W=np.zeros(N)
f=lambda m:440*2**((m-69)/12)
def ss(a,b,x):k=np.clip((x-a)/(b-a),0,1);return k*k*(3-2*k)
def band(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=S,output='sos'),x)
# 縦笛
mel=[(.35,74,.85),(1.15,77,.40),(1.52,76,.38),(1.88,72,.75),(2.60,74,.42),(2.98,69,1.45),(4.55,74,.60),(5.10,77,.45),(5.52,81,1.05),(6.50,79,.45),(6.92,77,.45),(7.34,76,.45),(7.76,74,1.9)]
for a,m,d in mel:
  n=int((d+.25)*S);i=int(a*S);u=np.arange(n)/S;e=np.minimum(1,u/.07)*np.clip((d+.2-u)/.24,0,1)**1.3;vib=1+.006*np.sin(2*np.pi*5.1*u)*ss(.22,.6,u);ph=2*np.pi*np.cumsum(f(m)*vib*(1-.012*np.exp(-u/.03)))/S
  w=np.sin(ph)+.24*np.sin(2*ph)+.13*np.sin(3*ph)+.04*np.sin(4*ph);br=band(rg.normal(0,1,n),f(m)*.8,min(9000,f(m)*3))*.16*(1+2.5*np.exp(-u/.04));L[i:i+n]+=((w+br)*e*.17)[:N-i]
# 低いひびき・弦
for m,g in((38,.9),(45,.5),(50,.55),(57,.35),(62,.25),(65,.18)):
  for dt in(-.12,.1):W+=np.sin(2*np.pi*f(m+dt*.12)*t+dt*9)*g*.050*(.25*ss(.3,2.5,t)+.75*ss(4.0,8.5,t))
sw=np.zeros(N)
for m in(74,77,81,84):sw+=np.sin(2*np.pi*f(m)*t+.5*np.sin(2*np.pi*4.6*t+m))*.018*ss(5.4,9.2,t)*(1-ss(13.2,15,t))
W+=sw
# 水が割れる
nz=rg.normal(0,1,N);W+=sosfilt(butter(2,150,'low',fs=S,output='sos'),nz)*1.1*ss(4.4,6.0,t)*(1-ss(8.2,10.5,t));W+=band(nz,350,2600)*.085*ss(4.7,6.6,t)*(1-.70*ss(8.4,10,t))*(1-ss(13.8,15,t));W+=band(rg.normal(0,1,N),500,1500)*.010
i=int(4.68*S);u=t[:N-i];W[i:]+=np.sin(2*np.pi*(34*u+22*(1-np.exp(-u*6))/6))*np.exp(-u*1.5)*.42
# 段が ともる：上から下へ
sc=[86,84,81,79,77,74,72,69,67,65,62]
for k in range(34):
  a=9.35+4.7*(k/34)**.86;m=sc[int(k/34*len(sc))]+(12 if k%3==0 else 0);i=int(a*S);u=t[:N-i];W[i:]+=(np.sin(2*np.pi*f(m)*u)+.35*np.sin(2*np.pi*f(m)*2.76*u)*np.exp(-u*9))*np.exp(-u*3.4)*.050
# 底の灯：心臓のような音
for a in(12.7,13.75):
  for d,g in((0,.34),(.24,.24)):i=int((a+d)*S);u=t[:N-i];W[i:]+=np.sin(2*np.pi*(46*u+10*(1-np.exp(-u*20))/20))*np.exp(-u*9)*g
n=int(3.4*S);u=np.arange(n)/S;out=[]
for c in(0,1):
  ir=np.random.default_rng(10+c).normal(0,1,n)*np.exp(-u*1.7);ir=sosfilt(butter(1,5200,'low',fs=S,output='sos'),ir);ir/=np.sqrt((ir**2).sum());out.append(L*.95+W+fftconvolve(L*.62+W*.30,ir)[:N]*.95)
x=np.stack(out,1);x*=(np.minimum(1,t/.25)*(1-ss(14.3,15,t)))[:,None];x=np.tanh(x/np.abs(x).max()*1.5);x=x/np.abs(x).max()*.86;wavfile.write(sys.argv[1],S,(x*32767).astype(np.int16))
