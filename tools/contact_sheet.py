"""モデルを斜め前・斜め後ろから描いた一覧画像を作る（色はマテリアル色）。
使い方: python3 tools/contact_sheet.py 出力.png <glb...>"""
import sys,math,os,struct,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageDraw
from render_views import tris
def matcols(f):
  b=open(f,'rb').read();cl,_=struct.unpack('<I4s',b[12:20]);j=json.loads(b[20:20+cl]);return j
def tris_col(f):
  # 色付き三角形
  j=matcols(f);import render_views as rv
  T=rv.tris(f)
  return T
def sheet(out,files,cell=260,cols=5):
  rows=math.ceil(len(files)/cols);img=Image.new('RGB',(cols*cell*2,rows*(cell+18)),(250,247,240));d=ImageDraw.Draw(img)
  for idx,f in enumerate(files):
    T=tris(f);cx,cy=(idx%cols)*cell*2,(idx//cols)*(cell+18)
    d.text((cx+6,cy+2),os.path.basename(f)[:-4],fill=(0,0,0))
    for vi,yaw in enumerate([0.6,math.pi+0.6]):
      c,s=math.cos(yaw),math.sin(yaw);p=0.25;cp,sp=math.cos(p),math.sin(p)
      def pr(v):
        x=v[0]*c-v[2]*s;z=v[0]*s+v[2]*c;y=v[1];return x,y*cp+z*sp,-y*sp+z*cp
      for nm,a,b,cc in sorted(T,key=lambda t:sum(pr(v)[2] for v in t[1:])):
        h=abs(hash(nm))%360;import colorsys;r,g,bb=colorsys.hsv_to_rgb(h/360,0.45,0.85)
        if nm=='Body':r,g,bb=(0.35,0.4,0.8)
        if nm=='Head':r,g,bb=(0.35,0.7,0.4)
        d.polygon([(cx+vi*cell+cell/2+pr(q)[0]*cell*0.55,cy+cell+8-pr(q)[1]*cell*0.55-12) for q in (a,b,cc)],fill=(int(r*255),int(g*255),int(bb*255)),outline=(40,40,40))
  img.save(out)
if __name__=='__main__':sheet(sys.argv[1],sys.argv[2:])
