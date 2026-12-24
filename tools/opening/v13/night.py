import cv2,numpy as np,sys,subprocess,os
# 星空の 丘：伝説の 4体が 影で 1体ずつ あらわれる。1280x720・48fps・160コマ（2小節）
N=160;FPS=48;BT=20
HD=os.path.dirname(os.path.abspath(__file__));P=cv2.imread(HD+'/plate.jpg');H,W=P.shape[:2];D=os.environ.get('LEG','/tmp/lgf')+'/'   # legend.py の 出力
hill=(363+np.interp(np.arange(W)/2,[0,130,260,380,470,560,620,854],[12,4,0,2,10,20,30,58]))*2   # 丘の 線
# 名前, まんなかx, 画像の大きさ, 地面から うく, 出はじめる コマ, ふちの 光(BGR)
L=[('voidrem',335,720,-10,4,(120,60,150)),('reiou',668,430,26,44,(190,140,60)),('rinshion',905,560,-6,82,(70,150,215)),('yuira',1085,150,34,112,(190,130,150))]
rng=np.random.default_rng(8);FL=[(rng.uniform(0,W),rng.uniform(560,940),rng.uniform(.6,1.6),rng.uniform(0,6.3),rng.uniform(8,22),rng.choice([0,0,0,1])) for _ in range(80)]
G=cv2.cvtColor(P,cv2.COLOR_BGR2GRAY);star=((G>105)&(np.mgrid[0:H,0:W][0]<hill[None]-25)).astype(np.uint8);star[:,1130:1390][560:]=0
n,l,s,c=cv2.connectedComponentsWithStats(star);TW=[(c[i],rng.uniform(1.5,5),rng.uniform(0,6.3),s[i,4]) for i in range(1,n) if s[i,4]>7]
X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
cape=np.exp(-((X-1262)/16)**2-((Y-750)/36)**2);wat=np.exp(-(np.maximum(np.abs(X-1283)-44,0)/14)**2-(np.maximum(np.abs(Y-668)-44,0)/14)**2)*(X>1236);cape2=np.clip((X-1244)/22,0,1)
roi=(slice(600,840),slice(1130,1420))
spr=cv2.getGaussianKernel(41,5);spr=(spr@spr.T);spr/=spr.max()
def add(o,x,y,col,k,r=1.):
    q=int(20*r);z=cv2.resize(spr,(2*q+1,2*q+1))*k;x,y=int(round(x)),int(round(y));x0,y0,x1,y1=max(x-q,0),max(y-q,0),min(x+q+1,W),min(y+q+1,H)
    if x1<=x0 or y1<=y0:return
    z=z[y0-y+q:y1-y+q,x0-x+q:x1-x+q,None]*np.array(col,np.float32);o[y0:y1,x0:x1]=np.clip(o[y0:y1,x0:x1]+z,0,255).astype(np.uint8)
def rays(cx,cy,R,k,t):
    x0,y0,x1,y1=cx-R*3,cy-R*3,cx+R*3,cy+R*3;xx=X[y0:y1,x0:x1]-cx;yy=Y[y0:y1,x0:x1]-cy;d=np.hypot(xx,yy);an=np.arctan2(yy,xx)
    g=np.exp(-((d-R)/(R*.22))**2)*.75+np.exp(-(d/(R*1.15))**2)*.55;ry=np.clip(np.cos(an*6+.35*t)*.5+np.cos(an*11-.5*t)*.5,0,1)**2*np.exp(-np.maximum(d-R,0)/(R*.55))*(d>R*.8)*.6
    return (y0,y1,x0,x1),((g+ry)*k)[...,None]*np.array([70,165,255],np.float32)
