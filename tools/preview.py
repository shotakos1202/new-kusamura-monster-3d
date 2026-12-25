"""GLBを陰影つきで描いたプレビュー（斜め前・斜め後ろ）を作る。法線をそのまま使うので、角ばり／なめらかの差が見える。
使い方: python3 tools/preview.py 出力.png <glb...>   （ファイル名の前に「見出し=」を付けると見出しを変えられる）"""
import sys,os,struct,json,math
import numpy as np
from PIL import Image,ImageDraw,ImageFont
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from hq_pass import load,acc
def q2m(q):
  x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def lin2s(c):return np.where(c<=0.0031308,c*12.92,1.055*np.power(np.clip(c,0,1),1/2.4)-0.055)
def gather(f):
  j,bb=load(f);out=[]
  def walk(i,M):
    n=j['nodes'][i];T=np.eye(4)
    if 'matrix' in n:T=np.array(n['matrix']).reshape(4,4).T
    else:T[:3,:3]=q2m(n.get('rotation',[0,0,0,1]))@np.diag(n.get('scale',[1,1,1]));T[:3,3]=n.get('translation',[0,0,0])
    W=M@T
    if 'mesh' in n:
      for p in j['meshes'][n['mesh']]['primitives']:
        P=acc(j,bb,p['attributes']['POSITION']).astype(float);N=acc(j,bb,p['attributes']['NORMAL']).astype(float) if 'NORMAL' in p['attributes'] else None
        I=acc(j,bb,p['indices']).reshape(-1) if 'indices' in p else np.arange(len(P))
        Pw=(W[:3,:3]@P.T).T+W[:3,3]
        if N is None:N=np.zeros_like(P)
        Nw=(np.linalg.inv(W[:3,:3]).T@N.T).T;Nw/=np.maximum(np.linalg.norm(Nw,axis=1,keepdims=True),1e-9)
        m=j['materials'][p.get('material',0)] if j.get('materials') else {};pb=m.get('pbrMetallicRoughness',{})
        col=np.array(pb.get('baseColorFactor',[1,1,1,1])[:3]);em=np.array(m.get('emissiveFactor',[0,0,0]));rough=pb.get('roughnessFactor',1)
        if 'COLOR_0' in p['attributes']:vc=acc(j,bb,p['attributes']['COLOR_0'])[I.reshape(-1,3)];col=np.concatenate([vc.mean(1)[:,None]*col],1)  # 頂点の色（三角形ごとの平均）
        if m.get('alphaMode')=='BLEND' and 'COLOR_0' in p['attributes'] and pb.get('baseColorFactor',[1,1,1,1])[3]<0.5:continue  # うすい殻は描かない
        out.append((Pw[I.reshape(-1,3)],Nw[I.reshape(-1,3)],col,em,rough))
    for c in n.get('children',[]):walk(c,W)
  for r in j['scenes'][j.get('scene',0)]['nodes']:walk(r,np.eye(4))
  return out
def render(parts,yaw,S=420):
  allp=np.concatenate([p[0].reshape(-1,3) for p in parts]);c=(allp.min(0)+allp.max(0))/2;ext=(allp.max(0)-allp.min(0)).max()
  cy,sy=math.cos(yaw),math.sin(yaw);R=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]);el=math.radians(-12);ce,se=math.cos(el),math.sin(el);E=np.array([[1,0,0],[0,ce,-se],[0,se,ce]]);V=E@R
  sc=S*0.82/ext;img=np.ones((S,S,3))*np.array([0.96,0.95,0.92]);zb=np.full((S,S),-1e9)
  L=np.array([0.4,0.75,0.55]);L/=np.linalg.norm(L);H=(L+np.array([0,0,1]));H/=np.linalg.norm(H)
  for T,N,col,em,rough in parts:
    Tv=((T.reshape(-1,3)-c)@V.T).reshape(-1,3,3);Nv=(N.reshape(-1,3)@V.T).reshape(-1,3,3)
    X=Tv[...,0]*sc+S/2;Y=S/2-Tv[...,1]*sc;Z=Tv[...,2]
    for t in range(len(Tv)):
      x0,x1=int(max(0,X[t].min())),int(min(S-1,X[t].max())+1);y0,y1=int(max(0,Y[t].min())),int(min(S-1,Y[t].max())+1)
      if x1<=x0 or y1<=y0:continue
      ax,ay,bx,by,cx_,cy_=X[t,0],Y[t,0],X[t,1],Y[t,1],X[t,2],Y[t,2];den=(by-cy_)*(ax-cx_)+(cx_-bx)*(ay-cy_)
      if abs(den)<1e-9:continue
      xs,ys=np.meshgrid(np.arange(x0,x1)+0.5,np.arange(y0,y1)+0.5)
      w0=((by-cy_)*(xs-cx_)+(cx_-bx)*(ys-cy_))/den;w1=((cy_-ay)*(xs-cx_)+(ax-cx_)*(ys-cy_))/den;w2=1-w0-w1
      ins=(w0>=-1e-4)&(w1>=-1e-4)&(w2>=-1e-4)
      if not ins.any():continue
      z=w0*Z[t,0]+w1*Z[t,1]+w2*Z[t,2];sub=zb[y0:y1,x0:x1];m=ins&(z>sub)
      if not m.any():continue
      n=w0[...,None]*Nv[t,0]+w1[...,None]*Nv[t,1]+w2[...,None]*Nv[t,2];n/=np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-9)
      d=np.clip(n@L,0,1);sp=np.power(np.clip(n@H,0,1),4+60*(1-rough))*(1-rough)*0.9
      sh=(col[t] if col.ndim>1 else col)*(0.32+0.75*d)[...,None]+sp[...,None]+em
      sub[m]=z[m];img[y0:y1,x0:x1][m]=lin2s(np.clip(sh,0,1))[m]
  return Image.fromarray((np.clip(img,0,1)*255).astype(np.uint8))
if __name__=='__main__':
  outp=sys.argv[1];items=sys.argv[2:];S=420;W=Image.new('RGB',(S*2*len(items),S+28),'white');d=ImageDraw.Draw(W)
  try:FT=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',18)
  except Exception:FT=None
  for k,it in enumerate(items):
    lab,f=(it.split('=',1) if '=' in it else (os.path.basename(it),it));parts=gather(f)
    for v,yaw in enumerate([math.radians(-35),math.radians(180+35)]):W.paste(render(parts,yaw,S),(k*2*S+v*S,28))
    d.text((k*2*S+6,6),lab+'（左：斜め前／右：斜め後ろ）',fill='black',font=FT)
  W.save(outp);print(outp)
