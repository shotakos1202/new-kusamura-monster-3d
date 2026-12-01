"""ChatGPTの作り込み版モデルをまとめて取り込む（.glb または .zip を何個でも）。
ファイル名から対象を探す：「001-hinokon.glb」「N38-dusk-raven.glb」「hinokon.glb」「ヒノコン.glb」のどれでもよい。
やること：元ファイルの置き換え → 顔パーツの左右チェック → 旧モデルと可動ノード名・階層を照合 → 高品質化パス → 管理ツール用に変換 → 報告
使い方: python3 tools/ingest_hq.py <glbかzip...>"""
import sys,os,re,json,shutil,zipfile,tempfile,struct,base64
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.join(R,'tools'))
from fix_face_parts import fix
from hq_pass import run as hq_run,load
V='/home/claude/viewer'
MD=json.load(open(os.path.join(R,'data','monsters.json')))['monsters']
def find(base):
  s=os.path.splitext(os.path.basename(base))[0];s=re.sub(r'^[0-9a-f]{8}-','',s)  # アップロード時の先頭の英数字を除く
  if 'jashin' in s.lower():return None,'094-minezou-jashin'
  for m in MD:
    k=m.get('model')
    if not k:continue
    if s==k or s.startswith(m['code']+'-') or s==m['code'] or s==m['id'] or s==m['name'] or s.split('-',1)[-1]==k.split('-',1)[-1]:return m,k
  num=re.match(r'^(\d{3}|N\d{2})',s)
  if num:  # 番号が付いていれば番号で決める（綴り違い対策）
    for m in MD:
      k=m.get('model')
      if k and k.split('-')[0]==num.group(1):return m,k
  low=s.lower()
  for m in MD:  # 綴りが少し違う（piyot→piyotto など）
    k=m.get('model')
    if k and len(low)>=4 and (m['id'].startswith(low) or low.startswith(m['id'][:5])):return m,k
  return None,None
def nodes(f):
  j,_=load(f);return {n.get('name'):[j['nodes'][c].get('name') for c in n.get('children',[])] for n in j['nodes']}
def g2(src,dst):
  b=open(src,'rb').read();cl,_=struct.unpack('<I4s',b[12:20]);j=json.loads(b[20:20+cl]);o=20+cl;bl,_=struct.unpack('<I4s',b[o:o+8]);bb=b[o+8:o+8+bl]
  j['buffers'][0]['uri']='data:application/octet-stream;base64,'+base64.b64encode(bb).decode();j['buffers'][0]['byteLength']=len(bb);json.dump(j,open(dst,'w'),separators=(',',':'))
files=[]
tmp=tempfile.mkdtemp()
for a in sys.argv[1:]:
  if a.lower().endswith('.zip'):
    with zipfile.ZipFile(a) as z:
      for n in z.namelist():
        if n.lower().endswith('.glb') and not n.startswith('__MACOSX'):p=os.path.join(tmp,os.path.basename(n));open(p,'wb').write(z.read(n));files.append(p)
  elif a.lower().endswith('.glb'):files.append(a)
def reparent_orb(f):
  # N36：くちばしにくわえた小石（Orb）が頭と別に浮く → Head の子にして Pebble にする
  import struct as S
  b=open(f,'rb').read();cl,_=S.unpack('<I4s',b[12:20]);j=json.loads(b[20:20+cl]);rest=b[20+cl:]
  N=j['nodes'];nm={n.get('name'):i for i,n in enumerate(N)}
  if 'Orb' not in nm or 'Head' not in nm:return False
  o,h=nm['Orb'],nm['Head'];root=next(i for i,n in enumerate(N) if o in n.get('children',[]))
  if root==h:return False
  N[root]['children'].remove(o);N[h].setdefault('children',[]).append(o)
  to=N[o].get('translation',[0,0,0]);th=N[h].get('translation',[0,0,0]);N[o]['translation']=[to[k]-th[k] for k in range(3)];N[o]['name']='Pebble'
  js=json.dumps(j,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4)
  open(f,'wb').write(S.pack('<4sII',b'glTF',2,12+8+len(js)+len(rest))+S.pack('<I4s',len(js),b'JSON')+js+rest);return True
print('対象,旧ノードとの照合,顔パーツ修正,高品質化')
for f in files:
  m,k=find(f)
  if not k:print(os.path.basename(f),'→ 対象が見つからない（ファイル名を確認）');continue
  dst=os.path.join(R,'assets','models','monsters',k+'.glb');old=nodes(dst) if os.path.exists(dst) else {}
  shutil.copy(f,dst);moved=fix(dst)
  if k.startswith('N36') and reparent_orb(dst):print('  N36：小石（Orb）を頭の子に付け直し、名前を Pebble に')
  new=nodes(dst)
  miss=[n for n in old if n not in new and n and not n.startswith('Eye')];add=[n for n in new if n not in old and n]
  chk='一致' if not miss else '旧にあって新にない: '+','.join(miss)
  if add:chk+=' / 新しく増えた: '+','.join(add)
  hq=os.path.join(R,'dist','hqcache',k+'.glb');os.makedirs(os.path.dirname(hq),exist_ok=True);rep=hq_run(dst,hq)
  if os.path.isdir(V+'/models'):g2(hq,f'{V}/models/{k}.gltf.json')
  print(k,'|',chk,'|',len(moved) if moved else 0,'|',rep[-1])

# 管理ツールのキャッシュ番号を更新（古いモデルが残って読み込めなくなるのを防ぐ）
import time
vi=V+'/index.html'
if files and os.path.exists(vi):
  t=open(vi).read();t=re.sub(r"const BUILD='[^']*'","const BUILD='%d'"%int(time.time()),t);open(vi,'w').write(t)
  shutil.copy(vi,os.path.join(R,'prototype','viewer.html'))
