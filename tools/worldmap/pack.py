#!/usr/bin/env python3
"""マップの アイコン写真に 線画をのせて 1枚（game/map/icons.webp）に まとめる。
使い方: python3 tools/worldmap/pack.py ICONDIR LAND.png"""
import cv2,numpy as np,sys,os
D=sys.argv[1];LAND=sys.argv[2];OUT=os.path.join(os.path.dirname(__file__),'../../game/map')
T='toyo hana sese mirai yuno takane oami bousou kamo stad'.split();R='mori beach oka cave iwa fuji isleA isleB isleC'.split()
W,H=264,220;S=220
def ink(k):
    c=cv2.imread(f'{D}/{k}_c.png')[:,:,:3].astype(np.float32);n=cv2.imread(f'{D}/{k}_n.png')[:,:,:3].astype(np.float32);d=cv2.imread(f'{D}/{k}_d.png')[:,:,0].astype(np.float32)
    s=3
    e=np.zeros(d.shape,np.float32)
    for dx,dy in((s,0),(0,s),(s,s),(-s,s)):
        M=np.float32([[1,0,dx],[0,1,dy]]);sh=lambda a:cv2.warpAffine(a,M,(a.shape[1],a.shape[0]),borderMode=cv2.BORDER_REPLICATE)
        e=np.maximum(e,np.clip((np.abs(sh(n)-n).max(2)-70)/90,0,1)*.6);e=np.maximum(e,np.clip((np.abs(sh(d)-d)-9)/16,0,1))
    e=cv2.GaussianBlur(e,(0,0),1.1);c=c*(1-.72*e[...,None])+np.array([24,34,52],np.float32)*.72*e[...,None]
    g=c.mean(2,keepdims=True);c=np.clip((g+(c-g)*1.16),0,255);c=(c/255)**1.12*255
    return np.clip(c,0,255).astype(np.uint8)
sheet=np.zeros((H*2+S*2,W*5,3),np.uint8)
for i,k in enumerate(T):
    y,x=i//5*H,i%5*W;sheet[y:y+H,x:x+W]=cv2.resize(ink(k),(W,H),interpolation=cv2.INTER_AREA)
for i,k in enumerate(R):
    y,x=2*H+i//5*S,i%5*W;sheet[y:y+S,x:x+S]=cv2.resize(ink(k),(S,S),interpolation=cv2.INTER_AREA)
cv2.imwrite(OUT+'/icons.webp',sheet,[cv2.IMWRITE_WEBP_QUALITY,88])
cv2.imwrite(OUT+'/land.webp',cv2.imread(LAND),[cv2.IMWRITE_WEBP_QUALITY,82])
cv2.imwrite('/tmp/wm/sheet.png',sheet)
for f in os.listdir(OUT):print(f,os.path.getsize(OUT+'/'+f)//1024,'KB')
