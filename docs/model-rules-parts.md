# 3Dモデル：部品の入れ方ルール（顔パーツが勝手に動く問題の再発防止）

ChatGPTなどにモデル制作を頼むときは、この文書を仕様書（hq-model-spec.md）と一緒に渡す。

## なぜ起きるか
ゲームはノード（部品）ごとに動かす。**形がどのノードに入っているか**で動き方が決まる。
- 例：ヒスイジンの右の角・右のひれが **Wing.L（左の翼）** に入っていた → 左の翼が羽ばたくたびに、顔の右側が一緒に動いた。
- 原因は「同じ色（マテリアル）の形を、場所に関係なく1つのメッシュにまとめた」こと。

## ルール
1. **形は「それを動かしたい部品」のノードに入れる。色が同じでも、別の部品の形と1つのメッシュにまとめない。**
2. **顔と頭に付くもの（目・ハイライト・まぶた・口・牙・鼻・ひげ・角・耳・冠・とさか・頭のひれ・頭の飾り）はすべて Head の子に入れる。** Wing・Arm・Claw・Frill・BladeWing などには入れない。
3. **.L のノードには −X 側の形だけ、.R のノードには ＋X 側の形だけ**を入れる。中心線（X=0）をまたぐ形も入れない。
4. **左右対の小物（カニの歩く足、背中のトゲ、胸の飾りなど）は Body（または専用の Leg.L/R など）に入れる。** 片方だけを腕やハサミのノードに入れない。
5. 目は Head 直下の `Eye.L` / `Eye.R`、白いハイライトは `EyeHighlight.L` / `EyeHighlight.R` にする。
6. 既存モデルの作り直しでは、**可動ノードの名前・親子関係・原点（付け根）を変えない。**

## 納品前の自己チェック（Pythonで実行して結果の表を添える）
```python
# 使い方: python3 check_parts.py model.glb
import sys,json,struct
import numpy as np
def load(f):
    b=open(f,'rb').read();cl=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+cl]);o=20+cl
    return j,b[o+8:o+8+struct.unpack('<I',b[o:o+4])[0]]
def acc(j,bb,i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC3':3}[a['type']]
    dt={5126:np.float32,5123:np.uint16,5125:np.uint32}[a['componentType']]
    return np.frombuffer(bb,dt,a['count']*n,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,n)
j,bb=load(sys.argv[1]);ng=0
for n in j['nodes']:
    name=n.get('name','')
    if 'mesh' not in n or not (name.endswith('.L') or name.endswith('.R')):continue
    tx=n.get('translation',[0,0,0])[0];side=-1 if name.endswith('.L') else 1
    for p in j['meshes'][n['mesh']]['primitives']:
        P=acc(j,bb,p['attributes']['POSITION']).astype(float)+tx
        I=acc(j,bb,p['indices']).reshape(-1) if 'indices' in p else np.arange(len(P))
        T=P[I].reshape(-1,3,3)
        bad=(T[:,:,0].mean(1)*side<-0.02).sum()
        if bad:ng+=1;print(f'NG {name}: 反対側の三角形が {bad} 個（Head か反対側か Body に移す）')
print('OK：左右の入れ違いなし' if ng==0 else f'NG が {ng} 件')
```
（ノードが回転・拡大している場合は、そのぶんも掛けてから判定する。）

## 受け入れ側（Claude）
`tools/ingest_hq.py` が取り込み時に `tools/fix_face_parts.py` で自動修正する。
- 形をつながりごと（連結成分）に調べ、反対側にある形を「左右の対がある部品 → 頭の範囲なら Head → 反対側の同じ部品 → 体」の順で移す。
- 見た目（頂点の位置）は変えず、入っているノードだけ直す。
