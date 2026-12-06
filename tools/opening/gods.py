import numpy as np,cv2,math,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
W,H=1280,720;FPS=48;N=208
plate=Image.open('/tmp/opw/plate.png').convert('RGB')
FONT='/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc'
def load(f,size,key):
  im=Image.open(f'/tmp/sil/s_{f}.png');bb=im.getbbox();im=im.crop(bb)
  c=Image.open(f'/tmp/sil/c_{f}.png').crop(bb)
  w,h=im.size;s=size/(h if key=='h' else w);sz=(round(w*s),round(h*s))
  a=im.resize(sz,Image.LANCZOS).getchannel('A')
  L=np.asarray(c.resize(sz,Image.LANCZOS).convert('L'),np.float32)
  e=np.hypot(cv2.Sobel(L,cv2.CV_32F,1,0,ksize=3),cv2.Sobel(L,cv2.CV_32F,0,1,ksize=3))
  ai=cv2.erode(np.asarray(a,np.float32)/255,np.ones((5,5),np.uint8))
  e=np.clip(e/120,0,1)*ai
  return a,e
gods=[ # alpha, center, appear start
 dict(a=load('uppy',275,'h'),c=(295,350),t0=0.15,ph=0.0),
 dict(a=load('mine',420,'w'),c=(640,205),t0=0.80,ph=1.7),
 dict(a=load('saza',400,'w'),c=(990,370),t0=1.45,ph=3.1)]
for g in gods:
  a,e=g['a'];a=np.asarray(a,np.float32)/255;pad=60
  A=np.pad(a,pad);g['A']=A;g['E']=np.pad(e,pad)
  g['glow']=cv2.GaussianBlur(A,(0,0),16)*1.0+cv2.GaussianBlur(A,(0,0),5)*0.6
  g['rim']=np.clip(cv2.GaussianBlur(A,(0,0),2.2)-A*0.95,0,1)
rng=np.random.default_rng(7)
dust=[dict(x=rng.uniform(0,W),y=rng.uniform(0,H),vy=rng.uniform(-14,-5),vx=rng.uniform(-4,4),r=rng.uniform(0.8,2.2),f=rng.uniform(0,6.28),fs=rng.uniform(1.5,4)) for _ in range(70)]
spark=[]
for gi,g in enumerate(gods):
  h,w=g['A'].shape
  for k in range(12):
    ang=rng.uniform(0,6.28);rr=rng.uniform(0.35,0.6)
    spark.append(dict(g=gi,dx=math.cos(ang)*rr*w*0.8,dy=math.sin(ang)*rr*h*0.8,t=g['t0']+0.4+rng.uniform(0,1.0),s=rng.uniform(5,10)))
  for k in range(4):
    ang=rng.uniform(0,6.28);rr=rng.uniform(0.3,0.55)
    spark.append(dict(g=gi,dx=math.cos(ang)*rr*w*0.8,dy=math.sin(ang)*rr*h*0.8,t=g['t0']+rng.uniform(1.6,3.5),s=rng.uniform(4,7)))
def ease(x):x=min(max(x,0),1);return x*x*(3-2*x)
def star(d,x,y,s,al):
  c=(255,240,200,int(255*al))
  d.polygon([(x,y-s),(x+s*0.18,y-s*0.18),(x+s,y),(x+s*0.18,y+s*0.18),(x,y+s),(x-s*0.18,y+s*0.18),(x-s,y),(x-s*0.18,y-s*0.18)],fill=c)
TEXT='「三柱の神さまが、世界の均衡を守っておるんじゃ」'
fs=34
while True:
  f=ImageFont.truetype(FONT,fs,index=0);bb=f.getbbox(TEXT)
  if bb[2]-bb[0]>=771:break
  fs+=1
sub=Image.new('RGBA',(W,H));sd=ImageDraw.Draw(sub);tw=bb[2]-bb[0];tx=(W-tw)//2-bb[0];ty=631-bb[1]
sh=Image.new('RGBA',(W,H));ImageDraw.Draw(sh).text((tx+1,ty+2),TEXT,font=f,fill=(0,0,0,230));sh=sh.filter(ImageFilter.GaussianBlur(3))
sd.text((tx,ty),TEXT,font=f,fill=(255,255,255,255))
subL=Image.alpha_composite(Image.alpha_composite(sh,sh),sub)
print('font size',fs)
os.makedirs("/tmp/opw/g2",exist_ok=True)
base=np.asarray(plate,np.float32)
for i in range(N):
  t=i/FPS
  img=base.copy()
  for gi,g in enumerate(gods):
    p=ease((t-g['t0'])/0.7)
    if p<=0:continue
    A=g['A'];h,w=A.shape
    fy=math.sin(t*1.6+g['ph'])*3.5-(1-p)*14
    sc=0.93+0.07*p
    M=np.float32([[sc,0,g['c'][0]-w*sc/2],[0,sc,g['c'][1]-h*sc/2+fy]])
    wa=cv2.warpAffine(A,M,(W,H))*p
    flare=1+1.2*math.exp(-((t-g['t0']-0.7)/0.35)**2)
    gl=cv2.warpAffine(g['glow'],M,(W,H))*p*0.33*flare
    rim=cv2.warpAffine(g['rim'],M,(W,H))*p*0.9*flare
    glowc=np.array([110,195,255],np.float32) # BGR? we are RGB: use RGB
    glowc=np.array([255,196,110],np.float32)
    img=img+(255-img)*(gl[...,None]*glowc/255)
    sil=np.array([50,29,13],np.float32)
    img=img*(1-wa[...,None]*0.93)+sil*wa[...,None]*0.93
    img=img+rim[...,None]*np.array([255,205,120],np.float32)*0.55
    ed=cv2.warpAffine(g['E'],M,(W,H))*p
    img=img+ed[...,None]*np.array([200,140,70],np.float32)*0.35
  img=np.clip(img,0,255).astype(np.uint8)
  im=Image.fromarray(img).convert('RGBA')
  ov=Image.new('RGBA',(W,H));d=ImageDraw.Draw(ov)
  for p in dust:
    x=(p['x']+p['vx']*t)%W;y=(p['y']+p['vy']*t)%H
    al=0.25+0.35*(0.5+0.5*math.sin(p['f']+t*p['fs']))
    r=p['r'];d.ellipse([x-r,y-r,x+r,y+r],fill=(255,215,150,int(255*al)))
  for s in spark:
    k=(t-s['t'])/0.9
    if 0<=k<=1:
      g=gods[s['g']];al=math.sin(k*math.pi);star(d,g['c'][0]+s['dx'],g['c'][1]+s['dy'],s['s']*(0.6+0.4*al),al*0.9)
  ov=ov.filter(ImageFilter.GaussianBlur(0.6))
  im=Image.alpha_composite(im,ov)
  # camera push-in
  z=1+0.035*ease(t/(N/FPS));cw,ch=W/z,H/z;cx=640;cy=min(max(330,ch/2),H-ch/2)
  im=im.convert("RGB").resize((W,H),Image.BICUBIC,box=(cx-cw/2,cy-ch/2,cx+cw/2,cy+ch/2))
  sa=min(max((i-10)/6,0),1)
  if sa>0:
    s2=subL.copy();s2.putalpha(s2.getchannel('A').point(lambda v:int(v*sa)));im=Image.alpha_composite(im.convert("RGBA"),s2)
  im.convert('RGB').save(f'/tmp/opw/g2/{i:03d}.png')
