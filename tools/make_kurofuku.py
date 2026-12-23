"""黒服の集団の人物モデルを作る（9体）。使い方: python3 tools/make_kurofuku.py [出力フォルダ] [名前...]
出力の既定は assets/models/npc/。部品は tools/npc_build.py。顔の土台は主人公のモデルと同じもの。
kuro_m・kuro_f＝下っ端、kodama＝コダマ、osugi＝オオスギ、morita＝モリタ、ueno＝ウエノ、kamen＝仮面の男（テルイ）、kiyoshi＝キヨシ、anokata＝あの方"""
import sys,os,math
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from npc_build import *
COMMON={
 'Skin':((247,223,204),0.6),'Ear':((222,188,168),0.6),'Eye white':((255,250,238),0.5),'Pupil':((60,44,46),0.4),'Catchlight':((255,255,255),0.3),
 'Iris':((120,72,52),0.5),'Brow':((58,44,42),0.8),'Mouth':((150,84,74),0.7),'Teeth':((250,244,232),0.5),
 'Black cloth':((50,50,62),0.72),'Black panel':((74,75,92),0.68),'Black deep':((30,30,38),0.75),'Pants':((58,58,70),0.8),
 'Leather':((36,33,38),0.42),'Sole':((92,92,102),0.8),'Glove':((40,38,46),0.5),'Crimson':((172,32,50),0.65),'Crimson dark':((112,22,38),0.7),
 'Silver':((186,190,202),0.35),'Steel':((112,116,130),0.4),'Gold':((214,164,76),0.38),'Gold dark':((150,106,44),0.45),'Sweat':((150,200,236),0.2),'Lens dark':((26,24,34),0.12),'Lens glint':((120,128,158),0.2)}
def mats(**k):M=dict(COMMON);M.update({a.replace('_',' '):v for a,v in k.items()});return M
R=math.radians
# ---------- 紋章：三つの刃（三神）を 一本の たて棒（たてぶえ）が つらぬく ----------
def emblem(m,joint,o,x,y,s,rim='Silver',blade='Crimson',rod='Gold'):
  o=np.asarray(o,float);x,y=nrm(x),nrm(y);z=nrm(np.cross(x,y));k=lambda P:[(a*s,b*s) for a,b in P]
  m.add(joint,rim,extrude(k([(0,1.12),(0.86,0.42),(0.62,-0.56),(0,-1.18),(-0.62,-0.56),(-0.86,0.42)]),o,x,y,0.10*s))
  m.add(joint,'Black deep',extrude(k([(0,0.98),(0.74,0.37),(0.53,-0.49),(0,-1.02),(-0.53,-0.49),(-0.74,0.37)]),o+z*0.06*s,x,y,0.08*s))
  kite=[(0,0.92),(0.19,0.30),(0,-0.22),(-0.19,0.30)];kt2=[(0,0.72),(0.17,0.26),(0,-0.2),(-0.17,0.26)]
  for a,P,dx in((0,kite,0),(R(-48),kt2,0.10),(R(48),kt2,-0.10)):
    c,n=math.cos(a),math.sin(a);m.add(joint,blade,extrude(k([(p*c-q*n+dx,p*n+q*c-0.08) for p,q in P]),o+z*0.12*s,x,y,0.05*s,0.09*s))
  m.add(joint,rod,extrude(k([(0.07,-0.22),(0.055,-0.88),(-0.055,-0.88),(-0.07,-0.22)]),o+z*0.12*s,x,y,0.06*s,0.03*s))
  for t in(-0.40,-0.56,-0.72):m.add(joint,'Black deep',extrude(k([(0.032,t),(0,t-0.036),(-0.032,t),(0,t+0.036)]),o+z*0.185*s,x,y,0.03*s)) # 笛の あな
def emb_on(m,sf,joint,x,y,s,front=True,**k):
  """体の表面の向きに合わせて紋章を付ける"""
  e=0.03;p=sf.p(x,y,0,front);px=sf.p(x+e,y,0,front)-sf.p(x-e,y,0,front);py=sf.p(x,y+e,0,front)-sf.p(x,y-e,0,front)
  X=nrm(px) if front else -nrm(px);Y=nrm(py-X*np.dot(py,X));Z=np.cross(X,Y);emblem(m,joint,p+Z*0.006,X,Y,s,**k)
# ---------- 顔 ----------
# 表情：Face_normal / angry / sad / smile / surprise / shut（まゆ・口）を 別の関節に 作り、ゲーム側（gfx.js の setFace）で 切りかえる。
# 目は Eyes 関節にまとめ、たてに 縮めて 細める・まばたき・閉じる を 出す
EXPR={'angry':dict(brow_rot=-23,brow_dy=-0.012,mouth='grit'),'sad':dict(brow_rot=21,brow_dy=0.010,mouth='worry'),'smile':dict(brow_rot=5,brow_dy=0.010,mouth='smile'),
 'surprise':dict(brow_rot=9,brow_dy=0.028,mouth='oh'),'shut':dict(brow_rot=6,brow_dy=0.0,mouth='flat')}
def face(m,skin='Skin',ear='Ear',iris='Iris',brow='Brow',jaw=1.0,chin=0.0,eye=(1,1),brow_rot=0,brow_dy=0,brow_th=1.0,mouth='flat',ears=True,lash=True,eye_drop=0,lid=0.0,root='Head',expr=None,neck=True,stubble=None,extra=None,lipstick=None):
  H=hero_parts()
  def shape(P):
    P=np.array(P,float);t=np.clip((2.10-P[...,1])/0.22,0,1);P[...,0]*=1+(jaw-1)*t;P[...,1]-=chin*np.clip((2.0-P[...,1])/0.14,0,1);return P
  for n in('Continuous face','Soft nose'):
    T,N,_=H[n]
    if stubble and n=='Continuous face': # 無精ひげ：あご・口まわりの 面だけ 色を 変える
      c=T.mean(1);q=(c[:,1]<1.950+0.30*np.clip(np.abs(c[:,0])-0.045,0,0.25))&(c[:,2]>-0.06)&~((np.abs(c[:,0])<0.062)&(c[:,1]>1.935)&(c[:,1]<1.985)&(c[:,2]>0.1));m.add(root,stubble,shape(T[q]),N[q]);T,N=T[~q],N[~q]
    m.add(root,skin,shape(T),N)
  if ears:
    for n in('Ear','Ear.001'):T,N,_=H[n];m.add(root,skin,T,N)
    for n in('Ear inset','Ear inset.001'):T,N,_=H[n];m.add(root,ear,T,N)
  m.node('Eyes',root,V(0,2.092-eye_drop,0.19))
  mp={'Amber iris':iris,'Catchlight':'Catchlight','Eye white':'Eye white','Pupil':'Pupil'}
  for sfx,x in(('',-1),('.001',1)):
    c=V(x*0.097,2.092,0)
    for n,mt in mp.items():
      T,N,_=H[n+sfx];m.add('Eyes',mt,(T-c)*V(eye[0],eye[1],1)+c-V(0,eye_drop,0),N)
    if lash:T,N,_=H['Upper lash'+sfx];m.add('Eyes','Pupil',(T-c)*V(eye[0],eye[1],1)+c-V(0,eye_drop,0),N)
  sf=Surf(shape(H['Continuous face'][0]));cy=1.957-chin*0.2
  def one(jn,rot_,dy,mo):
    for sfx,x in(('',-1),('.001',1)):
      T,N,_=H['Confident brow'+sfx];b=V(x*0.097,2.155,0);m.add(jn,brow,(T-b)*V(1,brow_th,1.0)@rot((0,0,1),-x*R(rot_)).T+b+V(0,dy,0.004))
    line=lambda P,w,mt=(lipstick or 'Mouth'),off=0.004:m.add(jn,mt,ribbon(sf,P,w,off,sub=2,th=0.012))
    if mo=='flat':line([(-0.045,cy),(0,cy+0.003),(0.045,cy)],[0.004,0.010,0.004])
    elif mo=='smirk':line([(-0.045,cy-0.004),(0,cy-0.004),(0.05,cy+0.014)],[0.004,0.010,0.004])
    elif mo=='soft':line([(-0.046,cy+0.006),(-0.02,cy-0.004),(0.02,cy-0.004),(0.046,cy+0.006)],[0.004,0.011,0.011,0.004])
    elif mo=='frown':line([(-0.052,cy-0.014),(-0.02,cy+0.002),(0.02,cy+0.002),(0.052,cy-0.014)],[0.005,0.011,0.011,0.005])
    elif mo=='worry':line([(-0.05,cy-0.010),(-0.025,cy+0.004),(0,cy-0.006),(0.025,cy+0.004),(0.05,cy-0.010)],[0.005,0.010,0.010,0.010,0.005])
    elif mo in('open','smile'): # 開いた口（smile は 口角が 上がる）
      u=0.010 if mo=='smile' else 0
      m.add(jn,'Mouth',patch(sf,[(-0.050,cy+0.014+u),(0,cy+0.010),(0.050,cy+0.014+u),(0.034,cy-0.018),(0,cy-0.030),(-0.034,cy-0.018)],0.004,th=0.015));m.add(jn,'Teeth',patch(sf,[(-0.036,cy+0.010),(0,cy+0.008),(0.036,cy+0.010),(0.030,cy-0.001),(-0.030,cy-0.001)],0.008,th=0.01))
    elif mo=='oh':m.add(jn,'Mouth',patch(sf,[(0.026*math.sin(k*math.pi/4),cy-0.004+0.030*math.cos(k*math.pi/4)) for k in range(8)],0.004,th=0.015))
    elif mo=='grit': # 歯を くいしばる
      m.add(jn,'Mouth',patch(sf,[(-0.056,cy-0.012),(-0.04,cy+0.016),(0.04,cy+0.016),(0.056,cy-0.012),(0.04,cy-0.020),(-0.04,cy-0.020)],0.004,th=0.015))
      for i in range(5):x=-0.034+i*0.017;m.add(jn,'Teeth',patch(sf,[(x-0.0072,cy+0.011),(x+0.0072,cy+0.011),(x+0.0072,cy-0.014),(x-0.0072,cy-0.014)],0.008,sub=1,th=0.01))
  E={'normal':dict(brow_rot=brow_rot,brow_dy=brow_dy,mouth=mouth)}
  for k,v in EXPR.items():E[k]={**v,**(expr or {}).get(k,{})}
  for k,v in E.items():
    j='Face_'+k;m.node(j,root,V(0,2.0,0.19));one(j,v['brow_rot'],v['brow_dy'],v['mouth'])
    if k=='shut': # 閉じた目
      for x in(-1,1):m.add(j,'Pupil',tube([V(x*0.050,2.088-eye_drop,0.208),V(x*0.075,2.078-eye_drop,0.213),V(x*0.105,2.076-eye_drop,0.210),V(x*0.140,2.086-eye_drop,0.196)],[0.004,0.0065,0.0065,0.003],5))
    if k=='surprise':m.add(j,'Sweat',ball(V(0.196,2.190,0.110),(0.012,0.021,0.010),6,4)) # 汗
    if k=='sad' and v.get('tear'):[m.add(j,'Sweat',ball(V(x*0.112,2.022,0.196),(0.010,0.018,0.008),6,4)) for x in(-1,1)] # 涙
    if k=='angry' and v.get('mark'): # いかりマーク
      c=V(0.165,2.225,0.170);[m.add(j,'Crimson',tube([c+V(math.cos(a)*0.014,math.sin(a)*0.014,0),c+V(math.cos(a+0.5)*0.026,math.sin(a+0.5)*0.026,-0.002),c+V(math.cos(a)*0.044,math.sin(a)*0.044,-0.006)],[0.0045,0.006,0.004],4)) for a in(0.6,2.17,3.74,5.31)]
  m.face=sf
  if neck:m.add('Body',skin,body([(1.70,0.125,0.115,-0.005),(1.80,0.112,0.105,-0.005),(1.90,0.112,0.105,-0.01),(1.95,0.10,0.09,-0.01)],10,2.1))
  return sf
