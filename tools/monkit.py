"""モンスターの3Dモデルを コードで作る ための 道具箱（make_r5.py の 共通部分＋追加）。使用例：tools/make_tsuno.py
体＝距離関数（ell・chain・smin）→ surf で 面に。トゲ・岩＝rock（角の立つ 面）。ツノ・つめ＝horn。目＝eye。最後に Model.write。"""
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
def mir(m):V,N,F,C=m;s=A(-1,1,1);return V*s,N*s,F[:,::-1],C
def ramp(*cs):
  def f(t):
    x=min(max(t,0),1)*(len(cs)-1);i=min(len(cs)-2,int(x));return cs[i]*(1-(x-i))+cs[i+1]*(x-i)
  return f
def join(F,k):
  def f(p):
    d=F[0](p)
    for g in F[1:]:d=smin(d,g(p),k)
    return d
  return f
def hit(f,o,d,far=2.0,n=700):
  """o から d の向きへ 外から 中へ 見て、いちばん 外がわの 表面の 点"""
  d=nrm(A(*d));t=np.linspace(far,0,n);P=A(*o)+t[:,None]*d;v=f(P);k=int(np.argmax(v<0));return P[k]
def normal(f,p,e=.002):
  return nrm(A(*[f((p+A(*(e*(i==k) for k in range(3))))[None])[0]-f((p-A(*(e*(i==k) for k in range(3))))[None])[0] for i in range(3)]))
def rock(base,d,L,w,c0,c1,seed=0,k=5,flatten=.62,up=(0,0,1),lean=.18,c2=None):
  """岩の かけらの トゲ：角の立つ、すこし ゆがんだ とがった 柱。根もとは 少し うまる"""
  g=np.random.RandomState(seed);x,y,z=basis(d,up);b=A(*base);a=np.arange(k)*2*np.pi/k+g.uniform(0,6.28);off=x*g.uniform(-lean,lean)*w*1.6+y*g.uniform(-lean,lean)*w
  def ring(t,r,j):return np.array([b+z*L*(t+g.uniform(-j,j))+off*t+(x*np.cos(q)+y*np.sin(q)*flatten)*r*g.uniform(.86,1.14) for q in a])
  V=np.vstack([ring(-.12,w*.92,0),ring(.22,w,.03),ring(.62,w*.60,.05),[b+z*L+off*1.5]]);c2=mix(c0,c1,.45) if c2 is None else c2
  C=np.vstack([[c0*.75]*k,[mix(c0,c2,.35)]*k,[c2]*k,[c1]]);F=[]
  for i in range(k):
    j=(i+1)%k
    for p in (0,k):F+=[[p+i,p+j,p+k+j],[p+i,p+k+j,p+k+i]]
    F.append([2*k+i,2*k+j,3*k])
  T=V
  Fa=np.array(F);cen=V.mean(0);fn=np.cross(T[Fa[:,1]]-T[Fa[:,0]],T[Fa[:,2]]-T[Fa[:,0]]);ax=b+z*((T[Fa].mean(1)-b)@z)[:,None];bad=(fn*(T[Fa].mean(1)-ax)).sum(1)<0;Fa[bad]=Fa[bad][:,::-1];return flat(V,Fa,C)
def horn(P,r0,r1,col,n=18,k=10,ridge=.0,rn=7,ref=(0,1,0),pw=1.0,sq=1.0):
  """曲がった ツノ・つめ。ridge＝年輪の ような 段"""
  C=spline(P,n);t=np.linspace(0,1,n);R=r0+(r1-r0)*t**pw
  if ridge:R=R*(1+ridge*np.where(t<.68,1-((t*rn)%1),0)*(1-t))
  K=np.array([col(u)*(1-(.22*((u*rn)%1<.30) if ridge and u<.68 else 0)) for u in t]);return tube(C,R,K,k,ref=ref,sq=sq)
