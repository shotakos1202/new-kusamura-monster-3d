import cv2,numpy as np
im=cv2.imread('/tmp/sil/o24.7.png').astype(np.float32);H,W=im.shape[:2]
m=np.zeros((H,W),np.float32)
for x0,y0,x1,y1 in [(144,160,420,480),(480,30,800,360),(800,230,1190,490)]:
  m[max(30,y0-40):y1+40,max(0,x0-40):x1+40]=1
L=im.mean(2)
# clean parchment samples
yy,xx=np.mgrid[0:H,0:W];X=(xx-640)/640;Y=(yy-300)/300
sel=(m==0)&(yy>40)&(yy<585)&(xx>60)&(xx<1220)
# reject specks
bgm=cv2.medianBlur(np.clip(L,0,255).astype(np.uint8),31).astype(np.float32);sel&=np.abs(L-bgm)<12
def feats(X,Y):
  f=[np.ones_like(X)]
  for d in range(1,5):
    for i in range(d+1):f.append(X**(d-i)*Y**i)
  return np.stack(f,-1)
F=feats(X[sel],Y[sel]);fill=np.zeros_like(im)
FA=feats(X,Y)
for c in range(3):
  k,*_=np.linalg.lstsq(F,im[...,c][sel],rcond=None);fill[...,c]=FA@k
rng=np.random.default_rng(3);tex=np.zeros((H,W),np.float32)
for s,a in [(0.8,0.3),(3,0.5),(10,0.7),(28,0.8)]:
  n=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),s);tex+=a*n/n.std()
tex/=tex.std()
res=(im-fill).mean(2)[sel];print('res sd',res.std())
fill=fill*(1+tex[...,None]*0.6*res.std()/np.maximum(fill.mean(2,keepdims=True),1))
mf=cv2.GaussianBlur(m,(0,0),14)[...,None];mf=np.clip(mf*1.5-0.2,0,1)
out=im*(1-mf)+fill*mf
sm=np.zeros((H,W),np.uint8);reg=(slice(625,705),slice(220,1060))
sm[reg]=((L[reg]>150)).astype(np.uint8)*255;sm=cv2.dilate(sm,np.ones((7,7),np.uint8))
out=cv2.inpaint(np.clip(out,0,255).astype(np.uint8),sm,9,cv2.INPAINT_TELEA)
cv2.imwrite('/tmp/opw/plate.png',out)
