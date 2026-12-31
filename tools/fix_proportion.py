"""モンスターの 縦・横・奥行きの 比を 直す（2026-12-31。本人「メブキムシ等 サイズ感や 横縦比が 少し バランス悪い」）。
部位（ノード）ごとに 頂点を のびちぢみ させる。目と、体に ついた 小さな 玉などは 形を つぶさず 位置だけ 動かす。
使い方: python3 tools/fix_proportion.py 元フォルダ 出力フォルダ   （同じ モデルに 2回 かけない こと。元は コミット b98aafe の assets/models/monsters）
大きさ（全体の 倍率）は ここではなく data/monsters.json の vsize で 決める。"""
import json,struct,sys,os
import numpy as np
A=np.array;I=(1,1,1)
# all＝全体の 比、部位名（前方一致）＝その 部位の 比、move＝部位の 付け根の 位置、keep＝小さな 飾りの 形を つぶさない
P={
'N26-sprout-caterpillar':{'keep':1,'Body':(1.08,1.16,.55),'Head':(.94,.98,.90),'Antenna':(1,.90,1),'move':{'Head':(0,.47,.12),'Antenna.L':(-.16,.78,.24),'Antenna.R':(.16,.78,.24)}},
'N48-volt-eel':{'keep':1,'all':(.80,1.0,.60),'Head':(1.12,1.12,1.0),'Fin':(.95,1.05,.80),'Tail':(.85,1,.75)},
'N34-fuzz-spider':{'keep':1,'pain':.55,'all':(1,1,.88),'Fore':(.74,1,.80),'Rear':(.74,1,.80),'Body':(.98,1,.84),'Head':(1,1.02,.95)},
'N27-leaf-cocoon':{'all':(1.16,.98,1.18)},
'N31-kabuto-champion':{'all':(1.14,1,1.16)},
'N22-toxin-king':{'all':(1.20,1,1.20)},
'N40-armored-hound':{'all':(1.16,.90,.94)},
'N43-kiyoshi-panther':{'all':(1.18,1.04,.94),'Head':(1.10,1.10,1.05)},
}
def comps(n,F):
  p=np.arange(n)
  def f(a):
    while p[a]!=a:p[a]=p[p[a]];a=p[a]
    return a
  for a,b,c in F:
    x,y,z=f(a),f(b),f(c);p[y]=x;p[f(z)]=x
  return A([f(i) for i in range(n)])
def run(src,dst,q):
  b=bytearray(open(src,'rb').read());cl=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+cl]);bs=20+cl+8;N=j['nodes'];al=A(q.get('all',I),float);par={c:i for i,n in enumerate(N) for c in n.get('children',[])}
  for n in N:assert 'rotation' not in n and 'scale' not in n and 'matrix' not in n,n
  def view(ai):
    a=j['accessors'][ai];v=j['bufferViews'][a['bufferView']];ct={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']];k={'VEC3':3,'SCALAR':1}[a['type']]
    st=v.get('byteStride') or 0;it=np.dtype(ct).itemsize*k;o=bs+v.get('byteOffset',0)+a.get('byteOffset',0);return np.ndarray((a['count'],k),ct,buffer=b,offset=o,strides=(st or it,np.dtype(ct).itemsize))
  def own(i):   # この 部位に かける 比（名前の 指定が なければ 親の 部位、それも なければ all）
    while i is not None:
      for k in q:
        if k not in('all','move','keep','pain') and (N[i].get('name') or '').startswith(k):return A(q[k],float)*(al if k!='Head' or 'all' not in q else A([max(.9,x) for x in al]))
      i=par.get(i)
    return al
  done=set()
  for i,n in enumerate(N):
    nm=n.get('name') or '';eye='Eye' in nm;k=own(i);pk=own(par[i]) if i in par else al
    if eye and 'pain' in q and 'Highlight' not in nm:n.setdefault('extras',{})['painK']=q['pain']   # 痛い顔「＞＜」の 大きさ
    if nm in q.get('move',{}):n['translation']=list(q['move'][nm])
    elif 'translation' in n:n['translation']=[float(x) for x in A(n['translation'])*pk]
    if 'mesh' not in n or n['mesh'] in done:continue
    done.add(n['mesh'])
    for pr in j['meshes'][n['mesh']]['primitives']:
      ai=pr['attributes']['POSITION'];V=view(ai);M=view(pr['attributes']['NORMAL']) if 'NORMAL' in pr['attributes'] else None;F=view(pr['indices']).reshape(-1,3) if 'indices' in pr else np.arange(len(V)).reshape(-1,3)
      X=V.astype(float);u,inv=np.unique(np.round(X,4),axis=0,return_inverse=True);C=comps(len(u),inv.reshape(-1)[F.astype(int)])[inv.reshape(-1)]
      for c in np.unique(C):
        m=C==c;P_=X[m];sz=np.ptp(P_,axis=0);cen=(P_.max(0)+P_.min(0))/2
        if eye or ('keep' in q and sz.max()<.17):V[m]=cen*k+(P_-cen)    # 目・小さな 飾りは 形を そのまま
        else:
          V[m]=P_*k
          if M is not None:t=M[m].astype(float)/k;M[m]=t/np.maximum(1e-9,np.linalg.norm(t,axis=1,keepdims=True))
      a=j['accessors'][ai];a['min']=[float(x) for x in V.min(0)];a['max']=[float(x) for x in V.max(0)]
  js=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode();js+=b' '*(-len(js)%4);rest=bytes(b[20+cl:])
  open(dst,'wb').write(struct.pack('<4sII',b'glTF',2,20+len(js)+len(rest))+struct.pack('<I4s',len(js),b'JSON')+js+rest)
if __name__=='__main__':
  s,d=sys.argv[1:3]
  for k,q in P.items():run(os.path.join(s,k+'.glb'),os.path.join(d,k+'.glb'),q);print(k)
