"""街のビルの .glb を、ゲームの決まり（地面が y=0・中心が原点）にそろえる。
形・色・マテリアルはそのまま。位置だけずらして、accessor の min/max を直す。
使い方: python3 tools/fix_building.py 入力.glb 出力.glb"""
import json,struct,sys
import numpy as np
def main(src,dst):
  b=open(src,'rb').read();o=12;js=bn=None
  while o<len(b):
    cl,ct=struct.unpack('<I4s',b[o:o+8]);d=b[o+8:o+8+cl];o+=8+cl
    if ct==b'JSON':js=json.loads(d)
    elif ct==b'BIN\x00':bn=bytearray(d)
  # ノードに移動・回転・拡大が入っていると位置の計算が変わるので、入っていないことを確かめる
  for n in js['nodes']:
    if any(k in n for k in('matrix','rotation','scale','translation')):raise SystemExit('ノードに変形が入っています（未対応）: '+n.get('name',''))
  pos=sorted({p['attributes']['POSITION'] for m in js['meshes'] for p in m['primitives']})
  def view(i):
    a=js['accessors'][i];bv=js['bufferViews'][a['bufferView']]
    if a['componentType']!=5126 or a['type']!='VEC3' or bv.get('byteStride',12)!=12:raise SystemExit('想定外の頂点形式')
    off=bv.get('byteOffset',0)+a.get('byteOffset',0);return np.frombuffer(bn,np.float32,a['count']*3,off).reshape(-1,3),a
  P=np.vstack([view(i)[0] for i in pos]);mn,mx=P.min(0),P.max(0)
  shift=np.array([-(mn[0]+mx[0])/2,-mn[1],-(mn[2]+mx[2])/2],np.float32)
  for i in pos:
    v,a=view(i);v+=shift;a['min']=[float(x) for x in v.min(0)];a['max']=[float(x) for x in v.max(0)]
  js['asset']['extras']={'fixed_by':'tools/fix_building.py','shift':[round(float(x),4) for x in shift]}
  J=json.dumps(js,separators=(',',':')).encode();J+=b' '*((4-len(J)%4)%4);bn+=b'\0'*((4-len(bn)%4)%4)
  out=struct.pack('<4sII',b'glTF',2,12+8+len(J)+8+len(bn))+struct.pack('<I4s',len(J),b'JSON')+J+struct.pack('<I4s',len(bn),b'BIN\x00')+bytes(bn)
  open(dst,'wb').write(out);s=mx-mn
  print(f'{dst}: 幅 {s[0]:.2f} × 奥行 {s[2]:.2f} × 高さ {s[1]:.2f}（ずらし {shift.round(3).tolist()}）')
if __name__=='__main__':main(sys.argv[1],sys.argv[2])