def shades(m,dy=0,dz=0,tilt=0,w=1.0):
  """サングラス。dy：ずり落ち"""
  L=[]
  for x in(-1,1):
    P=[(x*0.022,2.128),(x*0.085,2.136),(x*0.168,2.126),(x*0.165,2.085),(x*0.128,2.050),(x*0.062,2.050),(x*0.030,2.080)]
    F=[V(a,b,0.248-1.15*a*a) for a,b in P];c=np.mean(F,0);k=V(0,0,-0.014);n=len(F);T=[]
    for i in range(n):j=(i+1)%n;T+=[[c+V(0,0,0.006),F[i],F[j]],[c+k,F[j]+k,F[i]+k],[F[i],F[i]+k,F[j]+k],[F[i],F[j]+k,F[j]]]
    L.append(('Lens dark',orient(T)))
    G=[(x*0.105,2.124),(x*0.140,2.121),(x*0.098,2.060),(x*0.078,2.062)];L.append(('Lens glint',orient(np.array([[V(*G[i],0.258-1.15*G[i][0]**2),V(*G[(i+1)%4],0.258-1.15*G[(i+1)%4][0]**2),V(0.106*x,2.092,0.247)] for i in range(4)]+[[V(*G[(i+1)%4],0.244-1.15*G[(i+1)%4][0]**2),V(*G[i],0.244-1.15*G[i][0]**2),V(0.106*x,2.092,0.234)] for i in range(4)]+sum([[[V(*G[i],0.258-1.15*G[i][0]**2),V(*G[i],0.244-1.15*G[i][0]**2),V(*G[(i+1)%4],0.244-1.15*G[(i+1)%4][0]**2)],[V(*G[i],0.258-1.15*G[i][0]**2),V(*G[(i+1)%4],0.244-1.15*G[(i+1)%4][0]**2),V(*G[(i+1)%4],0.258-1.15*G[(i+1)%4][0]**2)]] for i in range(4)],[])))))
    L.append(('Steel',tube([V(x*0.162,2.118,0.214),V(x*0.232,2.112,0.14),V(x*0.262,2.104,0.02)],[0.009,0.008,0.007],5)))
  L.append(('Steel',tube([V(-0.026,2.112,0.246),V(0,2.120,0.252),V(0.026,2.112,0.246)],[0.008]*3,5)))
  for mt,T in L:m.add('Head',mt,about(T,V(0,2.10,0.02),(1,0,0),tilt)+V(0,dy,dz))
def cap(m,top='Black cloth',band='Crimson',tilt=0.0,yaw=0.0,lift=0.0,peak=True):
  """黒服の制帽：前が高い、つば付き"""
  P=[];c=V(0,2.24,-0.01)
  P.append((top,loft([ell(0,2.215,-0.008,0.268,0.240,14,2.2,tilt=0.02),ell(0,2.27,-0.008,0.272,0.246,14,2.2,tilt=0.04),ell(0,2.345,-0.006,0.296,0.268,14,2.3,tilt=0.16),ell(0,2.392,-0.004,0.292,0.262,14,2.3,tilt=0.24),ell(0,2.412,-0.004,0.262,0.232,14,2.3,tilt=0.26)])))
  P.append(('Black panel',loft([ell(0,2.418,-0.004,0.250,0.220,14,2.3,tilt=0.26),ell(0,2.428,-0.004,0.225,0.197,14,2.3,tilt=0.26)])))
  P.append((band,loft([ell(0,2.200,-0.008,0.276,0.249,14,2.2,tilt=0.02),ell(0,2.248,-0.008,0.279,0.253,14,2.2,tilt=0.03)])))
  P.append(('Silver',loft([ell(0,2.247,-0.008,0.2815,0.2555,14,2.2,tilt=0.03),ell(0,2.257,-0.008,0.2815,0.2555,14,2.2,tilt=0.034)])))
  if peak: # つば
    n=9;O=[];I=[]
    for i in range(n):
      a=R(-66+132*i/(n-1));f=math.cos(a*90/66);I.append(V(0.262*math.sin(a),2.212,-0.008+0.236*math.cos(a)));O.append(V(0.285*math.sin(a)*(1+0.10*f),2.212-0.052*f-0.006,-0.008+0.236*math.cos(a)+0.128*f**0.8+0.006))
    k=V(0,-0.016,0);T=[]
    for i in range(n-1):
      for A,B,C,D in((I[i],O[i],O[i+1],I[i+1]),(I[i+1]+k,O[i+1]+k,O[i]+k,I[i]+k),(O[i],O[i]+k,O[i+1]+k,O[i+1]),(I[i+1],I[i+1]+k,I[i]+k,I[i])):T+=[[A,B,C],[A,C,D]]
    T+=[[I[0],I[0]+k,O[0]+k],[I[0],O[0]+k,O[0]],[I[-1],O[-1]+k,I[-1]+k],[I[-1],O[-1],O[-1]+k]];P.append(('Leather',orient(T)))
  M=rot((0,0,1),tilt)@rot((0,1,0),yaw);f=lambda T:(T-c)@M.T+c+V(0,lift,0)
  for mt,T in P:m.add('Head',mt,f(T))
  q=Model(m.M);emb_on(q,Surf(P[0][1]),'Head',0,2.345,0.052)
  for (j,mt),L in q.parts.items():
    for T,_ in L:m.add('Head',mt,f(T))
# ---------- 体 ----------
def finger_hand(m,sh,mat='Glove',grip=False,k=1.0,cuff=None):
  """手：手のひら＋4本の指＋親指（右を作って左右に）"""
  o=V(sh+0.190,1.185,0.082);d=nrm(V(0.10,-1,0.16));s=nrm(V(1,0.1,0.0)-d*np.dot(V(1,0.1,0),d));f=np.cross(s,d)*-1;f=f if f[2]>0 else -f
  at=lambda a,b,c:o+(s*a+f*b+d*c)*k;L=[]
  L.append(tube([at(0,0,-0.03),at(0,0,0.0),at(-0.002,0.0,0.05),at(-0.008,0,0.088)],[(0.040*k,0.034*k),(0.046*k,0.034*k),(0.056*k,0.030*k),(0.050*k,0.026*k)][0:4],8,ref=s))
  for i,(b,l) in enumerate(((0.040,0.062),(0.014,0.074),(-0.012,0.070),(-0.036,0.056))):
    if grip:P=[at(-0.004,b,0.078),at(-0.020,b,0.078+l*0.55),at(-0.056,b,0.078+l*0.45),at(-0.066,b,0.060)]
    else:P=[at(-0.006,b,0.078),at(-0.012,b*0.96,0.078+l*0.55),at(-0.034,b*0.90,0.078+l)]
    L.append(tube(P,[0.0145*k,0.0140*k,0.0125*k,0.010*k][:len(P)],5,ref=s))
  L.append(tube([at(-0.012,0.036,0.012),at(-0.030,0.062,0.040),at(-0.036,0.064,0.078)] if not grip else [at(-0.012,0.036,0.012),at(-0.046,0.052,0.040),at(-0.066,0.030,0.062)],[0.019*k,0.017*k,0.012*k],5,ref=s))
  return L
def hands(m,mat='Glove',k=1.0,gripR=False):
  for T in finger_hand(m,m.sh,mat,gripR,k):m.add('Elbow.R',mat,T)
  for T in finger_hand(m,m.sh,mat,False,k):m.add('Elbow.L',mat,mirror(T))
def arm_pts(sh):return [V(sh-0.085,1.628,-0.002),V(sh-0.020,1.640,0),V(sh+0.044,1.592,0.0),V(sh+0.108,1.500,0.006),V(sh+0.146,1.418,0.016)],[V(sh+0.138,1.436,0.014),V(sh+0.160,1.350,0.034),V(sh+0.178,1.262,0.058),V(sh+0.190,1.190,0.078)]
def arms(m,up='Black cloth',lo='Black cloth',k=1.0,cuff='Black panel',puff=1.0,wide=None):
  A,B=arm_pts(m.sh)
  m.both('Arm',up,tube(A,[0.070*k,0.097*k,0.101*k*puff,0.096*k*puff,0.088*k],10))
  if lo:m.both('Elbow',lo,tube(B,[0.086*k,0.084*k*puff,0.074*k*puff,0.062*k],10) if wide is None else tube(B,wide,10))
  if cuff:
    d=nrm(B[3]-B[2]);m.both('Elbow',cuff,tube([B[3]-d*0.045,B[3]-d*0.035,B[3]+d*0.004,B[3]+d*0.010],[0.066*k,0.071*k,0.069*k,0.060*k],10))
def boots(m,k=1.0,shaft=0.42,mat='Leather',laces=True,trim=None):
  x=m.hip+0.048;T=[]
  m.both('Ankle',mat,tube([V(x,0.10,-0.030),V(x,0.20,-0.026),V(x,0.30,-0.020),V(x,shaft,-0.014)],[(0.088*k,0.098*k),(0.086*k,0.094*k),(0.096*k,0.100*k),(0.110*k,0.108*k)],10))
  def sec(z,w,h,cx=0):return np.array([V(x+cx+w*a,0.035+h*b,z) for a,b in((-0.92,0),(-1,0.35),(-0.80,0.78),(-0.32,1),(0.32,1),(0.80,0.78),(1,0.35),(0.92,0))])
  m.both('Ankle',mat,loft([sec(-0.135*k,0.066*k,0.085),sec(-0.09*k,0.088*k,0.135),sec(0.0,0.090*k,0.165),sec(0.075*k,0.094*k,0.128),sec(0.150*k,0.096*k,0.098,0.006),sec(0.205*k,0.082*k,0.082,0.008),sec(0.240*k,0.050*k,0.060,0.006)]))
  O=[(-0.05,-0.150),(0.05,-0.150),(0.092,-0.10),(0.094,0.0),(0.106,0.12),(0.106,0.18),(0.084,0.235),(0.046,0.262),(-0.034,0.262),(-0.074,0.235),(-0.098,0.18),(-0.100,0.12),(-0.090,0.0),(-0.090,-0.10)]
  m.both('Ankle','Sole',loft([np.array([V(x+a*k*s,y,b*k*s) for a,b in O]) for y,s in((0.0,0.97),(0.008,1.0),(0.038,1.0),(0.046,0.95))]))
  if laces:
    for i in range(3):y=0.215+i*0.055;z=0.078*k+0.004*i;m.both('Ankle','Steel',box(V(x,y,z),(0.075*k,0.014,0.022),rot((1,0,0),-0.1)))
  if trim:m.both('Ankle',trim,tube([V(x,shaft-0.03,-0.0145),V(x,shaft+0.006,-0.0140)],[(0.116*k,0.114*k)]*2,10))
