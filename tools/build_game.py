"""ゲーム本体（game/）を公開用にまとめる。モデルには高品質化パス（tools/hq_pass.py）をかけてから変換する。
game/ のファイル、data/*.json、assets/models/monsters/*.glb（Web用の .gltf.json に変換）を出力先にコピーする。
使い方: python3 tools/build_game.py [出力先]   （既定: dist/game）"""
import os,sys,json,shutil,struct,base64,subprocess,time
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
os.makedirs(os.path.join(OUT,'data'));os.makedirs(os.path.join(OUT,'models'),exist_ok=True)
for f in ['monsters.json','moves.json','types.json']:shutil.copy(os.path.join(R,'data',f),os.path.join(OUT,'data',f))
M=json.load(open(os.path.join(R,'data','monsters.json')))['monsters'];n=0;miss=[]
for m in M:
  k=m.get('model')
  if not k:continue
  src=os.path.join(R,'assets','models','monsters',k+'.glb')
  if not os.path.exists(src):miss.append(k);continue
  cache=os.path.join(R,'dist','hqcache');os.makedirs(cache,exist_ok=True);hq=os.path.join(cache,k+'.glb')
  if not os.path.exists(hq) or os.path.getmtime(hq)<max(os.path.getmtime(src),os.path.getmtime(os.path.join(R,'tools','hq_pass.py'))):hq_run(src,hq)
  glb_to_gltf(hq,os.path.join(OUT,'models',k+'.gltf.json'));n+=1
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
print('出力:',OUT,'モデル',n,'体','見つからない:',miss)
