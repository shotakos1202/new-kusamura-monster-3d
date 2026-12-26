"""地図の 背景（くさモンの 大地）を 描く。高さの 地図を 作り、ななめ上から 見た 絵に して、木や 岩を ちらし、線画を のせる。
使い方: python3 tools/worldmap/land.py スプライトの場所 出力.png   座標は menu.js の WMAP と 同じ 0〜100（x 右・y 下）"""
import sys,os,json,ctypes,subprocess,numpy as np,cv2
SP,OUT=sys.argv[1],sys.argv[2];Q=float(os.getenv('Q','1'))
N=int(1280*Q)*2      # 高さの 地図の 細かさ
S=N                  # 絵の 大きさ（あとで 1/2.. に 縮める）
C=0.62               # 高さ 1 が 画面で 上に ずれる 量
u=N/100.0
rng=np.random.default_rng(7)
Y,X=np.mgrid[0:N,0:N].astype(np.float32)/u
f32=np.float32
def noise(sc,seed,oct=4,g=.5):
  r=np.random.default_rng(seed);o=np.zeros((N,N),f32);a=1;t=0
  for i in range(oct):
    n=max(2,int(100/sc*2**i)+3);z=r.random((n,n)).astype(f32);o+=a*cv2.resize(z,(N,N),interpolation=cv2.INTER_CUBIC);t+=a;a*=g
  return o/t*2-1
def spline(P,closed=False,k=24):
  P=np.array(P,float);n=len(P);o=[]
  for i in range(n if closed else n-1):
    a,b,c,d=[P[(i+j)%n] if closed else P[min(max(i+j,0),n-1)] for j in(-1,0,1,2)]
    for t in np.linspace(0,1,k,endpoint=False):o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
  if not closed:o.append(P[-1])
  return np.array(o)
def poly(P,m=None,v=1):
  m=np.zeros((N,N),np.uint8) if m is None else m;cv2.fillPoly(m,[np.round(spline(P,True)*u*16).astype(np.int32)],int(v),cv2.LINE_8,4);return m
def warp(m,amp,sc,seed):
  return cv2.remap(m,((X+noise(sc,seed)*amp)*u).astype(f32),((Y+noise(sc,seed+1)*amp)*u).astype(f32),cv2.INTER_NEAREST)
def sdist(m):return cv2.distanceTransform(m,cv2.DIST_L2,5)/u
def stroke(P,w,closed=False):
  m=np.zeros((N,N),np.uint8);cv2.polylines(m,[np.round(spline(P,closed)*u*16).astype(np.int32)],closed,1,max(1,int(w*u)),cv2.LINE_8,4);return m
def sm(a,b,x):
  t=np.clip((np.asarray(x,f32)-f32(a))/f32(b-a),0,1);return t*t*(3-2*t)
def mixc(a,b,t):
  t=np.asarray(t,f32);o=np.empty(t.shape+(3,),f32)
  for e in range(3):
    A=a[...,e];B=b[...,e] if b.ndim==3 else f32(b[e]);o[...,e]=A+(B-A)*t
  return o
