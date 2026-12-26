#!/usr/bin/env python3
"""アイコンの 一部だけ 撮り直した ときに、game/map/icons.webp の その ます だけ 入れかえる（ほかは そのまま）。
使い方: python3 tools/build_game.py && python3 tools/worldmap/film_map.py icons 作業フォルダ 名前… && python3 tools/worldmap/repack.py 作業フォルダ 名前…"""
import cv2,sys,os
H=os.path.dirname(os.path.abspath(__file__));src=open(H+'/pack.py').read();D=sys.argv[1];NM=sys.argv[2:]
g={};exec(src[src.index("import cv2"):src.index("sheet=np.zeros")].replace("D=sys.argv[1];LAND=sys.argv[2];","D=%r;"%D).replace("os.path.dirname(__file__)","%r"%H),g)
p=g['OUT']+'/icons.webp';im=cv2.imread(p);T,R,W,Ht,S=g['T'],g['R'],g['W'],g['H'],g['S']
for k in NM:
    if k in T:i=T.index(k);y,x,w,h=i//5*Ht,i%5*W,W,Ht
    else:i=R.index(k);y,x,w,h=2*Ht+i//5*S,i%5*W,S,S
    im[y:y+h,x:x+w]=cv2.resize(g['ink'](k),(w,h),interpolation=cv2.INTER_AREA)
cv2.imwrite(p,im,[cv2.IMWRITE_WEBP_QUALITY,92]);cv2.imwrite('/tmp/_icons.jpg',im);print(os.path.getsize(p)//1024,'KB')
