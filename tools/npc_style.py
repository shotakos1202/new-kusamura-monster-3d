"""人物モデル（外部で作ったglb）を くさモン3D の見た目に合わせる。
- カクカク：部品ごとに頂点をまとめて面を減らし（頂点クラスタリング）、面ごとの陰影（フラット法線）にする
  主要人物（--major）は Head の中の顔（肌・目・口など）は減らさず滑らかなまま
- 色：パレット（--pal の JSON、マテリアル名→sRGBの色）で塗り直す。ラフネスも主人公に合わせる
- ノード名・親子関係・原点（関節の位置）は変えない
使い方: python3 tools/npc_style.py 入力.glb 出力.glb [--major] [--cell 0.09] [--nodec] [--pal '{"M_Tops":[200,90,80]}']
  --nodec：面を減らさない（最初からローポリで作ってあるモデル用。陰影だけカクカクに）"""
import sys,struct,json,math,re
import numpy as np
sys.path.insert(0,__import__('os').path.dirname(__file__))
from hq_pass import load,acc,comps
FACE=re.compile(r'(^|[_ ])(skin|ear|iris|eyes?|eye ?white|white|pupil|catchlight|smile|grin|mouth|lips?|nose|cheek|teeth|tooth)$',re.I)
KEEP=re.compile(r'(^|[_ ])(iris|eyes?|eye ?white|white|pupil|catchlight|smile|grin|mouth|lips?|cheek|teeth|tooth)$',re.I)
def s2l(c):c=np.array(c,float)/255;return np.where(c<=0.04045,c/12.92,((c+0.055)/1.055)**2.4).tolist()
def cluster(T,cell_max):
  """部品（つながった塊）ごとに格子で頂点をまとめる。薄い部品はつぶれないよう格子を細かく"""
  out=[]
  for cs in comps(T):
    t=T[cs];P=t.reshape(-1,3);mn,mx=P.min(0),P.max(0);ext=mx-mn
    if ext.max()<0.06 or len(t)<24:out.append(t);continue   # 小さい部品（目・ボタン）はそのまま
    cell=min(cell_max,max(0.018,np.sort(ext)[1]/2.6))       # 2番目に小さい幅で決める（板状の部品も形が残る）
    c=(mn+mx)/2;q=np.round((P-c)/cell).astype(np.int64)
    _,vid,cnt=np.unique(q,axis=0,return_inverse=True,return_counts=True);vid=vid.reshape(-1)
    rep=np.zeros((vid.max()+1,3));np.add.at(rep,vid,P);rep/=cnt[:,None]
    f=vid.reshape(-1,3);ok=(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])
    f=f[ok]
    if len(f)<4:out.append(t);continue
    k=np.sort(f,1);_,u=np.unique(k,axis=0,return_index=True);f=f[np.sort(u)]
    out.append(rep[f])
  return np.concatenate(out) if out else T[:0]
def run(src,dst,major=False,cell=0.09,pal=None,dec=True):
  j,bb=load(src);pal=pal or {}
  par={}
  for i,n in enumerate(j['nodes']):
    for c in n.get('children',[]):par[c]=i
  def in_head(i):
    while i is not None:
      if j['nodes'][i].get('name')=='Head':return True
      i=par.get(i)
    return False
  mesh_node={n['mesh']:i for i,n in enumerate(j['nodes']) if 'mesh' in n}
  out=bytearray();views=[];accs=[];before=after=0
  def add(arr,target,mm=False):
    nonlocal out
    while len(out)%4:out+=b'\0'
    off=len(out);out+=arr.tobytes();v={'buffer':0,'byteOffset':off,'byteLength':arr.nbytes}
    if target:v['target']=target
    views.append(v);a={'bufferView':len(views)-1,'componentType':{np.dtype(np.float32):5126,np.dtype(np.uint32):5125,np.dtype(np.uint16):5123}[arr.dtype],'count':len(arr),'type':'VEC3' if arr.ndim>1 else 'SCALAR'}
    if mm:a['min']=arr.min(0).tolist();a['max']=arr.max(0).tolist()
    accs.append(a);return len(accs)-1
  for mi,m in enumerate(j['meshes']):
    hd=in_head(mesh_node.get(mi))
    for p in m['primitives']:
      P=acc(j,bb,p['attributes']['POSITION']).astype(np.float64);I=acc(j,bb,p['indices']).reshape(-1).astype(np.int64) if 'indices' in p else np.arange(len(P))
      mat=j['materials'][p.get('material',0)];before+=len(I)//3
      if major and hd and FACE.search(mat.get('name','')):   # 主要人物の顔：そのまま（滑らか）
        N=acc(j,bb,p['attributes']['NORMAL']).astype(np.float32);V=P.astype(np.float32);idx=I.astype(np.uint32);after+=len(I)//3
      else:
        T=P[I.reshape(-1,3)]
        if dec and not KEEP.search(mat.get('name','')):T=cluster(T,cell)   # 目・ほお・口などの小さい顔のパーツは形を保つ（陰影だけカクカク）
        after+=len(T)
        fn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);fn/=np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-12)
        V=T.reshape(-1,3).astype(np.float32);N=np.repeat(fn,3,0).astype(np.float32);idx=np.arange(len(V),dtype=np.uint32)
      if len(V)<65536:idx=idx.astype(np.uint16)
      p['attributes']={'POSITION':add(V,34962,True),'NORMAL':add(N,34962)};p['indices']=add(idx,34963);p.pop('mode',None)
  for m in j['materials']:
    pb=m.setdefault('pbrMetallicRoughness',{})
    if m.get('name') in pal:pb['baseColorFactor']=s2l(pal[m['name']])+[1]
    pb['roughnessFactor']=0.6 if not pb.get('metallicFactor') else pb['roughnessFactor'];pb.setdefault('metallicFactor',0)
  j['buffers']=[{'byteLength':len(out)}];j['bufferViews']=views;j['accessors']=accs
  for k in ('images','textures','samplers'):j.pop(k,None)
  js=json.dumps(j,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4)
  while len(out)%4:out+=b'\0'
  with open(dst,'wb') as f:
    f.write(struct.pack('<4sII',b'glTF',2,12+8+len(js)+8+len(out)));f.write(struct.pack('<I4s',len(js),b'JSON'));f.write(js);f.write(struct.pack('<I4s',len(out),b'BIN\0'));f.write(out)
  print('%s → %s  三角形 %d → %d'%(src,dst,before,after))
if __name__=='__main__':
  a=sys.argv[1:];major='--major' in a;cell=0.09;pal=None
  if '--cell' in a:cell=float(a[a.index('--cell')+1])
  if '--pal' in a:pal=json.loads(a[a.index('--pal')+1])
  run(a[0],a[1],major,cell,pal,'--nodec' not in a)