hexc=lambda h:np.array([(h>>16)&255,(h>>8)&255,h&255],f32)
G=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'layout.json')))
# ---- 海岸線 ----
land=np.zeros((N,N),np.uint8)
for P in G['land']:poly(P,land)
for P in G['bay']:poly(P,land,0)
land=warp(land,1.5,9,21);land=warp(land,.5,2.6,31)
isl=np.zeros((N,N),np.uint8)
for x,y,a,b in G['isles']:cv2.ellipse(isl,((x*u,y*u),(a*2*u,b*2*u),0),1,-1)
isl=warp(isl,.8,5,41);land|=isl
river=np.zeros((N,N),np.uint8)
for P,w in G['river']:river|=stroke(P,w)
for P in G['lake']:poly(P,river)
river=warp(river,.35,3,51)
land2=((land>0)&(river==0)).astype(np.uint8)
din=sdist(land2);dout=sdist(1-land2);dsea=sdist((land==0).astype(np.uint8));fresh=(river>0)&(land>0)
beach=np.zeros((N,N),f32)
for x,y,r in G['beach']:beach=np.maximum(beach,1-sm(r*.55,r,np.hypot(X-x,Y-y)))
beach=np.maximum(beach,cv2.GaussianBlur((cv2.dilate(isl,np.ones((9,9)))>0).astype(f32),(0,0),u*.4))
rv=1-sm(1.5,6.5,sdist((river==0).astype(np.uint8)));beach_r=rv
# ---- 高さ ----
n1=noise(16,1);n2=noise(5,2);n3=noise(1.6,3)
cliff=2.5*sm(0,.42,din)+.5*sm(1,8,din);dq=np.where(cv2.dilate(isl,np.ones((5,5)))>0,din*2.6,din);sand=.75*sm(-.4,1.2,dq)+1.3*sm(1.2,7.5,dq)
bk=.55*sm(0,.3,din)+2.3*sm(.8,6.5,din)
low=np.clip(beach,0,1);H=cliff*(1-low)+sand*low;H=H*(1-beach_r)+np.minimum(H,bk)*beach_r
H+=(n1*.5+n2*.18)*sm(1,5,din)
base=H.copy();rocky=np.zeros((N,N),f32);
for x,y,a,b,h,st in G['hills']:
  d=np.hypot((X-x)/a,(Y-y)/b)+n2*.13+n3*.03
  t=np.clip(1-d,0,1)*st;fl=np.floor(t);H+=np.where(d<1,(fl+sm(0,.16,t-fl))/st*h,0)*sm(.6,2,din)
def ridged(sc,seed):return 1-np.abs(noise(sc,seed,5,.55))*2
rg=ridged(7,61);rg2=ridged(3,63)
M0=np.zeros((N,N),f32)
for x,y,r,h in G['peaks']:
  d=np.hypot(X-x,(Y-y)*1.05)/r;ang=np.arctan2(Y-y,X-x);rib=np.cos(ang*7+x*3+n2*3)*.10+np.cos(ang*13+x+n2*4)*.05
  p=np.clip(1-d*(1+rib+n2*.10),0,1);M0=np.maximum(M0,h*(p**1.25)*(1+.16*(rg2-.5)*np.minimum(1,p*4)))
H+=M0*sm(0,2,din);rocky=np.maximum(rocky,sm(.45,1.5,M0))
fx,fy,fr,fh=G['fuji'];d=np.hypot(X-fx,(Y-fy)*1.05)/fr;ang=np.arctan2(Y-fy,X-fx);p=np.clip(1-d*(1+.03*np.cos(ang*11+n2*2)),0,1);F=np.minimum(fh*(p**1.5),fh*.90);H+=F*sm(0,1,din);fuji=sm(.4,1.5,F)
H=np.where(land2>0,H,0).astype(f32);HB=cv2.GaussianBlur(H,(0,0),u*.55);kb=np.clip(low*sm(.5,1.2,din)*(1-np.clip(rocky+fuji,0,1)),0,1);H=(H*(1-kb)+HB*kb).astype(f32);H[:2]=0
# ---- 色 ----
g1,g2,g3=hexc(0xb4cc5e),hexc(0x8fb648),hexc(0x6b9a3c)
col=mixc(mixc(np.broadcast_to(g1,(N,N,3)),g2,sm(-.35,.45,n1+n2*.5)),g3,sm(.15,.75,n2+n1*.4)*.55)
for x,y,r,c,a in G['tint']:
  t=(1-sm(r*.45,r,np.hypot(X-x,Y-y)+n2*2.5))*a;col=mixc(col,hexc(int(c,16)),t)
