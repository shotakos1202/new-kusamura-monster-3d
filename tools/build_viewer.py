"""モンスター管理（図鑑）の ページを、いまの ゲームの データで 作る。モンスター・技・3Dモデル・動きを 変えたら これを 実行し、
できた ものを アーティファクト「くさむらモンスター3D モンスター管理」に 出し直す（本人の 希望：モンスターに 変更が あれば 図鑑も 更新する）。
ページの もとは prototype/viewer.html。動きと 痛い顔は ゲームの js から そのまま 取りこむ（図鑑だけ 古い 動きに なるのを 防ぐ）。
使い方: python3 tools/build_game.py && python3 tools/build_viewer.py [出力先]   （既定: dist/viewer）"""
import os,sys,shutil,hashlib,json,re,time
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));G=os.path.join(R,'dist','game')
OUT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.join(R,'dist','viewer')
rd=lambda *p:open(os.path.join(R,*p),encoding='utf-8').read()
def cut(s,a,b):
  i=s.index(a);return s[i:s.index(b,i)]
mj,fx=rd('game','js','monsters.js'),rd('game','js','fx.js')
shared=cut(mj,'const KIND_OVR=','function makeMon(')+cut(fx,'function findEyes(','function knock(')
if os.path.exists(OUT):shutil.rmtree(OUT)
os.makedirs(os.path.join(OUT,'data'));os.makedirs(os.path.join(OUT,'models'));H=hashlib.sha256()
for f in('monsters.json','moves.json','types.json'):shutil.copy(os.path.join(R,'data',f),os.path.join(OUT,'data',f));H.update(rd('data',f).encode())
n=0
for m in json.loads(rd('data','monsters.json'))['monsters']:
  k=m.get('model')
  for q in [k]+[k+'-'+f for f in m.get('forms') or []] if k else []:
    s=os.path.join(G,'models',q+'.gltf.json');shutil.copy(s,os.path.join(OUT,'models',q+'.gltf.json'));H.update(open(s,'rb').read());n+=1
h=rd('prototype','viewer.html');assert '/*SHARED*/' in h
h=h.replace('/*SHARED*/',shared,1);H.update(h.encode())
t=time.gmtime(time.time()+9*3600);h=h.replace('__BUILD__',H.hexdigest()[:12]).replace('__DATE__','%d/%d'%(t.tm_mon,t.tm_mday))
open(os.path.join(OUT,'index.html'),'w',encoding='utf-8').write(h);print('出力:',OUT,'モデル',n)
