#!/bin/bash
# 技の 演出の 絵（game/fx/*.webp）を 作りなおす。 tools/fxbake/make.sh   （gcc・python3・cairocffi・opencv・Pillow が いる）
set -e;cd "$(dirname "$0")";T=$(mktemp -d)
gcc -O3 -march=native -ffast-math bake.c -o $T/b160 -lm;gcc -O3 -march=native -ffast-math -DN=128 bake.c -o $T/b128 -lm
for k in boom smoke splash;do $T/b160 $k $T/$k.raw;done;$T/b128 flame $T/flame.raw;python3 bits.py $T/bits.npy
python3 - $T <<'P'
import sys,os,numpy as np,cv2
from PIL import Image
T=sys.argv[1];O='../../game/fx'
def save(k,a):# 透明な 所にも 近くの 明るさを 広げておく（ふちに 黒い すじが 出ない）
  l=a[...,0].astype(np.float32);al=a[...,1];w=(al>40).astype(np.float32);L=l*w;W=w.copy()
  for r in(3,9,27):
    n=cv2.blur(L,(r,r));m=cv2.blur(W,(r,r));e=(W<.5)&(m>1e-3);L[e]=(n/np.maximum(m,1e-6))[e];W[e]=1
  L=np.where(W>0,L,80);L=np.where(w>0,l,L).clip(0,255).astype(np.uint8)
  Image.merge('RGBA',[Image.fromarray(L)]*3+[Image.fromarray(al)]).save(f'{O}/{k}.webp',quality=86,method=6,alpha_quality=90,exact=True);print(k,a.shape,os.path.getsize(f'{O}/{k}.webp')//1024,'KB')
for k in('flame','boom','smoke','splash'):
  N=128 if k=='flame' else 160;a=np.fromfile(f'{T}/{k}.raw',np.uint8).reshape(32,N,N,2);save(k,np.vstack([np.hstack(a[i*8:i*8+8]) for i in range(4)]))
save('bits',np.load(f'{T}/bits.npy'))
P
rm -rf $T
