"""151体目（R5・こおり・記憶の友だち）の3Dモデルを作る。
体は「なめらかにつながる形（距離関数）」から面を起こし、法線は形そのものから計算、色は頂点ごとに塗る。
使い方: python3 tools/make_r5.py 出力.glb   （numpy / scikit-image / fast-simplification が必要）"""
import sys,json,struct,math
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification as fs
A=lambda *a:np.array(a,float)
def s2l(c):c=np.asarray(c,float);return np.where(c<=0.04045,c/12.92,((c+0.055)/1.055)**2.4)
def hx(h):return s2l([int(h[i:i+2],16)/255 for i in (1,3,5)])
def nrm(v):return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
def sst(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def mix(a,b,t):t=np.asarray(t)[...,None];return a*(1-t)+b*t
# ---- 色 ----
PEARL=hx('#cdd9f3');ICE=hx('#9cc4f0');SKY=hx('#639fe6');AZURE=hx('#3164c4');INDIGO=hx('#27348f');NIGHT=hx('#171c52')
ROSE=hx('#e87fb8');LILAC=hx('#9a7be6');CYAN=hx('#56cdf5');WHITE=hx('#ffffff');BLUSH=hx('#ee94c0')
# ---- 曲線 ----
def spline(P,n):
  P=np.asarray(P,float);m=len(P);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);out=[]
  for u in np.linspace(0,m-1,n):
    i=min(int(u),m-2);t=u-i;a,b,c,d=Q[i],Q[i+1],Q[i+2],Q[i+3]
    out.append(0.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
  return np.array(out)
def frames(C,ref):
  """曲線にそった向き：T（進む向き）・N（refに近い横向き）・B"""
  T=nrm(np.gradient(C,axis=0));B=nrm(np.cross(T,np.broadcast_to(ref,T.shape)));N=np.cross(B,T);return T,N,B
# ---- 距離関数 ----
def smin(a,b,k):h=np.clip(0.5+0.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def ell(c,r,rot=None):
  c=A(*c);r=A(*r)
  def f(p):
    q=p-c
    if rot is not None:q=q@rot
    k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-9)
  return f
def chain(P,n=14,sc=(1,1,1)):
  """[x,y,z,半径] の列をなめらかにつないだ管"""
  C=spline(P,n);sc=A(*sc)
  def f(p):
    d=np.full(p.shape[:-1],1e9)
    for a,b in zip(C[:-1],C[1:]):
      ab=(b-a)[:3]*sc;q=(p-a[:3])*sc;t=np.clip((q@ab)/max(ab@ab,1e-12),0,1);d=np.minimum(d,np.linalg.norm(q-t[...,None]*ab,axis=-1)-(a[3]+(b[3]-a[3])*t))
    return d
  return f
def surf(f,lo,hi,h,target,col,adapt=5):
  lo=A(*lo);hi=A(*hi);n=np.ceil((hi-lo)/h).astype(int)+1;ax=[lo[i]+h*np.arange(n[i]) for i in range(3)]
  G=np.stack(np.meshgrid(*ax,indexing='ij'),-1);D=np.concatenate([f(s) for s in np.array_split(G,max(1,n[0]//12))],0)
  V,F,_,_=marching_cubes(D,0,spacing=(h,h,h));V=V+lo
  if len(F)>target:V,F=fs.simplify(V.astype(np.float32),F.astype(np.int32),target_count=target,agg=adapt);V=V.astype(float)
  def grad(p,e=0.0016):
    return np.stack([f(p+A(*(e*(i==k) for k in range(3))))-f(p-A(*(e*(i==k) for k in range(3)))) for i in range(3)],-1)/(2*e)
  for _ in range(3):g=grad(V);V=V-(f(V)/np.maximum((g*g).sum(-1),0.2))[:,None]*g
  N=nrm(grad(V,0.003));T=V[F];fn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);ok=np.linalg.norm(fn,axis=1)>1e-10;F=F[ok];fn=fn[ok]
  if (fn*N[F].mean(1)).sum()<0:F=F[:,::-1]
  return V,N,F,col(V,N)
# ---- 部品の置き場 ----
MATS={};NODES={}
def mat(name,rough=0.4,metal=0.0,em=None,alpha=None,double=False):
  m={'name':name,'pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1 if alpha is None else alpha],'metallicFactor':metal,'roughnessFactor':rough}}
  if em is not None:m['emissiveFactor']=[float(min(1,x)) for x in em]
  if alpha is not None:m['alphaMode']='BLEND'
  if double:m['doubleSided']=True
  MATS[name]=m;return name
def node(name,parent,origin):NODES[name]={'p':parent,'o':A(*origin),'g':{}}
def put(nd,mt,*meshes):
  for V,N,F,C in meshes:NODES[nd]['g'].setdefault(mt,[]).append((np.asarray(V,float),np.asarray(N,float),np.asarray(F,int),np.broadcast_to(C,np.shape(V)).astype(float)))
# ---- 小物の形 ----
def flat(V,F,C):
  V=np.asarray(V,float);F=np.asarray(F);T=V[F].reshape(-1,3);n=nrm(np.cross(T[1::3]-T[0::3],T[2::3]-T[0::3]));C=np.broadcast_to(C,V.shape)[F].reshape(-1,3);return T,np.repeat(n,3,0),np.arange(len(T)).reshape(-1,3),C
def basis(d,up=(0,1,0)):
  d=nrm(A(*d));u=A(*up);u=A(1,0,0) if abs(d@u)>0.97 else u;x=nrm(np.cross(u,d));y=np.cross(d,x);return x,y,d
def crystal(base,d,L,w,c0,c1,k=6,belt=0.3,flatten=1.0,up=(0,1,0),tw=0.0,c2=None):
  """両とがりの結晶：base から d の向きへ長さL。belt＝いちばん太い所の位置"""
  x,y,z=basis(d,up);b=A(*base);a=np.arange(k)*2*np.pi/k+tw;ring=lambda t,r:np.array([b+z*L*t+(x*np.cos(q)+y*np.sin(q)*flatten)*r for q in a])
  V=np.vstack([[b],ring(belt*0.55,w*0.72),ring(belt,w),ring(0.72,w*0.62),[b+z*L]]);C=np.vstack([[c0],[mix(c0,c1,0.2)]*k,[mix(c0,c1,0.45)]*k,[mix(c0,c1,0.8) if c2 is None else c2]*k,[c1]]);F=[]
  o=[1,1+k,1+2*k];e=1+3*k
  for i in range(k):
    j=(i+1)%k;F.append([0,o[0]+j,o[0]+i])
    for p,q in ((o[0],o[1]),(o[1],o[2])):F+= [[p+i,p+j,q+j],[p+i,q+j,q+i]]
    F.append([o[2]+i,o[2]+j,e])
  return flat(V,F,C)
def tube(C,R,col,k=8,ref=(0,0,1),sq=1.0,cap=True):
  """曲線にそった管（なめらか）。R・col は点ごと"""
  C=np.asarray(C,float);n=len(C);T,N,B=frames(C,A(*ref));R=np.broadcast_to(R,(n,));col=np.broadcast_to(col,(n,3));a=np.arange(k)*2*np.pi/k
  dr=np.gradient(R)/np.maximum(np.linalg.norm(np.gradient(C,axis=0),axis=1),1e-9)
  o=N[:,None]*np.cos(a)[None,:,None]+B[:,None]*np.sin(a)[None,:,None]*sq;V=C[:,None]+o*R[:,None,None];Nn=nrm(N[:,None]*np.cos(a)[None,:,None]*sq+B[:,None]*np.sin(a)[None,:,None]-T[:,None]*dr[:,None,None]*0.8)
  Vv=V.reshape(-1,3);Nv=Nn.reshape(-1,3);Cv=np.repeat(col,k,0);F=[]
  for i in range(n-1):
    for q in range(k):r=(q+1)%k;a0,a1,b0,b1=i*k+q,i*k+r,(i+1)*k+q,(i+1)*k+r;F+=[[a0,a1,b1],[a0,b1,b0]]
  if cap:
    for i,s in ((0,-1),(n-1,1)):
      Vv=np.vstack([Vv,C[i]+T[i]*s*R[i]*0.6]);Nv=np.vstack([Nv,T[i]*s]);Cv=np.vstack([Cv,col[i]]);c=len(Vv)-1
      for q in range(k):r=(q+1)%k;F.append([c,i*k+r,i*k+q] if s<0 else [c,i*k+q,i*k+r])
  F=np.array(F);fn=np.cross(Vv[F[:,1]]-Vv[F[:,0]],Vv[F[:,2]]-Vv[F[:,0]]);w=(fn*Nv[F].mean(1)).sum(1)<0;F[w]=F[w][:,::-1];return Vv,Nv,F,Cv
def sheet(P,col):
  """格子 P[u,v,3] の膜"""
  a,b=P.shape[:2];du=np.gradient(P,axis=0);dv=np.gradient(P,axis=1);N=nrm(np.cross(du,dv)).reshape(-1,3);F=[]
  for i in range(a-1):
    for j in range(b-1):p=i*b+j;F+=[[p,p+b,p+b+1],[p,p+b+1,p+1]]
  return P.reshape(-1,3),N,np.array(F),col.reshape(-1,3)
def ball(c,r,col,a=12,b=8,sc=(1,1,1),R=None):
  th=np.linspace(0,np.pi,b+1);ph=np.arange(a+1)*2*np.pi/a;S=np.stack([np.sin(th)[:,None]*np.cos(ph),np.cos(th)[:,None]*np.ones_like(ph),np.sin(th)[:,None]*np.sin(ph)],-1)
  s=A(*sc)*r;V=(S*s).reshape(-1,3);N=nrm((S/s).reshape(-1,3));F=[]
  for i in range(b):
    for j in range(a):
      p=i*(a+1)+j;q=p+a+1
      if i>0:F.append([p,p+1,q+1])
      if i<b-1:F.append([p,q+1,q])
  if R is not None:V=V@R.T;N=N@R.T
  C=col(V,N) if callable(col) else col;return V+A(*c),N,np.array(F),C
def gemdrop(c,s,col):
  Y=np.array([-1.0,-0.8,-0.35,0.15,0.7,1.25,1.7])*s;R=np.array([0.12,0.55,0.82,0.72,0.42,0.16,0.03])*s;return tube(np.column_stack([0*Y,Y,0*Y])+c,R,np.array([mix(col,WHITE,t) for t in np.linspace(0.1,0.7,7)]),9)
def mir(m):V,N,F,C=m;s=A(-1,1,1);return V*s,N*s,F[:,::-1],C
# ================================================================ 組み立て
mat('Skin',0.36);mat('Gloss',0.12);mat('Ice',0.14,0.05,em=A(0.012,0.035,0.06));mat('Aurora',0.42);mat('Glow',0.2,em=A(0.05,0.42,0.72));mat('Eye',0.10);mat('EyeLight',0.1,em=A(0.9,0.9,0.9))
mat('Shell',0.05,0.0,em=A(0.0,0.04,0.10),alpha=0.30);mat('Ember',0.6,em=A(1,0.13,0.0));mat('EmberMid',0.6,em=A(1,0.34,0.01));mat('EmberCore',0.6,em=A(1,0.85,0.40));mat('Wool',0.92,double=True);mat('Veil',0.26,em=A(0.008,0.02,0.05),alpha=0.80,double=True);mat('Line',0.5)
HD=A(0,1.10,0.09)
node('Body',None,(0,0.66,0.0));node('Head',None,HD);node('Tail',None,(0,0.40,-0.14))
for s,x in (('.L',-1),('.R',1)):
  node('Arm'+s,None,(x*0.135,0.905,0.10));node('Leg'+s,None,(x*0.12,0.45,-0.05))
  for k,o in (('Upper',(0.17,0.30,-0.03)),('Mid',(0.235,0.19,-0.04)),('Lower',(0.225,0.075,-0.03))):node(k+'Frill'+s,'Head',HD+A(x*o[0],o[1],o[2]))
  node('Eye'+s,'Head',HD+A(x*0.178,0.15,0.235));node('EyeHighlight'+s,'Head',HD+A(x*0.178,0.17,0.26))
node('Emblem','Head',HD+A(0,0.30,0.18));node('Memory','Body',(0,0.80,0.295));node('Keepsake','Body',(0,1.0,0.09));node('ScarfPendant','Body',(0.11,1.0,-0.02))
# ---- 頭 ----
EC=A(0.178,0.150,0.205);EN=nrm(A(0.50,0.10,0.86))
_h=[ell((0,0.160,0.03),(0.272,0.192,0.232)),ell((0,0.085,0.145),(0.235,0.118,0.165)),ell((0.15,0.075,0.10),(0.13,0.10,0.13)),ell((-0.15,0.075,0.10),(0.13,0.10,0.13)),chain([[0,-0.08,-0.045,0.105],[0,0.02,-0.03,0.118],[0,0.10,-0.01,0.14]],6)]
_soc=[ell(EC*A(x,1,1)+nrm(EN*A(x,1,1))*0.032,(0.078,0.094,0.040),np.stack(basis(EN*A(x,1,1)),1)) for x in (1,-1)]
def head0(p):
  d=smin(_h[0](p),_h[1](p),0.10);d=smin(d,smin(_h[2](p),_h[3](p),0.02),0.07);d=smin(d,_h[4](p),0.08)
  for s in _soc:d=smax(d,-s(p),0.022)
  return d
def zfront(x,y):
  z=np.full_like(x,0.5)
  for _ in range(60):z=z-head0(np.stack([x,y,z],-1))*0.8
  return z
mx=np.linspace(-0.150,0.150,25);my=0.058+0.030*(np.abs(mx)/0.150)**2.2-0.004*np.cos(mx/0.150*np.pi*1.0)*0+0.006*np.exp(-(mx/0.03)**2);mz=zfront(mx,my);MC=np.stack([mx,my,mz],-1)
_mo=chain(np.column_stack([MC,0.0065*(1-(np.abs(mx)/0.17)**4)]),25)
def headf(p):return smax(head0(p),-_mo(p),0.012)
def headc(V,N):
  y=V[:,1];z=V[:,2];back=sst(0.10,-0.20,z);top=sst(0.20,0.37,y);c=mix(PEARL,ICE,np.clip(back*0.8+top*0.75,0,1));c=mix(c,SKY,np.clip(sst(0.12,-0.12,z)*sst(0.10,0.30,y)*0.95,0,1));c=mix(c,AZURE,np.clip(sst(-0.02,-0.22,z)*sst(0.02,0.25,y)*0.75,0,1));vv=np.abs(V[:,0])-0.018-0.16*sst(0.17,0.36,y);c=mix(c,SKY,0.85*sst(0.03,-0.03,vv)*sst(0.205,0.275,y)*sst(-0.1,0.05,z));c=mix(c,AZURE,0.75*np.exp(-(np.linalg.norm((V-A(0,0.305,0.17))/A(1,1,1.4),axis=1)/0.070)**2))
  for x in (-1,1):d=np.linalg.norm((V-A(x*0.222,0.055,0.185))/A(1,0.62,1),axis=1);c=mix(c,BLUSH,0.9*np.exp(-(d/0.056)**2))
  d=_mo(V);return mix(c,hx('#6a4a86'),0.85*sst(0.004,-0.004,d))
H=surf(headf,(-0.36,-0.22,-0.30),(0.36,0.42,0.38),0.0085,3000,headc);put('Head','Skin',H)
# 口の線
put('Head','Line',tube(np.column_stack([mx,my,mz-0.0015]),0.0042*(1-(np.abs(mx)/0.158)**6),hx('#5b3d78'),6))
# 鼻のあな
for x in (-1,1):
  nx,ny=x*0.026,0.108;z=float(zfront(A(nx),A(ny))[0]);put('Head','Line',ball((nx,ny,z-0.0015),0.0062,hx('#8d78b8'),8,5,(1.2,0.7,0.6)))
# ---- 目：色を細かく塗った ドーム ----
def eye(x):
  n=nrm(EN*A(x,1,1));bx,by,bz=basis(n);c=EC*A(x,1,1)+n*0.006;R,K=15,32;rr=np.linspace(0,1,R+1);an=np.arange(K)*2*np.pi/K;V=[];C=[];N=[]
  W,HH,DD=0.069,0.085,0.034
  for r in rr:
    for q in an:
      u,v=r*math.cos(q),r*math.sin(q);h=math.sqrt(max(0,1-r*r));V.append(c+bx*u*W+by*v*HH+bz*h*DD);N.append(nrm(bx*u/W+by*v/HH+bz*h/DD))
      ir=min(1,r/0.90);t=sst(0.75,-0.85,v);col=mix(mix(hx('#1c1c5e'),hx('#4a5fd6'),min(1,t*1.6)),hx('#4fc4ee'),sst(0.40,1.0,t))       # 上は藍、下は水色
      col=mix(col,hx('#c89af0'),0.5*sst(0.70,1.0,t)*sst(0.35,0.8,ir));ray=0.5+0.5*math.cos(q*20);col=col*(1+0.10*ray*sst(0.4,0.7,ir))
      pr=math.hypot(u/0.40,(v-0.03)/0.47);col=mix(col,hx('#0b0a26'),sst(1.10,0.92,pr));col=mix(col,hx('#120f36'),sst(0.86,0.95,r));C.append(col)
  F=[]
  for i in range(R):
    for j in range(K):k=(j+1)%K;a,b,d,e=i*K+j,i*K+k,(i+1)*K+j,(i+1)*K+k;F+=([[a,d,e]] if i==0 else [[a,d,e],[a,e,b]])
  V=np.array(V);N=np.array(N);F=np.array(F);w=(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])*N[F].mean(1)).sum(1)<0;F[w]=F[w][:,::-1]
  def on(u,v,l=0.002):h=math.sqrt(max(0,1-u*u-v*v));return c+bx*u*W+by*v*HH+bz*(h*DD+l),nrm(bx*u/W+by*v/HH+bz*h/DD)
  return (V,N,F,np.array(C)),on,(bx,by,bz)
for s,x in (('.L',-1),('.R',1)):
  E,on,(bx,by,bz)=eye(x);put('Eye'+s,'Eye',E)
  for (u,v,r) in ((-0.30,0.40,0.0185),(0.34,-0.36,0.0088)):
    p,n=on(u,v,0.0004);R=np.stack(basis(n),1);put('EyeHighlight'+s,'EyeLight',ball(p,r,WHITE,16,5,(1,1.12,0.28),R))
  # まぶた：外側へ やさしく下がる。まつげの線を1本
  L=[];q=np.linspace(math.radians(168),math.radians(12),19) if x>0 else np.linspace(math.radians(12),math.radians(168),19)
  for a in q:
    out=math.cos(a)*x;u,v=math.cos(a)*1.0,math.sin(a)*(0.97 if out<0 else 0.97-0.10*out);k=1/max(1,math.hypot(u,v)/1.0);p=EC*A(x,1,1)+nrm(EN*A(x,1,1))*0.010+bx*u*k*0.070+by*v*k*0.086;L.append(p)
  L=np.array(L);th=np.sin(np.linspace(0.12,math.pi-0.12,19));put('Eye'+s,'Eye',tube(L,0.0030+0.0062*th,hx('#1b1a4a'),6))
  o=L[0] if x>0 and L[0][0]>L[-1][0] else L[-1];o=max((L[0],L[-1]),key=lambda p:p[0]*x);put('Eye'+s,'Eye',tube(np.array([o,o+A(x*0.014,0.004,-0.012),o+A(x*0.026,0.014,-0.026)]),A(0.0062,0.0042,0.001),hx('#1b1a4a'),6))
# 凍った涙（ずっと待っていた しるし）
for s,x in (('.L',-1),('.R',1)):
  tx,ty=x*0.192,0.044;tz=float(zfront(A(tx),A(ty))[0]);put('Head','Glow',gemdrop(A(tx,ty,tz+0.004),0.017,CYAN))
# ---- 額：雪の結晶の紋 ----
ec=A(0,0.300,0);ez=float(zfront(A(0.0),A(0.300))[0]);en=nrm(np.array([0,head0(A(0,0.303,ez))-head0(A(0,0.297,ez)),head0(A(0,0.300,ez+.003))-head0(A(0,0.300,ez-.003))]));ux,uy,uz=basis(en);ec=A(0,0.300,ez)
def onhead(u,v):
  p=ec+ux*u+uy*v+uz*0.03
  for _ in range(20):p=p-uz*head0(p)
  return p
for i in range(6):
  a=math.pi/2+i*math.pi/3;L=0.064 if i in(0,3) else 0.050;p=onhead(math.cos(a)*0.014,math.sin(a)*0.014);q=onhead(math.cos(a)*L,math.sin(a)*L);put('Emblem','Glow',crystal(p,q-p,np.linalg.norm(q-p),0.0085,WHITE,CYAN,4,0.45,1.0,up=uz))
  for g in (-1,1):
    b=a+g*0.95;p=onhead(math.cos(a)*L*0.55,math.sin(a)*L*0.55);q=onhead(math.cos(a)*L*0.55+math.cos(b)*0.016,math.sin(a)*L*0.55+math.sin(b)*0.016);put('Emblem','Glow',crystal(p,q-p,np.linalg.norm(q-p),0.0050,WHITE,CYAN,4,0.45,1.0,up=uz))
R=np.stack([ux,uy,uz],1);put('Emblem','Glow',ball(ec,0.0125,WHITE,10,6,(1,1,0.55),R))
# ---- えら：やわらかい枝＋氷の結晶 ----
GILL={'Upper':[(0.150,0.285,-0.04),(0.235,0.400,-0.10),(0.345,0.505,-0.17),(0.420,0.640,-0.19),(0.425,0.765,-0.15)],
      'Mid':[(0.215,0.185,-0.05),(0.335,0.235,-0.11),(0.465,0.275,-0.18),(0.590,0.350,-0.20),(0.670,0.460,-0.17)],
      'Lower':[(0.200,0.070,-0.04),(0.310,0.045,-0.11),(0.425,0.025,-0.17),(0.530,0.060,-0.20),(0.605,0.135,-0.18)]}
for nm,P in GILL.items():
  n=22;C=spline(P,n);u=np.linspace(0,1,n);Rr=0.040*(1-u)**0.75+0.007;cl=np.array([mix(mix(ICE,ROSE,sst(0.0,0.16,t)),mix(LILAC,SKY,sst(0.55,1,t)),sst(0.28,0.72,t)) for t in u]);g=[]
  T,N,B=frames(C,A(0.25,0,1));T0=tube(C,Rr,cl,8,ref=(0.25,0,1),sq=0.85);g.append(('Aurora',T0))
  K={'Upper':8,'Mid':8,'Lower':7}[nm]
  for i in range(K):
    t=0.17+0.78*i/(K-1);j=t*(n-1);a=int(j);f=j-a;a2=min(n-1,a+1);p=C[a]*(1-f)+C[a2]*f;tt=nrm(T[a]);bb=nrm(B[a]);nn=nrm(N[a]);r=np.interp(t,u,Rr);L=(0.215 if i%2==0 else 0.150)*(math.sin(math.pi*min(1,0.16+0.70*t))**0.8)*(1.0 if nm!='Lower' else 0.86)
    for sd in (-1,1):
      d=nrm(tt*0.95+bb*sd*0.80+nn*(0.16 if i%2 else -0.16));c0=mix(LILAC,SKY,t);g.append(('Ice',crystal(p+bb*sd*r*0.45,d,L*(1.0 if sd>0 else 0.88),0.0235*(1-0.30*t),mix(AZURE,LILAC,0.45),mix(CYAN,WHITE,0.35),5,0.40,0.55,up=nn)))
  g.append(('Glow',crystal(C[-2],T[-1],0.105,0.017,SKY,WHITE,6,0.34)))
  for sd,s in ((1,'.R'),(-1,'.L')):
    for mt,m in g:
      m=(m[0]+HD,m[1],m[2],m[3]);put(nm+'Frill'+s,mt,m if sd>0 else mir(m))
for m in ():pass
# ---- 体 ----
BP=[[0,1.10,0.045,0.096],[0,1.00,0.070,0.112],[0,0.87,0.095,0.148],[0,0.73,0.080,0.160],[0,0.59,0.030,0.153],[0,0.46,-0.055,0.137],[0,0.355,-0.170,0.118]]
_b=[chain(BP,24),ell((0,0.835,0.140),(0.130,0.115,0.110)),ell((0.13,0.90,0.085),(0.070,0.070,0.075)),ell((-0.13,0.90,0.085),(0.070,0.070,0.075)),ell((0.06,0.500,-0.030),(0.075,0.085,0.080)),ell((-0.06,0.500,-0.030),(0.075,0.085,0.080))]
def bodyf(p):
  d=smin(_b[0](p),_b[1](p),0.07)
  for g in _b[2:]:d=smin(d,g(p),0.06)
  return d
BC=spline(BP,60)
def backness(V,C):
  """背中側ほど1：体の芯から見て後ろ向きの度合い"""
  i=np.argmin(((V[:,None]-C[None,:,:3])**2).sum(-1),1);T=nrm(np.gradient(C[:,:3],axis=0));b=nrm(np.cross(T,A(1,0,0)));b=b*np.where((b@A(0,0.25,-1))<0,-1,1)[:,None];return (nrm(V-C[i,:3])*b[i]).sum(1),i/(len(C)-1)
def bodyc(V,N):
  bk,t=backness(V,BC);c=mix(PEARL,ICE,sst(-0.55,0.10,bk));c=mix(c,SKY,sst(-0.10,0.50,bk)*0.95);c=mix(c,AZURE,sst(0.25,0.85,bk)*(0.60+0.40*sst(0.2,0.9,t)));return c
put('Body','Skin',surf(bodyf,(-0.30,0.20,-0.36),(0.30,1.24,0.34),0.0095,1900,bodyc))
# 背中の氷：うなじから腰へ
def bodypt(y,z0,d):
  p=A(0,y,z0)
  for _ in range(40):p=p-d*bodyf(p)
  return p
for i,(j,L,w) in enumerate(((9,0.085,0.021),(16,0.130,0.030),(23,0.170,0.036),(30,0.165,0.036),(37,0.140,0.031),(44,0.115,0.026),(51,0.090,0.021))):
  c=BC[j,:3];T=nrm(np.gradient(BC[:,:3],axis=0))[j];b=nrm(np.cross(T,A(1,0,0)));b=b if b@A(0,0.25,-1)>0 else -b;r=BC[j,3];put('Body','Ice',crystal(c+b*(r-0.030),nrm(b+T*0.55),L+0.030,w,AZURE,mix(CYAN,WHITE,0.6),6,0.36,0.62,up=(1,0,0)))
  if 0<i<6:
    for sd in (-1,1):
      q=nrm(b*0.9+A(sd*0.42,0,0));put('Body','Ice',crystal(c+q*(r-0.026)+T*0.045,nrm(q+T*0.6),L*0.55+0.02,w*0.62,AZURE,CYAN,6,0.36,0.7,up=T))
# わき腹：星のならび（思い出の数だけ灯る点）
for sd in (-1,1):
  for i,(j,a,r) in enumerate(((13,0.95,0.0085),(18,1.10,0.0115),(23,1.02,0.0150),(28,1.12,0.0120),(33,1.02,0.0150),(38,1.10,0.0110),(43,1.00,0.0085))):
    c=BC[j,:3];T=nrm(np.gradient(BC[:,:3],axis=0))[j];b=nrm(np.cross(T,A(1,0,0)));b=b if b@A(0,0.25,-1)>0 else -b;d=nrm(b*math.cos(a+0.35)+A(sd,0,0)*math.sin(a+0.35));p=c+d*0.35
    for _ in range(50):p=p-d*bodyf(p)
    put('Body','Glow',ball(p,r,mix(CYAN,WHITE,0.4),8,4,(1,1,0.45),np.stack(basis(d),1)))
# ---- うで：胸の灯を そっと抱える ----
def limb(P,fing,n=14,k=0.022):
  fsx=[chain(P,n)]+[chain(f,6) for f in fing]
  def f(p):
    d=fsx[0](p)
    for g in fsx[1:]:d=smin(d,g(p),k)
    return d
  return f
AP=[[0.105,0.915,0.095,0.056],[0.180,0.850,0.120,0.048],[0.215,0.760,0.190,0.039],[0.180,0.705,0.285,0.033],[0.130,0.705,0.345,0.036]]
AF=[[[0.130,0.705,0.345,0.027],[0.098,0.735,0.378,0.019],[0.070,0.775,0.392,0.013]],[[0.130,0.705,0.345,0.027],[0.088,0.708,0.390,0.019],[0.050,0.724,0.408,0.013]],[[0.130,0.705,0.345,0.027],[0.088,0.680,0.386,0.019],[0.048,0.680,0.400,0.013]],[[0.135,0.705,0.345,0.027],[0.104,0.660,0.366,0.018],[0.074,0.644,0.372,0.012]]]
def limbc(ends,far):
  E=np.array(ends)
  def c(V,N):d=np.linalg.norm(V[:,None]-E[None],axis=-1).min(1);b=mix(mix(PEARL,ICE,sst(0.7,-0.1,N[:,2])),SKY,np.clip(sst(0.25,-0.8,N[:,2])*0.9,0,1));return mix(b,mix(CYAN,SKY,0.45),sst(far,0.0,d)*0.95)
  return c
af=limb(AP,AF);m=surf(af,(0.0,0.60,0.0),(0.32,1.02,0.43),0.0070,950,limbc([f[-1][:3] for f in AF],0.075))
put('Arm.R','Skin',m);put('Arm.L','Skin',mir(m))
LP=[[0.095,0.520,-0.010,0.076],[0.145,0.460,0.045,0.069],[0.176,0.385,0.080,0.049],[0.178,0.312,0.040,0.034],[0.180,0.262,0.022,0.033]]
LF=[[[0.180,0.262,0.022,0.027],[0.180+dx*0.6,0.212,0.044,0.018],[0.180+dx,0.166,0.052+dz,0.011]] for dx,dz in ((-0.062,-0.02),(-0.024,0.004),(0.018,0.004),(0.060,-0.02))]
lf=limb(LP,LF);m=surf(lf,(-0.04,0.10,-0.14),(0.32,0.62,0.20),0.0072,760,limbc([f[-1][:3] for f in LF],0.085))
put('Leg.R','Skin',m);put('Leg.L','Skin',mir(m))
# ---- しっぽ：後ろで大きく弧をえがく ----
TP=[[0,0.400,-0.115,0.124],[0,0.290,-0.270,0.108],[0.015,0.225,-0.440,0.090],[0.080,0.235,-0.620,0.072],[0.200,0.345,-0.760,0.052],[0.340,0.520,-0.820,0.042],[0.430,0.730,-0.780,0.033],[0.425,0.930,-0.690,0.024],[0.335,1.080,-0.610,0.014]]
TC=spline(TP,64);tf=chain(TP,46)
def tailc(V,N):
  i=np.argmin(((V[:,None]-TC[None,:,:3])**2).sum(-1),1);t=i/63;T,NN,BB=frames(TC[:,:3],A(1,0,0.35));up=(nrm(V-TC[i,:3])*TB[i]).sum(1);c=mix(PEARL,ICE,sst(-0.55-0.5*t,0.10-0.7*t,up));c=mix(c,SKY,sst(-0.10-0.7*t,0.50-0.9*t,up)*0.95);c=mix(c,AZURE,sst(0.25-1.1*t,0.85-1.0*t,up));return mix(c,INDIGO,sst(0.40,1.0,t)*0.9)
# 背びれの向き：根元の「上」を、曲線にそってねじれないように運ぶ（弧の内側が背びれ、外側が大きな尻びれ）
TT=nrm(np.gradient(TC[:,:3],axis=0));TB=[A(0,1,0)]
for i in range(64):
  v=TB[-1]-(TB[-1]@TT[i])*TT[i];TB.append(nrm(v))
TB=np.array(TB[1:])
put('Tail','Skin',surf(tf,(-0.16,0.12,-0.92),(0.52,1.14,0.02),0.0105,1700,tailc))
def fin(i0,i1,side,hmax,shape,rays,amp,nv=6,nu=68,lean=0.0,ph=0.0,trail=0.0):
  U=np.linspace(0,1,nu);J=i0+(i1-i0)*U;P=np.zeros((nu,nv,3));C=np.zeros((nu,nv,3))
  for a,(uu,j) in enumerate(zip(U,J)):
    k=min(62,int(j));f=j-k;c=TC[k,:3]*(1-f)+TC[k+1,:3]*f;t=nrm(TT[k]*(1-f)+TT[k+1]*f);b=nrm(TB[k]*(1-f)+TB[k+1]*f)*side;s=np.cross(t,b);r=TC[k,3]*(1-f)+TC[k+1,3]*f
    rp=uu*rays;fr=rp-math.floor(rp);H=hmax*shape(uu)*(1-0.13*math.sin(math.pi*fr)**2);ray=math.cos(rp*2*math.pi)*0.5+0.5
    for q in range(nv):
      v=q/(nv-1);wv=math.sin(uu*9+ph+v*1.7)*amp*v**1.4+ (ray-0.5)*0.008*v;P[a,q]=c+b*(r*0.55+H*v)+t*(trail*H*v**1.5)+s*(wv+lean*H*v*v)
      cc=mix(mix(AZURE,mix(SKY,LILAC,0.45),sst(0.05,0.55,v)),mix(CYAN,WHITE,0.35),sst(0.70,1.0,v));cc=mix(cc,INDIGO,0.55*(1-v)*uu);C[a,q]=np.clip(cc*(0.72+0.42*ray),0,1)
  return sheet(P,C),P
sh1=lambda t:math.sin(math.pi*min(1,0.01+t*0.93))**1.1*(0.30+0.85*t);sh2=lambda t:math.sin(math.pi*min(1,0.01+t*0.93))**1.2*(0.45+0.65*t)
f1,P1=fin(4,63,-1,0.47,sh1,17,0.050,trail=0.45);f2,P2=fin(7,63,1,0.21,sh2,14,0.026,ph=1.2,trail=0.6);put('Tail','Veil',f1,f2)
# 尾の先：ベールの房
def plume(j,d,L,wd,ph,col1):
  c=TC[j,:3];d=nrm(d);nu,nv=22,9;P=np.zeros((nu,nv,3));C=np.zeros((nu,nv,3));x=nrm(np.cross(d,A(0.5,0.1,-0.85)));y=np.cross(x,d)
  for a in range(nu):
    t=a/(nu-1);ctr=c+d*L*t+y*(math.sin(t*3.4+ph)*0.055*t)+x*(math.sin(t*2.6+ph)*0.06*t)+A(0,-0.16*t*t,0)
    for q in range(nv):
      v=q/(nv-1)*2-1;W=wd*math.sin(math.pi*min(1,0.05+0.93*t))**0.8;ry=0.5+0.5*math.cos(v*math.pi*3);P[a,q]=ctr+x*v*W+y*(0.35*W*(1-v*v)+0.012*math.sin(v*7+t*5));C[a,q]=np.clip(mix(mix(INDIGO,AZURE,sst(0,0.35,t)),mix(col1,WHITE,0.25*t),sst(0.25,0.95,t))*(0.74+0.38*ry),0,1)
  return sheet(P,C)
e=TT[63];put('Tail','Veil',plume(62,e*0.8+A(-0.55,0.35,0.30),0.46,0.080,0.0,CYAN),plume(61,e*0.5+A(-0.15,0.75,-0.10),0.50,0.085,1.4,LILAC),plume(60,e*0.6+A(-0.75,-0.10,0.10),0.38,0.066,2.6,ROSE))
for j,L in ((63,0.12),(58,0.08),(52,0.075)):put('Tail','Ice',crystal(TC[j,:3]-TT[j]*0.02,nrm(TT[j]+TB[j]*(0 if j==63 else 1.2)),L,0.018,AZURE,WHITE,6,0.36,0.75))
# ---- 胸の氷：とじこめられた 記憶の灯 ----
mc=A(0,0.800,0.325)
def gem(c,hgt,r,k,col0,col1,sc=(1,1,1)):
  a=np.arange(k)*2*np.pi/k+np.pi/k;lv=((-1,0),(-0.52,0.80),(-0.05,1.0),(0.45,0.86),(0.78,0.45),(1,0));V=[];C=[];ids=[]
  for y,q in lv:
    if q==0:V.append((0,y*hgt,0));C.append(mix(col0,col1,(y+1)/2));ids.append([len(V)-1]*k)
    else:
      ids.append(list(range(len(V),len(V)+k)));V+=[(math.cos(g)*r*q,y*hgt,math.sin(g)*r*q) for g in a];C+=[mix(col0,col1,(y+1)/2)]*k
  F=[]
  for A0,A1 in zip(ids[:-1],ids[1:]):
    for i in range(k):
      j=(i+1)%k
      if A0[i]!=A0[j]:F.append([A0[i],A1[j],A0[j]])
      if A1[i]!=A1[j]:F.append([A0[i],A1[i],A1[j]])
  return flat(np.array(V)*A(*sc)+c,F,np.array(C))
put('Memory','Shell',gem(mc,0.125,0.086,8,INDIGO,SKY,(1,1,0.9)))
fl=[(-0.055,0.004),(-0.045,0.022),(-0.022,0.034),(0.004,0.030),(0.028,0.018),(0.050,0.007),(0.064,0.001)]
def flame(c,k,s,col):
  n=len(fl);Y=np.array([f[0] for f in fl])*s;Rr=np.array([f[1] for f in fl])*s*k;C=np.column_stack([0.006*np.sin(Y*60),Y,0*Y])+c;return tube(C,Rr,col,12)
put('Memory','Ember',flame(mc+A(0,0.006,-0.012),1.25,1.25,hx('#6a1400')));put('Memory','EmberMid',flame(mc+A(0,-0.004,0.018),0.95,0.92,hx('#a04400')));put('Memory','EmberCore',flame(mc+A(0,-0.018,0.036),0.85,0.55,hx('#ffe9a8')))
for sd in (-1,1):
  for (dx,dy,L,an) in ((0.055,-0.050,0.085,-0.5),(0.064,0.000,0.090,0.10),(0.050,0.052,0.075,0.75)):put('Memory','Ice',crystal(mc+A(sd*dx*0.75,dy,-0.045),A(sd*math.cos(an),math.sin(an),0.10),L,0.016,AZURE,mix(CYAN,WHITE,0.5),6,0.36,0.7,up=(0,0,1)))
# ---- 首の赤い布（幼い日の 主人公にもらった） ----
RED=hx('#b8323c');RED2=hx('#7d1b28');RED3=hx('#d8606a')
n=32;an=np.linspace(0,2*np.pi,n);cc=A(0,1.022,0.062);nk=[]
for a in an:
  d=A(math.sin(a),0,math.cos(a));p=cc+d*0.4+A(0,-0.030*math.cos(a),0)
  for _ in range(60):p=p-d*min(0.05,float(bodyf(p)))*0.9
  nk.append(p+d*0.012)
nk=np.array(nk);nk[-1]=nk[0]
def wrap(off,r,ph,col):
  C=nk+A(0,off,0)+np.column_stack([np.zeros(n),0.007*np.sin(an*3+ph),np.zeros(n)]);k=9;a=np.arange(k)*2*np.pi/k;V=[];Cc=[]
  for i in range(n):
    d=nrm(A(math.sin(an[i]),0,math.cos(an[i])))
    for q in a:
      fo=1+0.10*math.cos(q*3+an[i]*4+ph);V.append(C[i]+(d*math.cos(q)*r*0.62+A(0,1,0)*math.sin(q)*r)*fo);Cc.append(mix(mix(RED2,RED,sst(-0.9,0.3,math.sin(q))),RED3,0.35*sst(0.3,1,math.sin(q))))
  V=np.array(V).reshape(n,k,3);V[-1]=V[0];P=np.concatenate([V,V[:,:1]],1);Cc=np.array(Cc).reshape(n,k,3);Cc=np.concatenate([Cc,Cc[:,:1]],1);m=sheet(P,Cc);N=m[1].reshape(n,k+1,3).copy();s=nrm(N[:,0]+N[:,-1]);N[:,0]=N[:,-1]=s;s=nrm(N[0]+N[-1]);N[0]=N[-1]=s;ctr=np.repeat(C[:,None],k+1,1)
  if ((P-ctr)*N).sum()<0:N=-N;return m[0],N.reshape(-1,3),m[2][:,::-1],m[3]
  return m[0],N.reshape(-1,3),m[2],m[3]
put('Keepsake','Wool',wrap(0.010,0.040,0.0,RED),wrap(-0.026,0.034,1.7,RED))
kn=nk[4]+A(0.014,-0.020,0.026);put('Keepsake','Wool',ball(kn,0.034,lambda V,N:mix(RED2,RED,sst(-0.7,0.5,N[:,1])),14,9,(0.85,1.05,0.8)))
def cloth(P0,wd,seed,holes=False):
  C=spline(P0,20);T=nrm(np.gradient(C,axis=0));nv=9;P=np.zeros((20,nv,3));Cc=np.zeros((20,nv,3))
  for i in range(20):
    t=i/19;x=nrm(np.cross(T[i],A(0.35,0.25,0.9)));y=np.cross(x,T[i]);W=wd*(0.42+0.58*sst(0,0.4,t))
    for q in range(nv):
      v=q/(nv-1)*2-1;e=0.0
      if i==19:e=0.012*(1 if q%2 else -0.6)                                       # すそは ほつれている
      P[i,q]=C[i]+x*v*W+y*(0.010*math.sin(v*5+t*6+seed)*(0.4+t))+T[i]*e;st=1 if (0.72<t<0.80 or 0.86<t<0.92) else 0;Cc[i,q]=mix(mix(RED,RED2,0.35+0.35*math.sin(v*5+t*6+seed+1.2)),hx('#e9d9c0'),0.8*st)
  return sheet(P,Cc)
s0=nk[4]+A(0.020,-0.026,0.034)
put('ScarfPendant','Wool',cloth([s0,s0+A(0.065,-0.005,0.012),s0+A(0.150,-0.020,-0.010),s0+A(0.250,-0.085,-0.060),s0+A(0.350,-0.110,-0.140),s0+A(0.430,-0.190,-0.170)],0.044,0.0),cloth([s0,s0+A(0.012,-0.050,0.030),s0+A(0.030,-0.110,0.040),s0+A(0.042,-0.180,0.052)],0.036,2.0))
NODES['ScarfPendant']['o']=s0
# ---- まわりに浮かぶ 記憶のかけら ----
for i,(c,s,r) in enumerate((((-0.56,0.62,0.22),0.090,0.3),((0.60,0.98,0.20),0.075,-0.4),((-0.50,1.02,-0.40),0.070,0.9),((-0.36,0.24,0.34),0.055,-0.8))):
  nm='Orb%d'%(i+1);node(nm,None,c);d=A(math.sin(r)*0.35,1,math.cos(r)*0.1);x,y,z=basis(d);c=A(*c);put(nm,'Shell',crystal(c-z*s,d,s*2,s*0.46,AZURE,CYAN,6,0.45,0.6,tw=r));put(nm,'EmberCore' if i==0 else 'Glow',ball(c,s*0.17,hx('#ffe2a0') if i==0 else WHITE,10,6))
# ================================================================ 書き出し
def write(dst):
  out=bytearray();views=[];accs=[];meshes=[];nodes=[{'name':'R5-memory','children':[]}];mi={k:i for i,k in enumerate(MATS)};idx={};tri=0
  def add(a,tg,mm=False):
    nonlocal out
    while len(out)%4:out+=b'\0'
    views.append({'buffer':0,'byteOffset':len(out),'byteLength':a.nbytes,'target':tg});out+=a.tobytes();c={'bufferView':len(views)-1,'componentType':5126 if a.dtype==np.float32 else 5123,'count':len(a) if a.ndim>1 else a.size,'type':'VEC3' if a.ndim>1 else 'SCALAR'}
    if mm:c['min']=a.min(0).tolist();c['max']=a.max(0).tolist()
    accs.append(c);return len(accs)-1
  for nm,nd in NODES.items():
    ps=[]
    for mt,L in nd['g'].items():
      V=np.vstack([m[0] for m in L])-nd['base'];N=np.vstack([m[1] for m in L]);C=np.vstack([m[3] for m in L]);o=np.cumsum([0]+[len(m[0]) for m in L[:-1]]);F=np.vstack([m[2]+k for m,k in zip(L,o)])
      T=V[F];ok=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1)>1e-11;F=F[ok];us,inv=np.unique(F.reshape(-1),return_inverse=True);V=V[us];N=nrm(N[us]);C=np.clip(C[us],0,1);F=inv.reshape(-1,3);assert np.isfinite(V).all() and np.isfinite(N).all() and len(V)<65535,(nm,mt)
      # 同じ頂点をまとめる
      key=np.concatenate([np.round(V*1e5),np.round(N*200),np.round(C*400)],1).astype(np.int64);_,fi,iv=np.unique(key,axis=0,return_index=True,return_inverse=True);V,N,C=V[fi],N[fi],C[fi];F=iv.reshape(-1)[F]
      tri+=len(F);ps.append({'attributes':{'POSITION':add(V.astype(np.float32),34962,True),'NORMAL':add(N.astype(np.float32),34962),'COLOR_0':add(C.astype(np.float32),34962)},'indices':add(F.reshape(-1).astype(np.uint16),34963),'material':mi[mt]})
    meshes.append({'name':nm,'primitives':ps});nodes.append({'name':nm,'mesh':len(meshes)-1,'translation':(nd['o']-(NODES[nd['p']]['o'] if nd['p'] else 0)).tolist()});idx[nm]=len(nodes)-1
  for nm,nd in NODES.items():(nodes[idx[nd['p']]] if nd['p'] else nodes[0]).setdefault('children',[]).append(idx[nm])
  while len(out)%4:out+=b'\0'
  j={'asset':{'version':'2.0','generator':'tools/make_r5.py','extras':{'smoothNormals':True,'keep':True}},'scene':0,'scenes':[{'nodes':[0]}],'nodes':nodes,'meshes':meshes,'materials':list(MATS.values()),'accessors':accs,'bufferViews':views,'buffers':[{'byteLength':len(out)}]}
  js=json.dumps(j,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4);open(dst,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(out))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(out),b'BIN\0')+bytes(out))
  for nm,nd in NODES.items():print(nm,{k:sum(len(m[2]) for m in L) for k,L in nd['g'].items()},end=' ')
  P=np.vstack([m[0]-nd['base']+nd['o'] for nd in NODES.values() for L in nd['g'].values() for m in L]);print('三角形',tri,'材質',len(MATS),'部品',len(NODES),'大きさ',np.round(P.max(0)-P.min(0),2),'下',round(P[:,1].min(),2),'KB',len(out)//1024)
# 頭の形は頭の原点を(0,0,0)として作ったので、書き出しの基準をそろえる
for nm,nd in NODES.items():
  local=nm in('Head','Emblem') or nm.startswith('Eye');nd['base']=nd['o']-HD if local else nd['o']
write(sys.argv[1] if len(sys.argv)>1 else 'R5.glb')
