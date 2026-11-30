import sys;import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from render_views import tris
from PIL import Image,ImageDraw
def render(T,out,hl='Tail'):
  img=Image.new('RGB',(1200,420),'white');d=ImageDraw.Draw(img)
  views=[('side: z→ right',lambda v:(v[2],v[1]),lambda v:-v[0]),('top: x→ right, z↓',lambda v:(v[0],-v[2]),lambda v:v[1]),('back: x← right',lambda v:(-v[0],v[1]),lambda v:-v[2])]
  for vi,(title,proj,depth) in enumerate(views):
    P=[proj(v) for _,*vs in T for v in vs];x0=min(p[0] for p in P);x1=max(p[0] for p in P);y0=min(p[1] for p in P);y1=max(p[1] for p in P)
    s=min(380/(x1-x0),380/(y1-y0))
    for nm,a,b,c in sorted(T,key=lambda t:sum(depth(v) for v in t[1:])):
      col=(220,60,60) if nm==hl else ((60,160,60) if nm=='Head' else ((60,60,200) if nm=='Body' else (170,170,170)))
      d.polygon([(vi*400+10+(p[0]-x0)*s,410-(p[1]-y0)*s) for p in (proj(a),proj(b),proj(c))],fill=col)
    d.text((vi*400+10,2),title,fill='black')
  img.save(out)
