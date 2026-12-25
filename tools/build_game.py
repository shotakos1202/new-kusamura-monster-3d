"""ゲーム本体（game/）を公開用にまとめる。モデルには高品質化パス（tools/hq_pass.py）をかけてから変換する。
game/ のファイル、data/*.json、assets/models/monsters/*.glb（Web用の .gltf.json に変換）を出力先にコピーする。
使い方: python3 tools/build_game.py [出力先]   （既定: dist/game）"""
import os,sys,json,shutil,struct,base64,subprocess,time,hashlib
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from hq_pass import run as hq_run
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.join(R,'dist','game')
def glb_to_gltf(src,dst):
  b=open(src,'rb').read();cl,_=struct.unpack('<I4s',b[12:20]);j=json.loads(b[20:20+cl]);o=20+cl
  bl,_=struct.unpack('<I4s',b[o:o+8]);bb=b[o+8:o+8+bl]
  j['buffers'][0]['uri']='data:application/octet-stream;base64,'+base64.b64encode(bb).decode();j['buffers'][0]['byteLength']=len(bb)
  json.dump(j,open(dst,'w'),separators=(',',':'))
if os.path.exists(OUT):shutil.rmtree(OUT)
shutil.copytree(os.path.join(R,'game'),OUT)
# オープニング動画（v13。作り方は docs/opening.md）。中身が違えば公開を止める。
os.makedirs(os.path.join(OUT,'video'),exist_ok=True)
with open(os.path.join(R,'assets','video','opening-v13.mp4'),'rb') as f:buf=f.read()
if hashlib.sha256(buf).hexdigest()!='6564770434d63092e4f4867a5a200c8ab86650f7b8f89b9a9d60ce22665b4b56':
  raise ValueError('オープニング動画の内容が想定と一致しません')
open(os.path.join(OUT,'video','kusamon3d-opening-v13.mp4'),'wb').write(buf)
for q in ['wide','square','tall']:  # スタッフロールの 背景（tools/film_roll.py で 作る）
  if os.path.exists(os.path.join(R,'assets','video','roll-'+q+'.mp4')):shutil.copy(os.path.join(R,'assets','video','roll-'+q+'.mp4'),os.path.join(OUT,'video','roll-'+q+'.mp4'))
shutil.copy(os.path.join(R,'assets','video','ura-ending.mp4'),os.path.join(OUT,'video','ura-ending.mp4'))  # 裏エンディング（tools/ura/ で 作る）
shutil.copytree(os.path.join(R,'assets','bgm'),os.path.join(OUT,'audio'))  # BGM（tools/bgm/ で 作る）
os.makedirs(os.path.join(OUT,'data'));os.makedirs(os.path.join(OUT,'models'),exist_ok=True)
for f in ['monsters.json','moves.json','types.json']:shutil.copy(os.path.join(R,'data',f),os.path.join(OUT,'data',f))
M=json.load(open(os.path.join(R,'data','monsters.json')))['monsters'];n=0;miss=[]
for m in M:
  k=m.get('model')
  if not k:continue
  for fm in m.get('forms') or []:
    fs=os.path.join(R,'assets','models','monsters',k+'-'+fm+'.glb')
    if os.path.exists(fs):glb_to_gltf(fs,os.path.join(OUT,'models',k+'-'+fm+'.gltf.json'))
  src=os.path.join(R,'assets','models','monsters',k+'.glb')
  if not os.path.exists(src):miss.append(k);continue
  cache=os.path.join(R,'dist','hqcache');os.makedirs(cache,exist_ok=True);hq=os.path.join(cache,k+'.glb')
  if not os.path.exists(hq) or os.path.getmtime(hq)<max(os.path.getmtime(src),os.path.getmtime(os.path.join(R,'tools','hq_pass.py'))):hq_run(src,hq)
  glb_to_gltf(hq,os.path.join(OUT,'models',k+'.gltf.json'));n+=1
# 主人公（assets/models/hero）：確認用デモの動きとマントの焼き込み変形（モーフ）を外し、使うデータだけに詰めて変換する
def hero_gltf(src,dst):
  b=open(src,'rb').read();cl,_=struct.unpack('<I4s',b[12:20]);j=json.loads(b[20:20+cl]);o=20+cl;bl,_=struct.unpack('<I4s',b[o:o+8]);bb=b[o+8:o+8+bl]
  j.pop('animations',None)
  for m in j['meshes']:
    m.pop('weights',None);(m.get('extras') or {}).pop('targetNames',None)
    for pr in m['primitives']:pr.pop('targets',None)
  used=sorted({a for m in j['meshes'] for pr in m['primitives'] for a in list(pr['attributes'].values())+([pr['indices']] if 'indices' in pr else [])})
  amap={a:i for i,a in enumerate(used)};acc=[j['accessors'][a] for a in used]
  bvs=sorted({x['bufferView'] for x in acc});out=bytearray();nb=[]
  for v in bvs:
    bv=dict(j['bufferViews'][v]);d=bb[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]
    while len(out)%4:out.append(0)
    bv['byteOffset']=len(out);out+=d;nb.append(bv)
  vmap={v:i for i,v in enumerate(bvs)}
  for x in acc:x['bufferView']=vmap[x['bufferView']]
  for m in j['meshes']:
    for pr in m['primitives']:
      pr['attributes']={k:amap[v] for k,v in pr['attributes'].items()}
      if 'indices' in pr:pr['indices']=amap[pr['indices']]
  j['accessors']=acc;j['bufferViews']=nb
  j['buffers']=[{'byteLength':len(out),'uri':'data:application/octet-stream;base64,'+base64.b64encode(bytes(out)).decode()}]
  json.dump(j,open(dst,'w'),separators=(',',':'))
