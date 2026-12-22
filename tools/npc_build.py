"""人物モデルをコードで組み立てる部品集（主人公と同じ関節・頭身・顔）。make_kurofuku.py などから使う。
形はすべて「閉じた立体」で作り、体積の符号で面の向きをそろえる。関節×マテリアルごとに1つのメッシュにまとめる（描画を軽くするため）。
座標：足の裏 y=0、正面 +Z、.L は x マイナス、.R は x プラス。"""
import json,struct,os,math
import numpy as np
R_=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HERO=os.path.join(R_,'assets','models','hero','kusamon2-hero-motion.glb')
V=lambda *a:np.array(a,float)
def s2l(c):c=np.array(c,float)/255;return np.where(c<=0.04045,c/12.92,((c+0.055)/1.055)**2.4)
def nrm(v):v=np.asarray(v,float);return v/max(np.linalg.norm(v),1e-12)
def vol(T):return float(np.einsum('ij,ij->i',T[:,0],np.cross(T[:,1],T[:,2])).sum()/6)
def orient(T):T=np.asarray(T,float);c=T.reshape(-1,3).mean(0);return T if vol(T-c)>=0 else T[:,::-1]
def mirror(T):T=np.array(T,float);T[...,0]*=-1;return T[:,::-1]
def rot(ax,a):
  ax=nrm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+math.sin(a)*K+(1-math.cos(a))*K@K
def about(T,p,ax,a):return (np.asarray(T)-p)@rot(ax,a).T+p
# ---------- 形 ----------
def loft(rings,cap0=True,cap1=True):
  """同じ点数の輪を順につないで立体にする"""
  T=[];n=len(rings[0])
  for A,B in zip(rings[:-1],rings[1:]):
    for i in range(n):
      k=(i+1)%n;T+=[[A[i],A[k],B[k]],[A[i],B[k],B[i]]]
  if cap0:c=np.mean(rings[0],0);T+=[[c,rings[0][(i+1)%n],rings[0][i]] for i in range(n)]
  if cap1:c=np.mean(rings[-1],0);T+=[[c,rings[-1][i],rings[-1][(i+1)%n]] for i in range(n)]
  return orient(T)
def ell(cx,y,cz,rx,rz,n=12,p=2.3,off=0.5,tilt=0):
  """水平の輪（スーパー楕円）。off=0.5 で正面が平らな面になる。tilt：前ほど高く"""
  out=[]
  for i in range(n):
    a=(i+off)/n*2*math.pi;s,c=math.sin(a),math.cos(a);x=np.sign(s)*abs(s)**(2/p)*rx;z=np.sign(c)*abs(c)**(2/p)*rz
    out.append(V(cx+x,y+tilt*z,cz+z))
  return np.array(out)
def body(rows,n=12,p=2.3):
  """rows: (y,rx,rz[,cz[,cx]])"""
  return loft([ell(r[4] if len(r)>4 else 0,r[0],r[3] if len(r)>3 else 0,r[1],r[2],n,p) for r in rows])
def tube(P,rad,n=8,ref=(0,0,1),cap=True,off=0.5):
  """道すじ P に沿った管。rad：数 or (横,ref方向の太さ)"""
  P=[np.asarray(p,float) for p in P];rings=[]
  for i,p in enumerate(P):
    d=nrm(P[min(i+1,len(P)-1)]-P[max(i-1,0)]);r=np.asarray(ref[i] if np.ndim(ref)>1 else ref,float);u=r-d*np.dot(r,d)
    if np.linalg.norm(u)<1e-4:u=np.cross(d,V(1,0,0.3))
    u=nrm(u);s=nrm(np.cross(u,d));q=rad[i];a,b=(q if np.ndim(q) else (q,q))
    rings.append(np.array([p+s*math.sin(t)*a+u*math.cos(t)*b for t in [(k+off)/n*2*math.pi for k in range(n)]]))
  return loft(rings,cap,cap)