ter=noise(2.2,71);col*=(1+.05*np.round(ter*3)/3+.035*n3)[...,None]
snd=mixc(np.broadcast_to(hexc(0xf4dfac),(N,N,3)),hexc(0xe2c284),sm(.2,.9,n2+n3*.4)*.7)
sandm=np.clip(low*(1-sm(3.0,4.4,dq+n2*.9)),0,1)*(land2>0);sandm=np.maximum(sandm,(1-sm(.16,.46,din+n3*.12))*sm(.6,.9,beach_r));col=mixc(col,snd,sandm)
rk=mixc(np.broadcast_to(hexc(0xb09a7c),(N,N,3)),hexc(0x8a7560),sm(-.3,.6,n2+n3))
gy,gx=np.gradient(H,1/u);slope=np.hypot(gx,gy)
dirt=mixc(np.broadcast_to(hexc(0x9c968c),(N,N,3)),hexc(0x7a7470),sm(-.3,.6,n2+n3));mt=np.clip(rocky*sm(.5,1.3,slope+n3*.4+M0*.09),0,1);col=mixc(col,dirt,mt)
stp=sm(1.6,2.8,slope)*(1-rocky);col=mixc(col,rk,stp)
fc=mixc(np.broadcast_to(hexc(0x7f93b8),(N,N,3)),hexc(0x5a6f9c),sm(-.4,.5,np.cos(ang*17+n2*3)));col=mixc(col,fc,fuji*sm(2,4,F))
sn=np.maximum(sm(.0,.5,M0-G['snow']+n3*.9+n2*.8)*rocky,sm(0,.6,F-fh*.50+np.cos(ang*11)*.55+n3*.5)*fuji);col=mixc(col,hexc(0xf8fcff),sn)
# 道（石畳）
pm=np.zeros((N,N),np.uint8)
for P,w in G['road']:pm|=stroke([(x,y+2.7*C) for x,y in P],w)
pm=warp(pm,.16,1.6,81)&(land2>0).astype(np.uint8);dp=sdist(pm);road=pm>0
pts=[];cell=.62
for j in range(int(100/cell)):
  for i in range(int(100/cell)):pts.append(((i+.5+rng.uniform(-.34,.34)+(j%2)*.5)*cell*u,(j+.5+rng.uniform(-.34,.34))*cell*.8*u if 0 else (j+.5+rng.uniform(-.34,.34))*cell*u))