HD=os.path.join(R,'assets','models','hero')
if os.path.exists(os.path.join(HD,'kusamon2-hero-motion.glb')):
  hero_gltf(os.path.join(HD,'kusamon2-hero-motion.glb'),os.path.join(OUT,'models','hero.gltf.json'))
  shutil.copy(os.path.join(HD,'cape-input.json'),os.path.join(OUT,'models','hero-cape.json'))
# 人物（assets/models/npc/<名前>.glb）：主人公と同じく、確認用の動きを外して models/npc_<名前>.gltf.json に変換する
ND=os.path.join(R,'assets','models','npc')
if os.path.isdir(ND):
  for f in sorted(os.listdir(ND)):
    if f.endswith('.glb'):hero_gltf(os.path.join(ND,f),os.path.join(OUT,'models','npc_'+f[:-4]+'.gltf.json'))
# キャッシュ対策：データとモデルの読み込みに版番号を付ける
try:ver=subprocess.check_output(['git','-C',R,'rev-parse','--short','HEAD'],text=True).strip()
except Exception:ver=str(int(time.time()))
p=os.path.join(OUT,'js','data.js');s=open(p).read().replace("const DATA_V='?v=1';","const DATA_V='?v=%s';"%ver);open(p,'w').write(s)
# バージョンアップ用：いまの版（js/version.js）と、最新版の確認用ファイル（version.json）
try:cd,msg=subprocess.check_output(['git','-C',R,'log','-1','--format=%cI%n%s'],text=True).strip().split('\n',1)
except Exception:cd,msg=time.strftime('%Y-%m-%dT%H:%M:%S+09:00'),''
import datetime
try:cd=datetime.datetime.fromisoformat(cd).astimezone(datetime.timezone(datetime.timedelta(hours=9))).strftime('%Y/%m/%d %H:%M')
except Exception:pass
VJ={'v':ver,'date':cd,'msg':msg[:200]}
json.dump(VJ,open(os.path.join(OUT,'version.json'),'w'),ensure_ascii=False)
open(os.path.join(OUT,'js','version.js'),'w').write('// version：いまの版（ビルド時に自動で書きこみ）\nconst APP_VER='+json.dumps(VJ,ensure_ascii=False)+';\n')
# マップ管理ツール（maptool.html）：index.html と同じスクリプトを読み込んで、ゲーム画面の代わりにツールを重ねる
import re
h=open(os.path.join(OUT,'index.html')).read()
h2=re.sub(r'<title>.*?</title>','<title>くさむらモンスター3D マップ管理</title>',h,count=1)
h2=re.sub(r'<link rel="manifest"[^>]*>\n?','',h2)
h2=re.sub(r'<script>/\* ホーム画面インストール用.*?</script>\n?','',h2,flags=re.S)
h2=h2.replace('</head>','<link rel="stylesheet" href="maptool.css?v=%s">\n<script>window.MAPTOOL=1;document.documentElement.classList.add(\'mt\');</script>\n</head>'%ver,1)
h2=h2.replace('<script src="js/main.js"></script>','<script src="js/main.js"></script>\n<script src="js/maptool.js?v=%s"></script>'%ver,1)
assert 'js/maptool.js' in h2 and 'window.MAPTOOL' in h2 and 'serviceWorker' not in h2,'maptool.html を作れませんでした'
# プログラムにも版番号を付けて、古いファイルが残らないようにする
addv=lambda t:re.sub(r'src="(js/[^"?]+\.js)"',lambda m:'src="%s?v=%s"'%(m.group(1),ver),t)
h2=addv(h2);open(os.path.join(OUT,'index.html'),'w').write(addv(h))
open(os.path.join(OUT,'maptool.html'),'w').write(h2)
# ストーリー管理ツール（storytool.html）：台本とフラグをゲームのコードから集めて js/story_index.js に書き出し、版番号を付ける
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import story_index
nb,nf=story_index.write(os.path.join(R,'game'),os.path.join(OUT,'js','story_index.js'))
st=open(os.path.join(OUT,'storytool.html')).read()
st=addv(st).replace('href="storytool.css"','href="storytool.css?v=%s"'%ver)
assert 'js/story_index.js' in st,'storytool.html を作れませんでした'
open(os.path.join(OUT,'storytool.html'),'w').write(st)
print('ストーリー管理：台本',nb,'か所・フラグ',nf,'こ')
print('出力:',OUT,'モデル',n,'体','見つからない:',miss)
