"""モンスターのアイコン（96×96の透明PNG）を、高品質モデルから描いて game/icons/mon/<id>.png に保存する。
メニューの手持ち・図鑑で使う。モデルを差し替えたら、その id だけ作り直せばよい。
使い方: python3 tools/make_icons.py [id ...]   （省略で全部。作り直しは --force）"""
import sys,os,json,math,glob
import numpy as np,cv2
from PIL import Image
from multiprocessing import Pool
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.join(R,'tools'))
import preview as PV
OUT=os.path.join(R,'game','icons','mon');S=240;SIZE=96
def render_rgba(parts,yaw):
  img=PV.render(parts,yaw,S).convert('RGB');a=np.array(img).astype(int)
  bg=np.array([0.96,0.95,0.92])*255;mask=(np.abs(a-bg).sum(-1)>6).astype(np.uint8)*255
  # まわりに うかぶ 小さな つぶ（雪など）は、小さく すると ゴミに 見えるので 消す
  n,lab,st,_=cv2.connectedComponentsWithStats(mask,connectivity=8);mask[np.isin(lab,[i for i in range(1,n) if st[i,4]<30])]=0
  im=Image.fromarray(np.dstack([a.astype(np.uint8),mask]),'RGBA');bb=im.getbbox()
  if bb:im=im.crop(bb)
  w,h=im.size;s=max(w,h);sq=Image.new('RGBA',(s,s),(0,0,0,0));sq.paste(im,((s-w)//2,(s-h)//2));return sq.resize((SIZE,SIZE),Image.LANCZOS)
def job(a):
  mid,glb=a
  try:
    parts=PV.gather(glb);render_rgba(parts,math.radians(-28)).save(os.path.join(OUT,mid+'.png'),optimize=True);return mid,'ok'
  except Exception as e:return mid,'ERR '+str(e)[:80]
if __name__=='__main__':
  os.makedirs(OUT,exist_ok=True);force='--force' in sys.argv;want=[x for x in sys.argv[1:] if not x.startswith('--')]
  M=json.load(open(os.path.join(R,'data','monsters.json')))['monsters'];jobs=[]
  for m in M:
    if not m.get('id') or not m.get('model'):continue
    if want and m['id'] not in want:continue
    if not force and not want and os.path.exists(os.path.join(OUT,m['id']+'.png')):continue
    g=os.path.join(R,'dist','hqcache',m['model']+'.glb')
    if not os.path.exists(g):g=os.path.join(R,'assets','models','monsters',m['model']+'.glb')
    if os.path.exists(g):jobs.append((m['id'],g))
  print(len(jobs),'体を描きます')
  with Pool(max(1,os.cpu_count())) as p:
    for mid,r in p.imap_unordered(job,jobs):
      if r!='ok':print(mid,r)
  print('おわり',len(os.listdir(OUT)))