def pants(m,mat='Pants',k=1.0,bloused=0.40,pads=False,pocket=False,seam=None):
  h=m.hip;m.both('Leg',mat,tube([V(h-0.008,1.19,0),V(h+0.002,1.06,0.002),V(h+0.014,0.90,0.0),V(h+0.026,0.75,-0.006),V(h+0.031,0.655,-0.010)],[(0.128*k,0.150*k),(0.142*k,0.158*k),(0.134*k,0.145*k),(0.122*k,0.130*k),(0.112*k,0.118*k)],10))
  m.both('Knee',mat,tube([V(h+0.031,0.725,-0.010),V(h+0.036,0.62,-0.012),V(h+0.042,0.51,-0.014),V(h+0.046,bloused+0.035,-0.014),V(h+0.048,bloused-0.005,-0.014)],[(0.113*k,0.120*k),(0.116*k,0.120*k),(0.114*k,0.120*k),(0.126*k,0.128*k),(0.100*k,0.100*k)],10))
  m.add('Body',mat,body([(0.985,0.10*k+0.05,0.105*k),(1.03,h+0.10*k,0.150*k),(1.10,h+0.130*k,0.168*k),(1.20,h+0.125*k,0.168*k)],12))
  if pads:
    P=[(-0.052,0.062),(0.052,0.062),(0.064,0.010),(0.040,-0.070),(-0.040,-0.070),(-0.064,0.010)];m.both('Knee','Black deep',extrude(P,V(h+0.032,0.672,0.092*k),(1,0,0),(0,1,-0.03),0.030,0.016))
  if pocket:m.both('Leg','Black panel',box(V(h+0.014+0.128*k,0.885,0.0),(0.034,0.150,0.130),rot((0,0,1),0.05),0.92,0.008));m.both('Leg','Black deep',box(V(h+0.018+0.130*k,0.945,0.0),(0.040,0.034,0.136),rot((0,0,1),0.05)))
  if seam:m.both('Leg',seam,tube([V(h+0.012+0.133*k,1.06,0.0),V(h+0.022+0.127*k,0.90,-0.002),V(h+0.032+0.106*k,0.68,-0.010)],[(0.010,0.016)]*3,4,ref=(0,0,1)));m.both('Knee',seam,tube([V(h+0.036+0.106*k,0.68,-0.010),V(h+0.044+0.104*k,0.50,-0.014)],[(0.010,0.016)]*2,4))
def belt(m,y=1.10,rx=0.285,rz=0.190,mat='Leather',buckle='Steel',cz=0,h=0.030):
  m.add('Body',mat,loft([ell(0,y-h,cz,rx,rz,14,2.35),ell(0,y+h,cz,rx,rz,14,2.35)]))
  if buckle:m.add('Body',buckle,box(V(0,y,cz+rz*0.985),(0.092,0.074,0.026),None,1,0.010));m.add('Body','Black deep',box(V(0,y,cz+rz*0.985+0.010),(0.056,0.040,0.016)))
def blouson(m,gx=1.0,gz=1.0,mat='Black cloth',hem='Black panel',zipper=True,yoke=True,rows=None,collar=True,sag=0):
  """下っ端の ブルゾン"""
  rows=rows or [(1.10,0.268,0.172),(1.145,0.306,0.200),(1.22,0.304,0.200),(1.34,0.290,0.190),(1.48,0.312,0.200),(1.58,0.322,0.194),(1.665,0.300,0.172),(1.725,0.228,0.142),(1.775,0.150,0.122)]
  T=body([(y,rx*gx,rz*gz,-0.004) for y,rx,rz in rows],14,2.35);m.add('Body',mat,T);sf=Surf(T);m.torso=sf
  m.add('Body',hem,body([(1.055,0.278*gx,0.180*gz,-0.004),(1.066,0.288*gx,0.188*gz,-0.004),(1.118,0.288*gx,0.188*gz,-0.004),(1.130,0.272*gx,0.176*gz,-0.004)],14,2.35))
  if zipper:m.add('Body','Steel',ribbon(sf,[(0,1.135),(0,1.735)],0.022,0.010,sub=8));m.add('Body','Silver',box(sf.p(0,1.66,0.026),(0.020,0.052,0.012)))
  if yoke: # 肩の切りかえ（前・後ろ）と赤いふち
    for fr in(True,False):
      m.both('Body',hem,patch(sf,[(0.060,1.735),(0.150,1.745),(0.262*gx,1.690),(0.300*gx,1.600),(0.205,1.565),(0.060,1.600)],0.010,fr,3));m.both('Body','Crimson',ribbon(sf,[(0.050,1.596),(0.205,1.560),(0.306*gx,1.596)],0.020,0.016,fr))
  if collar:
    for a,b in((12,180),(180,348)):
      o,i=shell([(1.735,0.150,0.128),(1.790,0.158,0.138),(1.842,0.172,0.150)],a,b,7,0.022,2.1);m.add('Body',hem,o);m.add('Body','Crimson dark',i)
  return sf
def coat(m,gx=1.0,gz=1.0,mat='Black cloth',lin='Crimson dark',hem=0.44,flare=1.0,open_=8,rows=None,lapel='Black panel',trim='Gold',buttons=True,vest=None,back_vent=3,wave=0.0):
  """幹部の ロングコート。すそは 左右に分けて 足の関節に付ける（歩くと いっしょに ゆれる）"""
  rows=rows or [(1.03,0.275,0.180),(1.12,0.272,0.176),(1.22,0.268,0.174),(1.34,0.284,0.188),(1.48,0.312,0.200),(1.58,0.322,0.194),(1.665,0.302,0.172),(1.725,0.228,0.142),(1.775,0.148,0.120)]
  T=body([(y,rx*gx,rz*gz,-0.004) for y,rx,rz in rows],14,2.35);m.add('Body',mat,T);sf=Surf(T);m.torso=sf
  w0,d0=0.290*gx,0.198*gz;S=[(1.135,w0*0.985,d0*0.965),(1.06,w0*1.02,d0*1.03),(0.98,w0*1.055,d0*1.09),(0.84,w0*1.10*flare,d0*1.18*flare),(0.66,w0*1.17*flare,d0*1.30*flare),(hem+0.03,w0*1.24*flare,d0*1.42*flare)];E=[S[-1],(hem,w0*1.245*flare,d0*1.43*flare)]
  o,i=shell(S,open_,180-back_vent,9,0.024,2.3,wave);m.both('Leg',mat,o);m.both('Leg',lin,i)
  if trim: # すその ふち・前の ふち
    k=1.012;o,i=shell([(y,a*k,b*k) for y,a,b in((hem+0.045,S[-1][1],S[-1][2]),(hem-0.004,E[1][1],E[1][2]))],open_-0.6,180-back_vent+0.4,9,0.034,2.3,wave);m.both('Leg',trim,np.concatenate([o,i]))
    o,i=shell([(y,a*1.012,b*1.012) for y,a,b in S],open_-0.8,open_+3.2,1,0.034,2.3,wave);m.both('Leg',trim,np.concatenate([o,i]))
  if lapel:
    m.both('Body',lapel,patch(sf,[(0.040,1.745),(0.120,1.752),(0.180,1.640),(0.150,1.600),(0.165,1.560),(0.020,1.300),(0.012,1.420)],0.014,True,3))
  if vest: # Vの字の中のシャツ
    m.add('Body',vest,patch(sf,[(-0.075,1.755),(0.075,1.755),(0.016,1.42),(-0.016,1.42)],0.006,True,3))
  if buttons:
    for y in(1.27,1.19):
      for x in(-0.085,0.085):p=sf.p(x*gx,y,0.004);m.add('Body',trim or 'Silver',ball(p,(0.019,0.019,0.013),8,4))
  return sf
def high_collar(m,mat='Black cloth',lin='Crimson dark',h=0.17,open_=24,flare=1.0,trim=None,base=1.72):
  R0=[(base,0.158,0.134),(base+h*0.5,0.168*flare,0.148*flare),(base+h,0.196*flare,0.176*flare,-0.012)]
  for a,b in((open_,180),(180,360-open_)):
    o,i=shell(R0,a,b,7,0.022,2.1);m.add('Body',mat,o);m.add('Body',lin,i)
    if trim:o,i=shell([(base+h*0.93,0.1955*flare,0.1755*flare,-0.011),(base+h*1.02,0.200*flare,0.180*flare,-0.012)],a-1,b+0.5 if b==180 else b+1,7,0.030,2.1);m.add('Body',trim,np.concatenate([o,i]))
def epaulette(m,mat='Black panel',trim='Gold',fringe=True,k=1.0):
  x=m.sh+0.02;T=box(V(x-0.006,1.730,0),(0.190*k,0.026,0.165*k),rot((0,0,1),-0.32),0.92,0.010);m.both('Body',mat,T)
  m.both('Body',trim,box(V(x-0.006,1.722,0),(0.206*k,0.018,0.180*k),rot((0,0,1),-0.32)))
  if fringe:
    for i in range(7):a=R(-78+26*i);p=V(x+0.030+0.085*k*math.cos(a),1.688-0.030*math.cos(a),0.088*k*math.sin(a));m.both('Body',trim,tube([p,p+V(0.010*math.cos(a),-0.058,0)],[0.0115,0.009],5))
def pouch(m,x,z,s=(0.085,0.092,0.045),yaw=0,y=1.075):M=rot((0,1,0),yaw);m.add('Body','Leather',box(V(x,y,z),s,M,1,0.008));m.add('Body','Black panel',box(V(x,y+s[1]*0.30,z)+M@V(0,0,0.006),(s[0]*1.06,s[1]*0.42,s[2]*1.05),M,1,0.006));m.add('Body','Steel',box(V(x,y+s[1]*0.10,z)+M@V(0,0,s[2]*0.56),(0.016,0.022,0.010),M))
def radio(m,x,y,z,yaw=0.2):
  M=rot((0,1,0),yaw);c=V(x,y,z);m.add('Body','Steel',box(c,(0.060,0.115,0.036),M,1,0.007));m.add('Body','Black deep',box(c+M@V(0,-0.018,0.017),(0.042,0.048,0.012),M));m.add('Body','Crimson',box(c+M@V(-0.010,0.034,0.018),(0.018,0.012,0.010),M));m.add('Body','Black deep',tube([c+M@V(0.018,0.05,0),c+M@V(0.018,0.170,0)],[0.008,0.006],5))
# ---------- 人物 ----------
def kuro_m():
  m=Model(mats());sf=blouson(m);face(m,mouth='frown',brow_rot=-10,brow_dy=-0.010);m.add('Head','Brow',hair_shell(hairline(30,20,-2,4,-26),0.014,18,3));cap(m);shades(m)
  arms(m);hands(m);pants(m,pads=True,pocket=True);boots(m);belt(m,1.045,0.290,0.196)
  emb_on(m,sf,'Body',0.135,1.485,0.062);emb_on(m,sf,'Body',0,1.40,0.155,False);pouch(m,-0.215,0.165,yaw=-0.55,y=1.02);pouch(m,-0.285,0.03,yaw=-1.45,y=1.02);radio(m,0.236,1.05,0.150,0.75)
  A,B=arm_pts(m.sh);m.both('Arm','Crimson',tube([V(m.sh+0.074,1.560,0.002),V(m.sh+0.090,1.532,0.004)],[0.1035,0.1025],10));return m