sd=np.ones((N,N),np.uint8);pi=np.clip(np.array(pts).astype(int),0,N-1);sd[pi[:,1],pi[:,0]]=0
_,lab=cv2.distanceTransformWithLabels(sd,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
e=((lab!=np.roll(lab,1,0))|(lab!=np.roll(lab,1,1))).astype(f32);e=cv2.GaussianBlur(e,(0,0),max(.8,u*.035));e=np.clip(e*2.2,0,1)
tone=(np.sin(lab*12.9898)*43758.5453)%1;pc=mixc(np.broadcast_to(hexc(0xf0e0b8),(N,N,3)),hexc(0xd8c08e),tone.astype(f32));pc=mixc(pc,hexc(0xb89c6a),e*.75)
col=np.where(road[...,None],pc,col);col=mixc(col,hexc(0x9a7e4c),np.where(road,1-sm(.05,.2,dp),0).astype(f32)*.8);edge=(1-sm(0,.45,sdist(1-pm)))*(~road)*(land2>0);col*=(1-.16*edge)[...,None]
# かげ：光は 左上から
light=np.array([-.55,-.42,.72],f32);light/=np.linalg.norm(light)
nz=1/np.sqrt(1+gx*gx+gy*gy);dif=(-gx*light[0]-gy*light[1]+light[2])*nz;shade=.60+.52*np.clip(dif,0,1)/light[2]*.9
sh=np.zeros((N,N),f32);step=.22;hh=H.copy()
for i in range(1,34):
  dx,dy=int(round(light[0]/light[2]*-1*0+(-.55/.69)*i*step*u)),int(round((-.42/.69)*i*step*u))
  q=np.roll(np.roll(H,-dy,0),-dx,1)-i*step*1.0;sh=np.maximum(sh,sm(0,.35,q-H))
sh=cv2.GaussianBlur(sh,(0,0),u*.07);ao=np.clip((cv2.GaussianBlur(H,(0,0),u*.55)-H)*.32,0,.38)
shade=(shade*(1-.36*sh)*(1-ao)).astype(f32);del ao,dif,nz,gx,gy,lab,e,tone,pc,ter,snd,rk,dirt,fc,stp,mt,beach,cliff,sand,bk,base,HB;import gc;gc.collect()
col*=shade[...,None];col=mixc(col,col*np.array([.80,.92,1.18],f32),np.clip(sh*.8,0,1))
# 海
dd=dsea+n2*.8+n1*1.2;sea=mixc(np.broadcast_to(hexc(0x7fe0d4),(N,N,3)),hexc(0x35b2c8),sm(.2,2.6,dd));sea=mixc(sea,hexc(0x1f83b4),sm(2.4,8,dd));sea=mixc(sea,hexc(0x195f98),sm(8,22,dd));sea=mixc(sea,hexc(0x14507f),sm(-.1,.7,n1)*sm(9,20,dd)*.5)
sea=mixc(sea,hexc(0x2a90b8),sm(.25,.6,noise(6,91))*sm(3,7,dd)*.35)
fr=mixc(np.broadcast_to(hexc(0x7fd4e0),(N,N,3)),hexc(0x3a9cc8),sm(.1,1.4,sdist((river>0).astype(np.uint8))));sea=np.where(fresh[...,None],fr,sea)
for d0,w,a,seed in [(.10,.17,1,101),(.72,.10,.75,102),(1.5,.07,.42,103)]:
  q=np.abs(dout-(d0+.28*(d0>.2)*noise(3,seed)))/w;k=(1-sm(.5,1.1,q))*a*(1 if d0<.2 else sm(-.28,.05,noise(2.4,seed+9)))*np.where(fresh,.4 if d0<.2 else 0,1);sea=mixc(sea,hexc(0xffffff),k.astype(f32))
wm=np.zeros((N,N),f32)
for i in range(520):
  x,y=rng.uniform(1,99),rng.uniform(1,99)
  if dsea[int(y*u),int(x*u)]<2.6:continue
  L=rng.uniform(.5,1.3);pt=np.array([[x-L,y+.10],[x-L*.4,y-.12],[x+L*.2,y+.06],[x+L,y-.08]]);cv2.polylines(wm,[np.round(spline(pt,k=8)*u*16).astype(np.int32)],False,float(rng.uniform(.25,.6)),max(1,int(.085*u)),cv2.LINE_AA,4)
sea=mixc(sea,hexc(0xbfeef6),wm*.6);cs=np.clip(cv2.GaussianBlur((land2>0).astype(f32),(0,0),u*.3),0,1);
col=np.where((land2>0)[...,None],col,sea)
del sea,fr,wm,dd,sh,shade,cs;gc.collect()
# ---- ななめ上から 見る ----
src=r'''
#include <math.h>
void draw(int N,const float*H,const float*c,const float*rock,const float*mt,float u,float C,float*o,float*dep,float*face){
 for(int x=0;x<N;x++){float py=-1e9;for(int j=0;j<N;j++){float h=H[j*N+x];float y=j-h*C*u;float y0=j?((j-1)-H[(j-1)*N+x]*C*u):y;
   if(y-y0>1.6f){/* がけ：上の へりから 下へ */int a=(int)ceilf(y0),b=(int)floorf(y);if(a<0)a=0;if(b>=N)b=N-1;float h0=H[(j-1)*N+x];for(int q=a;q<=b;q++){float t=(q-y0)/(y-y0);int k=(q*N+x);float hy=h0+(h-h0)*t,w=mt[j*N+x];for(int e=0;e<3;e++){float a1=c[((j-1)*N+x)*3+e],b1=c[(j*N+x)*3+e];float rk=rock[((int)(hy*u)%N+N)%N*N*3+x*3+e]*(1.06f-.34f*t);o[k*3+e]=(a1+(b1-a1)*t)*w+rk*(1-w);}dep[k]=j;face[k]=(y-y0)*(1-mt[j*N+x]);}}
   int a=(int)floorf(y<y0?y:y0+0.5f),b=(int)floorf(y+1.0f);if(y-y0>1.6f)a=(int)floorf(y);if(a<0)a=0;if(b>=N)b=N-1;for(int q=a;q<=b;q++){int k=q*N+x;for(int e=0;e<3;e++)o[k*3+e]=c[(j*N+x)*3+e];dep[k]=j;face[k]=0;}}}}
'''
open('/tmp/wm/r.c','w').write(src);subprocess.check_call(['gcc','-O3','-march=native','-ffast-math','-shared','-fPIC','-o','/tmp/wm/r.so','/tmp/wm/r.c','-lm'])
lib=ctypes.CDLL('/tmp/wm/r.so');FP=ctypes.POINTER(ctypes.c_float);ptr=lambda a:a.ctypes.data_as(FP)
yy=np.arange(N)[:,None]/u;str_=np.sin(yy*5.2+n2*1.6+n3*.9)*.5;vert=(noise(.9,111,3)[int(N/2)]*1.5+noise(3,112)[int(N/3)]*.6)[None,:]
rockc=mixc(np.broadcast_to(hexc(0xbf9a70),(N,N,3)),hexc(0x86624a),sm(-.55,.6,(str_*.32+vert*.9+n3*.22).astype(f32)));rockc=np.ascontiguousarray(rockc.astype(f32))
o=np.zeros((N,N,3),f32);dep=np.zeros((N,N),f32);face=np.zeros((N,N),f32);H=np.ascontiguousarray(H);col=np.ascontiguousarray(col.astype(f32))
nocl=np.ascontiguousarray(np.clip(np.maximum(np.maximum(cv2.dilate(rocky,np.ones((int(u*.9)|1,)*2))*2.5,fuji*2),np.maximum(sandm*1.5,low*0)),0,1).astype(f32))
lib.draw(N,ptr(H),ptr(col),ptr(rockc),ptr(nocl),ctypes.c_float(u),ctypes.c_float(C),ptr(o),ptr(dep),ptr(face))
del rockc,nocl,str_;gc.collect()
# 線画：がけの へり・山の りんかく
k=max(1,int(round(u*.05)));jump=np.zeros((N,N),f32)
dj=np.abs(dep-np.roll(dep,k,0)-k);jump=sm(.55*u,1.1*u,dj);fm=(face>.35*u).astype(np.uint8);fe=cv2.morphologyEx(fm,cv2.MORPH_GRADIENT,np.ones((3,3),np.uint8)).astype(f32)
ink=np.clip(np.maximum(jump*.8,cv2.GaussianBlur(fe,(0,0),max(.7,u*.03))*1.5*.75),0,1);o=mixc(o,hexc(0x4a3424),ink*.72)
# ---- 小物 ----
def spr(n):
  a=cv2.imread(f'{SP}/{n}_w.png').astype(f32)[...,::-1];b=cv2.imread(f'{SP}/{n}_b.png').astype(f32)[...,::-1];al=np.clip(1-(a-b).mean(2)/255,0,1);c=b/np.maximum(al,.02)[...,None];return np.clip(c,0,255),al
SPR={n[:-6]:spr(n[:-6]) for n in os.listdir(SP) if n.endswith('_w.png')}
SC={'pine':5.6,'tree':5.6,'palm':7,'hous':8,'ship':12,'boat':6.4,'para':4.6,'ligh':13,'spir':9}
cache={}
def scaled(n,s,tint,flip):
  key=(n,round(s,2),tint,flip)
  if key in cache:return cache[key]
  c,al=SPR[n];w=max(6,int(SC[n[:4]]*s*u));c=cv2.resize(c*al[...,None],(w,w),interpolation=cv2.INTER_AREA);al=cv2.resize(al,(w,w),interpolation=cv2.INTER_AREA)
  pd=3;c=cv2.copyMakeBorder(c,pd,pd,pd,pd,cv2.BORDER_CONSTANT);al=cv2.copyMakeBorder(al,pd,pd,pd,pd,cv2.BORDER_CONSTANT)
  if flip:c,al=c[:,::-1].copy(),al[:,::-1].copy()
  t={0:(1,1,1),1:(.84,.94,.90),2:(1.14,1.05,.86),3:(.74,.85,.86),4:(1.30,1.02,.66)}[tint]
  if n[:4] in('pine','tree','palm'):
    g=c.mean(2,keepdims=True);c=(c*.72+g*.28)*np.array([1.16,.90,.96],f32);c=c*np.array(t,f32)
  k=max(1,int(round(u*.055)));o2=cv2.dilate(al,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*k+1,2*k+1)));inkc=hexc(0x24401f if n[:4] in('pine','tree','palm') else 0x4a3020)
  ca=np.clip(o2,0,1);c=c+inkc*(ca-al)[...,None];cache[key]=(c,ca);return cache[key]
