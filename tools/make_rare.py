"""ショウノーン（092）・リンシオン（R2）・レイオウ（R3）の 3Dモデルを 作る（本人と 画像で 決めた 形・2027-01-01）。
使い方: python3 tools/make_rare.py [出力フォルダ|-] [shounon rinshion reiou]   （- か 省略で assets/models/monsters）
ショウノーンは 全体を、リンシオンは 頭・目・たてがみ・しっぽを、レイオウは 頭（頭巾と 仮面）だけを 作り直して いる。のこりの 部品は もとの モデル（tools/rare_base/）から 読みこむ。
守ること：大きさ・部位の 名前と 付け根は もとと 同じ／ショウノーンの 丸い 2つの 目／リンシオンの 光輪と 体／レイオウの 目・冠・ランタン"""
import sys,os,json,struct
from make_beasts import *
R_=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SRC=os.path.join(R_,'tools','rare_base','')
OUT=sys.argv[1] if len(sys.argv)>1 and sys.argv[1]!='-' else os.path.join(R_,'assets','models','monsters')
def load(f,name,skip=()):
  """できあがった .glb を 部品ごとに 読みこむ。skip の 部品は 名前と 付け根だけ のこす"""
  b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);bn=b[28+n:];m=Model(name,'tools/make_rare.py')
  def rd(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);T=np.dtype({5126:'f4',5125:'u4',5123:'u2',5121:'u1'}[a['componentType']]);k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];s=v.get('byteStride') or T.itemsize*k
    q=np.array([np.frombuffer(bn,T,k,o+r*s) for r in range(a['count'])]) if s!=T.itemsize*k else np.frombuffer(bn,T,a['count']*k,o).reshape(-1,k);return q.astype(float)/(np.iinfo(T).max if a.get('normalized') else 1)
  for i,x in enumerate(j['materials']):y=dict(x);y.setdefault('name','m%d'%i);m.M['m%d'%i]=y
  def w(i,par,p):
    x=j['nodes'][i];o=p+np.array(x.get('translation',[0,0,0]));nm=x['name'];assert 'rotation' not in x and 'scale' not in x,nm;m.node(nm,par,tuple(o),**x.get('extras',{}))
    if 'mesh' in x and nm not in skip:
      for pr in j['meshes'][x['mesh']]['primitives']:
        V=rd(pr['attributes']['POSITION'])+o;N=rd(pr['attributes']['NORMAL']);F=rd(pr['indices']).astype(int).reshape(-1,3) if 'indices' in pr else np.arange(len(V)).reshape(-1,3);C=rd(pr['attributes']['COLOR_0'])[:,:3] if 'COLOR_0' in pr['attributes'] else np.ones_like(V);m.put(nm,'m%d'%pr['material'],(V,N,F,C))
    for c in x.get('children',[]):w(c,nm,o)
  r=j['scenes'][0]['nodes'][0];root=j['nodes'][r]
  if 'mesh' in root:w(r,None,np.zeros(3))
  else:
    for c in root.get('children',[]):w(c,None,np.array(root.get('translation',[0,0,0]),float))
  return m
def lock(P,r,col,n=16,k=7,sq=.42,ref=(0,0,1),r0=.5,pk=.9):
  """長い 毛の 束：根もとから 太く、先で 細く とがる"""
  C=spline(P,n);t=np.linspace(0,1,n);R=r*np.minimum(1,r0+t*3.0)*np.clip((1-t)*pk*1.9,0,1)**.7;R[-1]=.0015;return tube(C,R,np.array([col(x) for x in t]),k,ref=ref,sq=sq)