def ball(c,r,n=8,m=5):
  r=np.broadcast_to(np.asarray(r,float),3);c=np.asarray(c,float);rings=[]
  for j in range(1,m):
    t=math.pi*j/m;rings.append(np.array([c+r*V(math.sin(t)*math.sin(a),-math.cos(t),math.sin(t)*math.cos(a)) for a in [(k+0.5)/n*2*math.pi for k in range(n)]]))
  T=list(loft(rings,False,False))
  A,B=rings[0],rings[-1];lo=c-V(0,r[1],0);hi=c+V(0,r[1],0)
  T+=[[lo,A[(i+1)%n],A[i]] for i in range(n)]+[[hi,B[i],B[(i+1)%n]] for i in range(n)]
  T=np.array(T);N=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);f=np.einsum('ij,ij->i',N,T.mean(1)-c)<0;T[f]=T[f][:,::-1];return T
def box(c,size,R=None,taper=1.0,bev=0.0):
  """箱。taper：上の面の縮み、bev：角の面取り"""
  w,h,d=np.asarray(size,float)/2;c=np.asarray(c,float)
  def ring(y,k):
    x,z=w*k,d*k;b=min(bev,x*0.9,z*0.9)
    pts=[(-x+b,z),(x-b,z),(x,z-b),(x,-z+b),(x-b,-z),(-x+b,-z),(-x,-z+b),(-x,z-b)] if bev>0 else [(-x,z),(x,z),(x,-z),(-x,-z)]
    return np.array([V(a,y,e) for a,e in pts])
  rs=[ring(-h,1),ring(h,taper)] if bev<=0 else [ring(-h,1-bev/max(w,d)),ring(-h+bev,1),ring(h-bev,1+(taper-1)*0.9),ring(h,taper-bev/max(w,d))]
  T=loft(rs)
  if R is not None:T=T@np.asarray(R).T
  return T+c
def extrude(poly,o,x,y,t,ridge=0.0):
  """平らな多角形 poly（2D）を、原点 o・軸 x,y の面に置いて厚み t の板に。ridge：中央を盛り上げる（宝石のような面）"""
  o,x,y=np.asarray(o,float),nrm(x),nrm(y);z=nrm(np.cross(x,y));P=[o+x*a+y*b for a,b in poly];n=len(P);c=np.mean(P,0)
  F=[p+z*t for p in P];fc=c+z*(t+ridge);T=[]
  for i in range(n):
    k=(i+1)%n;T+=[[P[i],P[k],F[k]],[P[i],F[k],F[i]],[fc,F[i],F[k]],[c,P[k],P[i]]]
  return orient(T)
def shell(rows,a0,a1,seg=6,th=0.022,p=2.3,wave=0.0,waves=3,w0=None):
  """筒の一部（コートのすそ・えり・ケープ）。rows:(y,rx,rz[,cz]) 角度は度（0=正面, 90=+x）。(外側, 内側) を返す"""
  def pt(r,a,d,j):
    y,rx,rz=r[:3];cz=r[3] if len(r)>3 else 0;s,c=math.sin(a),math.cos(a);w=wave*(w0 if w0 is not None else j/(len(rows)-1))*math.cos(a*waves*2)
    return V(np.sign(s)*abs(s)**(2/p)*(rx-d+w),y,cz+np.sign(c)*abs(c)**(2/p)*(rz-d+w))
  A=[math.radians(a0+(a1-a0)*i/seg) for i in range(seg+1)];O=[[pt(r,a,0,j) for a in A] for j,r in enumerate(rows)];I=[[pt(r,a,th,j) for a in A] for j,r in enumerate(rows)]
  o,i_=[],[];q=lambda L,a,b,c,d:L.extend([[a,b,c],[a,c,d]])
  for j in range(len(rows)-1):
    for k in range(seg):q(o,O[j][k],O[j][k+1],O[j+1][k+1],O[j+1][k]);q(i_,I[j][k+1],I[j][k],I[j+1][k],I[j+1][k+1])
    q(o,I[j][0],O[j][0],O[j+1][0],I[j+1][0]);q(o,O[j][-1],I[j][-1],I[j+1][-1],O[j+1][-1])
  for k in range(seg):q(o,I[0][k],I[0][k+1],O[0][k+1],O[0][k]);q(o,O[-1][k],O[-1][k+1],I[-1][k+1],I[-1][k])
  al=np.array(o+i_)
  if vol(al-al.reshape(-1,3).mean(0))<0:o=[t[::-1] for t in o];i_=[t[::-1] for t in i_]
  return np.array(o),np.array(i_)
