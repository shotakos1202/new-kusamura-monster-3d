import struct,json,sys
from PIL import Image,ImageDraw
def tris(f):
  b=open(f,'rb').read();cl,_=struct.unpack('<I4s',b[12:20]);j=json.loads(b[20:20+cl]);o=20+cl;bin_=b[o+8:]
  N=j['nodes'];par={c:i for i,n in enumerate(N) for c in n.get('children',[])}
  def qrot(q,v):
    x,y,z,w=q;vx,vy,vz=v
    tx=2*(y*vz-z*vy);ty=2*(z*vx-x*vz);tz=2*(x*vy-y*vx)
    return (vx+w*tx+(y*tz-z*ty),vy+w*ty+(z*tx-x*tz),vz+w*tz+(x*ty-y*tx))
  def xf(i,v):
    while i is not None:
      n=N[i];sc=n.get('scale',[1,1,1]);v=(v[0]*sc[0],v[1]*sc[1],v[2]*sc[2])
      if n.get('rotation'):v=qrot(n['rotation'],v)
      t=n.get('translation',[0,0,0]);v=(v[0]+t[0],v[1]+t[1],v[2]+t[2]);i=par.get(i)
    return v
  out=[]
  for i,n in enumerate(N):
    if 'mesh' not in n:continue
    for p in j['meshes'][n['mesh']]['primitives']:
      a=j['accessors'][p['attributes']['POSITION']];bv=j['bufferViews'][a['bufferView']];st=bv.get('byteStride',12);base=bv.get('byteOffset',0)+a.get('byteOffset',0)
      V=[struct.unpack_from('<3f',bin_,base+v*st) for v in range(a['count'])];V=[xf(i,v) for v in V]
      if 'indices' in p:
        ia=j['accessors'][p['indices']];ib=j['bufferViews'][ia['bufferView']];fmt={5121:'B',5123:'H',5125:'I'}[ia['componentType']];sz=struct.calcsize(fmt);ib0=ib.get('byteOffset',0)+ia.get('byteOffset',0)
        I=[struct.unpack_from('<'+fmt,bin_,ib0+k*sz)[0] for k in range(ia['count'])]
      else:I=list(range(len(V)))
      for k in range(0,len(I)-2,3):out.append((n.get('name'),V[I[k]],V[I[k+1]],V[I[k+2]]))
  return out
def render(f,out):
  T=tris(f);col={'Tail':(220,60,60),'Body':(60,60,200),'Head':(60,160,60)}
  img=Image.new('RGB',(1200,420),'white');d=ImageDraw.Draw(img)
  for ox,proj,title,depth in [(0,lambda v:(v[2],v[1]),'side z->',lambda v:-v[0]),(400,lambda v:(v[0],-v[2]-0.6),'top',lambda v:v[1]),(800,lambda v:(-v[0],v[1]),'back',lambda v:-v[2])]:
    for nm,a,b,c in sorted(T,key=lambda t:sum(depth(v) for v in t[1:])):
      d.polygon([(ox+200+x*250,350-y*250) for x,y in (proj(a),proj(b),proj(c))],fill=col.get(nm,(170,170,170)),outline=(0,0,0))
    d.text((ox+10,5),title,fill='black')
  img.save(out)
if __name__=="__main__":render(sys.argv[1],sys.argv[2])
