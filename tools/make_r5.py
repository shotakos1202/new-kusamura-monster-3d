"""151体目（R5・こおり・記憶の友だち）「氷の精霊」の3Dモデルを作る。
夜の色の顔・光る目・雪の結晶の羽・花びらの衣。両手に 記憶の灯、首に 主人公の赤い布。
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
mat('Skin',0.40);mat('Face',0.22);mat('Hair',0.30);mat('Silk',0.38);mat('Ice',0.12,0.05,em=A(0.0,0.045,0.11));mat('Glow',0.2,em=A(0.05,0.42,0.72));mat('Eye',0.10,em=A(0.0,0.05,0.10));mat('EyeLight',0.1,em=A(0.9,0.9,0.9))
mat('Shell',0.05,0.0,em=A(0.0,0.05,0.11),alpha=0.32,double=True);mat('Ember',0.6,em=A(1,0.13,0.0));mat('EmberMid',0.6,em=A(1,0.34,0.01));mat('EmberCore',0.6,em=A(1,0.85,0.40));mat('Wool',0.92);mat('Veil',0.26,em=A(0.008,0.02,0.05),alpha=0.72,double=True)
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
fl=[(-0.055,0.004),(-0.045,0.022),(-0.022,0.034),(0.004,0.030),(0.028,0.018),(0.050,0.007),(0.064,0.001)]
def flame(c,k,s,col):
  n=len(fl);Y=np.array([f[0] for f in fl])*s;Rr=np.array([f[1] for f in fl])*s*k;C=np.column_stack([0.006*np.sin(Y*60),Y,0*Y])+c;return tube(C,Rr,col,12)
ICY=hx('#5fd0ff')
def ramp(*cs):
  def f(t):
    x=min(max(t,0),1)*(len(cs)-1);i=min(len(cs)-2,int(x));return cs[i]*(1-(x-i))+cs[i+1]*(x-i)
  return f
def lens(pts,wd,side,col,nu=16,k=10,th=0.22,cup=0.0,prof=None,edge=0.0):
  """平たい 房・花びら。厚みのある 閉じた形（影が きれいに 落ちる）。cup＝内側への そり"""
  C=spline(pts,nu);T=nrm(np.gradient(C,axis=0));prof=prof or (lambda t:math.sin(math.pi*min(1,0.10+0.895*t))**0.8);an=np.arange(k+1)*2*np.pi/k;V=np.zeros((nu,k+1,3));K=np.zeros((nu,k+1,3));ctr=np.zeros((nu,k+1,3))
  for i in range(nu):
    t=i/(nu-1);x=A(*side(t)) if callable(side) else A(*side);x=nrm(x-(x@T[i])*T[i]);y=np.cross(x,T[i]);W=wd*max(0.012,prof(t));ca,sa=np.cos(an),np.sin(an);V[i]=C[i]+np.outer(ca*W,x)+np.outer(sa*W*th+cup*W*(ca*ca),y);ctr[i]=C[i]+np.outer(ca*W*0.8,x)+np.outer(cup*W*(ca*ca),y)
    K[i]=np.clip(col(t)[None]*(1-0.16*np.cos(ca*math.pi*1.0)[:,None]*0.5)+edge*(np.abs(ca)**4)[:,None],0,1)
  m=sheet(V,K);N=m[1].reshape(nu,k+1,3);e=nrm(N[:,0]+N[:,-1]);N[:,0]=N[:,-1]=e;F=m[2]
  if ((V-ctr)*N).sum()<0:N=-N;F=F[:,::-1]
  return V.reshape(-1,3),N.reshape(-1,3),F,K.reshape(-1,3)
def join(F,k):
  def f(p):
    d=F[0](p)
    for g in F[1:]:d=smin(d,g(p),k)
    return d
  return f
def pr(m):put(m[0]+'.R',m[1],m[2]);put(m[0]+'.L',m[1],mir(m[2]))
SD=(('.L',-1),('.R',1))
node('Body',None,(0,0.62,0));node('Head',None,(0,1.12,0.01));node('Skirt','Body',(0,0.76,0));node('Memory','Body',(0,0.86,0.30));node('Keepsake','Body',(0,1.10,0));node('ScarfPendant','Body',(0.07,1.09,0.08));node('HairBack','Head',(0,1.30,-0.14))
for s,x in SD:
  node('Arm'+s,None,(x*0.095,0.985,0.0));node('Wing'+s,None,(x*0.06,1.0,-0.13));node('Eye'+s,'Head',(x*0.078,1.285,0.19));node('EyeHighlight'+s,'Head',(x*0.078,1.30,0.205));node('LockVine'+s,'Head',(x*0.12,1.42,0.12))
# ---- 体 ----
bf=join([chain([[0,1.12,.0,.056],[0,1.02,.0,.080],[0,.92,.004,.094],[0,.80,.0,.080],[0,.68,-.01,.105],[0,.54,-.03,.115],[0,.38,-.07,.075],[0,.24,-.13,.030]],22),ell((.07,.985,0),(.06,.045,.055)),ell((-.07,.985,0),(.06,.045,.055))],.05)
def bodyc(V,N):
  c=mix(PEARL,SKY,sst(.5,-.7,N[:,2])*.8);c=mix(c,LILAC,sst(.88,.74,V[:,1])*.7);return mix(c,INDIGO,sst(.72,.34,V[:,1]))
put('Body','Skin',surf(bf,(-.2,.16,-.24),(.2,1.20,.18),.010,1300,bodyc))
# 胸かざり：氷のえり
for i in range(9):
  a=(i-4)/4*2.3;d=A(math.sin(a),0,math.cos(a));put('Body','Ice',crystal(A(0,1.055,0)+d*.070,d+A(0,-.75,0),.115-.012*abs(i-4)*.5,.026,AZURE,mix(CYAN,WHITE,.4),6,.38,.45,up=d))
# ---- 頭：夜色の顔を フードが包む ----
FC=ell((0,1.290,.050),(.185,.168,.155))
def facec(V,N):
  c=mix(hx('#232a78'),hx('#0e103c'),sst(1.18,1.40,V[:,1]));return mix(c,hx('#5a3fa8'),.55*np.exp(-(np.linalg.norm((V-A(0,1.17,.18))/A(1.6,.7,1),axis=1)/.07)**2))
put('Head','Face',surf(FC,(-.21,1.1,-.12),(.21,1.5,.24),.010,1100,facec))
o=join([ell((0,1.325,-.02),(.226,.208,.202)),chain([[0,1.40,-.06,.15],[0,1.52,-.16,.088],[0,1.615,-.29,.044],[0,1.625,-.42,.020],[0,1.575,-.50,.007]],16)],.08)
i_=join([ell((0,1.268,.14),(.176,.142,.21)),ell((0,1.36,.14),(.095,.105,.21))],.06)
hood=lambda p:smax(o(p),-i_(p),.022)
def hoodc(V,N):
  c=mix(PEARL,ICE,sst(.16,-.05,V[:,2]));c=mix(c,SKY,sst(.02,-.18,V[:,2])*.85);c=mix(c,AZURE,sst(-.10,-.32,V[:,2])*.9);c=mix(c,INDIGO,sst(-.30,-.46,V[:,2])*.9);return mix(c,LILAC,.45*sst(1.24,1.12,V[:,1]))
put('Head','Skin',surf(hood,(-.27,1.08,-.55),(.27,1.70,.25),.0095,3200,hoodc))
# フードのふち：氷のつぶ
for i in range(17):
  a=-2.35+4.7*i/16;q=A(math.sin(a)*.172,1.283+math.cos(a)*(.150 if math.cos(a)<0 else .185),0);z=.0
  zz=np.linspace(.25,-.05,120);P=np.stack([np.full(120,q[0]),np.full(120,q[1]),zz],-1);v=o(P);k=np.argmax(v<0);z=zz[k] if (v<0).any() else .1;put('Head','Glow' if i%4==0 else 'Ice',ball((q[0],q[1],z+.002),.0125 if i%4==0 else .0085,mix(CYAN,WHITE,.4),8,5))
# 目：光る 大きな瞳
for s,x in SD:
  c=A(x*.074,1.283,.187);n=nrm(A(x*.34,.0,.94));bx,by,bz=basis(n);R=np.stack([bx,by,bz],1);w,h=.049,.066
  rr=np.concatenate([np.linspace(0,.36,5),np.linspace(.42,.56,4),np.linspace(.64,.84,4),np.linspace(.88,1,5)]);kn=36;V=[];N=[];K=[]
  for r_ in rr:
    for g in np.arange(kn)*2*np.pi/kn:
      u,v=r_*math.cos(g),r_*math.sin(g);z=math.sqrt(max(0,1-r_*r_));V.append(c+bx*u*w+by*v*h+bz*z*.017);N.append(nrm(bx*u/w+by*v/h+bz*z/.017))
      k=mix(hx('#7ff2ff'),hx('#2a86ea'),sst(-.55,.35,v));k=mix(k,hx('#4a46d8'),sst(.30,.95,v));k=mix(k,hx('#f3b2ee'),.75*sst(-.45,-.92,v));k=k*(1+.10*math.cos(g*18)*sst(.5,.7,r_)*sst(.95,.85,r_));k=mix(k,hx('#0c0f45'),sst(.55,.44,r_));k=mix(k,hx('#3a3fb8'),.75*sst(.36,.05,r_)*sst(.3,-.5,v/.45));K.append(mix(k,hx('#8fe0ff'),sst(.90,.97,r_)))
  F=[];m_=len(rr)
  for i in range(m_-1):
    for j in range(kn):
      q=(j+1)%kn;A0,A1,B0,B1=i*kn+j,i*kn+q,(i+1)*kn+j,(i+1)*kn+q;F+=([[A0,B0,B1]] if i==0 else [[A0,B0,B1],[A0,B1,A1]])
  V=np.array(V);N=np.array(N);F=np.array(F);fw=(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])*N[F].mean(1)).sum(1)<0;F[fw]=F[fw][:,::-1];put('Eye'+s,'Eye',(V,N,F,np.clip(np.array(K),0,1)))
  for u,v,r in ((-.28,.40,.0125),(.34,-.30,.0060)):put('EyeHighlight'+s,'EyeLight',ball(c+bx*u*w+by*v*h+bz*.0165,r,WHITE,14,5,(1,1.15,.35),R))
  p=A(x*.112,1.196,.0);zz=np.linspace(.3,0,200);z=zz[np.argmax(FC(np.stack([np.full(200,p[0]),np.full(200,p[1]),zz],-1))<0)];Y=np.array([-1,-.8,-.35,.15,.7,1.25,1.7])*.014;Rr=np.array([.12,.55,.82,.72,.42,.16,.03])*.014;put('Head','Glow',tube(np.column_stack([0*Y,Y,0*Y])+A(p[0],p[1],z+.004),Rr,mix(CYAN,WHITE,np.linspace(.1,.7,7)),9))
# 小さな口
q=np.linspace(-1,1,11);mx=q*.020;my=1.196+.007*q*q;zz=np.linspace(.3,0,300);mz=np.array([zz[np.argmax(FC(np.stack([np.full(300,a),np.full(300,b),zz],-1))<0)] for a,b in zip(mx,my)]);put('Head','Hair',tube(np.column_stack([mx,my,mz]),.0030*(1-q**6*.7),hx('#9fb2ff'),6))
# 冠
for x,b,d,L,w in ((0,(0,1.512,.075),(0,1,-.02),.36,.042),(1,(.085,1.492,.05),(.36,1,-.10),.27,.034),(1,(.150,1.445,.025),(.80,.90,-.18),.215,.029),(1,(.200,1.375,.0),(1,.42,-.25),.16,.024)):
  m=crystal(A(*b)-nrm(A(*d))*.03,d,L,w,INDIGO,ICY,6,.30,.75,c2=CYAN);put('Head','Ice',m)
  if x:put('Head','Ice',mir(m))
put('Head','Glow',crystal((0,1.415,.196),(0,1,-.45),.092,.020,CYAN,WHITE,6,.5,.7))
# 顔のわきの髪
for pts,w,c,sd in (([(.030,1.480,.135),(.120,1.415,.195),(.186,1.270,.168),(.176,1.120,.150),(.205,.965,.150),(.260,.860,.120)],.043,ramp(PEARL,PEARL,ICE,SKY,LILAC),(1,.4,-.7)),([(.085,1.470,.090),(.185,1.380,.130),(.228,1.230,.095),(.222,1.060,.080),(.268,.890,.070),(.345,.790,.03)],.040,ramp(ICE,ICE,SKY,CYAN),(.8,.3,-1)),([(.0,1.487,.142),(.055,1.452,.196),(.100,1.395,.212),(.140,1.330,.198)],.027,ramp(PEARL,ICE,ICE),(1,.8,-.4))):pr(('LockVine','Hair',lens(pts,w,sd,c,18,10,.34)))
# 後ろ髪：腰まで流れる
HC=(ramp(ICE,SKY,AZURE,INDIGO),ramp(ICE,LILAC,ROSE,PEARL),ramp(PEARL,SKY,CYAN))
for k in range(11):
  a=(k-5)/5*1.45;sx,cz=math.sin(a),math.cos(a);b=A(sx*.170,1.33-.05*abs(sx),-.055-cz*.115);L=.92+.13*math.cos(a)+(.09 if k%2 else 0);put('HairBack','Hair',lens([b,b+A(sx*.07,-.14,-.10*cz-.02),b+A(sx*.13,-.42,-.17*cz-.02),b+A(sx*.27,-.70,-.17*cz-.03),b+A(sx*.44+.03*math.sin(k*2),-L,-.27*cz-.05),b+A(sx*.60+.05*math.sin(k*2),-L+.02,-.40*cz-.08)],.062 if k%2==0 else .050,(math.cos(a),0,math.sin(a)),HC[k%3],18,8,.30))
# ---- 衣：重なる花びら ----
pp=lambda t:(.42+.58*sst(0,.45,t))*max(.02,1-sst(.58,1.0,t)**1.3)
for r,(n_,y0,L,w,c,out) in enumerate(((8,.60,.52,.118,ramp(INDIGO,AZURE,CYAN),.40),(8,.70,.50,.112,ramp(LILAC,hx('#6a5ad8'),SKY,CYAN),.33),(7,.80,.36,.098,ramp(PEARL,ICE,LILAC,ROSE),.27))):
  for i in range(n_):
    a=(i+.5*(r%2))*2*math.pi/n_;d=A(math.sin(a),0,math.cos(a));b=A(0,y0,-.015*r)+d*.070;L2=L*(1+.16*max(0,-math.cos(a)));put('Skirt','Silk',lens([b,b+d*.10+A(0,-L*.22,0),b+d*out*.55+A(0,-L2*.62,0),b+d*out*.86+A(0,-L2*.92,0),b+d*out*1.12+A(0,-L2*1.0,0)],w,(math.cos(a),0,-math.sin(a)),c,13,8,.10,cup=-.30 if r else -.22,prof=pp,edge=.10))
for i in range(6):
  a=i*2*math.pi/6+.26;d=A(math.sin(a),0,math.cos(a));put('Skirt','Ice',crystal(A(0,.80,0)+d*.088,d*.8+A(0,-1,0),.13,.022,AZURE,WHITE,6,.35,.7,c2=CYAN))
# ---- うで：ゆったりした そで、灯を そっと包む手 ----
for _ in (0,):
  C=spline([[.088,.992,.0],[.170,.905,.040],[.178,.815,.135],[.100,.800,.245]],16);pr(('Arm','Skin',tube(C,np.interp(np.linspace(0,1,16),[0,.5,1],[.042,.036,.026]),mix(PEARL,ICE,np.linspace(0,1,16)),10)))
  C2=spline([[.098,.985,.004],[.165,.910,.036],[.182,.835,.105],[.150,.800,.185]],14);R2=np.interp(np.linspace(0,1,14),[0,.35,1],[.050,.054,.088]);V,N,F,K=tube(C2,R2,mix(PEARL,mix(SKY,LILAC,.5),np.linspace(0,1,14)),14,ref=(0,1,0),sq=.72);pr(('Arm','Silk',(V,N,F,K)))
  pr(('Arm','Silk',lens([(.165,.86,.10),(.195,.74,.130),(.215,.61,.120),(.265,.47,.085)],.072,(.25,.2,1),ramp(PEARL,SKY,AZURE,CYAN),14,10,.16)))
  hf=limb_=join([ell((.078,.792,.268),(.030,.024,.034))]+[chain([[.078,.794,.275,.018],[.052+dx,.782+dy,.312,.012],[.030+dx,.800+dy,.338,.008]],6) for dx,dy in ((0,.030),(-.006,.008),(.004,-.014))],.014);pr(('Arm','Face',surf(hf,(0,.73,.20),(.13,.86,.37),.0045,620,lambda V,N:mix(hx('#3a48c0'),SKY,.8*sst(.066,.020,V[:,0])))))
# ---- 記憶の灯 ----
mc=A(0,.880,.312);put('Memory','Shell',gem(mc,.132,.082,8,AZURE,CYAN,(1,1,1)));put('Memory','Ember',flame(mc+A(0,.006,-.010),1.22,1.25,hx('#6a1400')));put('Memory','EmberMid',flame(mc+A(0,-.004,.018),.95,.92,hx('#a04400')));put('Memory','EmberCore',flame(mc+A(0,-.018,.036),.85,.55,hx('#ffe9a8')))
for i in range(6):
  a=i*math.pi/3+math.pi/6;d=A(math.cos(a),math.sin(a)*1.25,0);put('Memory','Ice',crystal(mc+d*.078-A(0,0,.03),d,.050,.0105,AZURE,WHITE,5,.4))
# ---- 背中：雪の結晶の羽 ----
for a,L,w in ((1.20,.80,.056),(.72,.98,.064),(.22,.86,.058),(-.24,.60,.046)):
  d=nrm(A(math.cos(a),math.sin(a),-.28));b=A(.075,1.00,-.150);pr(('Wing','Ice',crystal(b,d,L,w,INDIGO,ICY,6,.40,.36,up=(0,0,1),c2=CYAN)))
  for q,l in ((.36,.24),(.56,.30),(.76,.18)):
    for g in (-1,1):e=a+g*.80;pr(('Wing','Ice',crystal(b+d*L*q,(math.cos(e),math.sin(e),-.28),L*l,w*.40,mix(INDIGO,LILAC,.6),ICY,5,.4,.4,up=(0,0,1),c2=CYAN)))
  pr(('Wing','Glow',ball(b+d*L*.40+A(0,0,.018),.013,mix(CYAN,WHITE,.3),8,5)))
for (a0,l0),(a1,l1) in zip(((1.20,.80),(.72,.98),(.22,.86)),((.72,.98),(.22,.86),(-.24,.60))):  # 羽の間の うすい膜
  b=A(.075,1.0,-.158);nu,nv=11,6;Q=np.zeros((nu,nv,3));K=np.zeros((nu,nv,3))
  for i in range(nu):
    t=i/(nu-1)
    for j in range(nv):
      s=j/(nv-1);a=a0+(a1-a0)*s;l=(l0*(1-s)+l1*s)*.74*(1-.30*math.sin(math.pi*s));Q[i,j]=b+nrm(A(math.cos(a),math.sin(a),-.28))*l*(.08+.92*t);K[i,j]=ramp(INDIGO,LILAC,SKY,CYAN)(t)
  pr(('Wing','Shell',sheet(Q,K)))
# ---- 首の赤い布 ----
RED=hx('#b8323c');RED2=hx('#7d1b28');an=np.linspace(0,2*np.pi,29)
for off,rr,rx in ((.020,.030,.092),(-.014,.028,.098)):put('Keepsake','Wool',tube(np.stack([np.sin(an)*rx,1.110+off-.018*np.cos(an),np.cos(an)*rx+.002],-1),rr,mix(RED,RED2,.35+.3*np.sin(an*5)),9,ref=(0,1,0)))
put('Keepsake','Wool',ball((.068,1.088,.088),.030,lambda V,N:mix(RED2,RED,sst(-.7,.5,N[:,1])),12,8,(.9,1.05,.85)))
wl=lambda u:hx('#e9d9c0') if .72<u<.80 or .86<u<.92 else mix(RED,RED2,.3+.2*math.sin(u*9));fp=lambda t:.45+.55*sst(0,.4,t)
put('ScarfPendant','Wool',lens([(.075,1.088,.09),(.20,1.075,.125),(.34,1.00,.130),(.48,1.005,.085),(.64,.905,.055)],.040,(.15,1,.35),wl,24,8,.16,prof=fp),lens([(.072,1.080,.095),(.100,1.02,.145),(.125,.95,.165),(.150,.87,.165)],.034,(1,.2,-.3),wl,20,8,.16,prof=fp))
# ---- 記憶のかけら ----
for i,(c,s,r) in enumerate((((-.62,.50,.26),.085,.3),((.66,.62,.24),.070,-.4),((-.52,1.62,.02),.060,.9),((.44,.22,.34),.052,-.8))):
  nm='Orb%d'%(i+1);node(nm,None,c);d=nrm(A(math.sin(r)*.35,1,.1));c=A(*c);put(nm,'Shell',crystal(c-d*s,d,s*2,s*.46,AZURE,CYAN,6,.45,.6,tw=r));put(nm,'EmberCore' if i%2==0 else 'Glow',ball(c,s*.17,hx('#ffe2a0') if i%2==0 else WHITE,10,6))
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
    meshes.append({'name':nm,'primitives':ps});nodes.append({'name':nm,'mesh':len(meshes)-1,'translation':(nd['o']-(NODES[nd['p']]['o'] if nd['p'] else 0)).tolist(),**({'extras':{'painK':0.72,'painCol':0xbfefff}} if nm.startswith('Eye.') else {})});idx[nm]=len(nodes)-1
  for nm,nd in NODES.items():(nodes[idx[nd['p']]] if nd['p'] else nodes[0]).setdefault('children',[]).append(idx[nm])
  while len(out)%4:out+=b'\0'
  j={'asset':{'version':'2.0','generator':'tools/make_r5.py','extras':{'smoothNormals':True,'keep':True}},'scene':0,'scenes':[{'nodes':[0]}],'nodes':nodes,'meshes':meshes,'materials':list(MATS.values()),'accessors':accs,'bufferViews':views,'buffers':[{'byteLength':len(out)}]}
  js=json.dumps(j,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4);open(dst,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(out))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(out),b'BIN\0')+bytes(out))
  for nm,nd in NODES.items():print(nm,{k:sum(len(m[2]) for m in L) for k,L in nd['g'].items()},end=' ')
  P=np.vstack([m[0]-nd['base']+nd['o'] for nd in NODES.values() for L in nd['g'].values() for m in L]);print('三角形',tri,'材質',len(MATS),'部品',len(NODES),'大きさ',np.round(P.max(0)-P.min(0),2),'下',round(P[:,1].min(),2),'KB',len(out)//1024)
for nd in NODES.values():nd['base']=nd['o']
write(sys.argv[1] if len(sys.argv)>1 else 'R5.glb')
