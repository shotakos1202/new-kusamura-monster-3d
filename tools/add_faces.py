"""主人公・タツヤ・長老のモデルに、表情（Eyes・Face_normal / angry / sad / smile / surprise / shut）を足す。元の形・関節・動きは変えない。
使い方: python3 tools/add_faces.py（もう付いているモデルは飛ばす。モデルを差し替えたら もう一度動かす）"""
import sys,os,json,struct,math
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from npc_build import *
from make_kurofuku import mats,face,EXPR,R
from hq_pass import load,acc,comps
l2s=lambda c:[255*(x*12.92 if x<=0.0031308 else 1.055*x**(1/2.4)-0.055) for x in c]
def patch_glb(f,brow,smile_nodes,normal,expr):
  """主人公のモデルを 土台にしたもの：まゆ・口・目の ノードを まとめ直し、ほかの表情を 足す"""
  b=open(f,'rb').read();L=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+L]);buf=bytearray(b[20+L+8:20+L+8+struct.unpack('<I',b[20+L:24+L])[0]])
  N=j['nodes']
  if any(n.get('name')=='Eyes' for n in N):print('済み',f);return
  ix=lambda nm:[i for i,n in enumerate(N) if n.get('name')==nm][0];H=ix('Head')
  def group(name,kids,piv):
    N.append({'name':name,'translation':piv,'children':kids});k=len(N)-1
    for c in kids:t=N[c].get('translation',[0,0,0]);N[c]['translation']=[a-b for a,b in zip(t,piv)]
    N[H]['children']=[c for c in N[H]['children'] if c not in kids]+[k];return k
  group('Eyes',[ix('Eye.L'),ix('Eye.R'),ix('Upper lash'),ix('Upper lash.001')],[0,0.232,0.19]);group('Face_normal',[ix('Confident brow'),ix('Confident brow.001')]+[ix(n) for n in smile_nodes],[0,0,0])
  m=Model(mats());face(m,expr=expr,**normal);names=[x['name'] for x in j['materials']]
  def mat(n):
    n=brow if n=='Brow' else n
    if n not in names:q=m.M[n];j['materials'].append({'name':n,'pbrMetallicRoughness':{'baseColorFactor':[round(float(x),4) for x in s2l(q[0])]+[1],'roughnessFactor':q[1],'metallicFactor':0}});names.append(n)
    return names.index(n)
  def add(a,target,mm=False):
    while len(buf)%4:buf.append(0)
    j['bufferViews'].append({'buffer':0,'byteOffset':len(buf),'byteLength':a.nbytes,'target':target});buf.extend(a.tobytes());d={'bufferView':len(j['bufferViews'])-1,'componentType':5126 if a.dtype==np.dtype('f4') else 5123,'count':len(a),'type':'VEC3' if a.ndim>1 else 'SCALAR'}
    if mm:d['min']=a.min(0).tolist();d['max']=a.max(0).tolist()
    j['accessors'].append(d);return len(j['accessors'])-1
  for e in EXPR:
    kids=[]
    for (jn,mt),Ls in m.parts.items():
      if jn!='Face_'+e:continue
      T=np.concatenate([a for a,_ in Ls]).reshape(-1,3)-V(0,1.86,0);Nn=np.concatenate([a for _,a in Ls]).reshape(-1,3)
      j['meshes'].append({'name':jn+' '+mt,'primitives':[{'attributes':{'POSITION':add(T.astype('f4'),34962,True),'NORMAL':add(Nn.astype('f4'),34962)},'indices':add(np.arange(len(T),dtype='u2'),34963),'material':mat(mt)}]})
      N.append({'name':jn+'_'+mt.replace(' ','_'),'mesh':len(j['meshes'])-1});kids.append(len(N)-1)
    N.append({'name':'Face_'+e,'children':kids});N[H]['children'].append(len(N)-1)
  j['buffers'][0]['byteLength']=len(buf);js=json.dumps(j,ensure_ascii=False,separators=(',',':')).encode();js+=b' '*(-len(js)%4);buf+=b'\0'*(-len(buf)%4)
  open(f,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(buf))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(buf),b'BIN\0')+bytes(buf));print('表情を追加',f)
def elder(f):
  j,bb=load(f);nd={n['name']:n for n in j['nodes']}
  if 'Eyes' in nd:print('済み',f);return
  M={x['name']:(l2s(x['pbrMetallicRoughness']['baseColorFactor'][:3]),x['pbrMetallicRoughness'].get('roughnessFactor',0.6)) for x in j['materials']};M.update({k:v for k,v in mats().items() if k in('Sweat','Crimson','Mouth','Teeth')})
  m=Model(M);m.J={'Body':(None,V(0,0,0))}
  for k in('Head','Arm.L','Arm.R','Leg.L','Leg.R'):m.J[k]=('Head' if 0 else 'Body',V(*nd[k]['translation']))
  o=m.J['Head'][1];m.node('Eyes','Head',o+V(0,0.257,0.19));m.node('Face_normal','Head',o);brows=[]
  for k in m.J.copy():
    if k not in nd or 'mesh' not in nd[k]:continue
    for p in j['meshes'][nd[k]['mesh']]['primitives']:
      I=acc(j,bb,p['indices']).reshape(-1,3);T=acc(j,bb,p['attributes']['POSITION']).astype(float)[I]+m.J[k][1];N=acc(j,bb,p['attributes']['NORMAL']).astype(float)[I];mt=j['materials'][p['material']]['name']
      for c in comps(T):
        q=T[c].reshape(-1,3)-o;lo,hi=q.min(0),q.max(0);dst=k
        if k=='Head' and mt in('M_Eye','M_White'):dst='Eyes'
        elif k=='Head' and mt=='M_Hair' and lo[1]>0.29 and hi[1]<0.36 and lo[2]>0.17:dst='Face_normal';brows.append((T[c],N[c]))
        m.add(dst,mt,T[c],N[c])
  assert len(brows)==2
  for e,(a,dy) in dict(angry=(-20,-0.016),sad=(22,0.012),smile=(8,0.012),surprise=(8,0.032),shut=(6,-0.004)).items():
    jn='Face_'+e;m.node(jn,'Head',o)
    for T,N in brows:
      c=T.reshape(-1,3).mean(0);x=np.sign(c[0]);Q=rot((0,0,1),-x*R(a));m.add(jn,'M_Hair',(T-c)@Q.T+c+V(0,dy,0.003),N@Q.T)
    if e=='shut':
      for x in(-1,1):u=-1 if e=='shut' else 1;m.add(jn,'M_Eye',tube([o+V(x*0.044,0.250-u*0.004,0.212),o+V(x*0.066,0.250+u*0.008,0.216),o+V(x*0.092,0.250+u*0.008,0.210),o+V(x*0.118,0.250-u*0.004,0.194)],[0.004,0.007,0.007,0.004],5))
    if e=='surprise':m.add(jn,'Sweat',ball(o+V(0.192,0.345,0.120),(0.012,0.021,0.010),6,4))
    if e=='sad':m.add(jn,'Sweat',ball(o+V(0.088,0.196,0.206),(0.010,0.018,0.008),6,4))
  m.save(f);print('表情を追加',f)
if __name__=='__main__':
  A=os.path.join(R_,'assets','models')
  patch_glb(os.path.join(A,'hero','kusamon2-hero-motion.glb'),'Chestnut',['Subtle smile'],{},{})
  patch_glb(os.path.join(A,'npc','tatsuya.glb'),'Copper-brown brows',['Crooked grin'],{},{'angry':dict(mark=1),'sad':dict(tear=1)})
  elder(os.path.join(A,'npc','elder.glb'))
