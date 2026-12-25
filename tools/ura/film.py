"""裏エンディングの試作を撮る。使い方：python3 tools/ura/film.py 出力(.mp4 か フォルダ) [--at 秒,秒…] [--size 1280x720] [--pr 1.5]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from fbase import *
import cv2,numpy as np
a=sys.argv[1:];o={}
for k in('at','size','pr'):
  if '--'+k in a:i=a.index('--'+k);o[k]=a[i+1];del a[i:i+2]
w,h=map(int,o.get('size','1280x720').split('x'));pr=float(o.get('pr','1.5'));OW,OH=(1920,1080) if 'at' not in o else (w,h)
yy,xx=np.mgrid[0:OH,0:OW].astype(np.float32);vg=(1-0.42*np.clip((((xx/OW-.5)/.72)**2+((yy/OH-.5)/.62)**2),0,1)**1.25)[...,None];rg=np.random.default_rng(1)
def post(j,i):
  """光のにじみ・周りを暗く・色・つぶ"""
  im=cv2.imdecode(np.frombuffer(base64.b64decode(j),np.uint8),1);im=cv2.resize(im,(OW,OH),interpolation=cv2.INTER_AREA).astype(np.float32)/255
  s=cv2.resize(im,(OW//4,OH//4),interpolation=cv2.INTER_AREA);b=np.clip(s-.58,0,1)*1.8;g=cv2.GaussianBlur(b,(0,0),5)*.55+cv2.GaussianBlur(b,(0,0),18)*.45+cv2.GaussianBlur(b,(0,0),52)*.30;im=1-(1-im)*(1-np.clip(cv2.resize(g,(OW,OH)),0,1))
  m=np.clip(im[...,1:2]-np.maximum(im[...,0:1],im[...,2:3]),0,1);im=im+m*np.array([.40,-.40,.02],np.float32)  # 夜の草：緑を 青緑へ
  im=im*vg;l=im.mean(2,keepdims=True);im=im+(im-l)*.10;im=np.clip(im,0,1);im=im*(1-.20*(1-im)*(1-im)*1.)+np.array([.012,.004,0],np.float32)*(1-im)
  e=TT-i/24;im=im*(min(1,max(0,e/.7)))*min(1,(i+1)/14)
  n=rg.normal(0,.010,(OH//2,OW//2,1)).astype(np.float32);im=im+cv2.resize(n,(OW,OH))[...,None];return (np.clip(im,0,1)*255).astype(np.uint8)
with sync_playwright() as p:
  b,pg=start(p,w,h);pg.add_script_tag(path=os.path.join(os.path.dirname(os.path.abspath(__file__)),'pond.js'))
  pg.evaluate("async pr=>{await uraSet();loop=()=>{};VT.now=VT.pn();VT.q=[];VT.on=true;R.setPixelRatio(pr);R.setSize(innerWidth,innerHeight);W=innerWidth;H=innerHeight;cam.aspect=W/H;if(typeof PF!=='undefined')PF.pr=pr;}",pr)
  SHOT="async([T,ms])=>{VT.now+=ms;const t=VT.now/1000;fieldUpdate(ms/1000,t);await uraFrame(T);for(let i=CINE.tw.length-1;i>=0;i--){const w=CINE.tw[i];w.fn(1);w.res();CINE.tw.splice(i,1);}cinePoseRun();grassPushTick(t);await uraFrame(T);uraUni.hasR.value&&uraMirror(fieldScene);uraUni.camP.value.copy(cam.position);R.shadowMap.needsUpdate=true;POST_RAW(fieldScene,cam);return R.domElement.toDataURL('image/jpeg',.96).split(',')[1];}"
  pg.evaluate("()=>{const sv=SH;window.POST_RAW=(s,c)=>{sv.cam=null;R.setRenderTarget(null);R.render(s,c);}}")
  tot=TT=pg.evaluate("uraTOT");t0=time.time()
  if 'at' in o:
    os.makedirs(a[0],exist_ok=True);L=[float(x) for x in o['at'].split(',')]
    for T in L:pg.evaluate(SHOT,[T,42]);cv2.imwrite(f'{a[0]}/{T:05.2f}.jpg',post(pg.evaluate(SHOT,[T,42]),100))
  else:
    n=int(tot*24);ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{OW}x{OH}','-r','24','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',a[0]],stdin=subprocess.PIPE)
    for i in range(n):
      im=post(pg.evaluate(SHOT,[i/24,1000/24]),i);ff.stdin.write(cv2.cvtColor(im,cv2.COLOR_BGR2RGB).tobytes())
    ff.stdin.close();ff.wait()
  print('秒',round(time.time()-t0),'長さ',tot,pg.evaluate("()=>ERRS.map(e=>e.where+' '+e.msg+' '+e.st)"));b.close()