# ---------- 表面に沿わせる ----------
class Surf:
  """三角形の集まりに ±Z 方向から当てて表面の位置を求める"""
  def __init__(s,T):s.T=np.asarray(T)
  def z(s,x,y,front=True):
    T=s.T;a,b,c=T[:,0],T[:,1],T[:,2];d=(b[:,1]-c[:,1])*(a[:,0]-c[:,0])+(c[:,0]-b[:,0])*(a[:,1]-c[:,1]);ok=np.abs(d)>1e-12;d=np.where(ok,d,1)
    u=((b[:,1]-c[:,1])*(x-c[:,0])+(c[:,0]-b[:,0])*(y-c[:,1]))/d;v=((c[:,1]-a[:,1])*(x-c[:,0])+(a[:,0]-c[:,0])*(y-c[:,1]))/d;w=1-u-v
    m=ok&(u>=-1e-6)&(v>=-1e-6)&(w>=-1e-6)
    if not m.any():return None
    z=(u*a[:,2]+v*b[:,2]+w*c[:,2])[m];return z.max() if front else z.min()
  def p(s,x,y,off,front=True):
    k=1.0;z=None
    while z is None and k>0.5:z=s.z(x*k,y,front);k-=0.02
    return V(x,y,(z if z is not None else 0)+(off if front else -off))
def ribbon(sf,path,w,off=0.012,front=True,sub=4,th=0.02):
  """表面に沿う帯。path:(x,y) の列、w：幅（数 or 列）"""
  P=[];W=[];n=len(path);w=[w]*n if np.ndim(w)==0 else w
  for i in range(n-1):
    for k in range(sub):t=k/sub;P.append(np.array(path[i])*(1-t)+np.array(path[i+1])*t);W.append(w[i]*(1-t)+w[i+1]*t)
  P.append(np.array(path[-1],float));W.append(w[-1]);R=[]
  for i,p in enumerate(P):
    d=nrm(P[min(i+1,len(P)-1)]-P[max(i-1,0)]);s=V(-d[1],d[0])*W[i]/2;a,b=p+s,p-s
    A,B=sf.p(a[0],a[1],off,front),sf.p(b[0],b[1],off,front);k=V(0,0,-th if front else th);R.append(np.array([A,B,B+k,A+k]))
  return loft(R)