# ---------------------------------------------------------------- ショウノーン
def shounon():
  W0,W1,W2=hx('#5fa9d2'),hx('#98d6f6'),hx('#d2f0ff');C0,C1,C2=hx('#1fa6d8'),hx('#5fe6ff'),hx('#d8fcff');P0,P1,P2=hx('#3a1fa8'),hx('#7a4df0'),hx('#c4a6ff');K1,K2=hx('#e070ff'),hx('#ffd0ff');NV,NB=hx('#0a1330'),hx('#223a70');GR=hx('#6f8ea6')
  m=Model('092-shownorn','tools/make_rare.py')
  for k,v in dict(Shell=dict(rough=.22),Joint=dict(rough=.40,metal=.3),Visor=dict(rough=.06),Data=dict(rough=.25,em=(.05,.42,.55)),DataP=dict(rough=.25,em=(.34,.08,.46)),Violet=dict(rough=.20,em=(.04,.02,.14)),Eye=dict(rough=.2,em=(.25,.75,.90)),EyeLight=dict(rough=.2,em=(.9,.9,.9))).items():m.mat(k,**v)
  GN=[(-.38,.65,.078),(.36,.73,.018),(-.30,.792,-.08),(.36,.53,.111),(-.38,.491,.085),(.26,.43,-.133),(-.21,.666,-.236),(.23,.586,-.249),(.16,.764,-.178)]
  for n,p,o in [('Chassis',None,(0,0,0)),('Pod.L',None,(-.359,.459,-.023)),('Pod.R',None,(.359,.459,-.023)),('Antenna',None,(0,.76,0))]+[('Glitch.%d'%(i+1),None,o) for i,o in enumerate(GN)]:m.node(n,p,o)
  for s,x in(('.L',-1),('.R',1)):m.node('Eye'+s,'Chassis',(x*.090,.560,.232),painK=.55,painCol=0x8af4ff);m.node('EyeHighlight'+s,'Chassis',(x*.090,.580,.236))
  ys=A(.055,.10,.20,.32,.44,.56,.67,.755,.805,.830);rs=A(.004,.034,.112,.196,.262,.298,.292,.256,.205,.150);prof=lambda y:np.interp(y,ys,rs)
  yy=np.linspace(.05,.835,80);rr=np.convolve(np.pad(prof(yy),4,'edge'),np.ones(9)/9,'valid');R=lambda y:np.interp(y,yy,rr);SZ=.62
  sf=lambda p:smax((np.sqrt(p[...,0]**2+(p[...,2]/SZ)**2)-R(p[...,1]))*.62,np.abs(p[...,1]-.442)-.390,.012)
  sk=lambda V,N:np.array([mix(mix(mix(C0,W1,sst(.10,.34,v[1])),W2,sst(.30,.62,v[1])),W0,sst(.1,-1,n[1])*.45) for v,n in zip(V,N)]);m.put('Chassis','Shell',surf(sf,(-.34,.03,-.23),(.34,.86,.23),.0150,1700,sk))
  at=lambda a,y,l=0:(lambda p:p+normal(sf,p)*l)(hit(sf,(0,y,0),(math.sin(a),0,math.cos(a)),.5,900))
  ring=lambda y,l,r,c,mt,a0=-np.pi,a1=np.pi,n=49:m.put('Chassis',mt,tube([at(a,y,l) for a in np.linspace(a0,a1,n)],r,c,6,ref=(0,1,0),cap=abs(a1-a0)<6.2))
  # つぎ目：上と 下の 輪、たての 線（みぞ＋光）
  ring(.345,.000,.0085,GR,'Joint');ring(.345,.006,.0040,C1,'Data');ring(.775,.000,.0075,GR,'Joint')
  for a in(1.02,2.30):
    for s in(1,-1):m.put('Chassis','Joint',tube([at(s*a,y,.0002) for y in np.linspace(.36,.770,17)],.0048,GR,5))
  # 体の 下半分：先から のぼって くる 光の データ
  g=np.random.RandomState(4)
  for i in range(26):
    a=-np.pi+i*2*np.pi/26+g.uniform(-.05,.05);y0=.115+g.uniform(0,.10);y1=y0+g.uniform(.035,.11);y1=min(y1,.330);c=i%4
    if y1-y0<.02:continue
    q=[at(a,y,.0016) for y in np.linspace(y0,y1,5)];m.put('Chassis','DataP' if c==2 else 'Data',tube(q,.0062 if c else .0085,K1 if c==2 else (C2 if c==0 else C1),5))
  # 顔の ガラス
  vf=ell((0,.558,.098),(.236,.176,.122));m.put('Chassis','Visor',surf(vf,(-.25,.37,-.03),(.25,.75,.24),.0125,760,lambda V,N:np.array([mix(NV,NB,sst(-.2,1,n[1]*.8+n[2]*.1)) for n in N])))
  def rim(d,l):   # 画面と 体の さかい目
    out=[]
    for a in np.linspace(-np.pi,np.pi,57):
      k=np.linspace(1,.55,300);x=math.cos(a)*.236*k;y=.558+math.sin(a)*.176*k;zv=.098+.122*np.sqrt(np.maximum(0,1-k*k));zs=SZ*np.sqrt(np.maximum(0,np.array([R(q) for q in y])**2-x*x));i=int(np.argmax(zv>zs+.002));i=max(i,int(np.argmax(k<.985)));kk=k[i]*d;out.append(A(math.cos(a)*.236*kk,.558+math.sin(a)*.176*kk,max(.098+.122*math.sqrt(max(0,1-kk*kk)),0)+l))
    out=np.array(out)
    for _ in range(3):o=out[:-1];o=(np.roll(o,1,0)+2*o+np.roll(o,-1,0))/4;out=np.vstack([o,o[:1]])
    return out
  m.put('Chassis','Joint',tube(rim(1.0,-.002),.0165,mix(GR,W1,.45),8,ref=(0,0,1),cap=False));m.put('Chassis','Data',tube(rim(.915,.001),.0050,C1,6,ref=(0,0,1),cap=False))
  vh=lambda x,y,l:hit(vf,(x,y,.05),(0,0,1),.3,900)+A(0,0,l)
  # 画面の うすい 走査線
  for y,w in((.470,.115),(.648,.115)):
    m.put('Chassis','Data',tube([vh(x,y,.0004) for x in np.linspace(-w,w,9)],.0020,C0,4,ref=(0,1,0)))
  for s in(1,-1):
    e=A(s*.090,.562,0);p=vh(e[0],e[1],-.004);nn=normal(vf,p);x,y,_=basis(nn);RR=np.stack([x,y,nn],1);nd='.R' if s>0 else '.L'
    m.put('Eye'+nd,'Eye',ball(p,1,lambda V,N:np.array([mix(C1,hx('#ffffff'),sst(-.045,.045,v[1])) for v in V]),18,9,(.041,.052,.014),RR));m.put('EyeHighlight'+nd,'EyeLight',ball(p+nn*.012+y*.018-x*.010*1,1,W2,8,5,(.012,.014,.005),RR))
    for k,(dx,h) in enumerate(((.062,.016),(.074,.010),(.084,.006))):q=vh(s*(.090+dx),.510,.001);m.put('Chassis','DataP',seg(q-A(0,h,0),q+A(0,h,0),.0036,.0036,A(1,0,0),A(0,0,1),.6,K1,K2,K2))
  # 顔の 両わきの つめ
  for s_ in(1,):m.both('Chassis','Joint',tube(spline([(.236,.700,.082),(.292,.645,.092),(.306,.560,.096),(.284,.475,.090),(.222,.415,.062)],15),.0215*np.sin(np.pi*np.linspace(.12,.88,15))**.5,np.array([mix(C1,W2,x) for x in np.linspace(.2,.9,15)]),9))
  m.both('Chassis','Data',ball((.310,.560,.112),1,C1,10,6,(.012,.026,.010)))
  # 背中：紫の 核と 4まいの ひれ、回路の 線
  cb=hit(sf,(0,.545,0),(0,0,-1),.5);m.put('Chassis','Joint',ball(cb,1,GR,18,7,(.088,.105,.020)));m.put('Chassis','Violet',crystal((0,.455,cb[2]-.022),(0,1,0),.185,.052,P0,P2,6,.5,.7,c2=P1));m.put('Chassis','Data',tube([cb+A(math.cos(q)*.076,math.sin(q)*.092,-.017) for q in np.linspace(0,2*np.pi,29)],.0050,C1,6,cap=False))
  for a,L,k in((.55,.215,1),(-.70,.235,1)):
    d=A(math.cos(a),math.sin(a),-.12);b=cb+A(math.cos(a)*.085,math.sin(a)*.10,.004);m.both('Chassis','Violet',tear([b,b+d*L*.5+A(.012,-.02*np.sign(a),-.030),b+d*L+A(.03,.05*np.sign(a),-.005)],.034,ramp(P0,P1,P2),n=13,k=8,sq=.45,ref=(0,0,1)))
  for a,y0,y1 in((2.62,.40,.50),(2.45,.62,.72),(2.80,.62,.70)):
    for s in(1,-1):m.put('Chassis','Data',tube([at(s*a,y0,.002),at(s*a,(y0+y1)/2,.002),at(s*(a-.12),(y0+y1)/2+.02,.002),at(s*(a-.12),y1,.002)],.0042,C1,5));q=at(s*(a-.12),y1+.004,.002);m.put('Chassis','Data',ball(q,.0085,C2,7,5))
  # 頭の 上：白い 耳の つの・取っ手・紫の つの
  m.both('Antenna','Shell',horn([(.205,.752,.006),(.255,.830,.010),(.300,.905,.004),(.325,.992,-.018)],.050,.003,ramp(W1,W2,W2),15,10,sq=.62,ref=(1,0,0)))
  H=spline([(-.272,.872,.0),(-.15,.912,.004),(0,.924,.006),(.15,.912,.004),(.272,.872,.0)],25);m.put('Antenna','Shell',tube(H,.0250,W2,10,ref=(0,1,0)));m.put('Antenna','Data',tube(H[9:16],.0272,C1,10,ref=(0,1,0)));m.both('Antenna','Joint',tube(H[17:19],.0282,GR,10,ref=(0,1,0)))
  m.both('Antenna','Violet',tear([(.155,.765,-.060),(.200,.880,-.105),(.262,1.022,-.070)],.036,ramp(P0,P1,P2),n=13,k=8,sq=.6,ref=(1,0,0)))
  # わきの ポッド
  pf=chain([[.380,.395,-.030,.036],[.380,.470,-.030,.052],[.380,.520,-.030,.034]],30);m.pair('Pod','Shell',surf(pf,(.31,.33,-.10),(.45,.57,.04),.0095,420,lambda V,N:np.array([mix(W1,W2,sst(.38,.50,v[1])) for v in V])))
  m.pair('Pod','Data',tube([(.380+math.cos(q)*.0545,.462,-.030+math.sin(q)*.0545) for q in np.linspace(0,2*np.pi,21)],.0060,C1,6,ref=(0,1,0),cap=False));m.pair('Pod','Joint',ball((.380,.545,-.030),1,GR,10,6,(.020,.016,.020)));m.pair('Pod','Data',tear([(.380,.372,-.030),(.380,.335,-.030),(.380,.270,-.030)],.026,ramp(C2,C1,C0),n=9,k=8,sq=1))
  # まわりを 流れる 光の 帯：体を かこむ 弧の かけら＋はしの つぶ
  AR=[(-1.62,.655,.62,'Data',C1),(1.48,.735,.55,'DataP',K1),(-2.15,.795,.50,'Data',C2),(1.22,.535,.42,'Data',C1),(-1.25,.490,.40,'DataP',K1),(2.10,.425,.62,'Data',C1),(-2.70,.665,.55,'DataP',K1),(2.72,.585,.60,'Data',C1),(2.62,.765,.45,'Data',C2)]
  for i,(a,y,sp,mt,c) in enumerate(AR):
    nd='Glitch.%d'%(i+1)
    for k,(dy,s2,off,w) in enumerate(((0,1,0,.0110),(.026,.55,.14,.0070),(-.022,.35,-.18,.0055))):
      q=np.linspace(a+off-sp*s2/2,a+off+sp*s2/2,max(5,int(13*s2)));rx,rz=R(y)*1.16+.055,R(y)*SZ*1.16+.052;C=[A(math.sin(t)*rx,y+dy,math.cos(t)*rz) for t in q];m.put(nd,mt if k!=1 else ('DataP' if mt=='Data' else 'Data'),tube(C,w,c if k!=1 else (K2 if mt=='Data' else C2),6,ref=(0,1,0),sq=.45))
    for k in range(3):
      t=a+np.sign(a)*(sp/2+.10+k*.085)*(1 if i%2 else -1);rx,rz=R(y)*1.16+.055,R(y)*SZ*1.16+.052;p=A(math.sin(t)*rx,y+.012*(k%2),math.cos(t)*rz);h=(.0125,.009,.006)[k];V=np.array([[x,y_,z] for x in(-1,1) for y_ in(-1,1) for z in(-1,1)],float)*h+p;F=[[0,1,3],[0,3,2],[4,6,7],[4,7,5],[0,4,5],[0,5,1],[2,3,7],[2,7,6],[0,2,6],[0,6,4],[1,5,7],[1,7,3]];m.put(nd,mt,flat(V,F,mix(c,W2,.5)))
  m.write(OUT+'/092-shounon.glb')
