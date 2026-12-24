import cv2,numpy as np,subprocess,sys
# 夕やけの 丘：24fpsの 絵を 間を おぎなって ゆっくりに（48fps・160コマ＝2小節）
A,N=1729,160;S=50/N;c=cv2.VideoCapture(sys.argv[1])   # オーナー提供の 動画を きれいに 大きくした もの（1708x960・24fps）
c.set(1,A);F=[cv2.resize(c.read()[1],(1280,720),interpolation=cv2.INTER_AREA) for _ in range(53)]
D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);X,Y=np.meshgrid(np.arange(1280,dtype=np.float32),np.arange(720,dtype=np.float32));K={}
def fl(j):
    if j not in K:
        a,b=[cv2.cvtColor(F[q],cv2.COLOR_BGR2GRAY) for q in(j,j+1)];K.clear();K[j]=(cv2.GaussianBlur(D.calc(a,b,None),(0,0),2),cv2.GaussianBlur(D.calc(b,a,None),(0,0),2))
    return K[j]
def get(i):
    p=i*S;j=int(p);t=p-j
    if t<.02:return F[j]
    f,g=fl(j);a=cv2.remap(F[j],X-t*f[...,0],Y-t*f[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);b=cv2.remap(F[j+1],X-(1-t)*g[...,0],Y-(1-t)*g[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    return cv2.addWeighted(a,1-t,b,t,0)
ff=subprocess.Popen('ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1280x720 -r 48 -i - -c:v libx264 -preset veryfast -crf 10 -pix_fmt yuv420p dusk.mp4'.split(),stdin=subprocess.PIPE)
for i in range(N):
    o=get(i)
    if i<26:k=(1-i/26)**1.6;o=cv2.addWeighted(o,1-k,np.full_like(o,255),k,0)
    if i>=N-14:o=cv2.convertScaleAbs(o,alpha=1-.75*((i-N+15)/14)**1.4)
    ff.stdin.write(o[...,::-1].tobytes())
ff.stdin.close();print(ff.wait())