def patch(sf,poly,off=0.012,front=True,sub=2,th=0.02):
  """表面に沿う板（中心から扇形に分けられる形）"""
  # 下の面の折れ目に そのまま沿うよう、下の三角形ごとに 切り分けて 持ち上げる（よけいな しわが 出ない）
  Q=np.array(poly,float);n=len(Q);c=Q.mean(0);k=V(0,0,-th if front else th);up=V(0,0,off if front else -off);F=[]
  S=sf.T;N=np.cross(S[:,1]-S[:,0],S[:,2]-S[:,0]);S=S[(N[:,2]>1e-9) if front else (N[:,2]<-1e-9)]
  lo,hi=Q.min(0),Q.max(0);S=S[(S[:,:,0].max(1)>=lo[0])&(S[:,:,0].min(1)<=hi[0])&(S[:,:,1].max(1)>=lo[1])&(S[:,:,1].min(1)<=hi[1])]
  cr=lambda a,b,p:(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])
  for t in S:
    e=t[:,:2] if cr(t[0],t[1],t[2])>0 else t[::-1,:2];nz=np.cross(t[1]-t[0],t[2]-t[0]);zf=lambda p:t[0][2]-(nz[0]*(p[0]-t[0][0])+nz[1]*(p[1]-t[0][1]))/nz[2]
    for i in range(n):
      P=[c,Q[i],Q[(i+1)%n]]
      for a,b in((e[0],e[1]),(e[1],e[2]),(e[2],e[0])):
        O=[]
        for j in range(len(P)):
          u,v=P[j],P[(j+1)%len(P)];du,dv=cr(a,b,u),cr(a,b,v)
          if du>=-1e-12:O.append(u)
          if (du>1e-12 and dv<-1e-12) or (du<-1e-12 and dv>1e-12):O.append(u+(v-u)*du/(du-dv))
        P=O
        if len(P)<3:break
      if len(P)>=3:
        W=[V(p[0],p[1],zf(p))+up for p in P];F+=[[W[0],W[j],W[j+1]] for j in range(1,len(W)-1)]
  F=np.array(F);nn=np.cross(F[:,1]-F[:,0],F[:,2]-F[:,0]);g=np.linalg.norm(nn,axis=1)>1e-9;F,nn=F[g],nn[g];w=(nn[:,2]<0) if front else (nn[:,2]>0);F[w]=F[w][:,::-1];E=[]
  ccw=sum(cr(V(0,0),Q[i],Q[(i+1)%n]) for i in range(n))>0
  for i in range(n):
    A,B=Q[i],Q[(i+1)%n];L=[sf.p(*(A+(B-A)*j/8),off,front) for j in range(9)]
    for a,b in zip(L[:-1],L[1:]):t=[[b,a,a+k],[b,a+k,b+k]];E+=t if ccw==front else [x[::-1] for x in t]
  return np.concatenate([F,np.array(E)])
# ---------- 頭 ----------
SK_C,SK_R=V(0,2.105,-0.004),V(0.252,0.252,0.218)
def skull(az,el,lift=0.0):
  """頭の表面（az：0=正面,90=+x、el：高さの角度）"""
  a,e=math.radians(az),math.radians(el);d=V(math.cos(e)*math.sin(a),math.sin(e),math.cos(e)*math.cos(a));n=nrm(d/SK_R);return SK_C+d*SK_R+n*lift,n
def hairline(front=36,temple=30,burn=-6,side=2,back=-34):
  xs=[0,38,58,70,84,100,130,180];ys=[front,front-2,temple,burn,burn+4,side-6,back+8,back]
  return lambda az:float(np.interp(abs((az+180)%360-180),xs,ys))
def hair_shell(hl,th=0.03,naz=20,nel=5,jit=0.0,seed=1,top=None):
  """生えぎわ hl から頭頂までを包む髪の土台。top(p)：形を変える関数（角刈りなど）"""
  g=np.random.default_rng(seed);O,I=[],[]
  for j in range(nel+1):
    o,i=[],[]
    for k in range(naz):
      az=k/naz*360+9;e0=hl(az);el=e0+(89-e0)*j/nel;p,n=skull(az,el,(-0.016 if j==0 else th*(0.75 if j==1 else 1))+(g.uniform(-jit,jit) if 0<j<nel else 0));o.append(top(p) if top else p);i.append(skull(az,el,-0.03)[0])
    O.append(np.array(o));I.append(np.array(i))
  T=[]
  for j in range(nel):
    for k in range(naz):
      m=(k+1)%naz
      for A,B,s in((O[j],O[j+1],1),(I[j],I[j+1],-1)):
        t=[[A[k],A[m],B[m]],[A[k],B[m],B[k]]];T+=t if s>0 else [x[::-1] for x in t]
  for k in range(naz):
    m=(k+1)%naz;T+=[[I[0][k],I[0][m],O[0][m]],[I[0][k],O[0][m],O[0][k]]]
  c=O[-1].mean(0)+V(0,0.004,0);ci=I[-1].mean(0)
  for k in range(naz):m=(k+1)%naz;T+=[[c,O[-1][k],O[-1][m]],[ci,I[-1][m],I[-1][k]]]
  return orient(T)
