"""裏エンディングの試作を撮る。使い方：python3 tools/ura/film.py 出力(.mp4 か フォルダ) [--at 秒,秒…] [--size 1280x720] [--pr 1.5]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from fbase import *
import cv2,numpy as np
a=sys.argv[1:];o={}
for k in('at','size','pr','set','from','to'):
  if '--'+k in a:i=a.index('--'+k);o[k]=a[i+1];del a[i:i+2]
w,h=map(int,o.get('size','1280x720').split('x'));pr=float(o.get('pr','1.5'));OW,OH=(1920,1080) if 'at' not in o else (w,h)
yy,xx=np.mgrid[0:OH,0:OW].astype(np.float32);vg=(1-0.42*np.clip((((xx/OW-.5)/.72)**2+((yy/OH-.5)/.62)**2),0,1)**1.25)[...,None];rg=np.random.default_rng(1)
from PIL import Image,ImageDraw,ImageFont
CAPS={}
def cap(im,tx,a):
  """字幕：明朝・まわりを少し暗くして読みやすく"""
  if a<=.004:return im
  if tx not in CAPS:
    f=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc',int(OH*.060));L=Image.new('L',(OW,OH));d=ImageDraw.Draw(L);w=d.textlength(tx,font=f)+(len(tx)-1)*OH*.008;x=(OW-w)/2
    for ch in tx:d.text((x,OH*.815),ch,font=f,fill=255);x+=d.textlength(ch,font=f)+OH*.008
    t=np.asarray(L).astype(np.float32)/255;sh=np.clip(cv2.GaussianBlur(t,(0,0),OH*.010)*1.5+cv2.GaussianBlur(t,(0,0),OH*.035)*1.1,0,.80);CAPS[tx]=(t[...,None],sh[...,None])
  t,sh=CAPS[tx];im=im*(1-sh*a);return im*(1-t*a)+np.array([.93,.98,1.0],np.float32)*t*a
def dof(im,d,k):
  """ピントの外を ぼかす（手前の 人物は にじませない）"""
  m=cv2.imdecode(np.frombuffer(base64.b64decode(d),np.uint8),0);m=cv2.resize(m,(OW,OH),interpolation=cv2.INTER_AREA).astype(np.float32)/255;q=(OW//2,OH//2);a=cv2.resize(im,q);w=np.clip(cv2.resize(m,q)*1.05-.05,0,1)+1e-3;s=k*OW/1920/2;b=cv2.GaussianBlur(a*w[...,None],(0,0),s)/cv2.GaussianBlur(w,(0,0),s)[...,None];b=cv2.resize(b,(OW,OH));m=cv2.GaussianBlur(m,(0,0),1.2*OW/1920)[...,None];return im*(1-m)+b*m
def post(j,i):
  """光のにじみ・周りを暗く・色・つぶ"""
  im=cv2.imdecode(np.frombuffer(base64.b64decode(j[0]),np.uint8),1);im=cv2.resize(im,(OW,OH),interpolation=cv2.INTER_AREA).astype(np.float32)/255
  L=(j[3] if len(j)>3 else None) or {}
  if j[1:2] and j[1]:im=dof(im,j[1],j[2])
  if L.get('mem') and not L.get('night'):  # 思い出：金色の 日ざし
    im=im*np.array([.93,.99,1.06],np.float32)+np.array([.015,.022,.034],np.float32)
    g0=im[...,1:2]-np.maximum(im[...,0:1],im[...,2:3]);im=im+np.clip(g0,0,1)*np.array([.10,-.22,.16],np.float32)  # 草の 緑を 少し やわらげる
  s=cv2.resize(im,(OW//4,OH//4),interpolation=cv2.INTER_AREA);b=np.clip(s-.58,0,1)*1.8;g=cv2.GaussianBlur(b,(0,0),5)*.55+cv2.GaussianBlur(b,(0,0),18)*.45+cv2.GaussianBlur(b,(0,0),52)*.30;im=1-(1-im)*(1-np.clip(cv2.resize(g,(OW,OH)),0,1))
  m=(0 if L.get('mem') and not L.get('night') else 1)*np.clip(im[...,1:2]-np.maximum(im[...,0:1],im[...,2:3]),0,1);im=im+m*np.array([.40,-.40,.02],np.float32)  # 夜の草：緑を 青緑へ
  wv=float(np.clip((im.mean()-.55)/.3,0,1));q=.35 if L.get('mem') and not L.get('night') else 1;im=im*(1-(1-vg)*q*(1-wv))
  if L.get('mem'):h=np.clip((1-vg)*1.15-.06,0,1)*L.get('haze',.75);im=im*(1-h)+h*np.array([.72,.90,1.0] if not L.get('night') else [.62,.42,.30],np.float32)
  if L.get('white'):k=float(L['white']);im=im*(1-k)+k*np.array([1.0,.98,.94],np.float32)
  if L.get('black'):im=im*(1-float(L['black']))
  if L.get('desat'):g1=im.mean(2,keepdims=True);im=im+(g1-im)*float(L['desat'])
  if L.get('warm'):k=float(L['warm']);im=im*(1-k)+k*np.array([.74,.93,1.0],np.float32)
  l=im.mean(2,keepdims=True);im=im+(im-l)*.10;im=np.clip(im,0,1);im=im*(1-.20*(1-im)*(1-im)*1.)+np.array([.012,.004,0],np.float32)*(1-im)
  e=TT-i/24;im=im*(1 if 'set' in o else min(1,max(0,e/.7))*min(1,(i+1)/14))
  if L.get('cap'):im=cap(np.clip(im,0,1),L['cap'][0],float(L['cap'][1]))
  n=rg.normal(0,.010,(OH//2,OW//2,1)).astype(np.float32);im=im+cv2.resize(n,(OW,OH))[...,None];return (np.clip(im,0,1)*255).astype(np.uint8)
with sync_playwright() as p:
  b,pg=start(p,w,h);pg.add_script_tag(path=os.path.join(os.path.dirname(os.path.abspath(__file__)),'pond.js'))
  if o.get('set')=='after':pg.evaluate('()=>{window.URA_AFTER=1}');o['set']='altar'
  if o.get('set')=='memory2':pg.add_script_tag(path=os.path.join(os.path.dirname(os.path.abspath(__file__)),'memory.js'))
  if o.get('set')=='fin':pg.evaluate('()=>{window.URA_FIN=1}');o['set']='altar'
  if o.get('set')=='home':pg.add_script_tag(path=os.path.join(os.path.dirname(os.path.abspath(__file__)),'memory.js'))
  if 'set' in o:pg.add_script_tag(path=os.path.join(os.path.dirname(os.path.abspath(__file__)),o['set']+'.js'))
  pg.evaluate("async pr=>{await uraSet();loop=()=>{};VT.now=VT.pn();VT.q=[];VT.on=true;R.setPixelRatio(pr);R.setSize(innerWidth,innerHeight);W=innerWidth;H=innerHeight;cam.aspect=W/H;if(typeof PF!=='undefined')PF.pr=pr;}",pr)
  SHOT="async([T,ms])=>{window.URA_T=T;VT.now+=ms;const t=VT.now/1000;uraPre(ms/1000,t);await uraFrame(T);for(let i=CINE.tw.length-1;i>=0;i--){const w=CINE.tw[i];w.fn(1);w.res();CINE.tw.splice(i,1);}cinePoseRun();await uraFrame(T);uraUni.hasR.value&&uraMirror(fieldScene);uraUni.camP.value.copy(cam.position);R.shadowMap.needsUpdate=true;POST_RAW(fieldScene,cam);const a=R.domElement.toDataURL('image/jpeg',.96).split(',')[1],D=uraDof(T),LK=window.uraLook?uraLook(T):null;if(!D)return [a,null,0,LK];DM.uniforms.f.value.set(D[0],D[1]);const s0=fieldScene.overrideMaterial,bg=fieldScene.background,hd=[];fieldScene.traverse(o=>{if(o.visible&&(o.isSprite||(o.isMesh&&o.material&&o.material.transparent&&!o.userData.solid))){o.visible=false;hd.push(o);}});fieldScene.overrideMaterial=DM;fieldScene.background=null;R.setClearColor(0xffffff,1);R.render(fieldScene,cam);const b=R.domElement.toDataURL('image/jpeg',.9).split(',')[1];hd.forEach(o=>o.visible=true);fieldScene.overrideMaterial=s0;fieldScene.background=bg;return [a,b,D[2],LK];}"
  pg.evaluate("()=>{window.DM=new THREE.ShaderMaterial({uniforms:{f:{value:new THREE.Vector2()}},side:THREE.DoubleSide,vertexShader:'#include <common>\\n#include <skinning_pars_vertex>\\nvarying float d;void main(){vec4 m=vec4(position,1.);\\n#ifdef USE_INSTANCING\\nm=instanceMatrix*m;\\n#endif\\nm=modelViewMatrix*m;d=-m.z;gl_Position=projectionMatrix*m;}',fragmentShader:'varying float d;uniform vec2 f;void main(){gl_FragColor=vec4(vec3(smoothstep(f.x,f.y,d)),1.);}'});const sv=SH;window.POST_RAW=(s,c)=>{sv.cam=null;R.setRenderTarget(null);R.render(s,c);}}")
  tot=TT=pg.evaluate("uraTOT");t0=time.time()
  if 'at' in o:
    os.makedirs(a[0],exist_ok=True);L=[float(x) for x in o['at'].split(',')]
    for T in L:pg.evaluate(SHOT,[T,42]);cv2.imwrite(f'{a[0]}/{T:05.2f}.jpg',post(pg.evaluate(SHOT,[T,42]),100))
  else:
    n0=int(o.get('from',0));n=min(int(tot*24),int(o.get('to',9999)));ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{OW}x{OH}','-r','24','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',a[0]],stdin=subprocess.PIPE)
    for i in range(n0,n):
      im=post(pg.evaluate(SHOT,[i/24,1000/24]),i);ff.stdin.write(cv2.cvtColor(im,cv2.COLOR_BGR2RGB).tobytes())
    ff.stdin.close();ff.wait()
  print('秒',round(time.time()-t0),'長さ',tot,pg.evaluate("()=>ERRS.map(e=>e.where+' '+e.msg+' '+e.st).concat(window.URA_DBG?[URA_DBG()]:[])"));b.close()
