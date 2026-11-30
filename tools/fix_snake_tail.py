"""ヘビ系のしっぽを胴体の端（一番下の輪の先端）につなぎ、胴体の向きに沿って伸ばす。
使い方: python3 tools/fix_snake_tail.py <glb...>"""
import struct,json,sys,math,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from render_views import tris
from fix_face_parts import rd,wr
def fix(f):
  T=tris(f);tv=[v for nm,*vs in T if nm=='Tail' for v in vs];low=[v for nm,*vs in T if nm=='Body' for v in vs if v[1]<0.3]
  j,b=rd(f);tn=next(n for n in j['nodes'] if n.get('name')=='Tail');O=tn.get('translation',[0,0,0])
  # しっぽの付け根（原点に一番近い端）と先端
  F0=min(tv,key=lambda v:math.dist(v,O));cap=[v for v in tv if math.dist(v,F0)<0.08];F=[sum(v[k] for v in cap)/len(cap) for k in range(3)]
  tip=max(tv,key=lambda v:math.dist(v,F))
  # 胴体の下の端（x が一番小さい側の輪）と、その手前の中心
  xe=min(v[0] for v in low);ec=[v for v in low if v[0]<xe+0.08];E=[sum(v[k] for v in ec)/len(ec) for k in range(3)]
  mid=[v for v in low if xe+0.15<v[0]<xe+0.35];M=[sum(v[k] for v in mid)/len(mid) for k in range(3)] if mid else [0,E[1],E[2]]
  dirx,dirz=E[0]-M[0],E[2]-M[2];L=math.hypot(dirx,dirz);dirx/=L;dirz/=L
  ax,az=tip[0]-F[0],tip[2]-F[2]
  th=math.atan2(dirx,dirz)-math.atan2(ax,az)  # y軸回り
  c,s=math.cos(th),math.sin(th)
  rot=lambda v:(v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c)
  r=rot([F[k]-O[k] for k in range(3)])
  inset=0.06
  Onew=[E[0]-dirx*inset-r[0],E[1]-r[1],E[2]-dirz*inset-r[2]]
  tn['translation']=Onew;tn['rotation']=[0,math.sin(th/2),0,math.cos(th/2)]
  wr(f,j,b);return round(math.degrees(th)),[round(x,2) for x in E]
if __name__=='__main__':
  for f in sys.argv[1:]:print(os.path.basename(f),fix(f))