def lock(P,N,w,t,n=6):
  """髪の束：点 P・法線 N・幅 w・厚み t。先は細くとがる"""
  return tube(P,list(zip(w,t)),n,ref=np.array(N),off=0)
def slock(pts,w,t,n=6):
  """頭の表面に沿う束 pts:(az,el,lift)"""
  Q=[skull(*p) for p in pts];return lock([q[0] for q in Q],[q[1] for q in Q],w,t,n)
_hero=None
def hero_parts():
  """主人公の頭の部品（ワールド座標の三角形と法線）を名前ごとに"""
  global _hero
  if _hero:return _hero
  d=open(HERO,'rb').read();L=struct.unpack('<I',d[12:16])[0];g=json.loads(d[20:20+L]);bb=d[20+L+8:]
  def acc(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];ct={5126:'f4',5125:'u4',5123:'u2'}[a['componentType']];n=3 if a['type']=='VEC3' else 1
    return np.frombuffer(bb,'<'+ct,a['count']*n,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,n)
  def q2m(q):x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
  out={}
  def walk(i,M,inh):
    n=g['nodes'][i];T=np.eye(4);T[:3,:3]=q2m(n.get('rotation',[0,0,0,1]))@np.diag(n.get('scale',[1,1,1]));T[:3,3]=n.get('translation',[0,0,0]);W=M@T;inh=inh or n.get('name')=='Head'
    if 'mesh' in n and inh:
      for p in g['meshes'][n['mesh']]['primitives']:
        P=acc(p['attributes']['POSITION'])@W[:3,:3].T+W[:3,3];N=acc(p['attributes']['NORMAL'])@np.linalg.inv(W[:3,:3]);N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);I=acc(p['indices']).reshape(-1,3)
        out[n['name']]=(P[I],N[I],g['materials'][p.get('material',0)]['name'])
    for c in n.get('children',[]):walk(c,W,inh)
  for r in g['scenes'][0]['nodes']:walk(r,np.eye(4),False)
  _hero=out;return out