def eye(c,n,w,h,iris,rim,pupil,slit=.24,kn=22,look=(0,0),dep=.30):
  """縦長の ひとみの 目。戻り値＝（目, ハイライトを置く 関数）"""
  bx,by,bz=basis(n);dp=min(w,h)*dep;rr=[0,.12,.24,.36,.50,.62,.70,.80,.88,1];V=[];N=[];K=[]
  for r_ in rr:
    for g in np.arange(kn)*2*np.pi/kn:
      u,v=r_*math.cos(g),r_*math.sin(g);z=math.sqrt(max(0,1-r_*r_));V.append(c+bx*u*w+by*v*h+bz*z*dp);N.append(nrm(bx*u/w+by*v/h+bz*z/dp))
      k=iris((v+1)/2)*(1.12-.35*r_);sl=((u-look[0])/slit)**2+((v-look[1])/.74)**2;k=mix(k,pupil,sst(1.25,.75,sl));K.append(mix(k,rim,sst(.74,.90,r_)))
  F=[]
  for i in range(len(rr)-1):
    for j in range(kn):
      q=(j+1)%kn;a,b,p,s=i*kn+j,i*kn+q,(i+1)*kn+j,(i+1)*kn+q;F+=([[a,p,s]] if i==0 else [[a,p,s],[a,s,b]])
  V=np.array(V);N=np.array(N);F=np.array(F);fw=(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])*N[F].mean(1)).sum(1)<0;F[fw]=F[fw][:,::-1]
  R=np.stack([bx,by,bz],1);hl=lambda u,v,r:ball(c+bx*u*w+by*v*h+bz*dp*.93,r,WHITE,8,4,(1,1.15,.35),R)
  return (V,N,F,np.clip(np.array(K),0,1)),hl,(bx,by,bz)
def plate(f,o,d,w,h,c0,c1,up=(0,0,1),ln=1.35,seed=0,k=6):
  """体の 表面に はる うろこの よろい：o から d の 向きの 表面に、低い 山の 形で のせる"""
  p=hit(f,o,d,.9,500);n=normal(f,p);x,y,_=basis(n,up);g=np.random.RandomState(seed);a=np.arange(k)*2*np.pi/k+np.pi/6;r=lambda q,z,j:np.array([p+n*z+(x*math.cos(t)+y*math.sin(t)*ln)*w*q*g.uniform(1-j,1+j) for t in a])
  V=np.vstack([r(1.0,-h*.9,.06),r(.93,h*.35,.05),r(.45,h,.10),[p+n*h*1.12+y*w*.1]]);C=np.vstack([[c0*.7]*k,[c0]*k,[mix(c0,c1,.75)]*k,[c1]]);F=[]
  for i in range(k):
    j=(i+1)%k
    for q in (0,k):F+=[[q+i,q+j,q+k+j],[q+i,q+k+j,q+k+i]]
    F.append([2*k+i,2*k+j,3*k])
  return flat(V,F,C)
