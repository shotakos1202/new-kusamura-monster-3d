"""高品質化パス（仕様書 kusamura-hq-claude-spec の機械的にできる部分）。
- 丸い面はなめらかな頂点法線、角度の大きい境目（爪・結晶・装甲など）は角を残す
- 頂点を共有するインデックス形式に変換（ファイルも軽くなる）
- 素材ごとの光沢（目・水・葉・毛）を調整
- Head 内の黒い目／白いハイライトを Eye.L / Eye.R / EyeHighlight.L / EyeHighlight.R ノードに分ける
- 可動ノード名・親子関係・原点は変えない。結果を報告する
使い方: python3 tools/hq_pass.py 入力.glb 出力.glb"""
import sys,struct,json,math
import numpy as np
SHARP=('claw','blade','horn','spike','crystal','armor','armour','beak','fang','shard','ice','scale','plate','fin','crest','prong','crown','shell')
CT={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8,5122:np.int16,5120:np.int8}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(f):
  b=open(f,'rb').read();cl,_=struct.unpack('<I4s',b[12:20]);j=json.loads(b[20:20+cl]);o=20+cl
  bl,_=struct.unpack('<I4s',b[o:o+8]);return j,b[o+8:o+8+bl]
def acc(j,bb,i):
  a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];n=NC[a['type']];dt=CT[a['componentType']]
  off=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride')
  if st and st!=n*np.dtype(dt).itemsize:
    raw=np.frombuffer(bb,dtype=np.uint8,count=st*a['count'],offset=off).reshape(a['count'],st)[:,:n*np.dtype(dt).itemsize]
    return np.ascontiguousarray(raw).view(dt).reshape(-1,n)
  return np.frombuffer(bb,dtype=dt,count=a['count']*n,offset=off).reshape(-1,n).copy()
def tris_of(j,bb,p):
  P=acc(j,bb,p['attributes']['POSITION']).astype(np.float64)
  I=acc(j,bb,p['indices']).reshape(-1).astype(np.int64) if 'indices' in p else np.arange(len(P))
  return P[I.reshape(-1,3)]  # (T,3,3)
def smooth(T,deg):
  """三角形の角ごとに、同じ位置を共有し角度が deg 以内の面の法線を面積で重み付け平均"""
  e1=T[:,1]-T[:,0];e2=T[:,2]-T[:,0];fn=np.cross(e1,e2);ar=np.linalg.norm(fn,axis=1,keepdims=True);fu=fn/np.maximum(ar,1e-12)
  corners=T.reshape(-1,3);key=np.round(corners/1e-5).astype(np.int64);_,vid=np.unique(key,axis=0,return_inverse=True);vid=vid.reshape(-1)
  tri=np.repeat(np.arange(len(T)),3);cos=math.cos(math.radians(deg))
  # 位置ごとに接する面を集める
  order=np.argsort(vid,kind='stable');vs=vid[order];ts=tri[order];starts=np.searchsorted(vs,np.arange(vid.max()+2))
  N=np.zeros((len(corners),3))
  for c in range(len(corners)):
    v=vid[c];t=tri[c];fs=ts[starts[v]:starts[v+1]];d=fu[fs]@fu[t];sel=fs[d>=cos]
    s=(fn[sel]).sum(0);n=np.linalg.norm(s);N[c]=s/n if n>1e-12 else fu[t]
  return corners,N
def weld(P,N):
  key=np.concatenate([np.round(P/1e-5),np.round(N/1e-3)],1).astype(np.int64);u,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True)
  return P[first].astype(np.float32),N[first].astype(np.float32),inv.reshape(-1).astype(np.uint32)
def comps(T):
  """連結成分ごとの三角形番号"""
  key=np.round(T.reshape(-1,3)/1e-5).astype(np.int64);_,vid=np.unique(key,axis=0,return_inverse=True);vid=vid.reshape(-1,3)
  par=list(range(vid.max()+1))
  def f(x):
    while par[x]!=x:par[x]=par[par[x]];x=par[x]
    return x
  for a,b,c in vid:
    ra,rb,rc=f(a),f(b),f(c);par[rb]=ra;par[f(rc)]=ra
  r=np.array([f(a) for a in vid[:,0]]);out={}
  for i,x in enumerate(r):out.setdefault(x,[]).append(i)
  return list(out.values())
