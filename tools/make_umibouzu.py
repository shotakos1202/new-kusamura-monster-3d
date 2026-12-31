"""ウミボウズ（085）の 3Dモデルを 作る（本人と 画像で 決めた 形＝B案「波から 出た 手」・2027-01-01）。
使い方: python3 tools/make_umibouzu.py [出力フォルダ|-]   （- か 省略で assets/models/monsters）
守ること：つるりとした 坊主頭／下へ いくほど 深い 海の 色／にらむ 薄い 黄色の 目／足もとの 波。
部品の 名前＝動き：Arm.L/R は 腕、Foam.L/R（しずく）は ふわふわ、WaveRing（波）は 体と いっしょ"""
from make_normals import *
from make_gods import mk,MATS
def umibouzu():
  N0,N1,N2,N3=hx('#0a1538'),hx('#1b3064'),hx('#365390'),hx('#7fa2d2');F0,F1=hx('#080b24'),hx('#17204f')
  S0,S1,S2,S3=hx('#124f9e'),hx('#2f8bd8'),hx('#7cc8f5'),hx('#f4fcff')
  nodes=[('Body',None,(0,0,0)),('WaveRing',None,(0,.15,0)),('Foam.L',None,(-.40,.36,.12)),('Foam.R',None,(.41,.34,.02)),('Arm.L',None,(-.33,.20,.06)),('Arm.R',None,(.33,.20,.06))]
  m=mk('085-umibouzu',nodes,('Body',(.145,.45,.31),.62,0xf4f0a0),dict(MATS,Water=dict(rough=.20),FoamW=dict(rough=.6),Face=dict(rough=.85)))
  # 体：つるりとした 大坊主。頭から 肩へ なだらかに 広がって 海に つながる
  bf=join([ell((0,.550,-.005),(.388,.356,.320)),ell((0,.180,-.012),(.402,.215,.330))],.17)
  # まゆの ところが 少し せり出して、目に かげを 落とす
  bf0=bf;bf=lambda p:smin(bf0(p),ell((0,.535,.225),(.255,.045,.090))(p),.075);face=bf
  # 下は 深い 海の 色。もとと 同じ 波の 形の 境目が、目の うしろを 通る
  def deep(V):
    g=np.arctan2(V[:,0],V[:,2]+.03);u=np.mod(g*2.9+.5,1);k=np.where(u<.68,sst(0,.68,u),1-sst(.68,1,u));e=.445+.065*k+.035*np.abs(g)/1.5-.10*sst(1.2,2.2,np.abs(g));return (1-sst(-.013,.013,V[:,1]-e))*(1-sst(1.25,2.15,np.abs(g)))
  def bc(V,N):
    k=deep(V);return np.array([mix(mix(mix(mix(N0,N1,sst(.12,.62,v[1])),N2,sst(.05,1,n[1]*.75+n[2]*.35+.05)*.85),N3,sst(.90,1,n[1]*.86+n[2]*.42-n[0]*.18)*.22),mix(F0,F1,sst(.10,.52,v[1])),q*.94) for v,n,q in zip(V,N,k)])
  m.put('Body','Water',surf(bf,(-.47,.0,-.40),(.47,.96,.42),.0105,7000,bc,1.5))
  # 体を つたう 海の 水の すじ
  for g,y0,y1,w in((1.42,.735,.470,.0105),(2.02,.660,.360,.0095),(2.55,.760,.500,.0110),(-1.62,.640,.400,.0100),(-2.28,.745,.430,.0110),(-2.85,.680,.330,.0095),(3.02,.560,.300,.0080)):
    y=np.linspace(y0,y1,15);Q=[hit(bf,(0,min(q,.60),0),(math.sin(g+.05*math.sin(q*22+g)),(q-min(q,.60))*2.4,math.cos(g+.05*math.sin(q*22+g))),.7,900) for q in y];t=np.linspace(0,1,15)
    m.put('Body','Water',tube(Q,w*(.10+.55*sst(0,.7,t)+.55*np.exp(-((t-.90)/.10)**2))*np.where(t>.97,.45,1),np.array([mix(N2,hx('#6fb2ee'),sst(.1,1,q)) for q in t]),7,sq=.7))
  # 目
  eyeM(m,face,(0,.462,-.01),(.450,.0,.89),.096,.050,.42,.60,.34,(hx('#020308'),hx('#0c1030')),(-.06,-.10,.38,.72),(hx('#f8efa0'),hx('#efdc6c'),hx('#c99a28')),.13,lid=(.0150,.0050,F0*.7),fr=.15)
  # 足もとの 波：外へ 巻く 高波が ぐるりと かこむ
  K=104;a=np.arange(K+1)*2*np.pi/K
  prof=np.array([(.300,.070),(.350,.120),(.395,.190),(.437,.245),(.478,.262),(.510,.238),(.519,.196),(.503,.172),(.487,.158),(.480,.120),(.492,.072),(.520,.030),(.535,.000),(.500,-.030),(.36,-.045),(.003,-.045)])
  tt=np.linspace(0,1,len(prof));q=np.linspace(0,1,30);Pf=np.stack([np.interp(q,tt,prof[:,i]) for i in(0,1)],1)
  for _ in range(2):Pf[1:-1]=(Pf[:-2]+2*Pf[1:-1]+Pf[2:])/4
  W_=9;P=np.zeros((K+1,len(Pf),3));C=np.zeros((K+1,len(Pf),3))
  def amp(g):
    u=(g*W_/(2*np.pi)+.25)%1;i=int((g*W_/(2*np.pi)+.25)//1)%W_;h=[1.12,.84,1.0,.78,1.10,.86,1.05,.80,.96][i];s=np.where(u<.62,sst(0,.62,u),1-sst(.62,1,u));return .52+(h-.52)*s
  for i,g in enumerate(a):
    k=float(amp(g%(2*np.pi)));front=max(0,math.sin(g))
    for j,(r,y) in enumerate(Pf):
      up=max(0,y);tw=.16*up/.26;gg=g+tw;R=r+(k-.8)*.055*sst(.08,.24,up) if j<19 else r+.012*math.cos(g*W_)
      yy=y*(k if y>0 else 1)*(1-.16*front);P[i,j]=(math.cos(gg)*R*.955,yy,math.sin(gg)*R*.800)
      f=sst(.150,.215,up)*sst(.435,.485,r)*(j<18);st=.5+.5*math.cos(j*1.9+g*2);c=mix(mix(S0,S1,sst(.0,.12,up)),S2,sst(.10,.24,up)*(.70+.30*st));C[i,j]=mix(c,S3,f)
  P[-1]=P[0];C[-1]=C[0];v,n,f,c=sheet(P,C)
  T=v[f];fn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);ok=np.linalg.norm(fn,axis=1)>1e-9;f=f[ok]
  # 継ぎ目の 法線を そろえる・外向きに
  G=n.reshape(K+1,-1,3);e=nrm(G[0]+G[-1]);G[0]=G[-1]=e;n=G.reshape(-1,3)
  mid=v.reshape(K+1,-1,3)[:,4];o=(n.reshape(K+1,-1,3)[:,11]*np.stack([np.cos(a),0*a,np.sin(a)],1)).sum()
  if o<0:n=-n;f=f[:,::-1]
  T=v[f];fn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])
  if (fn*n[f].mean(1)).sum()<0:f=f[:,::-1]
  m.put('WaveRing','Water',(v,n,f,c))
  # 波頭の しぶき：もとの 白い とげを、つめの ように 前へ たれる 泡に
  rg=np.random.RandomState(4);PP=P
  for w in range(W_):
    g0=(w+.62-.25)/W_*2*np.pi
    for dg,L,rw in((-.20,.050,.017),(-.09,.066,.021),(.02,.076,.023),(.115,.056,.018)):
      i=int(round(((g0+dg)%(2*np.pi))/(2*np.pi)*K))%K;jt=int(np.argmax(PP[i,:18,1]+PP[i,:18,0]*math.cos(a[i])*.6+PP[i,:18,2]*math.sin(a[i])*.6));b=PP[i,jt];o_=nrm(A(b[0],0,b[2]));L*=float(amp(a[i]))
      m.put('WaveRing','FoamW',horn([b-o_*.022-A(0,.012,0),b+o_*L*.30+A(0,L*.42,0),b+o_*L*.80+A(0,L*.38,0),b+o_*L*1.12+A(0,-L*.10,0)],rw,.0022,lambda t:mix(hx('#d6f0fc'),W,sst(0,.6,t)),8,7))
    for _ in range(3):
      g=g0+rg.uniform(-.3,.3);i=int(round((g%(2*np.pi))/(2*np.pi)*K))%K;b=PP[i,rg.randint(9,13)];o_=nrm(A(b[0],0,b[2]));m.put('WaveRing','FoamW',ball(b+o_*.004,rg.uniform(.012,.021),hx('#eaf8ff'),8,6,(1,.9,1)))
  # とびちる しずく
  for s,Q in(('Foam.L',((-.455,.375,-.05,.018),(-.485,.320,.02,.011),(-.440,.440,-.10,.010))),('Foam.R',((.465,.365,-.04,.016),(.445,.435,-.10,.010),(.500,.315,.03,.011)))):
    for x,y,z,r in Q:m.put(s,'Water',ball((x,y,z),r,lambda V,N:np.array([mix(S1,S3,sst(-.3,.9,n[1])) for n in N]),10,7,(1,1.15,1)))
  # 海から 出た 大きな 手：波の ふちを つかむ
  L=[];sk=lambda V,N:np.array([mix(mix(N0,N1,sst(.16,.34,v[1])),N2,sst(.2,1,n[1]*.8+n[2]*.4)*.7) for v,n in zip(V,N)])
  f=[chain([[.330,.150,.110,.085],[.398,.275,.190,.066],[.392,.325,.275,.052]],10),ell((.388,.312,.325),(.080,.034,.066))]
  for k,(dx,dz,l) in enumerate(((-.088,.012,.80),(-.034,.050,1.0),(.026,.054,1.04),(.082,.022,.92))):
    x,z=.388+dx*.8,.330+dz;f.append(chain([[x,.306,z,.029],[x+dx*.45,.322,z+.054*l,.028],[x+dx*.68,.272,z+.096*l,.0235],[x+dx*.70,.222,z+.096*l,.0135]],9))
  af=join(f,.018);m.pair('Arm','Water',surf(af,(.20,.03,-.02),(.60,.42,.53),.0085,1500,sk,2))
  m.write(OUT+'/085-umibouzu.glb')
if __name__=='__main__':umibouzu()