# ---------------------------------------------------------------- リンシオン
def rinshion():
  m=load(SRC+'R2-rinshion.glb','IvoryHaloBeast',skip=('Head','Eye.L','Eye.R','EyeHighlight.L','EyeHighlight.R','Mantle','Tail'))
  I0,I1,I2=hx('#b9b2cc'),hx('#ece7e6'),hx('#ffffff');G0,G1,G2=hx('#96671c'),hx('#dba944'),hx('#ffe9a8');CY0,CY1,CY2=hx('#1890b8'),hx('#4fdcf6'),hx('#dcfdff');DK=hx('#3a2a1c')
  for k,v in dict(Fur=dict(rough=.55),Hair=dict(rough=.42,em=(.05,.05,.045)),Gold2=dict(rough=.28,metal=.35),Gem=dict(rough=.10,em=(.02,.40,.52)),Eye=dict(rough=.14),EyeLight=dict(rough=.3,em=(.8,.8,.8)),Dark=dict(rough=.4)).items():m.mat(k,**v)
  for s in('.L','.R'):m.N['Eye'+s]['ex'].update(painK=.85,painCol=0x5a3a18)
  hf=join([ell((0,2.125,.850),(.205,.190,.225)),ell((.095,2.035,.930),(.090,.090,.125)),ell((-.095,2.035,.930),(.090,.090,.125)),chain([[0,2.075,.98,.128],[0,2.010,1.13,.094],[0,1.975,1.250,.070]],9)],.055)
  m.put('Head','Fur',surf(hf,(-.25,1.86,.58),(.25,2.36,1.36),.0190,1300,lambda V,N:np.array([mix(mix(I0,I1,sst(-.9,.0,n[1])),I2,sst(-.1,.8,n[1]*.7+n[2]*.4)) for n in N])))
  jw=join([ell((0,1.945,1.08),(.075,.040,.110)),chain([[0,1.935,1.15,.046],[0,1.930,1.225,.034]],4)],.03);m.put('Head','Fur',surf(jw,(-.10,1.88,.94),(.10,2.01,1.29),.0140,260,lambda V,N:np.array([mix(I0,I1,sst(-.9,.3,n[1])) for n in N])))
  hj=lambda p:np.minimum(hf(p),jw(p));q=np.linspace(-1.95,1.95,29);m.put('Head','Dark',tube([hit(hj,(0,1.942+.030*max(0,abs(a)-1.25),1.17),(math.sin(a),0,math.cos(a)),.35,900)+A(math.sin(a),0,math.cos(a))*.001 for a in q],.0062*np.cos(q/1.95*1.42)**.5,mix(DK,I0,.25),5,ref=(0,1,0)))
  m.put('Head','Dark',ball((0,2.005,1.308),1,lambda V,N:np.array([mix(hx('#5a4026'),hx('#a8825a'),sst(0,1,n[1])) for n in N]),14,8,(.046,.032,.026)))
  # 足：角ばって いた 太もも・すねを、つながった 筋肉の 形に（金の すね当てと つめは もとの まま）
  fc=lambda V,N:np.array([mix(mix(I0,I1,sst(-1.1,-.2,n[1])),I2,sst(-.2,.7,n[1]*.6+n[0]*.4)) for n in N])
  for nd in('Fore','Rear'):
    for s_ in('.L','.R'):m.N[nd+s_]['g']['m0']=[]
  m.pair('Rear','Fur',surf(join([ell((.185,1.215,-.620),(.175,.235,.235)),chain([[.215,1.150,-.590,.165],[.280,.900,-.515,.120],[.290,.720,-.620,.082],[.288,.540,-.780,.060],[.285,.300,-.795,.053],[.285,.130,-.775,.060]],16),ell((.285,.062,-.735),(.108,.064,.120))],.045),(.0,-.02,-.96),(.45,1.50,-.33),.0200,1050,fc))
  m.pair('Fore','Fur',surf(join([ell((.180,1.230,.355),(.155,.225,.175)),chain([[.205,1.140,.375,.135],[.250,.920,.400,.098],[.265,.660,.375,.072],[.260,.420,.340,.057],[.263,.200,.350,.054],[.267,.110,.370,.060]],16),ell((.268,.062,.425),(.106,.064,.122))],.045),(.0,-.02,.12),(.42,1.50,.60),.0200,950,fc))
  # 太ももに うもれて、かけらだけ 見えて しまう 金の 模様を 取る
  for k in('m3','m4'):
    if k in m.N['Body']['g']:m.N['Body']['g'][k]=[(V,N,F[~((V[F].mean(1)[:,2]<-.60)&(V[F].mean(1)[:,1]<1.12))],C) for V,N,F,C in m.N['Body']['g'][k]]
  # 目：切れ長で、額の 宝石と 同じ 水色
  eyeM(m,hf,(0,2.110,.850),(.620,.045,.785),.074,.047,.13,.30,.34,(DK,hx('#8a6430')),(-.10,-.02,.52,.82),(hx('#eaffff'),hx('#7fe8fa'),hx('#1f9cc8')),.17,lid=(.0085,.0035,G0*.9),fr=.25)
  gt=lambda pts,r,n=11:tube([(lambda p:p+normal(hf,p)*.0015)(hit(hf,(0,2.09,.90),A(*x)-A(0,2.09,.90),.5,900)) for x in spline(pts,n)],r*np.sin(np.pi*np.linspace(.10,.95,n))**.7+.0010,np.array([mix(G1,G2,x) for x in np.linspace(0,1,n)]),6)
  # 金の もよう：目じりから 流れる 線・ほおの 線・ひたいから 鼻すじ
  for P,r in((((.105,2.165,1.03),(.165,2.205,.96),(.205,2.225,.84)),.0105),(((.120,2.060,1.03),(.180,2.030,.94),(.200,2.010,.82)),.0100),(((.110,2.015,1.06),(.160,1.975,.97),(.180,1.950,.87)),.0080),(((.030,2.215,1.02),(.055,2.150,1.08),(.045,2.085,1.15)),.0075)):m.both('Head','Gold2',gt(P,r))
  p=hit(hf,(0,2.10,.86),(0,.62,1),.5);n=normal(hf,p);x,y,_=basis(n);RR=np.stack([x,y,n],1)
  m.put('Head','Gold2',seg(p-y*.060+n*.004,p+y*.010+n*.012,.006,.040,x,n,.5,G0,G1,G2),seg(p+y*.010+n*.012,p+y*.175+n*.012,.040,.0,x,n,.5,G1,G2,G2));m.put('Head','Gem',ball(p+n*.022+y*.004,1,lambda V,N:np.array([mix(CY0,CY2,sst(-.5,.9,q[1]*.6+q[2]*.5)) for q in N]),12,8,(.022,.036,.016),RR))
  # 耳
  for s,(b,t,w) in enumerate((((.115,2.275,.800),(.195,2.500,.755),.062),)):
    b,t=A(*b),A(*t);nv=nrm(A(.15,-.05,1));d=t-b;nv=nrm(nv-d*(nv@d)/(d@d));C=spline([b-d*.12,b+d*.45,t],11);u=np.linspace(0,1,11);R_=w*np.minimum(1,.80+.7*u)*(1-u**1.7)**.85;R_[-1]=.002;m.both('Head','Fur',tube(C,R_,np.array([mix(I1,I2,k) for k in u]),12,ref=tuple(np.cross(nv,nrm(d))),sq=.36))
    for z in feather(b+d*.02+nv*w*.40,d-nv*w*.20,np.linalg.norm(d)*.84,w*.70,nv,(hx('#c8a468'),G2,hx('#fff4d8'),G2),bend=nv*w*.18,n=9,leaf=1,th=.02):m.both('Head','Fur',z)
  # たてがみ：頭の 上から うしろへ なびく 毛と、両わきに 流れる 毛
  hc=ramp(I0,I1,I2,I2,hx('#fff3d4'));g=np.random.RandomState(7);L=[]
  for i in range(17):   # うしろへ なびく
    a=(i-8)/8.0;k=1-abs(a)*.25;b=A(a*.150,2.300-.14*a*a,.735-.05*abs(a));w=g.uniform(-.03,.03)
    L.append(([b,b+A(a*.13,.030+w,-.22),A(a*.34+.03,2.09-.16*abs(a)+w,.16-.05*abs(a)),A(a*.50+.10,1.93-.18*abs(a)+w*2,-.28*k-.02),A(a*.56+.20,1.88-.24*abs(a)+w*3,-.72*k)],.060+.012*(i%2),(a*.6,1,.15)))
  for i in range(9):   # その 下の 段（首すじ）
    a=(i-4)/4.0;b=A(a*.140,2.10-.04*a*a,.640);w=g.uniform(-.02,.02)
    L.append(([b,b+A(a*.12,-.05,-.17),A(a*.31,1.83-.10*abs(a),.21+w),A(a*.43+.05,1.68-.14*abs(a)+w,-.10),A(a*.48+.12,1.60-.16*abs(a),-.38)],.058,(a*.8,1,.2)))
  for s in(1,-1):   # 両わき：顔の 横から 胸へ
    for i in range(8):
      z=.86-.045*i;w=g.uniform(-.015,.015);o=.150+.012*i;yb=2.225-.012*i;e=1.18+.055*i+g.uniform(-.03,.03)
      L.append(([(s*o,yb,z-.04),(s*(o+.095),yb-.16,z-.03),(s*(.262+.016*i+w),1.80,z-.05),(s*(.250+.026*i),1.50,z-.03),(s*(.205+.036*i)+(.05 if s>0 else .02),e,z+.03-.02*i)],.052-.001*i,(s,.1,.25)))
  for a in np.linspace(-.9,.9,7):   # 胸もと
    L.append(([(a*.12,1.88,.76),(a*.18,1.74,.835),(a*.185,1.58,.835),(a*.13,1.38-.05*math.cos(a*3),.775)],.056,(0,.1,1)))
  for i in range(5):a=(i-2)/2.0;b=A(a*.075,2.300,.800);L.append(([b,b+A(a*.045,.045,.045),b+A(a*.105,.005,.120),b+A(a*.145,-.075,.140)],.034,(0,1,.4)))
  for P,r,ref in L:m.put('Mantle','Hair',lock(P,r,hc,n=13 if len(P)>4 else 10,k=6,ref=ref,sq=.46))
  # しっぽ：同じ 毛の 流れ
  for i in range(17):
    a=(i-8)/8.0;w=g.uniform(-.04,.04);v=.055*((i*5)%3-1);b=A(a*.045,1.185+v*.5,-.80)
    m.put('Tail','Hair',lock([b,A(a*.12+.04,1.08+v+w*.4,-1.02),A(a*.26+.16,.86+v*1.6+w,-1.32),A(a*.42+.34,.68+v*2+w,-1.62),A(a*.60+.56,.70+v*2.4+w*2-.10*abs(a),-1.96+.18*abs(a))],.072+.012*(i%2),hc,n=14,k=6,ref=(a*.5,1,.3),sq=.50))
  m.put('Tail','Gold2',tube([(math.cos(q)*.078,1.150+math.sin(q)*.070,-.868+.03*math.sin(q)) for q in np.linspace(0,2*np.pi,25)],.016,np.array([mix(G1,G2,.5+.5*math.sin(q)) for q in np.linspace(0,2*np.pi,25)]),8,cap=False))
  for n in m.N.values():n['g']={k:v for k,v in n['g'].items() if v}
  m.write(OUT+'/R2-rinshion.glb')
