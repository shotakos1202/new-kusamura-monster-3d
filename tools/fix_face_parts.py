"""顔・体のパーツが左右逆のノード（例：右側の角が Wing.L）に入っている glb を直す。
使い方: python3 tools/fix_face_parts.py assets/models/monsters/*.glb   （--check で直さずに報告だけ）
- 1つのプリミティブに左右両方の形が混ざっていても、つながった形（連結成分）ごとに調べる。
- ノードの原点と反対側にある形は、行き先を近い順に選んで移す：
  頭（Head）の範囲 → 反対側の同じ部品（Wing.L なら Wing.R）の範囲 → 体（Body など）。
- 位置はノードの差分だけずらして書き戻すので、見た目は変わらず、動きだけ正しくなる。
"""
import struct,json,sys,os
import numpy as np
BODY=('Body','Chassis','Base','Trunk','Lamp','Paper','Cap','Pedestal')
EXTRA={'093-uppy':[('Crown',lambda c:c[2]>0.2)]}  # 頭の前面に付いている冠の花
CT={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def rd(f):
  b=open(f,'rb').read();cl,_=struct.unpack('<I4s',b[12:20]);j=json.loads(b[20:20+cl]);o=20+cl
  bl,_=struct.unpack('<I4s',b[o:o+8]);return j,bytearray(b[o+8:o+8+bl])
def wr(f,j,bin_):
  while len(bin_)%4:bin_+=b'\0'
  j['buffers'][0]['byteLength']=len(bin_)
  js=json.dumps(j,separators=(',',':')).encode()
  while len(js)%4:js+=b' '
  out=struct.pack('<4sII',b'glTF',2,12+8+len(js)+8+len(bin_))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(bin_),b'BIN\0')+bytes(bin_)
  open(f,'wb').write(out)
def acc(j,bin_,i):
  a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];n=NC[a['type']];dt=CT[a['componentType']]
  off=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride')
  if st and st!=n*np.dtype(dt).itemsize:
    raw=np.frombuffer(bytes(bin_),dtype=np.uint8,count=st*a['count'],offset=off).reshape(a['count'],st)[:,:n*np.dtype(dt).itemsize]
    return np.ascontiguousarray(raw).view(dt).reshape(-1,n).astype(np.float64 if dt==np.float32 else np.int64)
  return np.frombuffer(bytes(bin_),dtype=dt,count=a['count']*n,offset=off).reshape(-1,n).astype(np.float64 if dt==np.float32 else np.int64)
def comps(T):
  key=np.round(T.reshape(-1,3)/1e-5).astype(np.int64);_,vid=np.unique(key,axis=0,return_inverse=True);vid=vid.reshape(-1,3)
  par=np.arange(vid.max()+1)
  def f(x):
    r=x
    while par[r]!=r:r=par[r]
    while par[x]!=r:par[x],x=r,par[x]
    return r
  for a,b,c in vid:
    ra,rb,rc=f(a),f(b),f(c);par[rb]=ra;par[f(rc)]=ra
  r=np.array([f(a) for a in vid[:,0]]);out={}
  for i,x in enumerate(r):out.setdefault(x,[]).append(i)
  return list(out.values())