def kuro_f():
  m=Model(mats(Hair=((94,58,84),0.6),Hair_light=((128,82,112),0.55),Iris=((150,60,84),0.5)),sh=0.250,hip=0.132)
  rows=[(1.185,0.215,0.150),(1.215,0.240,0.168),(1.33,0.228,0.162),(1.47,0.262,0.196),(1.57,0.276,0.176),(1.665,0.262,0.158),(1.725,0.205,0.134),(1.775,0.144,0.120)]
  T=body([(y,a,b,-0.004) for y,a,b in rows],14,2.3);m.add('Body','Black cloth',T);sf=Surf(T);m.torso=sf
  m.add('Body','Black panel',body([(1.170,0.226,0.158,-0.004),(1.180,0.235,0.165,-0.004),(1.222,0.236,0.166,-0.004),(1.232,0.225,0.158,-0.004)],14,2.3))
  m.add('Body','Crimson dark',body([(1.02,0.222,0.150),(1.10,0.208,0.142),(1.20,0.205,0.142)],12))
  m.add('Body','Steel',ribbon(sf,[(0,1.23),(0,1.735)],0.020,0.010,sub=7))
  for fr in(True,False):m.both('Body','Black panel',patch(sf,[(0.050,1.735),(0.140,1.745),(0.228,1.690),(0.258,1.610),(0.180,1.580),(0.050,1.610)],0.010,fr,3));m.both('Body','Crimson',ribbon(sf,[(0.045,1.605),(0.180,1.575),(0.262,1.606)],0.018,0.016,fr))
  for a,b in((14,180),(180,346)):o,i=shell([(1.735,0.146,0.126),(1.795,0.156,0.138),(1.850,0.172,0.152)],a,b,7,0.022,2.1);m.add('Body','Black panel',o);m.add('Body','Crimson dark',i)
  face(m,jaw=0.90,eye=(1.04,1.12),brow='Hair',brow_rot=-6,brow_th=0.75,mouth='smirk');m.add('Head','Hair',hair_shell(hairline(34,26,-14,-4,-36),0.024,20,4))
  for s in(-1,1): # 横の長い毛と 前髪
    m.add('Head','Hair',slock([(s*62,30,0.02),(s*70,8,0.030),(s*72,-22,0.032),(s*66,-50,0.036)],[0.034,0.046,0.038,0.003],[0.018,0.022,0.018,0.002]));m.add('Head','Hair light',slock([(s*50,34,0.02),(s*53,14,0.030),(s*56,-8,0.030)],[0.026,0.032,0.003],[0.014,0.016,0.002]))
  for i,(a,b) in enumerate(((-6,-30),(12,-14),(26,4),(38,26))):m.add('Head','Hair light' if i%2 else 'Hair',slock([(a,37,0.018),((a+b)/2,28,0.028),(b,17,0.024)],[0.034,0.036,0.003],[0.012,0.014,0.002]))
  # ポニーテール（帽子の後ろから）
  b=V(0,2.20,-0.235);m.add('Head','Crimson',tube([b,b+V(0,-0.012,-0.050)],[0.048,0.050],8))
  for dx,mt,l in((0,'Hair',1.0),(-0.035,'Hair light',0.86),(0.035,'Hair',0.90)):
    P=[b+V(dx*0.3,0,-0.03),b+V(dx,0.015,-0.11),b+V(dx*1.6,-0.10*l,-0.175),b+V(dx*1.8,-0.27*l,-0.165),b+V(dx*1.0,-0.44*l,-0.105)];m.add('Head',mt,tube(P,[(0.034,0.030),(0.052,0.044),(0.058,0.046),(0.044,0.034),0.003],7,ref=(1,0,0)))
  cap(m,tilt=-0.05);arms(m,k=0.86);hands(m,k=0.88);pants(m,k=0.88,pads=True);boots(m,k=0.90,shaft=0.45);belt(m,1.065,0.232,0.166)
  emb_on(m,sf,'Body',0.118,1.475,0.055);emb_on(m,sf,'Body',0,1.43,0.128,False);pouch(m,0.190,0.135,(0.075,0.085,0.042),0.6,1.045);radio(m,-0.205,1.075,0.120,-0.8)
  m.both('Arm','Crimson',tube([V(m.sh+0.074,1.560,0.002),V(m.sh+0.090,1.532,0.004)],[0.090,0.089],10));m.scale(0.965);return m
def kodama():
  m=Model(mats(Hair=((92,66,48),0.75),Hair_light=((126,92,64),0.7),Tee=((214,206,190),0.85),Tee_dark=((168,158,144),0.85),Iris=((96,112,70),0.5)),sh=0.262,hip=0.138)
  # 前を開けた ブルゾン：中に よれた Tシャツ
  T=body([(0.985,0.235,0.158),(1.06,0.245,0.166),(1.20,0.240,0.162),(1.40,0.256,0.172),(1.56,0.266,0.164),(1.68,0.225,0.140),(1.745,0.135,0.112)],12);m.add('Body','Tee',T);st=Surf(T)
  m.add('Body','Tee dark',body([(1.722,0.150,0.124),(1.752,0.140,0.118),(1.770,0.124,0.108)],12,2.1));emb=st
  m.add('Body','Crimson',ribbon(st,[(-0.058,1.530),(-0.050,1.565),(-0.015,1.588),(0.030,1.580),(0.052,1.548),(0.044,1.510),(0.012,1.485),(0.0,1.455),(0.0,1.425)],0.026,0.008,sub=2));m.add('Body','Crimson',patch(st,[(-0.017,1.395),(0.017,1.395),(0.017,1.361),(-0.017,1.361)],0.008,sub=1));m.add('Body','Tee dark',ribbon(st,[(-0.10,1.18),(-0.02,1.150),(0.08,1.19)],0.012,0.006))
  J=[(1.735,0.205,0.140),(1.675,0.272,0.166),(1.58,0.296,0.188),(1.46,0.292,0.198),(1.32,0.286,0.196),(1.20,0.300,0.206),(1.135,0.292,0.202)]
  for a,b,dy in((26,180,0),(180,332,-0.030)):
    r=[(y+dy*(i/6),rx,rz) for i,(y,rx,rz) in enumerate(J)];o,i=shell(r,a,b,9,0.026,2.35);m.add('Body','Black cloth',o);m.add('Body','Crimson dark',i)
    y=r[-1][0];o,i=shell([(y+0.012,0.300,0.210),(y-0.052,0.292,0.204)],a-1,b+1,9,0.032,2.35);m.add('Body','Black panel',np.concatenate([o,i]))
    o,i=shell([(1.725,0.160,0.132),(1.765,0.190,0.158,-0.006),(1.790,0.236,0.190,-0.016),(1.748,0.262,0.206,-0.018)],max(a,34),min(b,326),7,0.018,2.1);m.add('Body','Black panel',o);m.add('Body','Black panel',i)
  sb=Surf(np.concatenate([a for a,_ in m.parts[('Body','Black cloth')]]))
  face(m,jaw=0.94,eye=(1.05,1.12),brow='Hair',brow_rot=18,brow_dy=0.016,mouth='open',expr={'angry':dict(mark=1,mouth='open'),'sad':dict(tear=1)})
  m.add('Head','Hair',hair_shell(hairline(34,24,-16,-8,-38),0.024,20,5,0.006,4))
  g=np.random.default_rng(7) # 帽子から はみ出す ぼさぼさ頭
  for i in range(17):
    az=64+i*(232/16);l=g.uniform(0.10,0.17);p,n=skull(az,g.uniform(-4,12),0.012);q,_=skull(az+g.uniform(-9,9),-24,0.05);out=nrm(V(n[0],-0.55,n[2])+g.uniform(-0.25,0.25,3));m.add('Head','Hair light' if i%3==0 else 'Hair',lock([p,(p+q)/2+n*0.035,q+out*l*0.45,q+out*l],[n]*4,[0.040,0.052,0.038,0.003],[0.022,0.026,0.018,0.002]))
  for a,b,e in((-20,-34,14),(-4,-12,10),(14,20,8),(32,40,16),(46,58,4),(-44,-58,2)):m.add('Head','Hair light' if a in(-4,32) else 'Hair',slock([(a,35,0.004),((a+b)/2,26,0.026),(b,e,0.034)],[0.032,0.036,0.003],[0.010,0.014,0.002]))
  cap(m,tilt=0.13,yaw=0.22,lift=0.030);shades(m,dy=-0.062,dz=0.016,tilt=0.16)
  arms(m,k=0.88,puff=1.06);hands(m,'Skin',k=0.90);pants(m,k=0.90,pocket=True);boots(m,k=0.96);belt(m,1.02,0.238,0.166)
  m.add('Body','Tee',patch(st,[(-0.19,1.04),(-0.02,1.03),(-0.05,0.955),(-0.16,0.945)],0.040,th=0.03)) # 出ている すそ
  emb_on(m,sb,'Body',0.175,1.470,0.055);emb_on(m,sb,'Body',0,1.42,0.145,False);radio(m,-0.225,1.03,0.125,-0.8)
  m.both('Arm','Crimson',tube([V(m.sh+0.074,1.560,0.002),V(m.sh+0.090,1.532,0.004)],[0.093,0.092],10));m.scale(0.97);return m
def osugi():
  m=Model(mats(Hair=((54,46,44),0.85),Hair_light=((78,68,64),0.85),Iris=((92,60,40),0.5),Tank=((120,122,130),0.85)),sh=0.292)
  sf=blouson(m,1.04,1.04);face(m,jaw=1.07,brow='Hair',brow_rot=-24,brow_dy=-0.014,brow_th=1.7,eye=(1,0.84),mouth='frown',expr={'angry':dict(mark=1,brow_rot=-30)})
  def flat(p):q=p.copy();k=np.clip((q[1]-2.17)/0.13,0,1);q[1]=min(q[1]+0.13*k,2.425+0.11*q[2]);q[0]*=1+0.03*k;q[2]=q[2]*(1+0.10*k);return q
  m.add('Head','Hair',hair_shell(hairline(38,34,-2,6,-26),0.030,20,6,0.0,1,flat))
  # あごの ぶしょうひげ・ほおの ばんそうこう
  fc=m.face;m.add('Head','Teeth',patch(fc,[(0.118,2.030),(0.168,2.044),(0.172,2.018),(0.122,2.004)],0.005,th=0.01))
  m.add('Head','Hair light',patch(fc,[(-0.030,1.915),(0.030,1.915),(0.022,1.885),(-0.022,1.885)],0.005,sub=1,th=0.01))
  # そでを まくった 太い うで
  arms(m,k=1.04,lo=None,cuff=None);A,B=arm_pts(m.sh);m.both('Elbow','Skin',tube([B[0],B[1],B[2],B[3]],[0.076,0.080,0.066,0.054],10));m.both('Arm','Black panel',tube([A[3]+V(0.010,-0.018,0.002),A[3]+V(0.018,-0.030,0.004),A[4]+V(0.010,-0.022,0.004),A[4]+V(0.014,-0.034,0.006)],[0.096,0.110,0.108,0.092],10));hands(m,'Glove',1.05)
  # 元幹部の 腕章（ちぎれかけ）
  a0,a1=V(m.sh+0.046,1.612,0.0),V(m.sh+0.088,1.535,0.004);m.add('Arm.L','Gold dark',mirror(tube([a0,a1],[0.1125,0.1085],10)));m.add('Arm.L','Crimson',mirror(tube([a0+(a1-a0)*0.16,a0+(a1-a0)*0.84],[0.1150,0.1115],10)))
  d=nrm(a1-a0);
  for dz,l,w in((0.045,0.105,0.020),(0.012,0.150,0.024),(-0.025,0.085,0.020)):
    p=a1+V(0.098,0.030,dz);m.add('Arm.L','Crimson',mirror(tube([p,p+V(0.026,-l*0.5,0.008),p+V(0.018,-l,-0.004)],[(w,0.006),(w*0.9,0.006),(0.003,0.003)],4,ref=(1,0.2,0))))
  emb_on(m,sf,'Body',0.140,1.485,0.062);emb_on(m,sf,'Body',0,1.40,0.158,False);pants(m,k=1.04,pads=True);boots(m,k=1.04);belt(m,1.045,0.302,0.204)
  pouch(m,0.230,0.165,yaw=0.55,y=1.02);m.add('Body','Steel',tube([V(-0.13,1.045,0.205),V(-0.20,0.955,0.205),V(-0.275,0.975,0.130),V(-0.296,1.04,0.05)],[0.010]*4,5));return m