def frame(i):
    t=i/FPS;o=P.copy();r=roi
    dx=(np.sin(t*4.2+(Y[r]-690)*.05)*3.2*cape[r]*cape2[r]).astype(np.float32);dy=(np.sin(t*2.6)*5*wat[r]).astype(np.float32);o[r]=cv2.remap(P,X[r]-dx,Y[r]-dy,cv2.INTER_LINEAR)
    for (c_,sp,ph,a) in TW:add(o,c_[0],c_[1],(200,175,150),max(0,np.sin(t*sp+ph))**3*.6,.35+.03*min(a,14))
    eyes=np.zeros((H//2,W//2,3),np.float32)
    for nm,cx,sz,up,st,rc in L:
        q=np.clip((i-st)/16,0,1);q=q*q*(3-2*q)
        if q<=0:continue
        m=cv2.imread(f'{D}{nm}_1_{i:03d}.png',0);c=cv2.imread(f'{D}{nm}_0_{i:03d}.png')
        m=255-cv2.resize(m,(sz,sz),interpolation=cv2.INTER_AREA);c=cv2.resize(c,(sz,sz),interpolation=cv2.INTER_AREA)
        x0=cx-sz//2;base=hill[cx]-up+(np.sin(t*1.8+cx)*5 if up>0 else 0);y0=int(round(base-sz*.94))
        A=np.zeros((H,W),np.uint8);sx=max(0,-x0);sy=max(0,-y0);ex=min(sz,W-x0);ey=min(sz,H-y0);A[y0+sy:y0+ey,x0+sx:x0+ex]=m[sy:ey,sx:ex]
        if nm=='rinshion':
            (a0,a1,b0,b1),g=rays(x0+int(.622*sz),y0+int(.367*sz),int(.125*sz),q*(.85+.12*np.sin(t*3)),t);o[a0:a1,b0:b1]=np.clip(o[a0:a1,b0:b1]+g,0,255).astype(np.uint8)
        a=A.astype(np.float32)/255*q
        if up<0:   # 足もとは 草に かくれる
            a*=np.clip((hill[None]+5+np.sin(X*.9)*4+np.sin(X*.37)*3-Y)/3,0,1)
        inn=np.clip(a-cv2.GaussianBlur(a,(0,0),4),0,1)*np.clip((base-Y)/(sz*.7)+.25,.2,1);body=np.dstack([22+0*a,9+0*a,13+0*a])+inn[...,None]*np.array(rc,np.float32)*1.5
        o=np.clip(o*(1-a[...,None])+body*a[...,None],0,255).astype(np.uint8)
        # 光る 所：目・ランタン
        f=c.astype(np.float32);b_,g_,r_=cv2.split(f);yy,xx=np.mgrid[0:sz,0:sz]/sz
        if nm=='voidrem':e=((r_>150)&(g_<140)&(b_<150)&(yy<.52)&(yy>.28)&(xx>.4));f=f*0+np.array([70,50,255])
        elif nm=='reiou':
            e=((r_>g_+45)&(b_>g_+45)&(r_>170)&(yy>.3)&(yy<.45)&(xx>.5));f=f*0+np.array([255,120,250]);e2=(b_>g_-10)&(g_>r_+12)&(g_>120)&(xx>.68)&(yy>.52)&(yy<.72);f[e2]=(255,240,150);e=e|e2
        elif nm=='rinshion':e=np.zeros_like(m,bool)
        else:e=((g_>r_+25)&(b_>120)&(yy>.42)&(yy<.62)&(xx>.38));f=f*0+np.array([255,235,140])
        qe=np.clip((i-st-6)/8,0,1)*(1+.9*np.exp(-max(i-st-10,0)/7));lay=(f*(e&(m>120))[...,None]*1.0).astype(np.float32);E=np.zeros((H,W,3),np.float32);E[y0+sy:y0+ey,x0+sx:x0+ex]=lay[sy:ey,sx:ex]
        E=cv2.GaussianBlur(E,(0,0),.8)*min(qe,1);o=np.maximum(o,np.clip(E,0,255).astype(np.uint8));eyes+=cv2.resize(E,(W//2,H//2),interpolation=cv2.INTER_AREA)*qe
    if eyes.max()>0:
        gl=cv2.GaussianBlur(eyes,(0,0),4)*1.3+cv2.GaussianBlur(eyes,(0,0),16)*2.6;o=cv2.add(o,cv2.resize(np.clip(gl,0,255),(W,H)).astype(np.uint8))
    for x,y,sp,ph,am,k in FL:
        yy=y-t*14*sp;xx=x+np.sin(t*sp+ph)*am
        kk=np.clip(np.sin(t*2.1*sp+ph*3)*.6+.45,0,1)*min(1,i/30)
        add(o,xx,yy,(90,225,255) if not k else (255,205,130),kk*.85,.55)
    z=1.035+.055*(i/N);cx,cy=W/2,H*.56;s=1280/W*z;M=np.float32([[s,0,640-cx*s],[0,s,720*.56-cy*s]]);o=cv2.warpAffine(o,M,(1280,720),flags=cv2.INTER_AREA if 0 else cv2.INTER_LINEAR)
    if i<14:o=cv2.convertScaleAbs(o,alpha=.25+.75*i/14)
    if i>=N-10:k=((i-N+11)/10)**1.5;o=cv2.addWeighted(o,1-k,np.full_like(o,(255)),k,0)
    return o
if __name__=='__main__':
    if len(sys.argv)>1:
        fr=[frame(int(q)) for q in sys.argv[1].split(',')];cv2.imwrite('nt.png',cv2.vconcat([cv2.hconcat(fr[j:j+2]) for j in range(0,len(fr),2)]))
    else:
        from concurrent.futures import ProcessPoolExecutor
        ff=subprocess.Popen('ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1280x720 -r 48 -i - -c:v libx264 -preset veryfast -crf 10 -pix_fmt yuv420p night.mp4'.split(),stdin=subprocess.PIPE)
        with ProcessPoolExecutor(2) as ex:
            for o in ex.map(frame,range(N)):ff.stdin.write(o[...,::-1].tobytes())
        ff.stdin.close();print(ff.wait())