# ---------------------------------------------------------------- レイオウ
def reiou():
  m=load(SRC+'R3-reiou.glb','CrownedLanternWraith',skip=('Head',))
  H0,H1,H2=hx('#8f86b4'),hx('#cfc8ea'),hx('#f4f0ff');M0,M1,M2=hx('#a79fc4'),hx('#efeaf8'),hx('#ffffff');VD,VD2=hx('#0c0820'),hx('#241844');L0,L1=hx('#6f5fa8'),hx('#a893dc');G0,G1,G2=hx('#8f6420'),hx('#dcae52'),hx('#ffe9a8')
  for k,v in dict(Hood=dict(rough=.62),MaskW=dict(rough=.30),Void=dict(rough=.9),Trim=dict(rough=.5),Gold2=dict(rough=.28,metal=.35)).items():m.mat(k,**v)
  # 頭巾：前が 大きく あいた 一まいの 布
  of=join([ell((0,2.205,.085),(.330,.365,.280)),ell((0,1.985,.060),(.300,.235,.265))],.10);op=join([ell((0,2.215,.42),(.246,.262,.30)),ell((0,2.00,.42),(.190,.200,.28))],.06)
  hd=lambda p:smax(smax(of(p),-op(p),.022),-(p[...,1]-1.800-.030*np.sin(np.arctan2(p[...,0],p[...,2])*7)),.012)
  m.put('Head','Hood',surf(hd,(-.36,1.74,-.24),(.36,2.60,.40),.0200,1900,lambda V,N:np.array([mix(mix(H0,H1,sst(-.9,.1,n[1]+n[2]*.3)),H2,sst(.0,1,n[1]*.7+n[2]*.4)) for n in N])))
  # 頭巾の ふち
  R=[]
  for q in np.linspace(-2.62,2.62,53):
    d=A(math.sin(q),math.cos(q),0);c=A(0,2.150,0);best=None
    for z in np.linspace(.40,.05,71):   # ふちの いちばん 前の 点
      for r in (np.linspace(.36,.12,49),):
        P=c+A(0,0,z)+d*r[:,None];v=hd(P);k=np.where(v<0)[0]
        if len(k):best=P[k[-1]]*.35+P[k[0]]*.65;break
      if best is not None:break
    if best is not None:R.append(best)
  R=np.array(R)
  for _ in range(3):R[1:-1]=(R[:-2]+R[1:-1]*2+R[2:])/4
  m.put('Head','Trim',tube(R+A(0,0,.002),.0150,np.array([mix(L0,L1,.5+.5*math.sin(i*.6)) for i in range(len(R))]),8,ref=(0,0,1)))
  # 中の やみ
  m.put('Head','Void',surf(join([ell((0,2.200,.105),(.262,.300,.215)),ell((0,1.99,.110),(.215,.190,.200))],.06),(-.29,1.77,-.14),(.29,2.53,.35),.0240,460,lambda V,N:np.array([mix(VD,VD2,sst(.2,1,n[2])*.6) for n in N])))
  # 仮面：ひたいから くちばしまで 一まいの 面。両わきの 下は やみが のぞく
  mf0=join([ell((0,2.300,.300),(.222,.205,.150)),chain([[0,2.250,.395,.082],[0,2.130,.440,.066],[0,2.020,.455,.040],[0,1.915,.440,.008]],12)],.05)
  cut=lambda p:.62*(np.abs(p[...,0])-np.interp(p[...,1],[1.90,2.02,2.12,2.185,2.24,2.30],[.030,.062,.105,.178,.225,.32]))
  mf=lambda p:smax(smax(mf0(p),cut(p),.010),-(p[...,2]-.285),.010)
  m.put('Head','MaskW',surf(mf,(-.24,1.88,.26),(.24,2.53,.55),.0115,1500,lambda V,N:np.array([mix(mix(M0,M1,sst(1.92,2.15,v[1])),M2,sst(.0,1,n[1]*.5+n[2]*.7)) for v,n in zip(V,N)])))
  f=mf;at=lambda x,y,l=.001:(lambda p:p+normal(f,p)*l)(hit(f,(x,y,.20),(0,0,1),.40,900))
  # 仮面の もよう：ひたいの 金の しるし・目の 下の 線・まん中の 稜線
  ln=lambda P,r,c,mt:tube([at(x,y) for x,y in spline(P,11)],r*np.sin(np.pi*np.linspace(.08,.95,11))**.6+.0008,c,6)
  m.put('Head','Gold2',ln([(0,2.480),(0,2.420),(0,2.345)],.0115,G1,0));m.both('Head','Gold2',ln([(.012,2.350),(.045,2.392),(.066,2.455)],.0080,G1,0),ln([(.020,2.330),(.075,2.350),(.125,2.400)],.0070,G1,0))
  p=at(0,2.392,.004);m.put('Head','Gold2',ball(p,1,G2,10,7,(.017,.026,.012)))
  m.both('Head','Trim',ln([(.074,2.165),(.054,2.105),(.030,2.035)],.0080,L1,0))
  # 目は もとの まま：仮面に 合わせて 前後だけ そろえる
  for s,x in(('.L',-1),('.R',1)):
    p=at(x*.115,2.250,0);V=np.vstack([g[0] for L in m.N['Eye'+s]['g'].values() for g in L]);dz=p[2]-.012-V[:,2].min()
    for nm in('Eye'+s,'EyeHighlight'+s):
      m.N[nm]['o']=m.N[nm]['o']+A(0,0,dz);c_=A(x*.106,2.250,p[2])
      for mt,L in m.N[nm]['g'].items():m.N[nm]['g'][mt]=[(c_+(V+A(-x*.004,0,dz)-c_)*A(.90,.90,.90),N,F,C) for V,N,F,C in L]
  # 頭巾の すそ：ほつれた 布
  g=np.random.RandomState(3)
  for q in np.linspace(-2.75,2.75,19):
    if abs(q)<.55:continue
    d=A(math.sin(q),0,math.cos(q));p=hit(of,(0,1.86,.05),d,.6,600);L=g.uniform(.15,.26);m.put('Head','Hood',lock([p-d*.020+A(0,.05,0),p+d*.018-A(0,L*.45,0),p+d*.030-A(0,L,0)],.046,ramp(H1,H2,H1,L1),n=9,k=6,sq=.34,ref=tuple(np.cross(d,(0,1,0))),r0=.8))
  m.write(OUT+'/R3-reiou.glb')
if __name__=='__main__':
  for k,f in dict(shounon=shounon,rinshion=rinshion,reiou=reiou).items():
    if len(sys.argv)<3 or k in sys.argv[2:]:f()