def fix(f,check=False):
  j,bin_=rd(f);N=j['nodes'];key=os.path.basename(f)[:-4]
  byname={n.get('name'):i for i,n in enumerate(N)}
  T=lambda i:np.array(N[i].get('translation',[0,0,0]),dtype=float)
  head=byname.get('Head');body=next((byname[b] for b in BODY if b in byname),None)
  def prims(i):return j['meshes'][N[i]['mesh']]['primitives'] if 'mesh' in N[i] else []
  def tris(i,p):
    P=acc(j,bin_,p['attributes']['POSITION']);Nn=acc(j,bin_,p['attributes']['NORMAL']) if 'NORMAL' in p['attributes'] else np.zeros_like(P)
    I=acc(j,bin_,p['indices']).reshape(-1) if 'indices' in p else np.arange(len(P))
    return P[I].reshape(-1,3,3),Nn[I].reshape(-1,3,3)
  def nbox(i):
    bs=[tris(i,p)[0].reshape(-1,3)+T(i) for p in prims(i)]
    if not bs:return None
    a=np.concatenate(bs);return a.min(0),a.max(0)
  boxes={i:nbox(i) for i in range(len(N)) if 'mesh' in N[i]}
  def mirror(name):
    if not name:return None
    for a,b in (('.L','.R'),('.R','.L'),('L','R'),('R','L')):
      if name.endswith(a):return byname.get(name[:-len(a)]+b)
    return None
  def inside(i,c,m=0.05):
    b=boxes.get(i);return b is not None and all(b[0][k]-m<=c[k]<=b[1][k]+m for k in range(3))
  plan=[]  # (src node, prim, 三角形の番号リスト, 行き先)
  ALL={}
  for i,n in enumerate(N):
    if 'mesh' not in n:continue
    ALL[i]=[]
    for p in prims(i):
      P,_=tris(i,p);W=P+T(i)
      for cs in comps(W):
        c=W[cs].reshape(-1,3);ALL[i].append((p,cs,c.mean(0),c.max(0)-c.min(0)))
  def find_twin(c,sz,skip):
    for k,lst in ALL.items():
      for q in lst:
        if q[1] is skip:continue
        if np.linalg.norm(q[2]-np.array([-c[0],c[1],c[2]]))<0.06 and np.allclose(q[3],sz,atol=0.05):return k,q
    return None,None
  for i,n in enumerate(N):
    if 'mesh' not in n or i in (head,body):continue
    tx=T(i)[0];mi=mirror(n.get('name'));allc=ALL[i]
    for p,cs,c,sz in allc:
      wrong=(tx<-0.05 and c[0]>0.02) or (tx>0.05 and c[0]<-0.02)
      extra=any(n.get('name')==nm and fn(c) for nm,fn in EXTRA.get(key,[]))
      if not(wrong or extra):continue
      # 同じノードに左右反対の「対」があれば、左右セットで迷子になっている部品（カニの足・目など）→ 対ごと頭か体へ
      tk,twin=find_twin(c,sz,cs)
      inhead=head is not None and inside(head,c)
      if twin is not None and tk not in (i,mi):  # 対が別の部品（体・頭など）にある → そこへ
        plan.append((i,p,cs,tk));continue
      if twin is not None and tk==i:
        dst=head if inhead else body
        if dst is None:continue
        plan.append((i,p,cs,dst));plan.append((i,twin[0],twin[1],dst));continue
      cand=[d for d in (head,mi) if d is not None and inside(d,c)]
      if len(cand)>1:  # 両方の範囲に入るときは中心が近いほう
        cand.sort(key=lambda d:np.linalg.norm((boxes[d][0]+boxes[d][1])/2-c))
      dst=cand[0] if cand else (mi if mi is not None else body)
      if dst is None:continue
      plan.append((i,p,cs,dst))
  # 同じ形が二重に入らないように
  seen=set();plan=[x for x in plan if not ((x[0],id(x[1]),tuple(x[2])) in seen or seen.add((x[0],id(x[1]),tuple(x[2]))))]
  if check or not plan:return [(N[i].get('name'),N[d].get('name'),len(cs)) for i,p,cs,d in plan]
  def add(arr,target):
    nonlocal bin_
    while len(bin_)%4:bin_+=b'\0'
    arr=np.ascontiguousarray(arr,dtype=np.float32);off=len(bin_);bin_+=arr.tobytes()
    j['bufferViews'].append({'buffer':0,'byteOffset':off,'byteLength':arr.nbytes,'target':target})
    j['accessors'].append({'bufferView':len(j['bufferViews'])-1,'componentType':5126,'count':len(arr),'type':'VEC3','min':arr.min(0).tolist(),'max':arr.max(0).tolist()})
    return len(j['accessors'])-1
  from collections import defaultdict
  byprim=defaultdict(list)
  for i,p,cs,d in plan:byprim[(i,id(p))].append((p,cs,d))
  for (i,_),items in byprim.items():
    p=items[0][0];P,Nn=tris(i,p);moved=set()
    for _,cs,d in items:
      sel=sorted(cs);moved.update(sel);off=T(i)-T(d)
      np_={'attributes':{'POSITION':add((P[sel]+off).reshape(-1,3),34962),'NORMAL':add(Nn[sel].reshape(-1,3),34962)},'material':p.get('material',0)}
      j['meshes'][N[d]['mesh']]['primitives'].append(np_)
    keep=[t for t in range(len(P)) if t not in moved]
    if keep:p['attributes']={'POSITION':add(P[keep].reshape(-1,3),34962),'NORMAL':add(Nn[keep].reshape(-1,3),34962)};p.pop('indices',None)
    else:j['meshes'][N[i]['mesh']]['primitives'].remove(p)
  wr(f,j,bin_)
  return [(N[i].get('name'),N[d].get('name'),len(cs)) for i,p,cs,d in plan]
if __name__=='__main__':
  check='--check' in sys.argv
  for f in [a for a in sys.argv[1:] if not a.startswith('--')]:
    r=fix(f,check)
    if r:
      from collections import Counter
      print(os.path.basename(f),dict(Counter(f'{a}→{b}' for a,b,_ in r)))