def morita():
  m=Model(mats(Pale_skin=((228,204,196),0.6),Pale_ear=((212,170,164),0.6),Hair=((150,140,134),0.9),Brow=((120,106,100),0.8),Iris=((104,120,136),0.5),Shawl=((66,60,84),0.85),Shawl_dark=((46,42,60),0.85),Shirt=((196,190,196),0.8)),sh=0.360,hip=0.168)
  gx,gz=1.27,1.40;rows=[(1.03,0.292,0.205),(1.12,0.300,0.212),(1.24,0.300,0.214),(1.36,0.302,0.212),(1.48,0.316,0.206),(1.58,0.322,0.192),(1.665,0.304,0.170),(1.735,0.236,0.142),(1.79,0.150,0.110)]
  sf=coat(m,gx,gz,hem=0.40,rows=rows,buttons=True,vest='Shirt',flare=0.96,open_=7);face(m,'Pale skin','Pale ear',jaw=1.17,chin=0.012,brow_rot=20,brow_dy=0.012,brow_th=1.2,eye=(0.88,0.94),mouth='worry',expr={'angry':dict(brow_rot=-30,brow_dy=-0.016),'sad':dict(tear=1)})
  m.add('Head','Hair',hair_shell(hairline(42,38,4,10,-20),0.010,20,4))
  m.add('Head','Lens glint',ball(V(0.205,2.165,0.105),(0.011,0.018,0.009),6,4)) # ひや汗
  m.add('Body','Pale skin',body([(1.74,0.150,0.135),(1.84,0.142,0.130),(1.90,0.130,0.118)],10,2.1))
  arms(m,k=1.30,cuff='Gold');hands(m,'Glove',1.22);pants(m,k=1.22,bloused=0.38);boots(m,k=1.18)
  belt(m,1.115,0.300*gx,0.232*gz,buckle='Gold')
  # 肩に かけた ショール
  W=[(1.830,0.190,0.165,-0.02),(1.775,0.300,0.215,-0.012),(1.690,0.435,0.268,-0.006),(1.560,0.492,0.300),(1.420,0.500,0.306)]
  for a,b in((26,180),(180,334)):
    o,i=shell(W,a,b,10,0.030,2.2,0.016,3);m.add('Body','Shawl',o);m.add('Body','Shawl dark',i);o,i=shell([(1.452,0.506,0.312),(1.404,0.508,0.314)],a-1,b+1,10,0.040,2.2,0.016,3,1);m.add('Body','Gold',np.concatenate([o,i]))
    o,i=shell([(1.800,0.200,0.172,-0.02),(1.862,0.214,0.184,-0.026),(1.880,0.246,0.206,-0.034),(1.830,0.268,0.218,-0.034)],a+6 if a<90 else a,b if b<200 else b-6,8,0.026,2.1);m.add('Body','Shawl dark',np.concatenate([o,i]))
  m.add('Body','Gold',tube([V(-0.165,1.700,0.262),V(-0.06,1.655,0.268),V(0.06,1.655,0.268),V(0.165,1.700,0.262)],[0.013]*4,5));[m.add('Body','Gold',ball(V(x,1.705,0.258),(0.034,0.034,0.020),8,4)) for x in(-0.172,0.172)]
  emb_on(m,sf,'Body',0,1.545,0.060,rim='Gold')
  # 猫背：腰から上を 前に たおし、頭を 前・下へ
  up=lambda P:np.where((P[:,1:2]>1.2),about(P,V(0,1.2,0),(1,0,0),0.0)+np.c_[np.zeros(len(P)),-0.10*np.clip((P[:,1]-1.45)/0.4,0,1)**2*0.6,0.16*np.clip((P[:,1]-1.2)/0.6,0,1.2)**1.6],P)
  for j in('Body',):
    for (jj,mt),L in m.parts.items():
      if not jj.startswith(('Leg','Knee','Ankle')):m.parts[(jj,mt)]=[(up(T.reshape(-1,3)).reshape(-1,3,3),N) for T,N in L]
  for j in [k for k in m.J if k!='Body' and not k.startswith(('Leg','Knee','Ankle'))]:m.J[j]=(m.J[j][0],up(m.J[j][1][None])[0])
  m.scale(1.11);return m
def ueno():
  m=Model(mats(Dark_skin=((150,98,68),0.6),Dark_ear=((120,72,52),0.6),Hair=((40,34,38),0.8),Hair_light=((66,54,58),0.8),Brow=((34,28,30),0.8),Iris=((168,120,52),0.5),Purple=((124,66,158),0.75),Purple_dark=((84,42,112),0.8),Gas=((150,196,70),0.35),Rubber=((52,54,58),0.55),Tank_steel=((128,136,132),0.35)),sh=0.372,hip=0.172)
  T=body([(1.00,0.300,0.215),(1.10,0.305,0.220),(1.24,0.300,0.220),(1.38,0.335,0.250),(1.50,0.372,0.268),(1.60,0.385,0.244),(1.68,0.345,0.205),(1.745,0.215,0.150),(1.79,0.145,0.115)],14,2.3);m.add('Body','Dark skin',T);sk=Surf(T)
  m.both('Body','Dark ear',ribbon(sk,[(0.018,1.455),(0.110,1.435),(0.200,1.470)],0.014,0.004));m.add('Body','Dark ear',ribbon(sk,[(0,1.56),(0,1.18)],0.012,0.004,sub=8));m.both('Body','Dark ear',ribbon(sk,[(0.030,1.335),(0.110,1.330)],0.011,0.004));m.both('Body','Dark ear',ribbon(sk,[(0.030,1.245),(0.105,1.240)],0.011,0.004))
  m.add('Body','Purple dark',body([(1.045,0.312,0.232),(1.060,0.322,0.240),(1.165,0.318,0.238),(1.180,0.305,0.226)],14)) # はらまき
  # 前を 大きく 開けた コート
  J=[(1.735,0.250,0.172),(1.672,0.384,0.222),(1.58,0.418,0.262),(1.46,0.412,0.284),(1.30,0.378,0.276),(1.12,0.374,0.272)]
  for a,b in((34,180),(180,326)):
    o,i=shell(J,a,b,9,0.030,2.35);m.add('Body','Black cloth',o);m.add('Body','Purple dark',i);o,i=shell([(y,rx*1.01,rz*1.01) for y,rx,rz in J],*((a-1,a+4) if a<90 else (b-4,b+1)),1,0.040,2.35);m.add('Body','Gold',np.concatenate([o,i]))
  S=[(1.15,0.374,0.272),(1.00,0.390,0.290),(0.82,0.412,0.316),(0.62,0.436,0.344),(0.44,0.456,0.368)];o,i=shell(S,32,177,9,0.028,2.3,0.012);m.both('Leg','Black cloth',o);m.both('Leg','Purple dark',i)
  o,i=shell([(0.485,0.458,0.368),(0.436,0.462,0.374)],31,177.5,9,0.040,2.3,0.012,3,1);m.both('Leg','Gold',np.concatenate([o,i]));o,i=shell([(y,a*1.01,b*1.01) for y,a,b in S],31,34,1,0.040,2.3,0.012);m.both('Leg','Gold',np.concatenate([o,i]))
  fc=face(m,'Dark skin','Dark ear',jaw=1.16,chin=0.010,brow_rot=-20,brow_dy=-0.010,brow_th=1.7,eye=(0.96,0.80),mouth='flat')
  # ガスマスク（口と鼻）
  M=[(-0.082,2.046),(0.082,2.046),(0.128,1.985),(0.104,1.905),(0.045,1.868),(-0.045,1.868),(-0.104,1.905),(-0.128,1.985)];rings=[]
  for k,dz in((1.10,-0.10),(1.12,0.004),(1.0,0.036),(0.74,0.070),(0.50,0.088)):rings.append(np.array([V(x*k,1.955+(y-1.955)*k,max(fc.z(x*min(k,1),1.955+(y-1.955)*min(k,1)) or 0.10,0.09)+dz if k!=0.5 else 0.292) for x,y in M]))
  m.add('Head','Rubber',loft(rings));m.add('Head','Steel',tube([V(0,1.958,0.255),V(0,1.956,0.318)],[0.046,0.042],10,ref=(0,1,0)));m.add('Head','Black deep',tube([V(0,1.956,0.316),V(0,1.956,0.324)],[0.032,0.032],10,ref=(0,1,0)))
  for s in(-1,1): # 左右の フィルター
    d=nrm(V(s*0.80,-0.30,0.62));p=V(s*0.088,1.930,0.205);m.add('Head','Steel',tube([p,p+d*0.030],[0.050,0.050],10));m.add('Head','Rubber',tube([p+d*0.030,p+d*0.080],[0.062,0.060],10));m.add('Head','Purple',tube([p+d*0.080,p+d*0.090],[0.048,0.044],10))
    m.add('Head','Rubber',tube([V(s*0.115,2.000,0.150),V(s*0.236,2.000,0.075),V(s*0.262,2.035,-0.04),V(s*0.200,2.060,-0.175),V(0,2.070,-0.245)],[(0.007,0.017)]*5,4,ref=(0,1,0)))
  # ドレッド：後ろで 束ねて たらす
  m.add('Head','Hair',hair_shell(hairline(37,34,-2,4,-28),0.022,20,4))
  for i in range(13):
    a=-84+i*14;m.add('Head','Hair light' if i%3==1 else 'Hair',slock([(a,hairline(37,34,-2,4,-28)(a)+4,0.016),(a*1.04,56 if abs(a)<60 else 32,0.026),(a*1.25 if abs(a)>8 else a,78 if abs(a)<40 else 48,0.022),(180-(a*0.25),52,0.044),(180-a*0.12,24,0.055)],[0.026,0.028,0.028,0.026,0.020],[0.016,0.022,0.022,0.020,0.016],6))
  k=V(0,2.215,-0.285);m.add('Head','Purple',tube([k+V(0,0.028,0.045),k+V(0,-0.012,-0.030)],[0.070,0.074],10))
  g=np.random.default_rng(3)
  for i in range(11):
    a=i/11*2*math.pi;dx,dz=math.sin(a)*0.050,math.cos(a)*0.032;l=g.uniform(0.40,0.56);sp=V(dx*2.6,0,-0.05+dz*1.4);P=[k+V(dx*0.6,dz*0.4,-0.02),k+V(dx*1.3,-0.05,-0.075+dz),k+sp+V(0,-l*0.45,-0.055),k+sp*0.9+V(0,-l*0.8,-0.030),k+sp*0.8+V(g.uniform(-.02,.02),-l,-0.010)];m.add('Head','Hair light' if i%4==0 else 'Hair',tube(P,[0.018,0.021,0.022,0.020,0.011],6));m.add('Head','Gold' if i%3==0 else 'Hair',tube([P[3]+(P[4]-P[3])*0.45,P[3]+(P[4]-P[3])*0.65],[0.0215,0.0205],6))
  arms(m,k=1.34,cuff='Gold');hands(m,'Glove',1.26);pants(m,k=1.24,bloused=0.38);boots(m,k=1.20,trim='Steel');belt(m,1.035,0.322,0.244,buckle='Gold')
  # 紫の スカーフ
  for y,rx,rz,t,cz in((1.765,0.190,0.165,0.044,0.0),(1.812,0.172,0.148,0.036,-0.004)):
    N=14;P=[V(rx*math.sin(i/N*2*math.pi),y+0.018*math.sin(i*2.1)-0.022*math.cos(i/N*2*math.pi),cz+rz*math.cos(i/N*2*math.pi)) for i in range(N+1)];m.add('Body','Purple',tube(P,[t]*(N+1),6,ref=(0,1,0)))
  for dx,l in((-0.05,0.26),(0.03,0.34)):m.add('Body','Purple' if dx>0 else 'Purple dark',tube([V(-0.13+dx*0.3,1.745,0.165),V(-0.15+dx,1.66,0.268),V(-0.16+dx,1.66-l*0.6,0.292),V(-0.17+dx*1.3,1.66-l,0.285)],[(0.030,0.014),(0.044,0.012),(0.052,0.011),(0.056,0.009)],6,ref=(0,0,1)))
  # 背中の 毒ガスの ボンベ
  for s in(-1,1):
    x=s*0.112;z=-0.362;m.add('Body','Tank steel',loft([ell(x,y,z,r,r,10,2) for y,r in((1.06,0.050),(1.085,0.088),(1.12,0.098),(1.52,0.098),(1.565,0.086),(1.60,0.046))]));m.add('Body','Gas',loft([ell(x,y,z,0.1005,0.1005,10,2) for y in(1.20,1.29)]));m.add('Body','Purple',loft([ell(x,y,z,0.1005,0.1005,10,2) for y in(1.40,1.455)]));m.add('Body','Gold dark',loft([ell(x,y,z,r,r,8,2) for y,r in((1.595,0.034),(1.65,0.034))]));m.add('Body','Steel',tube([V(x-0.035,1.665,z),V(x+0.035,1.665,z)],[0.014]*2,6))
  m.add('Body','Leather',box(V(0,1.33,-0.300),(0.36,0.34,0.05),None,1,0.02));[m.add('Body','Leather',box(V(0,y,-0.365),(0.43,0.030,0.215),None,1,0.03)) for y in(1.17,1.485)]
  m.add('Body','Rubber',tube([V(0.112,1.66,-0.385),V(0.22,1.80,-0.35),V(0.345,1.845,-0.17),V(0.345,1.83,0.05),V(0.235,1.80,0.235),V(0.09,1.850,0.305),V(0.0,1.905,0.300)],[0.026]*7,7));m.add('Body','Gas',box(V(-0.0,1.695,-0.385),(0.10,0.020,0.022)))
  emb_on(m,Surf(np.concatenate([a for a,_ in m.parts[('Body','Black cloth')]])),'Body',0.270,1.480,0.064,rim='Gold');m.scale(1.09);return m