items=[]
def put(n,x,y,s,tint=0,flip=False,sh=1):items.append((y,n,x,s,tint,flip,sh))
keep=np.zeros((N,N),np.uint8)
for x,y,r in G['clear']:cv2.circle(keep,(int(x*u),int(y*u)),int(r*u),1,-1)
near=sdist(1-pm)
def ok(x,y,m=1.0):
  i,j=int(x*u),int(y*u)
  if not(0<=i<N and 0<=j<N) or land2[j,i]==0 or keep[j,i] or din[j,i]<m or near[j,i]<.75 or slope[j,i]>1.3:return False
  return True
used=[]
def far(x,y,r):
  for a,b,q in used:
    if (a-x)**2+((b-y)*1.25)**2<(r*q)**2:return False
  return True
for x,y,a,b,num,kinds,s,tn in G['woods']:
  t=0;c=0
  while c<num and t<num*14:
    t+=1;ag=rng.uniform(0,6.283);r=np.sqrt(rng.random());px,py=x+np.cos(ag)*a*r,y+np.sin(ag)*b*r
    if not ok(px,py) or sandm[int(py*u),int(px*u)]>.3:continue
    q=s*rng.uniform(.82,1.2)
    if not far(px,py,1.15*s/.5):continue
    used.append((px,py,1));kk=str(rng.choice(kinds));put(kk+str(rng.integers(0,2 if kk=='palm' else 5)),px,py,round(q,2),int(rng.choice(tn)),bool(rng.random()<.5));c+=1
