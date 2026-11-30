"""新規モンスター（N01〜）の glb を取り込む：保存→顔パーツ修正→検査→Web用変換→monsters.json 更新。
使い方: python3 tools/ingest_new.py <glbファイル...>"""
import struct,json,base64,os,shutil,sys,re,subprocess
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));V='/home/claude/viewer'
sys.path.insert(0,os.path.join(R,'tools'));from fix_face_parts import fix
def load(f):
  b=open(f,'rb').read();cl,_=struct.unpack('<I4s',b[12:20]);return b,json.loads(b[20:20+cl]),20+cl
D=json.load(open(f'{R}/data/monsters.json'));by={m['code']:m for m in D['monsters']}
rows=[]
for f in sys.argv[1:]:
  base=os.path.basename(f);m=re.search(r'(N\d\d)-([a-z0-9-]+)\.glb$',base);code,nm=m.group(1),m.group(2);key=f'{code}-{nm}'
  dst=f'{R}/assets/models/monsters/{key}.glb'
  for old in [x for x in os.listdir(f'{R}/assets/models/monsters') if x.startswith(code+'-') and x!=key+'.glb']:os.remove(f'{R}/assets/models/monsters/{old}')
  shutil.copy(f,dst);moved=fix(dst)
  b,j,o=load(dst)
  mn=[9]*3;mx=[-9]*3;tri=0
  def walk(i,off):
    global tri
    n=j['nodes'][i];t=n.get('translation',[0,0,0]);q=[off[k]+t[k] for k in range(3)]
    if 'mesh' in n:
      for p in j['meshes'][n['mesh']]['primitives']:
        a=j['accessors'][p['attributes']['POSITION']];acc=j['accessors'][p['indices']] if 'indices' in p else a;tri+=acc['count']//3
        for k in range(3):mn[k]=min(mn[k],a['min'][k]+q[k]);mx[k]=max(mx[k],a['max'][k]+q[k])
    for c in n.get('children',[]):walk(c,q)
  for r in j['scenes'][j.get('scene',0)]['nodes']:walk(r,[0,0,0])
  em=sum(1 for m in j.get('materials',[]) if m.get('emissiveFactor') and max(m['emissiveFactor'])>0)
  names=[n.get('name') for n in j['nodes']]
  head=next((i for i,n in enumerate(j['nodes']) if n.get('name')=='Head'),None);eyes=0
  if head is not None and 'mesh' in j['nodes'][head]:
    for p in j['meshes'][j['nodes'][head]['mesh']]['primitives']:
      c=j['materials'][p.get('material',0)]['pbrMetallicRoughness'].get('baseColorFactor',[1,1,1]);a=j['accessors'][p['attributes']['POSITION']]
      if sum(c[:3])/3<0.15 and max(a['max'][0]-a['min'][0],a['max'][1]-a['min'][1])<0.24 and abs((a['max'][0]+a['min'][0])/2)>0.04:eyes+=1
  bl,_=struct.unpack('<I4s',b[o:o+8]);bb=b[o+8:o+8+bl]
  j['buffers'][0]['uri']='data:application/octet-stream;base64,'+base64.b64encode(bb).decode();j['buffers'][0]['byteLength']=len(bb)
  json.dump(j,open(f'{V}/models/{key}.gltf.json','w'),separators=(',',':'))
  mm=by[code];mm['model']=key;mm['status']='届いた'
  rows.append((key,round(mx[1]-max(0,mn[1]),2),round(mn[1],2),round(max(mx[0]-mn[0],mx[2]-mn[2]),2),tri,em,eyes,'Head' in names,len(moved),[x for x in names[1:]]))
json.dump(D,open(f'{R}/data/monsters.json','w'),ensure_ascii=False,indent=1);shutil.copy(f'{R}/data/monsters.json',f'{V}/data/monsters.json')
print('key,高さ,浮き,幅奥行,三角形,発光,目(Head内),Head有,修正数,部位')
for r in rows:print(r)