TERUI=dict(Hair=((74,54,48),0.6),Hair_light=((104,78,64),0.55),Hair_mid=((90,66,56),0.6),Brow=((62,44,40),0.8),Iris=((112,72,44),0.5),Teal=((34,108,126),0.7),Teal_dark=((22,72,90),0.75))
def terui_hair(m):
  # 髪：主人公と 同じ 束を 左右反転（兄弟だと わかるように）
  H=hero_parts();i=0
  for n,(T,N,mt) in H.items():
    if 'lock' in n or 'hair base' in n:
      Q=mirror(T);c=V(0,2.20,-0.02)
      if 'Swept' in n:Q=(Q-c)*V(1.0,0.90,1.02)+c+V(0,0.0,0.0)
      if 'nape' in n:Q=(Q-V(0,2.2,-0.15))*V(1.05,1.18,1.05)+V(0,2.2,-0.15)
      m.add('Head',{'Chestnut':'Hair','Warm hair':'Hair mid','Chestnut highlights':'Hair light'}[mt],Q)
  for s in(-1,1):m.add('Head','Hair mid',slock([(s*64,26,0.02),(s*70,6,0.030),(s*70,-18,0.028),(s*62,-34,0.030)],[0.028,0.032,0.026,0.003],[0.016,0.018,0.014,0.002]))
def kamen():
  m=Model(mats(Hair=((74,54,48),0.6),Hair_light=((104,78,64),0.55),Hair_mid=((90,66,56),0.6),Brow=((62,44,40),0.8),Iris=((112,72,44),0.5),Porcelain=((236,234,240),0.28),Porcelain_shade=((178,178,196),0.35),Teal=((34,108,126),0.7),Teal_dark=((22,72,90),0.75)),sh=0.272,hip=0.142)
  rows=[(1.03,0.246,0.166),(1.12,0.236,0.160),(1.22,0.234,0.158),(1.34,0.258,0.176),(1.48,0.290,0.190),(1.58,0.300,0.184),(1.665,0.284,0.164),(1.725,0.216,0.138),(1.775,0.144,0.118)]
  sf=coat(m,0.96,0.96,hem=0.36,rows=rows,lapel=None,trim='Silver',buttons=False,open_=16,flare=1.03,lin='Teal dark')
  m.both('Body','Black panel',patch(sf,[(0.012,1.70),(0.13,1.70),(0.165,1.55),(0.105,1.27),(0.010,1.24)],0.012,True,3));m.both('Body','Silver',ribbon(sf,[(0.135,1.705),(0.170,1.55),(0.108,1.265),(0.004,1.232)],0.014,0.018));m.add('Body','Silver',ribbon(sf,[(0,1.24),(0,1.72)],0.012,0.018,sub=7))
  for y in(1.62,1.52,1.42,1.33):m.both('Body','Silver',box(sf.p(0.052,y,0.022),(0.060,0.013,0.012)))
  face(m,brow='Brow',brow_rot=4,mouth='flat',eye=(1,0.96))
  terui_hair(m)
  # 仮面：顔ぜんたいを おおう 白い面。左目の下に 赤い 涙のすじ（外せるように 別の関節 Mask）
  m.node('Mask','Head',V(0,2.05,0.19));fc=m.face
  def mz(x,y):z=fc.z(np.clip(x,-0.2,0.2)*0.94,max(y,1.885));return (z if z is not None else 0.05)
  C=(-0.0,2.055);nr,na=5,20
  def edge(a):
    s,c=math.sin(a),math.cos(a);return (0.208*np.sign(s)*abs(s)**0.86*(1-(0.42*(-c)**1.6 if c<0 else 0)),(0.160 if c>0 else 0.212)*c)
  O=[[V(C[0]+edge(j/na*2*math.pi)[0]*r,C[1]+edge(j/na*2*math.pi)[1]*r,0) for j in range(na)] for r in(0.28,0.55,0.80,0.94,1.0)]
  prof=(0.062,0.060,0.060,0.056,0.022);F=[[V(p[0],p[1],mz(p[0],p[1])+prof[k]+0.030*math.exp(-((p[0]/0.026)**2+((p[1]-2.035)/0.040)**2))) for p in O[k]] for k in range(nr)]
  B=[[p-V(0,0,0.022) for p in r] for r in F];top=V(C[0],C[1],mz(*C)+0.070);T=[]
  for k in range(nr-1):
    for j in range(na):
      q=(j+1)%na;T+=[[F[k][j],F[k+1][q],F[k][q]],[F[k][j],F[k+1][j],F[k+1][q]],[B[k][j],B[k][q],B[k+1][q]],[B[k][j],B[k+1][q],B[k+1][j]]]
  for j in range(na):q=(j+1)%na;T+=[[top,F[0][j],F[0][q]],[top-V(0,0,.022),B[0][q],B[0][j]],[F[-1][j],B[-1][j],B[-1][q]],[F[-1][j],B[-1][q],F[-1][q]]]
  T=np.array(T);m.add('Mask','Porcelain',orient(T));ms=Surf(orient(T))
  for s in(-1,1): # つり目の のぞき穴
    m.add('Mask','Lens dark',patch(ms,[(s*0.040,2.082),(s*0.090,2.108),(s*0.150,2.122),(s*0.128,2.086),(s*0.080,2.072)],0.004,th=0.008));m.add('Mask','Porcelain shade',ribbon(ms,[(s*0.034,2.096),(s*0.090,2.128),(s*0.158,2.140)],[0.006,0.012,0.004],0.006,sub=3,th=0.01))
  m.add('Mask','Crimson',patch(ms,[(-0.112,2.062),(-0.092,2.062),(-0.088,1.99),(-0.099,1.925),(-0.110,1.99)],0.005,th=0.008));m.add('Mask','Crimson',patch(ms,[(0,2.205),(0.020,2.170),(0,2.120),(-0.020,2.170)],0.006,th=0.01));m.add('Mask','Porcelain shade',ribbon(ms,[(-0.040,1.945),(0,1.940),(0.040,1.945)],[0.003,0.007,0.003],0.004,sub=3,th=0.008))
  high_collar(m,h=0.150,open_=30,flare=1.03,trim='Silver',lin='Teal dark',base=1.715)
  # マフラー（主人公の 赤いマントと 対になる 青緑）
  for y,rx,rz,t in((1.752,0.196,0.168,0.040),(1.800,0.190,0.166,0.036)):
    N=14;P=[V(rx*math.sin(i/N*2*math.pi),y+0.010*math.sin(i*2.3)-0.026*math.cos(i/N*2*math.pi),rz*math.cos(i/N*2*math.pi)) for i in range(N+1)];m.add('Body','Teal',tube(P,[t]*(N+1),6,ref=(0,1,0)))
  for x,l,mt,dz in((0.10,0.74,'Teal',0),(-0.02,0.60,'Teal dark',0.02)):
    P=[V(x*0.7,1.775,-0.165),V(x,1.70,-0.235+dz),V(x*1.3,1.50,-0.285+dz),V(x*1.5,1.70-l*0.62,-0.345+dz),V(x*1.7+0.02,1.70-l,-0.400+dz)];m.add('Body',mt,tube(P,[(0.045,0.018),(0.060,0.014),(0.070,0.012),(0.078,0.011),(0.084,0.010)],6,ref=(0,0,1)));m.add('Body','Silver',tube([P[3]+(P[4]-P[3])*0.78,P[3]+(P[4]-P[3])*0.88],[(0.0835,0.0135)]*2,6,ref=(0,0,1)))
  arms(m,k=0.92,cuff='Silver');hands(m,k=0.95);pants(m,k=0.92,bloused=0.44);boots(m,k=0.95,shaft=0.50,trim='Silver',laces=False);belt(m,1.115,0.288,0.200,buckle='Silver')
  emb_on(m,sf,'Body',0.115,1.590,0.050);epaulette(m,'Black panel','Silver',False,0.82);return m