class Model:
  """部品（ノード）と 材質の 入れ物"""
  def __init__(s,name,gen):s.name=name;s.gen=gen;s.M={};s.N={}
  def mat(s,name,rough=.5,metal=0.0,em=None):
    m={'name':name,'pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1],'metallicFactor':metal,'roughnessFactor':rough}}
    if em is not None:m['emissiveFactor']=[float(min(1,x)) for x in em]
    s.M[name]=m
  def node(s,name,parent,origin,**ex):s.N[name]={'p':parent,'o':A(*origin),'g':{},'ex':ex}
  def put(s,nd,mt,*ms):
    for V,N,F,C in ms:s.N[nd]['g'].setdefault(mt,[]).append((np.asarray(V,float),np.asarray(N,float),np.asarray(F,int),np.broadcast_to(C,np.shape(V)).astype(float)))
  def scale(s,names,c,k):
    """部品を まとめて 大きく・小さく（c が 中心、k は x,y,z の 倍率）。付け根の 位置も いっしょに 動く"""
    c=A(*c);k=A(*k)
    for nm in names:
      nd=s.N[nm];nd['o']=c+(nd['o']-c)*k;nd['g']={mt:[(c+(V-c)*k,nrm(N/k),F,C) for V,N,F,C in L] for mt,L in nd['g'].items()}
  def pair(s,nd,mt,*ms):
    """nd.R に そのまま、nd.L に 左右を ひっくり返して 入れる"""
    for m in ms:s.put(nd+'.R',mt,m);s.put(nd+'.L',mt,mir(m))
  def both(s,nd,mt,*ms):
    for m in ms:s.put(nd,mt,m);s.put(nd,mt,mir(m))
  def write(s,dst):
    out=bytearray();views=[];accs=[];meshes=[];nodes=[{'name':s.name,'children':[]}];mi={k:i for i,k in enumerate(s.M)};idx={};tri=0;allp=[]
    def add(a,tg,mm=False):
      while len(out)%4:out.append(0)
      views.append({'buffer':0,'byteOffset':len(out),'byteLength':a.nbytes,'target':tg});out.extend(a.tobytes());c={'bufferView':len(views)-1,'componentType':5126 if a.dtype==np.float32 else 5123,'count':len(a) if a.ndim>1 else a.size,'type':'VEC3' if a.ndim>1 else 'SCALAR'}
      if mm:c['min']=a.min(0).tolist();c['max']=a.max(0).tolist()
      accs.append(c);return len(accs)-1
    rep=[]
    for nm,nd in s.N.items():
      ps=[];nt=0
      for mt,L in nd['g'].items():
        V=np.vstack([m[0] for m in L]);allp.append(V);V=V-nd['o'];N=np.vstack([m[1] for m in L]);C=np.vstack([m[3] for m in L]);o=np.cumsum([0]+[len(m[0]) for m in L[:-1]]);F=np.vstack([m[2]+k for m,k in zip(L,o)])
        T=V[F];F=F[np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1)>1e-11];C=np.clip(C,0,1);N=nrm(N);assert np.isfinite(V).all() and np.isfinite(N).all(),(nm,mt)
        us,inv=np.unique(F.reshape(-1),return_inverse=True);V,N,C=V[us],N[us],C[us];F=inv.reshape(-1,3)
        key=np.concatenate([np.round(V*1e5),np.round(N*200),np.round(C*400)],1).astype(np.int64);_,fi,iv=np.unique(key,axis=0,return_index=True,return_inverse=True);V,N,C=V[fi],N[fi],C[fi];F=iv.reshape(-1)[F];assert len(V)<65536
        nt+=len(F);ps.append({'attributes':{'POSITION':add(V.astype(np.float32),34962,True),'NORMAL':add(N.astype(np.float32),34962),'COLOR_0':add(C.astype(np.float32),34962)},'indices':add(F.reshape(-1).astype(np.uint16),34963),'material':mi[mt]})
      n={'name':nm,'translation':(nd['o']-(s.N[nd['p']]['o'] if nd['p'] else 0)).tolist()}
      if ps:meshes.append({'name':nm,'primitives':ps});n['mesh']=len(meshes)-1
      if nd['ex']:n['extras']=nd['ex']
      nodes.append(n);idx[nm]=len(nodes)-1;tri+=nt;rep.append('%s %d'%(nm,nt))
    for nm,nd in s.N.items():(nodes[idx[nd['p']]] if nd['p'] else nodes[0]).setdefault('children',[]).append(idx[nm])
    while len(out)%4:out.append(0)
    j={'asset':{'version':'2.0','generator':s.gen,'extras':{'smoothNormals':True,'keep':True}},'scene':0,'scenes':[{'nodes':[0]}],'nodes':nodes,'meshes':meshes,'materials':list(s.M.values()),'accessors':accs,'bufferViews':views,'buffers':[{'byteLength':len(out)}]}
    js=json.dumps(j,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4);open(dst,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(out))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(out),b'BIN\0')+bytes(out))
    P=np.vstack(allp);print(s.name,'三角形',tri,'材質',len(s.M),'部品',len(s.N),'大きさ',np.round(P.max(0)-P.min(0),2),'下',round(P[:,1].min(),3),'KB',len(out)//1024,'|',' '.join(rep))
