"""顔・体のパーツが左右逆のノード（例：右側の角が Wing.L）に入っている glb を直す。
使い方: python3 tools/fix_face_parts.py assets/models/monsters/*.glb
- ノードの原点と反対側にあるパーツを、頭（Head）の範囲内なら Head に、そうでなければ体（Body など）に移す。
- 位置はノードの差分だけずらして書き戻すので、見た目は変わらず、動きだけ正しくなる。
"""
import struct,json,sys,os
BODY=('Body','Chassis','Base','Trunk','Lamp','Paper','Cap','Pedestal')
EXTRA={'093-uppy':[('Crown',lambda c:c[2]>0.2)]}  # 頭の前面に付いている冠の花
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
def fix(f):
  j,bin_=rd(f);N=j['nodes'];key=os.path.basename(f)[:-4]
  byname={n.get('name'):i for i,n in enumerate(N)}
  T=lambda i:N[i].get('translation',[0,0,0])
  head=byname.get('Head');body=next((byname[b] for b in BODY if b in byname),None)
  def prims(i):return j['meshes'][N[i]['mesh']]['primitives'] if 'mesh' in N[i] else []
  def box(i,p):
    a=j['accessors'][p['attributes']['POSITION']];t=T(i)
    return [a['min'][k]+t[k] for k in range(3)],[a['max'][k]+t[k] for k in range(3)]
  hb=None
  if head is not None:
    bs=[box(head,p) for p in prims(head)];hb=([min(b[0][k] for b in bs) for k in range(3)],[max(b[1][k] for b in bs) for k in range(3)])
  moves=[]
  for i,n in enumerate(N):
    if 'mesh' not in n or i in (head,body):continue
    tx=T(i)[0]
    for p in prims(i):
      mn,mx=box(i,p);c=[(mn[k]+mx[k])/2 for k in range(3)]
      wrong=(tx<-0.05 and c[0]>0.02) or (tx>0.05 and c[0]<-0.02)
      extra=any(n.get('name')==nm and fn(c) for nm,fn in EXTRA.get(key,[]))
      if not(wrong or extra):continue
      inhead=hb and all(hb[0][k]-0.05<=c[k]<=hb[1][k]+0.05 for k in range(3))
      dst=head if (inhead and head is not None) else body
      if dst is None:continue
      moves.append((i,p,dst))
  for i,p,dst in moves:
    d=[T(i)[k]-T(dst)[k] for k in range(3)]
    a=j['accessors'][p['attributes']['POSITION']];bv=j['bufferViews'][a['bufferView']]
    st=bv.get('byteStride',12);base=bv.get('byteOffset',0)+a.get('byteOffset',0)
    new=bytearray()
    for v in range(a['count']):
      x,y,z=struct.unpack_from('<3f',bin_,base+v*st);new+=struct.pack('<3f',x+d[0],y+d[1],z+d[2])
    while len(bin_)%4:bin_+=b'\0'
    off=len(bin_);bin_+=new
    j['bufferViews'].append({'buffer':0,'byteOffset':off,'byteLength':len(new),'target':34962})
    na=dict(a);na['bufferView']=len(j['bufferViews'])-1;na.pop('byteOffset',None)
    na['min']=[a['min'][k]+d[k] for k in range(3)];na['max']=[a['max'][k]+d[k] for k in range(3)]
    j['accessors'].append(na);p['attributes']=dict(p['attributes']);p['attributes']['POSITION']=len(j['accessors'])-1
    j['meshes'][N[i]['mesh']]['primitives'].remove(p);j['meshes'][N[dst]['mesh']]['primitives'].append(p)
  if moves:wr(f,j,bin_)
  return [(N[i].get('name'),N[dst].get('name')) for i,p,dst in moves]
if __name__=='__main__':
  for f in sys.argv[1:]:
    r=fix(f)
    if r:
      from collections import Counter
      print(os.path.basename(f),dict(Counter(f'{a}→{b}' for a,b in r)))