def kiyoshi():
  m=Model(mats(Hair=((34,32,42),0.45),Hair_light=((60,58,76),0.4),Hair_grey=((168,168,180),0.5),Brow=((34,30,36),0.8),Iris=((148,30,40),0.45),Skin=((247,223,204),0.6),Shirt=((90,16,30),0.6),Wood=((40,30,34),0.35)),sh=0.292)
  sf=coat(m,1.02,1.02,hem=0.26,lin='Crimson',trim='Gold',vest='Shirt',flare=1.10,open_=12)
  m.add('Body','Gold',ribbon(sf,[(0,1.742),(0,1.44)],0.014,0.016,sub=5))
  fc=face(m,jaw=1.0,chin=0.010,brow_rot=-20,brow_dy=-0.012,brow_th=1.25,eye=(1.0,0.76),mouth='frown',expr={'smile':dict(brow_rot=-14,mouth='open')})
  # オールバック：前から後ろへ 流す束。こめかみに 白髪
  hl0=hairline(43,40,-10,2,-34);hl=lambda a:hl0(a)-5*max(0,1-abs((a+180)%360-180)/16);m.add('Head','Hair',hair_shell(hl,0.018,24,5))
  for i,a in enumerate(range(-48,49,12)): # 前から 頭の上を通って 後ろへ
    e=hl(a);g=1 if a>=0 else -1;mt='Hair light' if i%3==1 else 'Hair'
    m.add('Head',mt,slock([(a,e-1,-0.006),(a*1.03,e+12,0.020),(a*1.15,min(e+38,76),0.026),(g*(180-abs(a)*0.9) if abs(a)>5 else 180,64,0.034),(g*(180-abs(a)*0.6),24,0.036),(g*(180-abs(a)*0.45),-20,0.022)],[0.026,0.036,0.040,0.042,0.036,0.004],[0.010,0.022,0.020,0.018,0.015,0.003]))
  for g in(-1,1): # よこ：耳の上を 後ろへ
    for e0,e1,e2,w,mt in((30,36,18,0.036,'Hair'),(17,24,8,0.020,'Hair grey'),(8,14,-8,0.032,'Hair light'),(0,4,-24,0.026,'Hair')):
      m.add('Head',mt,slock([(g*60,e0,-0.004),(g*78,(e0+e1)/2,0.013),(g*108,e1,0.017),(g*140,(e1+e2)/2,0.020),(g*166,e2,0.012)],[w*0.6,w,w,w*0.95,0.004],[0.008,0.013,0.013,0.012,0.003]))
  m.add('Head','Hair',slock([(-10,42,0.012),(-19,35,0.034),(-27,21,0.026),(-22,9,0.018)],[0.012,0.014,0.010,0.002],[0.008,0.009,0.007,0.002])) # 一すじ 落ちた 前髪
  # あごひげ・ほおの こけ
  m.add('Head','Hair',patch(fc,[(-0.022,1.925),(0.022,1.925),(0.026,1.895),(0,1.866),(-0.026,1.895)],0.012,th=0.02));m.both('Head','Ear',ribbon(fc,[(0.150,2.010),(0.120,1.965)],[0.004,0.010],0.002,sub=2,th=0.01))
  high_collar(m,h=0.200,open_=36,flare=1.12,trim='Gold',lin='Crimson',base=1.710);epaulette(m,'Black panel','Gold',True,1.02)
  arms(m,k=1.0,cuff='Gold');hands(m,gripR=True);pants(m,bloused=0.44,seam='Crimson');boots(m,shaft=0.50,trim='Gold',laces=False);belt(m,1.115,0.306,0.214,buckle='Gold')
  emb_on(m,sf,'Body',0.150,1.545,0.070,rim='Gold')
  # 胸の かざりひも
  for d in(0,0.035):m.add('Body','Gold',tube([sf.p(-0.255,1.665,0.012),sf.p(-0.215,1.540-d,0.026),sf.p(-0.135,1.500-d,0.028),sf.p(-0.060,1.560-d*0.6,0.026)],[0.0085]*4,5))
  m.add('Body','Gold',ball(sf.p(-0.060,1.565,0.022),(0.017,0.017,0.012),7,4))
  # 肩から たらす マント（うしろ）
  W=[(1.735,0.262,0.176,-0.01),(1.66,0.352,0.215,-0.02),(1.45,0.392,0.262,-0.045),(1.10,0.420,0.312,-0.075),(0.72,0.452,0.360,-0.105),(0.36,0.486,0.405,-0.130)];o,i=shell(W,112,248,12,0.022,2.1,0.026,3);m.add('Body','Black deep',o);m.add('Body','Crimson',i);o,i=shell([(0.41,0.484,0.402,-0.127),(0.352,0.490,0.409,-0.131)],111.5,248.5,12,0.034,2.1,0.026,3,1);m.add('Body','Gold',np.concatenate([o,i]))
  emb_on(m,Surf(np.concatenate([a for a,_ in m.parts[('Body','Black deep')]]+[np.zeros((1,3,3))])),'Body',0,1.30,0.170,False,rim='Gold')
  # ステッキ
  h=V(m.sh+0.150,1.105,0.112);t=V(m.sh+0.205,0.02,0.225);m.add('Elbow.R','Wood',tube([h+(h-t)*0.03,t],[0.015,0.012],7));m.add('Elbow.R','Gold',tube([t+(h-t)*0.06,t],[0.016,0.014],7));m.add('Elbow.R','Gold',tube([h+(h-t)*0.03,h+(h-t)*0.055],[0.022,0.026],8));m.add('Elbow.R','Crimson',ball(h+(h-t)*0.088,(0.036,0.040,0.036),8,5));m.scale(1.07);return m
# ---------- 父 コニシ ----------
# 主人公・テルイと 同じ 髪型と 琥珀色の 目。白髪まじり・しわ・無精ひげで 年を とらせる
KONISHI=dict(Hair=((82,58,46),0.7),Hair_mid=((104,80,66),0.7),Hair_grey=((158,148,142),0.65),Brow=((74,54,46),0.8),Iris=((150,96,48),0.5),Skin=((247,223,204),0.6),Stubble_skin=((196,160,138),0.75),Wrinkle=((206,160,138),0.8))
def konishi_head(m,root='Bare',calm=False):
  if root=='Bare':m.node('Bare','Head',V(0,1.86,0))
  fc=face(m,jaw=1.02,chin=0.016,brow_th=1.25,brow_rot=5 if calm else -12,brow_dy=0 if calm else -0.008,eye=(0.96,0.84),mouth='soft' if calm else 'flat',root=root,neck=True,stubble='Stubble skin',expr={'sad':dict(tear=1,brow_rot=24),'angry':dict(brow_rot=-24),'smile':dict(mouth='soft',brow_rot=10)})
  H=hero_parts();i=0
  for n,(T,N,mt) in H.items():
    if 'lock' not in n and 'hair base' not in n:continue
    c=V(0,2.20,-0.02);Q=T.copy()
    if 'Swept' in n:Q=(Q-c)*V(1.0,0.80,1.06)+c+V(0,0.004,-0.012);i+=1 # 主人公より ねた 髪・生えぎわは 少し 後ろ
    if 'nape' in n:Q=(Q-V(0,2.2,-0.15))*V(1.06,1.42,1.05)+V(0,2.2,-0.15)
    m.add(root,{'Chestnut':'Hair','Warm hair':'Hair mid','Chestnut highlights':'Hair grey' if i%2==0 else 'Hair mid'}[mt],Q)
  for s in(-1,1): # こめかみの 白髪と もみあげ
    m.add(root,'Hair grey',slock([(s*62,24,0.018),(s*70,6,0.026),(s*74,-14,0.022),(s*72,-30,0.014)],[0.028,0.034,0.026,0.004],[0.014,0.016,0.012,0.002]));m.add(root,'Hair',slock([(s*84,20,0.02),(s*96,0,0.030),(s*104,-26,0.030),(s*108,-52,0.034)],[0.034,0.040,0.034,0.004],[0.016,0.018,0.016,0.002]))
    L=lambda P,w:m.add(root,'Wrinkle',ribbon(fc,P,w,0.002,sub=2,th=0.01))
    L([(s*0.046,2.012),(s*0.066,1.990),(s*0.072,1.962)],[0.003,0.007,0.003]);L([(s*0.156,2.086),(s*0.180,2.096)],[0.005,0.002]);L([(s*0.156,2.078),(s*0.182,2.074)],[0.005,0.002]);L([(s*0.062,2.044),(s*0.096,2.034),(s*0.128,2.042)],[0.002,0.006,0.002]) # ほうれい線・目じり・目の下
  m.add(root,'Wrinkle',ribbon(fc,[(-0.070,2.226),(0,2.232),(0.070,2.226)],[0.002,0.006,0.002],0.002,sub=2,th=0.01));m.add(root,'Wrinkle',ribbon(fc,[(-0.055,2.202),(0,2.207),(0.055,2.202)],[0.002,0.006,0.002],0.002,sub=2,th=0.01))
  m.both(root,'Hair mid',patch(fc,[(0.004,1.992),(0.030,1.990),(0.062,1.972),(0.056,1.962),(0.026,1.974),(0.004,1.977)],0.006,th=0.012)) # 口ひげ
  m.add(root,'Hair mid',patch(fc,[(-0.034,1.925),(0.034,1.925),(0.040,1.890),(0,1.862),(-0.040,1.890)],0.008,th=0.02)) # あごひげ
  return fc
def konishi():
  """ふだん着の 父（回想・エンディング用）"""
  m=Model(mats(**KONISHI,Linen=((226,208,176),0.85),Linen_dark=((190,168,134),0.85),Vest=((74,88,116),0.8),Vest_dark=((54,64,88),0.8),Trousers=((104,84,66),0.85),Boot=((92,62,42),0.6)),sh=0.285)
  T=body([(1.00,0.272,0.176),(1.10,0.270,0.176),(1.24,0.266,0.174),(1.40,0.288,0.190),(1.54,0.306,0.190),(1.665,0.290,0.168),(1.725,0.216,0.138),(1.775,0.140,0.116)],14,2.35);m.add('Body','Linen',T);sf=Surf(T)
  for a,b in((20,180),(180,340)):
    o,i=shell([(1.700,0.232,0.150),(1.62,0.306,0.190),(1.48,0.312,0.204),(1.30,0.284,0.190),(1.10,0.292,0.194),(1.06,0.294,0.196)],a,b,9,0.020,2.35);m.add('Body','Vest',o);m.add('Body','Vest dark',i)
  m.both('Body','Vest dark',ribbon(sf,[(0.105,1.66),(0.098,1.45),(0.092,1.10)],0.024,0.030));[m.add('Body','Gold dark',ball(V(0.105,y,0.206),(0.013,0.013,0.009),7,4)) for y in(1.22,1.32,1.42)]
  for a,b in((26,180),(180,334)):o,i=shell([(1.735,0.150,0.126),(1.785,0.166,0.142)],a,b,7,0.018,2.1);m.add('Body','Linen',o);m.add('Body','Linen dark',i)
  konishi_head(m,'Head',True);arms(m,'Linen',None,1.0,None);A,B=arm_pts(m.sh);m.both('Elbow','Skin',tube([B[0],B[1],B[2],B[3]],[0.074,0.076,0.062,0.052],10));m.both('Arm','Linen dark',tube([A[3]+V(0.010,-0.018,0.002),A[3]+V(0.018,-0.030,0.004),A[4]+V(0.010,-0.022,0.004),A[4]+V(0.014,-0.034,0.006)],[0.090,0.102,0.100,0.086],10));hands(m,'Skin',1.0)
  pants(m,'Trousers');boots(m,mat='Boot',shaft=0.38);belt(m,1.045,0.286,0.190,'Boot','Gold dark');m.scale(1.03);return m
def terui():
  """ふだん着の 兄テルイ（回想・エンディング用）：仮面の男と 同じ 顔・髪・青緑の マフラー"""
  m=Model(mats(**TERUI,Linen=((222,212,190),0.85),Linen_dark=((186,174,150),0.85),Jacket=((52,74,92),0.8),Jacket_dark=((36,52,68),0.8),Trousers=((78,70,66),0.85),Boot=((84,58,42),0.6)),sh=0.272,hip=0.142)
  T=body([(1.00,0.250,0.166),(1.12,0.240,0.162),(1.22,0.238,0.160),(1.34,0.258,0.176),(1.48,0.280,0.180),(1.58,0.282,0.172),(1.665,0.256,0.150),(1.725,0.214,0.136),(1.775,0.140,0.116)],14,2.35);m.add('Body','Linen',T);sf=Surf(T);m.torso=sf
  for a,b in((24,180),(180,336)):
    o,i=shell([(1.725,0.224,0.148),(1.66,0.286,0.170),(1.60,0.304,0.190),(1.48,0.308,0.202),(1.30,0.276,0.188),(1.12,0.276,0.190),(0.98,0.292,0.204)],a,b,9,0.022,2.35);m.add('Body','Jacket',o);m.add('Body','Jacket dark',i)
  m.both('Body','Gold dark',ribbon(sf,[(0.118,1.66),(0.112,1.45),(0.108,1.05)],0.010,0.036))
  face(m,brow='Brow',brow_rot=2,mouth='soft',eye=(1,0.98));terui_hair(m)
  for y,rx,rz,t in((1.752,0.192,0.164,0.040),(1.800,0.186,0.162,0.036)):
    N=14;P=[V(rx*math.sin(i/N*2*math.pi),y+0.010*math.sin(i*2.3)-0.026*math.cos(i/N*2*math.pi),rz*math.cos(i/N*2*math.pi)) for i in range(N+1)];m.add('Body','Teal',tube(P,[t]*(N+1),6,ref=(0,1,0)))
  for x,l,mt in((0.09,0.46,'Teal'),(-0.02,0.36,'Teal dark')):
    P=[V(x*0.7,1.775,-0.165),V(x,1.70,-0.240),V(x*1.2,1.56,-0.262),V(x*1.4,1.70-l,-0.275)];m.add('Body',mt,tube(P,[(0.045,0.018),(0.060,0.014),(0.068,0.012),(0.074,0.010)],6,ref=(0,0,1)))
  arms(m,'Jacket',None,0.98,None);A,B=arm_pts(m.sh);m.both('Elbow','Skin',tube([B[0],B[1],B[2],B[3]],[0.070,0.072,0.058,0.049],10));m.both('Arm','Linen dark',tube([A[4]+V(0.004,0.012,0),A[4]+V(0.010,-0.016,0.004)],[0.092,0.090],10));hands(m,'Skin',0.95);pants(m,'Trousers',k=0.94);boots(m,mat='Boot',k=0.96,shaft=0.42);belt(m,1.045,0.268,0.182,'Boot','Gold dark');return m
