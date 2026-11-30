import struct,json,base64,os,shutil,sys,re
R='/home/claude/new-kusamura-monster-3d';V='/home/claude/viewer'
src=open('/home/claude/shotakos1202/kusamura-monster/src/game.js').read()
SPN={m[0]:m[1] for m in re.findall(r"(?:SP\.)?([a-z0-9_]+)\s*[:=]\s*\{(?:type2:'[a-z]+',)?name:'([^']+)'",src)}
SPT={m[0]:m[1] for m in re.findall(r"(?:SP\.)?([a-z0-9_]+)\s*[:=]\s*\{(?:type2:'[a-z]+',)?name:'[^']+',type:'([a-z]+)'",src)}
import difflib
out=[]
for f in sys.argv[1:]:
  b=open(f,'rb').read();cl,_=struct.unpack('<I4s',b[12:20]);j=json.loads(b[20:20+cl]);o=20+cl
  base=os.path.basename(f);base=base[base.index('-')+1:-4];no,rid=base.split('-',1)
  form=''
  if '-' in rid:rid,form=rid.split('-',1)
  fix=rid if rid in SPN else (difflib.get_close_matches(rid,SPN.keys(),1,0.6) or [rid])[0]
  k=f'{no}-{fix}'+(f'-{form}' if form else '')
  mn=[9]*3;mx=[-9]*3;tri=[0]
  def walk(i,off):
    n=j['nodes'][i];t=n.get('translation',[0,0,0]);q=[off[x]+t[x] for x in range(3)]
    if 'mesh' in n:
      for p in j['meshes'][n['mesh']]['primitives']:
        a=j['accessors'][p['attributes']['POSITION']];acc=j['accessors'][p['indices']] if 'indices' in p else a;tri[0]+=acc['count']//3
        for x in range(3):mn[x]=min(mn[x],a['min'][x]+q[x]);mx[x]=max(mx[x],a['max'][x]+q[x])
    for c in n.get('children',[]):walk(c,q)
  for r in j['scenes'][j.get('scene',0)]['nodes']:walk(r,[0,0,0])
  em=sum(1 for m in j.get('materials',[]) if m.get('emissiveFactor') and max(m['emissiveFactor'])>0)
  issues=[]
  if abs(mn[1])>0.05:issues.append('足元がずれ(%.2f)'%mn[1])
  if mx[1]<0.6 or mx[1]>2.2:issues.append('高さ%.2f'%mx[1])
  if tri[0]>8000:issues.append('重い')
  if j.get('animations') or j.get('skins'):issues.append('アニメ/骨あり')
  parts=[n.get('name') for n in j['nodes'][1:]]
  shutil.copy(f,f'{R}/assets/models/monsters/{k}.glb')
  bl,bt=struct.unpack('<I4s',b[o:o+8]);bb=b[o+8:o+8+bl]
  j['buffers'][0]['uri']='data:application/octet-stream;base64,'+base64.b64encode(bb).decode();j['buffers'][0]['byteLength']=len(bb)
  json.dump(j,open(f'{V}/models/{k}.gltf.json','w'),separators=(',',':'))
  out.append((k,SPN.get(fix,'?'),SPT.get(fix,'?'),tri[0],round(mx[1],2),em,parts,issues,rid!=fix and rid))
# viewer names + ids
s=open(f'{V}/index.html').read()
names=json.loads(re.search(r'const NAMES=(\{.*?\}),IDS=',s).group(1))
FORMS={'jashin':'邪神'}
for k,n,*_ in out:
  fm=k.split('-')[2] if k.count('-')>=2 else ''
  names[k]=n+(f'（{FORMS.get(fm,fm)}）' if fm else '')
ids=sorted(x[:-10] for x in os.listdir(f'{V}/models'))
s=re.sub(r'const NAMES=\{.*?\},IDS=\[[^\]]*\];','const NAMES='+json.dumps(names,ensure_ascii=False)+',IDS='+json.dumps(ids)+';',s)
open(f'{V}/index.html','w').write(s);shutil.copy(f'{V}/index.html',f'{R}/prototype/viewer.html')
for r in out:print(r)
print('total',len(ids))