# ---------- モデル ----------
class Model:
  def __init__(s,mats,sh=0.28,hip=0.147,arm=1.0):
    s.M=mats;s.parts={};s.sh=sh;s.hip=hip
    s.J={'Body':(None,V(0,0,0)),'Head':('Body',V(0,1.86,0))}
    for k,x in(('L',-1),('R',1)):
      ex=sh+0.145
      s.J['Arm.'+k]=('Body',V(x*sh,1.66,0));s.J['Elbow.'+k]=('Arm.'+k,V(x*ex,1.425,0.017))
      s.J['Leg.'+k]=('Body',V(x*hip,1.13,0));s.J['Knee.'+k]=('Leg.'+k,V(x*(hip+0.031),0.69,-0.01));s.J['Ankle.'+k]=('Knee.'+k,V(x*(hip+0.048),0.29,-0.012))
  def add(s,joint,mat,T,N=None):
    T=np.asarray(T,float).reshape(-1,3,3);e=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);ok=np.linalg.norm(e,axis=1)>1e-9
    if N is None:N=np.repeat((e/np.maximum(np.linalg.norm(e,axis=1,keepdims=True),1e-12))[:,None,:],3,1)
    assert mat in s.M,mat
    s.parts.setdefault((joint,mat),[]).append((T[ok],np.asarray(N)[ok]))
  def both(s,joint,mat,T):
    """右（+x）の形を左右に付ける。joint は 'Arm' など（Body・Head はそのまま）"""
    j=joint if joint in('Body','Head') or joint not in('Arm','Elbow','Leg','Knee','Ankle') else None
    s.add(j or joint+'.R',mat,T);s.add(j or joint+'.L',mat,mirror(T))
  def node(s,name,parent,pos):s.J[name]=(parent,np.asarray(pos,float))
  def xform(s,joint_root,fn):
    """関節とその子をまとめて動かす（猫背・体格の調整）。fn は点の関数"""
    for j in list(s.J):
      k=j
      while k and k!=joint_root:k=s.J[k][0]
      if k:
        s.J[j]=(s.J[j][0],fn(s.J[j][1][None])[0])
        for (jj,m),L in s.parts.items():
          if jj==j:s.parts[(jj,m)]=[(fn(T.reshape(-1,3)).reshape(-1,3,3),N) for T,N in L]
  def scale(s,k):s.xform('Body',lambda P:P*k)
  def stats(s):
    P=np.concatenate([T.reshape(-1,3) for L in s.parts.values() for T,_ in L]);return sum(len(T) for L in s.parts.values() for T,_ in L),P.min(0).round(3),P.max(0).round(3)
  def save(s,path):
    used=[m for m in s.M if any(k[1]==m for k in s.parts)];buf=bytearray();views=[];accs=[];meshes=[];nodes=[];idx={}
    def add(a,target,mm=False):
      while len(buf)%4:buf.append(0)
      views.append({'buffer':0,'byteOffset':len(buf),'byteLength':a.nbytes,'target':target});buf.extend(a.tobytes())
      d={'bufferView':len(views)-1,'componentType':{np.dtype('f4'):5126,np.dtype('u2'):5123,np.dtype('u4'):5125}[a.dtype],'count':len(a),'type':'VEC3' if a.ndim>1 else 'SCALAR'}
      if mm:d['min']=a.min(0).tolist();d['max']=a.max(0).tolist()
      accs.append(d);return len(accs)-1
    for j,(par,pos) in s.J.items():
      idx[j]=len(nodes);nodes.append({'name':j,'translation':(pos-(s.J[par][1] if par else 0)).tolist()})
      if par:nodes[idx[par]].setdefault('children',[]).append(idx[j])
    for (j,m),L in s.parts.items():
      T=np.concatenate([a for a,_ in L]).reshape(-1,3)-s.J[j][1];N=np.concatenate([b for _,b in L]).reshape(-1,3);K=np.concatenate([T.round(4),N.round(3)],1)
      U,inv=np.unique(K,axis=0,return_inverse=True);inv=inv.reshape(-1);ix=inv.astype('u2' if len(U)<65536 else 'u4');Nn=U[:,3:]/np.maximum(np.linalg.norm(U[:,3:],axis=1,keepdims=True),1e-9)
      meshes.append({'name':j+' '+m,'primitives':[{'attributes':{'POSITION':add(U[:,:3].astype('f4'),34962,True),'NORMAL':add(Nn.astype('f4'),34962)},'indices':add(ix,34963),'material':used.index(m)}]})
      nodes[idx[j]].setdefault('children',[]).append(len(nodes));nodes.append({'name':(j+' '+m).replace('.','_'),'mesh':len(meshes)-1})
    mats=[]
    for m in used:
      q=s.M[m];d={'name':m,'pbrMetallicRoughness':{'baseColorFactor':[round(float(x),4) for x in s2l(q[0])]+[1],'roughnessFactor':q[1] if len(q)>1 else 0.7,'metallicFactor':0}}
      if len(q)>2:d['emissiveFactor']=[round(float(x),4) for x in s2l(q[2])]
      mats.append(d)
    g={'asset':{'version':'2.0','generator':'kusamon npc_build.py'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':nodes,'meshes':meshes,'materials':mats,'accessors':accs,'bufferViews':views,'buffers':[{'byteLength':len(buf)}]}
    js=json.dumps(g,ensure_ascii=False,separators=(',',':')).encode();js+=b' '*(-len(js)%4);buf+=b'\0'*(-len(buf)%4)
    with open(path,'wb') as f:f.write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(buf))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(buf),b'BIN\0')+bytes(buf))