def anokata():
  m=Model(mats(**KONISHI,Robe=((44,40,58),0.8),Robe_panel=((62,54,84),0.78),Robe_deep=((24,22,32),0.85),Void=((9,8,14),1.0),Violet=((96,60,140),0.7),Bamboo=((176,128,72),0.5),Bamboo_dark=((108,70,40),0.6)),sh=0.300)
  # ローブ：足元まで 閉じた形（足は 中に かくれる）
  rows=[(0.0,0.520,0.470),(0.08,0.500,0.450),(0.30,0.445,0.395),(0.62,0.385,0.325),(0.92,0.328,0.262),(1.10,0.296,0.218),(1.24,0.288,0.206),(1.40,0.306,0.206),(1.54,0.326,0.200),(1.66,0.308,0.176),(1.74,0.226,0.142),(1.80,0.150,0.120)]
  n=18;rg=[]
  for y,rx,rz in rows:
    k=np.clip((1.0-y)/1.0,0,1)*0.075;q=ell(0,y,-0.004,rx,rz,n,2.15);f=np.array([1+(k if i%2 else -k) for i in range(n)]);q[:,0]*=f;q[:,2]*=f;rg.append(q)
  T=loft(rg);m.add('Body','Robe',T);sf=Surf(T);m.torso=sf
  m.add('Body','Robe panel',patch(sf,[(-0.070,1.66),(0.070,1.66),(0.080,1.12),(0.110,0.10),(-0.110,0.10),(-0.080,1.12)],0.020,True,4,0.05));m.both('Body','Gold',ribbon(sf,[(0.074,1.66),(0.084,1.12),(0.100,0.60),(0.114,0.10)],0.018,0.030,sub=6,th=0.05))
  for y,s in((0.86,0.030),(0.62,0.034),(0.36,0.038)):p=sf.p(0,y,0.024);m.add('Body','Violet',extrude([(0,s*1.5),(s,0),(0,-s*1.5),(-s,0)],p,(1,0,0),(0,1,0),0.010,0.012))
  # 腰ひも
  m.add('Body','Gold dark',loft([ell(0,1.115,-0.004,0.312,0.238,14,2.2),ell(0,1.150,-0.004,0.312,0.236,14,2.2)]));m.add('Body','Gold',ball(V(-0.06,1.130,0.250),(0.030,0.030,0.020),8,4))
  for x,l in((-0.075,0.34),(-0.045,0.44)):m.add('Body','Gold dark',tube([V(-0.06,1.12,0.250),V(x,1.02,0.285),V(x*1.1,1.12-l,0.335)],[0.010]*3,5));m.add('Body','Gold',tube([V(x*1.1,1.13-l,0.334),V(x*1.12,1.06-l,0.352)],[0.013,0.022],6))
  # そで：大きく 広がる
  A,B=arm_pts(m.sh);m.both('Arm','Robe',tube(A,[0.095,0.120,0.116,0.116,0.118],10));D=nrm(B[3]-B[0]);m.both('Elbow','Robe',tube([B[0],B[1],B[2],B[3]-D*0.015],[(0.116,0.118),(0.120,0.140),(0.126,0.172),(0.132,0.205)],12));m.both('Elbow','Gold',tube([B[3]-D*0.050,B[3]-D*0.010],[(0.134,0.200),(0.137,0.212)],12));m.both('Elbow','Void',tube([B[3]-D*0.012,B[3]-D*0.004],[(0.116,0.186),(0.112,0.180)],12))
  hands(m,'Glove',1.0,True)
  konishi_head(m)
  # フード：とがった頭巾。中は まっくら
  hc=V(0,2.10,-0.02);O=[];I=[];na=11
  prof=[(-0.335,1.02,0.150),(-0.250,0.88,0.165),(-0.150,0.98,0.205),(0.0,1.08,0.225),(0.120,1.05,0.205),(0.215,0.90,0.165),(0.290,0.62,0.095),(0.345,0.20,-0.02)]
  for y,w,fz in prof:
    o=[];i=[]
    for k in range(na):
      a=R(-128+256*k/(na-1));s,c=math.sin(a),-math.cos(a);rx=0.288*w;rz=0.285*(0.55+0.45*w);z=c*rz
      if abs(math.degrees(a))>90:z=min(z,fz)+0.0
      if k in(0,na-1):z=fz
      if y>0.25:z-=0.05
      p=V(s*rx if k not in(0,na-1) else np.sign(s)*rx*0.70,y,z);o.append(hc+p);i.append(hc+p*V(0.90,0.97,0.88)+V(0,-0.008,0.004))
    O.append(o);I.append(i)
  Tq=[];Ti=[]
  for j in range(len(O)-1):
    for k in range(na-1):Tq+=[[O[j][k],O[j+1][k+1],O[j][k+1]],[O[j][k],O[j+1][k],O[j+1][k+1]]];Ti+=[[I[j][k],I[j][k+1],I[j+1][k+1]],[I[j][k],I[j+1][k+1],I[j+1][k]]]
    for k,f in((0,1),(na-1,-1)):t=[[O[j][k],I[j][k],I[j+1][k]],[O[j][k],I[j+1][k],O[j+1][k]]];Tq+=t if f>0 else [x[::-1] for x in t]
  tp=hc+V(0,0.352,-0.10)
  for k in range(na-1):Tq+=[[O[-1][k],tp,O[-1][k+1]],[O[0][k],O[0][k+1],I[0][k+1]],[O[0][k],I[0][k+1],I[0][k]]]
  Tq=np.array(Tq);cc=np.array(Tq).reshape(-1,3).mean(0);al=np.concatenate([Tq,np.array(Ti)]);flip=vol(al-cc)<0
  m.node('Hood','Head',V(0,1.90,-0.02));m.add('Hood','Robe',Tq[:,::-1] if flip else Tq);Ti=np.array(Ti);m.add('Hood','Robe deep',Ti[:,::-1] if flip else Ti)
  for k in(0,na-1):m.add('Hood','Gold',tube([O[j][k]+V(0,0,0.004) for j in range(len(O))]+[hc+V(0,0.345,-0.05)],[0.013]*(len(O)+1),5))
  m.add('Hood','Robe',tube([tp+V(0,-0.085,0.02),tp+V(0,-0.075,-0.07),tp+V(0,-0.14,-0.17),tp+V(0,-0.27,-0.20)],[0.082,0.070,0.044,0.004],8))
  m.add('Hood','Void',ball(V(0,2.06,-0.05),(0.255,0.330,0.165),14,8))
  m.add('Hood','Void',body([(1.74,0.160,0.130),(1.86,0.190,0.150,-0.02),(1.98,0.190,0.140,-0.03)],12))
  # ぬいだ フード（肩の うしろに たまる。素顔のときだけ 出す）
  m.node('HoodDown','Body',V(0,1.80,-0.10))
  for rr,yy,zz,t in((0.200,1.800,-0.075,0.055),(0.175,1.850,-0.105,0.050),(0.130,1.780,-0.190,0.060)):
    N=11;P=[V(rr*1.15*math.sin(R(-118+236*i/(N-1))),yy+0.012*math.sin(i*1.7),zz-rr*0.55*math.cos(R(-118+236*i/(N-1)))) for i in range(N)];m.add('HoodDown','Robe' if t<0.06 else 'Robe deep',tube(P,[t*0.4]+[t]*(N-2)+[t*0.4],6,ref=(0,1,0)))
  # 肩の ケープと 留め具
  W=[(1.835,0.200,0.170,-0.02),(1.775,0.276,0.205,-0.014),(1.690,0.384,0.246,-0.008),(1.560,0.440,0.284),(1.400,0.462,0.306)]
  for a,b in((15,180),(180,345)):o,i=shell(W,a,b,11,0.026,2.2,0.016,4);m.add('Body','Robe panel',o);m.add('Body','Robe deep',i);o,i=shell([(1.428,0.466,0.310),(1.386,0.468,0.312)],a-1,b+1,11,0.036,2.2,0.016,4,1);m.add('Body','Gold',np.concatenate([o,i]));o,i=shell([(y,x*1.01,z*1.012)+((c[0],) if c else ()) for y,x,z,*c in W],*((a-1,a+3) if a<90 else (b-3,b+1)),1,0.034,2.2,0.016,4);m.add('Body','Gold',np.concatenate([o,i]))
  emblem(m,'Body',V(0,1.665,0.256),(1,0,0),nrm(V(0,1,-0.35)),0.078,rim='Gold');[m.add('Body','Gold',tube([V(s*0.04,1.675,0.255),V(s*0.115,1.700,0.232)],[0.012,0.012],5)) for s in(-1,1)]
  # 秘伝の たてぶえ
  h=V(m.sh+0.150,1.105,0.115);d=nrm(V(-0.10,1,0.22));q=lambda t:h+d*t;m.node('Flute','Elbow.R',h);m.add('Flute','Bamboo',tube([q(-0.47),q(-0.45),q(0.08),q(0.12)],[0.020,0.026,0.023,0.014],8))
  for t in(-0.445,-0.29,-0.115,0.055):m.add('Flute','Gold',tube([q(t),q(t+0.020)],[0.029,0.029],8))
  u=nrm(np.cross(d,V(1,0,0)));u=u if u[2]>0 else -u
  for t in(-0.41,-0.38,-0.35,-0.25,-0.22,-0.19,-0.16):m.add('Flute','Bamboo dark',ball(q(t)+u*0.024,0.0085,6,4))
  m.add('Flute','Crimson',tube([q(-0.46),q(-0.47)+V(0.01,-0.07,0.02),q(-0.47)+V(0.0,-0.17,0.01)],[0.006,0.008,0.020],5))
  m.scale(1.06);return m
ALL=['kuro_m','kuro_f','kodama','osugi','morita','ueno','kamen','kiyoshi','anokata','konishi','terui']
if __name__=='__main__':
  a=sys.argv[1:];out=a.pop(0) if a and (os.sep in a[0] or os.path.isdir(a[0])) else os.path.join(R_,'assets','models','npc')
  for n in a or ALL:
    m=globals()[n]();m.save(os.path.join(out,n+'.glb'));t,lo,hi=m.stats();print('%-8s 三角形 %5d 高さ %.2f 幅 %.2f 奥 %.2f 足もと %.3f'%(n,t,hi[1]-lo[1],hi[0]-lo[0],hi[2]-lo[2],lo[1]))
