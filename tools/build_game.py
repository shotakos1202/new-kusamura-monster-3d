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
print('出力:',OUT,'モデル',n,'体','見つからない:',miss)