def lum(m):
  c=m.get('pbrMetallicRoughness',{}).get('baseColorFactor',[1,1,1,1]);return sum(c[:3])/3,c
def run(src,dst):
  j,bb=load(src);rep=[]
  # 仕上げずみのモデル（tools/make_r5.py など。頂点の色・法線を持つ）は、そのまま使う
  if j.get('asset',{}).get('extras',{}).get('keep'):
    import shutil;shutil.copyfile(src,dst);return ['仕上げずみ（keep）：そのまま使う']
  names0=[(n.get('name'),n.get('children'),n.get('translation'),n.get('rotation'),n.get('scale')) for n in j['nodes']]
  # ---- 目の分離（Head 内の黒い小さな左右対の部品と白いハイライト） ----
  head=next((i for i,n in enumerate(j['nodes']) if n.get('name')=='Head' and 'mesh' in n),None)
  geo={}  # (mesh,prim)->T
  for mi,m in enumerate(j['meshes']):
    for pi,p in enumerate(m['primitives']):geo[(mi,pi)]=tris_of(j,bb,p)
  newnodes=[]
  if head is not None and not any((n.get('name') or '').startswith('Eye.') for n in j['nodes']):
    hm=j['nodes'][head]['mesh'];prims=j['meshes'][hm]['primitives'];eyes={};hls={}
    for pi,p in enumerate(prims):
      L,c=lum(j['materials'][p.get('material',0)]);T=geo[(hm,pi)]
      if L<0.15 or L>0.8:
        for cs in comps(T):
          ct=T[cs].reshape(-1,3);mn,mx=ct.min(0),ct.max(0);cx=(mn[0]+mx[0])/2;sz=max(mx[0]-mn[0],mx[1]-mn[1])
          if L<0.15 and 0.02<sz<0.24 and abs(cx)>0.04:eyes.setdefault('L' if cx<0 else 'R',[]).append((pi,cs,(mn+mx)/2,sz))
          elif L>0.8 and sz<0.08 and abs(cx)>0.02:hls.setdefault('L' if cx<0 else 'R',[]).append((pi,cs,(mn+mx)/2,sz))
    # 左右それぞれ一番大きい黒い部品を目とし、その近くの白い小部品をハイライトとする
    take={}
    if 'L' in eyes and 'R' in eyes:
      for s in 'LR':
        e=max(eyes[s],key=lambda x:x[3]);take.setdefault(e[0],set()).update(e[1]);ne=('Eye.'+s,e[0],e[1])
        h=[x for x in hls.get(s,[]) if np.linalg.norm(x[2]-e[2])<e[3]*0.9]
        newnodes.append(ne)
        for x in h:take.setdefault(x[0],set()).update(x[1]);newnodes.append(('EyeHighlight.'+s,x[0],x[1]))
      # 取り出した三角形を元の部品から抜く
      for pi in list(take):
        keep=[i for i in range(len(geo[(hm,pi)])) if i not in take[pi]];geo[('cut',pi)]=geo[(hm,pi)]
        geo[(hm,pi)]=geo[(hm,pi)][keep]
      rep.append('目をノードに分離: '+', '.join(n[0] for n in newnodes))
    else:rep.append('目の左右対が見つからない（分離なし）')
  # ---- 再構築 ----
  out=bytearray();views=[];accs=[]
  def add(arr,target,mn=False):
    nonlocal out
    while len(out)%4:out+=b'\0'
    off=len(out);out+=arr.tobytes();v={'buffer':0,'byteOffset':off,'byteLength':arr.nbytes};
    if target:v['target']=target
    views.append(v);a={'bufferView':len(views)-1,'componentType':{np.dtype(np.float32):5126,np.dtype(np.uint32):5125,np.dtype(np.uint16):5123}[arr.dtype],'count':len(arr) if arr.ndim>1 else arr.size,'type':'VEC3' if arr.ndim>1 else 'SCALAR'}
    if mn:a['min']=arr.min(0).tolist();a['max']=arr.max(0).tolist()
    accs.append(a);return len(accs)-1
  def prim(T,mat,deg):
    P,N=smooth(T,deg);V,NN,I=weld(P,N);I=I.astype(np.uint16) if len(V)<65536 else I
    return {'attributes':{'POSITION':add(V,34962,True),'NORMAL':add(NN,34962)},'indices':add(I,34963),'material':mat},len(T)
  tri=0;meshes=[]
  for mi,m in enumerate(j['meshes']):
    nodename=next((n.get('name','') for n in j['nodes'] if n.get('mesh')==mi),'').lower()
    deg=32 if any(k in nodename for k in SHARP) else 58
    ps=[]
    for pi,p in enumerate(m['primitives']):
      T=geo[(mi,pi)]
      if len(T)==0:continue
      L,_=lum(j['materials'][p.get('material',0)])
      pr,nt=prim(T,p.get('material',0),deg);ps.append(pr);tri+=nt
    meshes.append({'name':m.get('name',''),'primitives':ps})
  for nm,pi,cs in newnodes:
    T=geo[('cut',pi)][sorted(cs)];hm=j['nodes'][head]['mesh'];mat=j['meshes'][hm]['primitives'][pi].get('material',0)
    pr,nt=prim(T,mat,70);tri+=nt;meshes.append({'name':nm,'primitives':[pr]});j['nodes'].append({'name':nm,'mesh':len(meshes)-1})
    j['nodes'][head].setdefault('children',[]).append(len(j['nodes'])-1)
  # ---- 素材の光沢 ----
  eyemats={id(j['materials'][meshes[j['nodes'][i]['mesh']]['primitives'][0]['material']]) for i,n in enumerate(j['nodes']) if (n.get('name') or '').startswith('Eye') and 'mesh' in n}
  for m in j['materials']:
    pb=m.setdefault('pbrMetallicRoughness',{});L,c=lum(m);r,g,b=c[:3];em=m.get('emissiveFactor') and max(m['emissiveFactor'])>0
    if em:continue
    if id(m) in eyemats:pb['roughnessFactor']=0.2  # 黒目・ハイライト：つや
    elif L<0.08:continue                              # 黒い体はそのまま
    elif b>r*1.6 and b>g*1.05 and c[3]<1:pb['roughnessFactor']=0.12   # 透ける水
    elif b>r*1.8 and b>0.35:pb['roughnessFactor']=0.3   # 水っぽい青
    elif g>r*1.25 and g>b*1.25:pb['roughnessFactor']=0.5  # 葉
  # 動き（アニメーション）の データも 新しい 置き場へ 写す（写さないと 古い 番号の まま 別の データを 指してしまい、読み込みで 固まる）
  amap={}
  for an in j.get('animations',[]):
    for s in an['samplers']:
      for key in ('input','output'):
        i=s[key]
        if i not in amap:
          a=dict(j['accessors'][i]);arr=acc(j,bb,i)
          while len(out)%4:out+=b'\0'
          off=len(out);out+=arr.tobytes();views.append({'buffer':0,'byteOffset':off,'byteLength':arr.nbytes})
          a['bufferView']=len(views)-1;a.pop('byteOffset',None);a.pop('sparse',None);accs.append(a);amap[i]=len(accs)-1
        s[key]=amap[i]
  j['meshes']=meshes;j['accessors']=accs;j['bufferViews']=views;j['buffers']=[{'byteLength':len(out)}]
  j.setdefault('asset',{}).setdefault('extras',{})['smoothNormals']=True
  # 検査：元のノード名・階層・原点が変わっていないこと
  same=all(names0[i]==(n.get('name'),n.get('children') if not (n.get('name')=='Head') else names0[i][1],n.get('translation'),n.get('rotation'),n.get('scale')) for i,n in enumerate(j['nodes'][:len(names0)]))
  while len(out)%4:out+=b'\0'
  js=json.dumps(j,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4)
  glb=struct.pack('<4sII',b'glTF',2,12+8+len(js)+8+len(out))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(out),b'BIN\0')+bytes(out)
  open(dst,'wb').write(glb)
  rep+=['三角形 %d / マテリアル %d / ノード名・階層・原点の維持: %s / サイズ %dKB'%(tri,len(j['materials']),'OK' if same else '要確認',len(glb)//1024)]
  return rep
if __name__=='__main__':
  for line in run(sys.argv[1],sys.argv[2]):print(line)