for n,x,y,s in G['props']:
  if n[:4] in('ship','boat') or land2[int(y*u),int(x*u)]:put(n,x,y,s)
for y,n,x,s,tint,flip,shd in sorted(items,key=lambda q:q[0]):
  i,j=int(x*u),int(y*u);h=H[j,i];cx,cy=x*u,(y-h*C)*u;c,al=scaled(n,s,tint,flip);w=c.shape[0]
  # 足もとの かげ
  if shd and n[:4]!='ship':
    r=s*2.0*u*(1.4 if n[:4]=='hous' else 1);m=np.zeros((int(r*3),int(r*4)),f32);cv2.ellipse(m,(int(r*1.7),int(r*1.4)),(int(r*.95),int(r*.42)),12,0,360,1,-1);m=cv2.GaussianBlur(m,(0,0),max(.6,r*.12));x0,y0=int(cx-r*1.25),int(cy-r*1.2);X0,Y0=max(0,x0),max(0,y0);X1,Y1=min(N,x0+m.shape[1]),min(N,y0+m.shape[0])
    if X1>X0 and Y1>Y0:o[Y0:Y1,X0:X1]*=(1-.34*m[Y0-y0:Y1-y0,X0-x0:X1-x0])[...,None]
  foot=.86 if n[:4]!='hous' else .72
  x0,y0=int(cx-w/2),int(cy-w*foot);X0,Y0=max(0,x0),max(0,y0);X1,Y1=min(N,x0+w),min(N,y0+w)
  if X1<=X0 or Y1<=Y0:continue
  a=al[Y0-y0:Y1-y0,X0-x0:X1-x0];vis=(dep[Y0:Y1,X0:X1]<j+1.2*u);a=a*vis;o[Y0:Y1,X0:X1]=o[Y0:Y1,X0:X1]*(1-a[...,None])+c[Y0-y0:Y1-y0,X0-x0:X1-x0]*vis[...,None]
