import struct,json,sys,math
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from render_views import tris
from fix_face_parts import rd,wr
def fix(f,dy=0.07,over=1.15,apply=True):
  T=tris(f);tv=[v for nm,*vs in T if nm=='Tail' for v in vs];bv=[v for nm,*vs in T if nm=='Body' for v in vs if v[1]<0.32]
  zf=max(v[2] for v in tv);cap=[v for v in tv if v[2]>zf-0.04];tc=[sum(v[k] for v in cap)/len(cap) for k in range(3)]
  nb=sorted(bv,key=lambda v:math.hypot(v[0]-tc[0],v[2]-tc[2]))[:10];nc=[sum(v[k] for v in nb)/len(nb) for k in range(3)]
  d=[(nc[0]-tc[0])*over,dy,(nc[2]-tc[2])*over]
  j,b=rd(f)
  for n in j['nodes']:
    if n.get('name')=='Tail':t=n.get('translation',[0,0,0]);n['translation']=[t[k]+d[k] for k in range(3)]
  if apply:wr(f,j,b)
  return [round(x,3) for x in d]
