"""裏エンディングの さいご：空の 映像に 感謝の 言葉を のせる。
使い方：python3 tools/ura/thanks.py 入力.mp4 出力.mp4 入力の はじまりの コマ番号 使いはじめの コマ番号 [--at 秒,秒 静止画の フォルダー]（秒は home の 場面の はじめから）"""
import sys,cv2,subprocess,os,numpy as np
from PIL import Image,ImageDraw,ImageFont
W,H=1920,1080;FN='/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc'
T=[(22.0,26.3,[('150の出会いを、見つけてくれたあなたへ。',74)]),
 (27.1,31.7,[('最後まで、いっしょに旅をしてくれて',74),('ほんとうに、ありがとう。',74)]),
 (32.4,36.4,[('この物語は、あなたがいたから',74),('ここまで、たどりつけました。',74)]),
 (37.0,40.9,[('これからも、よい旅を。',62),('くさむらモンスター３Ｄ',104)])]
def layer(ls):
  L=Image.new('L',(W,H));d=ImageDraw.Draw(L);gap=1.75;hs=[s*gap for _,s in ls];y=H*.47-sum(hs)/2
  for (tx,s),h in zip(ls,hs):
    f=ImageFont.truetype(FN,s);sp=s*.10;w=sum(d.textlength(c,font=f)+sp for c in tx)-sp;x=(W-w)/2
    for c in tx:d.text((x,y+(h-s)/2),c,font=f,fill=255);x+=d.textlength(c,font=f)+sp
    y+=h
  t=np.asarray(L).astype(np.float32)/255;s=np.clip(cv2.GaussianBlur(t,(0,0),5)*1.0+cv2.GaussianBlur(t,(0,0),22)*1.5+cv2.GaussianBlur(t,(0,0),70)*.9,0,.72);return t[...,None],s[...,None]
LY=[layer(q[2]) for q in T];ez=lambda a,b,x:(lambda k:k*k*(3-2*k))(min(1,max(0,(x-a)/(b-a))))
NAVY=np.array([96,52,18],np.float32);INK=np.array([248,253,255],np.float32)
def draw(im,t):
  for (a,b,_),(tx,sh) in zip(T,LY):
    k=ez(a,a+1.1,t)*(1-ez(b-.9,b,t))
    if k>.003:im=im.astype(np.float32);im=im*(1-sh*k)+NAVY*sh*k;im=im*(1-tx*k)+INK*tx*k;im=np.clip(im,0,255).astype(np.uint8)
  return im
src,out,n0,n1=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);c=cv2.VideoCapture(src);n=n0;at=[float(x) for x in sys.argv[6].split(',')] if '--at' in sys.argv else None
ff=None if at else subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
while 1:
  ok,f=c.read()
  if not ok:break
  if n>=n1:
    t=n/24
    if at:
      if any(abs(t-x)<.021 for x in at):os.makedirs(out,exist_ok=True);cv2.imwrite(f'{out}/{t:05.1f}.jpg',cv2.resize(draw(f,t),(960,540),interpolation=cv2.INTER_AREA))
    else:ff.stdin.write(draw(f,t).tobytes())
  n+=1
if ff:ff.stdin.close();ff.wait()
print('コマ',n)