# 花・草の ひげ
def dots(x,y,r,n,cs,sz=.13):
  for i in range(n):
    a=rng.uniform(0,6.283);q=np.sqrt(rng.random())*r;px,py=x+np.cos(a)*q,y+np.sin(a)*q
    if not ok(px,py,.6):continue
    h=H[int(py*u),int(px*u)];p=(int(px*u*16),int((py-h*C)*u*16));c=hexc(cs[int(rng.integers(len(cs)))]);cv2.circle(o,p,int(sz*u*16*1.35),tuple(float(v) for v in c*.55),-1,cv2.LINE_AA,4);cv2.circle(o,p,int(sz*u*16),tuple(float(v) for v in c),-1,cv2.LINE_AA,4)
for i in range(5200):
  x,y=rng.uniform(1,99),rng.uniform(1,99);a,b=int(x*u),int(y*u)
  if not ok(x,y,.8) or sandm[b,a]>.2 or rocky[b,a]>.4 or sn[b,a]>.1:continue
  h=H[b,a];X0,Y0=x*u,(y-h*C)*u
  if abs(dep[min(N-1,max(0,int(Y0))),a]-b)>u:continue
  c=col[b,a]*(.74 if rng.random()<.7 else 1.18);L=rng.uniform(.16,.34)*u
  for q in(-1,0,1):cv2.line(o,(int(X0*16+q*.10*u*16),int(Y0*16)),(int((X0+q*.17*u)*16),int((Y0-L*(1-.25*abs(q)))*16)),tuple(float(min(255,v)) for v in c),max(1,int(.05*u)),cv2.LINE_AA,4)
for x,y,r,n,cs in G['flowers']:dots(x,y,r,n,[int(c,16) for c in cs])
o=np.clip(o,0,255).astype(np.uint8);H=dep=face=ink=jump=dj=X=Y=n1=n2=n3=dout=dsea=slope=sn=sandm=None;gc.collect()
# 油絵のように 少しだけ まとめる → 縮めて 仕上げ
o=cv2.edgePreservingFilter(o,flags=1,sigma_s=max(3,u*.22),sigma_r=.16) if Q>=1 else o
Z=int(os.getenv('Z',str(min(N,2048))));im=cv2.resize(o,(Z,Z),interpolation=cv2.INTER_AREA).astype(f32)
hsv=cv2.cvtColor((im/255).astype(f32),cv2.COLOR_RGB2HSV);hsv[...,1]=np.clip(hsv[...,1]*1.06,0,1);im=cv2.cvtColor(hsv,cv2.COLOR_HSV2RGB)*255
im=im+(im-cv2.GaussianBlur(im,(0,0),1.1))*.45
im[:3]=im[3:4];cv2.imwrite(OUT,np.clip(im,0,255).astype(np.uint8)[...,::-1])
