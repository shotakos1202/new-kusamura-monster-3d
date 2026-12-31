"""三神（ウッピー093・ミネゾーウ094・さざなみ095）と 邪神ミネゾーウの 3Dモデルを 作る（本人と 画像で 決めた 形・2026-12-31）。
使い方: python3 tools/make_gods.py [出力フォルダ|-] [uppy minezou sazanami jashin]   （- か 省略で assets/models/monsters。名前を 省くと 4体とも）
守ること：輪郭・大きさ・部位の 名前と 付け根・背中の 高さは もとと 同じ（ムービーで 人が 乗る。さざなみの 背中＝約0.70、邪神の 背中に 立つ 高さ＝0.80）／目の 形は もとの まま／邪神の 翼と しっぽの 水色・桃色の 光を 消さない"""
import sys,os
from monkit import *
OUT=sys.argv[1] if len(sys.argv)>1 and sys.argv[1]!='-' else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'assets','models','monsters');os.makedirs(OUT,exist_ok=True)
W=hx('#ffffff')
def feather(b,d,L,w,nv,cols,bend=(0,0,0),n=9,th=.10,leaf=0,saw=0,rib=None,side=0,rw=1):
  """羽・葉：まん中に すじ（稜線）が 立ち、先へ 細く なる。cols＝根もと・中・先・ふち。leaf＝1で 葉の 形。戻り値は 面の 一覧"""
  b=A(*b);d=nrm(A(*d));nv=A(*nv);nv=nrm(nv-d*(nv@d));bend=A(*bend);t=np.linspace(0,1,n);C=b+d*L*t[:,None]+bend*L*(t**2)[:,None];T=nrm(np.gradient(C,axis=0));S=nrm(np.cross(nv,T));U=np.cross(T,S)
  pr=np.sin(np.pi*np.clip(t,0,1)**(.72 if leaf else 1.05))**(.85 if leaf else .60) if leaf else np.minimum(1,(.42+1.5*t))*np.clip((1-t)*2.3,0,1)**.62
  if leaf==2:pr=np.sin(np.pi*np.clip(t,0,1)**1.55)**.62
  pr=pr.copy();pr[0]=.30 if not leaf else .12;pr[-1]=0;c0,c1,c2,ce=cols;out=[]
  K=np.array([mix(mix(c0,c1,sst(0,.45,x)),c2,sst(.50,1,x)) for x in t]);h=w*th*2*np.sin(np.pi*np.clip(t*.86+.10,0,1))
  for s in(-1,1):
    j=1+(saw*((t*n*.5)%1)-saw*.5 if saw else 0)*(t>.2)*(t<.95);E=C+S*(s*w*(pr*j)*(1+side*s))[:,None]-U*(h*.45)[:,None];M=(C+E)/2+U*(h*.42)[:,None]
    top=C+U*h[:,None];bot=C-U*(h*.55)[:,None]
    for G,sg in((np.stack([top,M,E],1),1),(np.stack([bot,E],1),-1)):
      kk=np.stack([K*.80,K,mix(K,ce,.60)][:3] if G.shape[1]==3 else [K*.72,mix(K,ce,.35)],1);V,N,F,Cc=sheet(G,kk);ref=np.repeat(U*sg,G.shape[1],0)
      fl=(N*ref).sum(1)<0;N=N.copy();N[fl]*=-1;N=nrm(np.nan_to_num(N)+ref*.05);fw=(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])*N[F].mean(1)).sum(1)<0;F=F.copy();F[fw]=F[fw][:,::-1];out.append((V,N,F,np.clip(Cc,0,1)))
  if rib is not None:out.append(tube((C+U*(h*1.03)[:,None])[:-1],w*.055*rw*(1.05-t[:-1]),rib,4,ref=tuple(nv)))
  return out
def fan(m,nd,S,tips,cols,w,lay,rib=None,leaf=0,mt='Feather',saw=.10,arch=.10,wh=.08):
  """つばさ：tips の 向きに 大きい 羽、その 上に 短い 羽を かさねる。lay＝[(長さの 比, 幅の 比, もち上げ, ずらし)]"""
  S=A(*S);D=[A(*q) for q in tips];nv=nrm(np.cross(D[-1],D[0]))
  if nv[2]<0:nv=-nv
  for li,(kl,kw,up,sh) in enumerate(lay):
    N=len(D)-(1 if sh else 0)
    for i in range(N):
      d=D[i]*(1-sh)+D[min(i+1,len(D)-1)]*sh;L=np.linalg.norm(d);c=cols[i%len(cols)];c2=cols[min(i+1,len(cols)-1)]
      cc=c if li==0 else tuple(mix(x,W,wh*li) for x in (c[0],mix(c[0],c[1],.75),c[1],c[2]))
      for q in feather(S+nv*(up+.004*i)+d*.02,d,L*kl,w*kw,nv,cc,bend=A(0,1,0)*arch*(.5-i/len(D))-nv*.05,leaf=leaf,saw=saw,rib=(rib if li==0 else None)):m.pair(nd,mt,q)
def patch(f,lo,hi,h,n,col):return surf(f,lo,hi,h,n,col if callable(col) else (lambda V,N:np.broadcast_to(col,V.shape)))
def dot(f,o,d,r,col,k=9,lift=.0022,sq=1.0,far=1.2):
  p=hit(f,A(*o),nrm(A(*d)),far,1400);n=normal(f,p);x,y,_=basis(n);a=np.arange(k)*2*np.pi/k;R=[hit(f,p+(x*math.cos(q)+y*math.sin(q)*sq)*r-n*.05,n,.11,300)+n*lift for q in a];V=np.array([p+n*(lift+r*.05)]+R);F=np.array([[0,1+i,1+(i+1)%k] for i in range(k)]);fn=np.cross(V[F[0][1]]-V[0],V[F[0][2]]-V[0])
  if fn@n<0:F=F[:,::-1]
  return V,np.repeat(n[None],k+1,0),F,np.broadcast_to(col,V.shape)
def eyeM(m,f,o,d,w,h,sl,cut,dp,D,iris,ic,hl=.16,lid=None,fr=.35):
  """もとの 目の 形（つやの ある 濃い 目玉に 明るい 光）を なめらかに。頭の 丸みに そわせる"""
  p=hit(f,A(*o),nrm(A(*d)));n=nrm(normal(f,p)*.7+nrm(A(*d))*.2+A(0,0,fr));bx=nrm(np.cross((0,1,0),n));by=np.cross(n,bx);R=np.stack([bx,by,n],1);dp=min(w,h)*dp
  top=lambda u:1-cut*np.clip((1-u)/2,0,1)
  def at(u,v,l=0):q=min(1,math.hypot(u,v/(top(u) if v>0 else 1)));return hit(f,p+bx*u*w+by*(v+sl*u)*h-n*.06,n,.14,280)+n*(dp*math.sqrt(1-q*q)+.0010+l)
  def pt(u0,v0,a,b,RR,K,col,l,full):
    V=[];C=[];F=[]
    for q in RR:
      for g in np.arange(K)*2*np.pi/K:
        u,v=q*math.cos(g),q*math.sin(g);U=u0+u*a;Q=v0+v*b;Q=Q*top(U) if Q>0 and full else Q;V.append(at(U,Q,l));C.append(col(u,v,q))
    V=np.array(V)
    for i in range(len(RR)-1):
      for j in range(K):
        k=(j+1)%K;a_,b_,c_,d_=i*K+j,i*K+k,(i+1)*K+j,(i+1)*K+k
        if i:F.append([a_,d_,b_])
        F.append([a_,c_,d_])
    F=np.array(F);fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);N=np.zeros_like(V)+n*1e-9
    for j in range(3):np.add.at(N,F[:,j],fn)
    N[:K]=n;return V,nrm(N),F,np.clip(np.array(C),0,1)
  m.pair('Eye','Eye',pt(0,0,1,1,[0,.25,.5,.7,.85,.95,1],24,lambda u,v,q:mix(D[0],D[1],sst(-.1,-1,v)*.85),0,1))
  u0,v0,a,b=iris;m.pair('Eye','Eye',pt(u0,v0,a,b,[0,.4,.7,.88,1],22,lambda u,v,q:mix(mix(ic[0],ic[1],sst(.2,.9,q)),ic[2],sst(.30,1,q)*sst(.45,-.75,v)*.95),.0016,0))
  k=min(w,h);m.pair('EyeHighlight','EyeLight',ball(at(u0+a*.40,v0+b*.40,.0022),k*hl,W,10,5,(1,1.1,.4),R),ball(at(.60,.42,.0006),k*.08,W,8,4,(1,1.1,.35),R))
  if lid is not None:
    C=[at(u,top(u)*math.sqrt(max(0,1-u*u))*.98,.002) for u in np.linspace(-.93,.95,9)];m.pair('Eye','Dark',horn(C,lid[0],lid[1],lambda t:lid[2],15,7,ref=tuple(n)))
  return at
def mk(name,nodes,eyes,mats):
  m=Model(name,'tools/make_gods.py')
  for k,v in mats.items():m.mat(k,**v)
  for n,p,o in nodes:m.node(n,p,o)
  par,e,pk,pc=eyes
  for s,x in(('.L',-1),('.R',1)):m.node('Eye'+s,par,(x*e[0],e[1],e[2]),painK=pk,painCol=pc);m.node('EyeHighlight'+s,par,(x*e[0],e[1]+.02,e[2]+.02))
  return m
E_=lambda c,r,n,col,h=.013:surf(ell(c,r),A(*c)-A(*r)*1.18,A(*c)+A(*r)*1.18,h,n,col if callable(col) else (lambda V,N:np.broadcast_to(col,V.shape)))
MATS=dict(Skin=dict(rough=.55),Belly=dict(rough=.6),Dark=dict(rough=.35),Eye=dict(rough=.16),EyeLight=dict(rough=.3,em=(.8,.8,.8)),Gold=dict(rough=.28,metal=.35),Crystal=dict(rough=.12),Feather=dict(rough=.42))
def uppy():
  DK,GR,LG,LM,CRM=hx('#0f5c33'),hx('#1f8a4a'),hx('#4bbf63'),hx('#c4e477'),hx('#f2f7d2');M0,M1,M2=hx('#23a37a'),hx('#7fe3b4'),hx('#dcfff0');G0,G1,G2=hx('#b87a18'),hx('#f3bd3c'),hx('#ffeaa0');PK,PK2=hx('#f59ab8'),hx('#ffd9e4');TL=hx('#0e5548')
  m=mk('093-uppy',[('Body',None,(0,0,0)),('Head',None,(0,.59,.055)),('Crown',None,(0,.864,-.01)),('Wing.L',None,(-.177,.49,-.108)),('Wing.R',None,(.177,.49,-.108)),('SeedTail',None,(0,.319,-.195))],('Head',(.115,.70,.30),.62,0x0a2a18),MATS)
  bf=join([ell((0,.440,-.005),(.275,.295,.238)),ell((0,.60,.02),(.215,.17,.19))],.06);sk=lambda V,N:np.array([mix(mix(DK,GR,sst(.12,.55,v[1])),LG,sst(.25,.95,n[1]*.45+n[2]*.65)*.55) for v,n in zip(V,N)])
  m.put('Body','Skin',surf(bf,(-.33,.10,-.29),(.33,.80,.29),.017,1100,sk))
  by=lambda c0,c1:(lambda V,N:np.array([mix(c0,c1,sst(.22,.55,v[1])) for v in V]))
  # おなか：葉の 形の 前かけ（ふちが 葉さき）＋ まん中の 白い 毛
  lf=lambda R,k,n:(lambda p:np.hypot(p[...,0],(p[...,1]-.392)*1.06)-R*(1+k*np.abs(np.cos(np.arctan2(p[...,1]-.392,p[...,0])*n*.5+math.pi/2))))
  m.put('Body','Belly',patch(lambda p:smax(smax(bf(p)-.014,lf(.196,.09,14)(p),.006),-p[...,2]+.02,.004),(-.25,.15,.0),(.25,.63,.30),.0098,1200,by(hx('#a9d65c'),hx('#d9ee9a'))),patch(lambda p:smax(smax(bf(p)-.024,lf(.128,.05,10)(p),.008),-p[...,2]+.02,.004),(-.17,.23,.0),(.17,.55,.31),.0088,640,by(hx('#e4edc0'),hx('#fffdf0'))))
  # 足：指の 分かれた 葉っぱ色の 足
  ft=join([ell((.130,.140,.080),(.108,.068,.118)),ell((.072,.120,.180),(.042,.046,.058)),ell((.132,.122,.200),(.044,.048,.060)),ell((.190,.120,.172),(.042,.046,.056))],.020);m.both('Body','Dark',surf(ft,(.0,.05,-.07),(.27,.23,.29),.0125,360,lambda V,N:np.array([mix(TL*.75,hx('#14705a'),sst(-.2,1,n[1])) for n in N])))
  # わきの ミントの 結晶
  for b,d,L,w in(((.235,.36,.095),(.45,.95,.25),.150,.030),((.250,.31,.060),(.75,.80,.15),.100,.022)):m.both('Body','Crystal',crystal(b,d,L,w,M0,M2,6,.4,.7,c2=M1))
  # 首まわりの 小さな 葉
  for i,q in enumerate(np.linspace(-1.55,1.55,11)):
    p=hit(bf,(0,.575,.0),(math.sin(q),.0,math.cos(q)),.6,900);n=normal(bf,p);d=A(math.sin(q)*.35,-1,math.cos(q)*.42)
    for z in feather(p-n*.006+A(0,.018,0),d,.092,.036,n,(DK,GR if i%2 else LG,LM,LM),bend=n*.18,n=6,leaf=1,th=.12):m.put('Body','Feather',z)
  hf=join([ell((0,.705,.090),(.272,.215,.215)),ell((0,.640,.150),(.170,.120,.150))],.05);hs=lambda V,N:np.array([mix(mix(hx('#9fcb50'),LM,sst(.52,.74,v[1])),hx('#e9f6b4'),sst(.2,1,n[2]*.6+n[1]*.5)*.6) for v,n in zip(V,N)])
  m.put('Head','Skin',surf(hf,(-.33,.44,-.17),(.33,.97,.36),.0155,1000,hs))
  eyeM(m,hf,(0,.690,.09),(.435,.03,.90),.070,.104,0,0,.40,(hx('#07301f'),hx('#1c7a50')),(-.17,.0,.47,.70),(hx('#fbf3cf'),hx('#efe0a6'),hx('#6fc56a')),.15)
  c=hit(hf,(0,.68,.09),(0,-.27,1));m.put('Head','Dark',ball(c,1,TL,14,8,(.034,.020,.016)))
  q=np.linspace(-1,1,9);m.put('Head','Dark',tube([hit(hf,(0,.66,.09),(x*.15,-.42-.05*(1-x*x)*1.0,1))+A(0,0,.001) for x in q],.0052*np.cos(q*1.2)+.0008,TL,5))
  ch=lambda r,cl,l:dot(hf,(0,.665,.09),(.80,-.13,.72),r,cl,14,l,.62);m.both('Head','Belly',ch(.047,hx('#f58fb0'),.0035))
  # 頭の 葉：もとと 同じ 向き。葉脈つき
  for b,t,w,c in(((.165,.800,.02),(.335,1.105,.035),.062,(DK,GR,LG,M1)),((.060,.880,-.03),(.265,1.175,-.085),.060,(hx('#8fc24a'),LM,CRM,CRM)),((.205,.775,.0),(.335,.945,-.02),.036,(DK,LG,LM,LM))):
    d=A(*t)-A(*b)
    for z in feather(b,d,np.linalg.norm(d),w,(.0,.25,1),c,bend=(.05,-.05,.0),n=9,leaf=1,rib=G1 if w>.05 else None,saw=.06):m.both('Head','Feather',z)
  # 新芽（もとの まん中の 芽と ミントの 葉）
  m.put('Crown','Dark',tube(spline([(0,.875,.0),(.012,.965,.010),(.040,1.050,.012),(.050,1.095,.010)],10),np.linspace(.030,.014,10),np.array([mix(TL,hx('#1fa07a'),x) for x in np.linspace(0,1,10)]),8));m.put('Crown','Crystal',crystal((.048,1.075,.012),(.18,1,.05),.115,.030,M0,M2,6,.42,1,c2=M1))
  for b,d,L,w,c in(((.035,1.020,.0),(1,.45,-.05),.235,.068,(M0,M1,M2,M2)),((.030,1.000,.010),(-1,.55,.05),.120,.040,(M0,M1,M2,M2))):
    for z in feather(b,d,L,w,(-.25,.55,.8),c,bend=(0,.10,0),n=9,leaf=1,rib=G1):m.put('Crown','Feather',z)
  # 花：花びら 5枚＋金の しべ
  fc=A(.160,.898,.232);fn=nrm(A(.34,.44,.83));x,y,_=basis(fn)
  for i in range(5):
    a=i*2*np.pi/5+.30;d=x*math.cos(a)+y*math.sin(a)
    for z in feather(fc+d*.012,d,.100,.050,fn,(hx('#e0588a'),PK,mix(PK,PK2,.6),PK2),bend=fn*.16,n=8,leaf=2,th=.08):m.put('Head','Feather',z)
  Rr=np.stack([x,y,fn],1);m.put('Head','Gold',ball(fc+fn*.010,.026,lambda V,N:np.array([mix(G0,G2,sst(-.02,.02,v[1])) for v in V]),12,7,(1,1,.75),Rr))
  for i in range(7):a=i*2*np.pi/7;m.put('Head','Gold',ball(fc+fn*.022+(x*math.cos(a)+y*math.sin(a))*.026,.0075,G2,6,4))
  # 葉の つばさ：もとと 同じ 向きに、葉の 羽を 3段
  S=(.177,.49,-.108);tips=((.470,.375,-.060),(.470,.275,-.165),(.455,.160,-.245),(.410,.045,-.300),(.330,-.060,-.330),(.215,-.130,-.280));cs=((M0,M1,M2,M2),(DK,GR,LG,M1),(GR,LG,LM,CRM),(hx('#7fb544'),LM,CRM,CRM),(DK,GR,LG,LM),(TL,GR,LG,LM))
  fan(m,'Wing',S,tips,cs,.074,((1,1,0,0),(.64,.80,.014,.5),(.38,.62,.026,0)),rib=G1,leaf=1,saw=.05,arch=.16)
  m.pair('Wing','Skin',ball(A(*S)+A(.012,.0,.004),1,GR,12,8,(.040,.046,.040)));m.pair('Wing','Gold',ball(A(*S)+A(.040,.022,.012),.016,G1,8,5))
  # しっぽ：葉の たばに 金の どんぐり
  for d,L,w,c in(((0,-.10,-1),.300,.070,(TL,GR,LG,LM)),((.55,.0,-1),.270,.060,(DK,GR,LG,LM)),((-.55,.0,-1),.230,.056,(DK,GR,LG,LM)),((.95,-.15,-.8),.190,.046,(TL,DK,GR,LG)),((-.95,-.15,-.8),.170,.044,(TL,DK,GR,LG))):
    for z in feather((d[0]*.03,.300,-.195),d,L,w,(0,1,-.15),c,bend=(0,.22,0),n=8,leaf=1,rib=None):m.put('SeedTail','Feather',z)
  ac=lambda V,N:np.array([mix(G0,G2,sst(.36,.48,v[1])) for v in V]);m.put('SeedTail','Gold',surf(join([ell((0,.405,-.285),(.050,.066,.050)),chain([[0,.455,-.285,.020],[0,.490,-.285,.005]],4)],.02),(-.08,.31,-.36),(.08,.51,-.21),.0095,240,ac));m.put('SeedTail','Dark',surf(lambda p:smax(ell((0,.375,-.282),(.060,.045,.060))(p),p[...,1]-.385,.006),(-.08,.31,-.36),(.08,.42,-.20),.0095,160,lambda V,N:np.broadcast_to(hx('#6b4a1e'),V.shape)))
  m.write(OUT+'/093-uppy.glb')
def minezou():
  B0,B1,B2,WH=hx('#2f66b8'),hx('#6fb0ec'),hx('#bfe2ff'),hx('#f6fbff');NV,ND=hx('#1d3f7c'),hx('#0b1f47');G0,G1,G2=hx('#b87a18'),hx('#f3bd3c'),hx('#fff0b0');LV=hx('#b9a0ff');MN=hx('#4fe0c0')
  m=mk('094-minezou',[('Body',None,(0,0,0)),('DorsalCrest',None,(0,.55,-.146)),('Head',None,(0,.685,.07)),('Wing.L',None,(-.209,.55,-.089)),('Wing.R',None,(.209,.55,-.089)),('Tail',None,(0,.36,-.211))],('Head',(.14,.862,.26),.95,0x081634),dict(MATS,Skin=dict(rough=.42),Feather=dict(rough=.30)))
  bf=join([ell((0,.560,.0),(.232,.205,.188)),ell((0,.400,-.015),(.205,.190,.180)),chain([[0,.27,-.03,.130],[0,.165,-.055,.045]],5),ell((0,.700,.035),(.150,.10,.130))],.06)
  sk=lambda V,N:np.array([mix(mix(B0,B1,sst(.12,.50,v[1])),B2,sst(.0,.95,n[2]*.7+n[1]*.35)*.75) for v,n in zip(V,N)]);m.put('Body','Skin',surf(bf,(-.28,.08,-.25),(.28,.83,.24),.0165,1200,sk))
  # 胸の 段（もとと 同じ 7段）
  for i in range(7):
    y=.688-i*.058;wd=.86-.05*abs(i-2);G=np.zeros((5,13,3));K=np.zeros((5,13,3))
    for j,q in enumerate(np.linspace(-wd,wd,13)):
      e=(1-(abs(q)/wd)**4);d=A(math.sin(q),0,math.cos(q))
      for a,(u,h) in enumerate(((.5,-.02),(.42,.020),(0,.026),(-.40,.014),(-.5,-.02))):p=hit(bf,(0,y+u*.064*(.5+.5*e),-.0),d,.5,1000);G[a,j]=p+d*h*(e*.85+.15 if h>0 else 1);K[a,j]=mix(WH,hx('#a9cdee'),(.5-u)*.8)
    V,N,F,C=sheet(G,K);N=N*np.sign((N*A(0,0,1)).sum());fw=(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])*N[F].mean(1)).sum(1)<0;F=F.copy();F[fw]=F[fw][:,::-1];m.put('Body','Belly',(V,N,F,C))
  # 首もとの 羽の えり
  for i,q in enumerate(np.linspace(-2.9,2.9,17)):
    if abs(q)<.62:continue
    p=hit(bf,(0,.705,.0),(math.sin(q),0,math.cos(q)),.6,900);n=normal(bf,p)
    for z in feather(p-n*.006,A(math.sin(q)*.6,-1,math.cos(q)*.6),.120,.038,n,(B0,B1,B2,WH) if i%2 else (B1,B2,WH,WH),bend=n*.10,n=6):m.put('Body','Feather',z)
  # 足：たたんだ 鳥の 足（もとの 金の つめの 場所）
  m.both('Body','Skin',surf(join([ell((.170,.330,.030),(.075,.090,.085)),chain([[.200,.30,.055,.045],[.228,.255,.085,.026]],4)],.03),(.06,.20,-.08),(.29,.45,.15),.0135,230,sk))
  for dx,dz in((-.030,.030),(.006,.046),(.040,.024)):m.both('Body','Gold',horn([(.226+dx*.35,.262,.082+dz*.35),(.230+dx,.236,.092+dz*1.5),(.230+dx*1.2,.190,.092+dz*1.7)],.0150,.002,ramp(G0,G1,G2),9,7))
  m.both('Body','Gold',horn([(.222,.268,.070),(.226,.246,.040),(.226,.212,.036)],.0120,.002,ramp(G0,G1,G2),7,6))
  hf=join([ell((0,.838,.085),(.192,.128,.165)),ell((0,.795,.170),(.120,.082,.110))],.05);hs=lambda V,N:np.array([mix(mix(B0,B1,sst(.70,.82,v[1])),B2,sst(.0,.95,n[2]*.55+n[1]*.55)*.75) for v,n in zip(V,N)]);m.put('Head','Skin',surf(hf,(-.24,.66,-.12),(.24,1.02,.33),.0145,900,hs))
  # くちばしの ような 鼻先：上と 下に 分ける
  bk=join([ell((0,.812,.240),(.118,.060,.095)),chain([[0,.808,.30,.056],[0,.796,.38,.040],[0,.776,.430,.020]],7)],.03);bc=lambda V,N:np.array([mix(hx('#b9d4ee'),WH,sst(-.5,.5,n[1])) for n in N]);m.put('Head','Belly',surf(lambda p:smax(bk(p),-(p[...,1]-.775+.10*np.clip(p[...,2]-.33,0,1)),.008),(-.16,.72,.12),(.16,.90,.47),.0110,420,bc))
  lw=join([ell((0,.768,.235),(.100,.036,.090)),chain([[0,.765,.30,.034],[0,.760,.375,.018]],5)],.02);m.put('Head','Belly',surf(lw,(-.14,.71,.12),(.14,.82,.42),.0110,260,lambda V,N:np.array([mix(hx('#8fb4dc'),hx('#dcebfb'),sst(-.6,.6,n[1])) for n in N])))
  m.both('Head','Dark',ball(hit(bk,(0,.80,.36),(.55,.62,.45),.3),.0075,ND,7,5,(1,.8,1.4)))
  eyeM(m,hf,(0,.855,.085),(.66,.06,.75),.078,.050,.34,.55,.46,(ND,hx('#2a62b4')),(-.24,-.12,.31,.50),(hx('#d8f8ff'),hx('#5fd0ff'),hx('#1f86e8')),.15)
  # まゆの 羽・ほおの ひれ
  for b,t,w,c in(((.050,.872,.262),(.262,.985,.120),.030,(NV,B0,B1,B2)),((.150,.800,.170),(.292,.930,.020),.040,(NV,B0,B1,WH)),((.160,.780,.130),(.285,.850,-.030),.034,(NV,B0,B1,WH))):
    d=A(*t)-A(*b)
    for z in feather(b,d,np.linalg.norm(d),w,(.45,.35,.8),c,bend=(0,.06,-.05),n=8,th=.16):m.both('Head','Feather',z)
  # 冠：もとの 金の 角を 3本の 冠に
  for x,L,w,l in((0,.225,.056,0),):m.put('Head','Gold',crystal((0,.925,.095),(0,1,-.06),L,w,G0,G2,6,.55,.9,tw=.5,c2=G1))
  for x,L,w in((.068,.120,.028),):m.both('Head','Gold',crystal((x,.925-.10*x,.090-.15*x),(x*3.2,1,-.10),L,w,G0,G2,6,.5,.9,tw=.5,c2=G1))
  m.put('Head','Crystal',ball(hit(hf,(0,.85,.085),(0,.62,1)),1,lambda V,N:np.array([mix(hx('#1f9c92'),hx('#c8fff0'),sst(-.3,.9,n[1])) for n in N]),12,7,(.020,.026,.012)))
  # 虹の つばさ
  S=(.209,.55,-.089);tips=((.460,.700,-.090),(.545,.625,-.180),(.590,.520,-.270),(.610,.400,-.350),(.600,.265,-.430),(.555,.125,-.490),(.440,.000,-.480));hu=('#ff7f96','#ffb066','#ffe07a','#86e0a0','#6fc6f5','#8f86f5','#e58bdc')
  cs=tuple((hx(h)*.80,hx(h),mix(hx(h),W,.42),mix(hx(h),W,.85)) for h in hu);fan(m,'Wing',S,tips,cs,.074,((1,1,0,0),(.66,.86,.016,.5),(.42,.70,.030,0),(.24,.55,.042,.5)),rib=W,saw=.12,arch=.12)
  m.pair('Wing','Skin',surf(chain([[.150,.55,-.05,.075],[.225,.565,-.085,.055],[.285,.610,-.110,.028]],6),(.05,.45,-.18),(.34,.68,.04),.0135,200,sk));m.pair('Wing','Gold',crystal((.232,.560,-.045),(.35,.55,.55),.060,.018,G0,G2,6,.5,1,c2=G1))
  # 背中の かざり：金の 輪・宝石・光の 羽
  a=np.linspace(-2.25,2.25,25);m.put('DorsalCrest','Gold',tube([(math.sin(q)*.205,.600+math.cos(q)*.235,-.205-.03*math.cos(q)) for q in a],.0135*np.cos(a*.62)+.004,np.array([mix(G1,G2,.5+.5*math.cos(q*2)) for q in a]),8))
  m.put('DorsalCrest','Crystal',crystal((0,.440,-.205),(0,1,-.12),.170,.046,hx('#1f9c92'),hx('#d8fff4'),6,.5,.7,c2=MN));m.put('DorsalCrest','Gold',tube([(math.cos(q)*.058,.520+math.sin(q)*.078,-.225) for q in np.linspace(0,2*np.pi,21)],.0085,G1,6,cap=False))
  for x,t,w,c in((0,(0,.985,-.300),.050,(hx('#7d5fe0'),LV,hx('#efe6ff'),W)),(.045,(.135,.950,-.300),.044,(hx('#7d5fe0'),LV,hx('#efe6ff'),W)),(.085,(.240,.850,-.290),.040,(hx('#5c93ea'),hx('#a8d0ff'),W,W)),(.105,(.300,.720,-.270),.036,(hx('#e8923c'),hx('#ffc98a'),W,W))):
    b=A(x,.560,-.185);d=A(*t)-b;Z=feather(b,d,np.linalg.norm(d),w,(0,.2,-1),c,bend=(0,.0,-.10),n=9,rib=W)
    for z in Z:(m.put if x==0 else m.both)('DorsalCrest','Feather',z)
  for b,p,t in(((.075,.450,-.185),(.170,.500,-.290),(.225,.640,-.330)),((.090,.390,-.170),(.200,.400,-.270),(.285,.500,-.300))):m.both('DorsalCrest','Crystal',horn([b,p,t],.026,.002,ramp(hx('#9fc4ee'),WH,W),12,7))
  tf=[[0,.370,-.130,.125],[.030,.290,-.330,.092],[.130,.215,-.520,.064],[.270,.185,-.660,.038],[.385,.215,-.725,.012]];m.put('Tail','Skin',surf(chain(tf,14),(-.15,.10,-.76),(.43,.52,-.0),.0165,420,lambda V,N:np.array([mix(mix(B0,NV,sst(-.4,-.72,v[2])*.6),B1,sst(.0,1,n[1])*.75) for v,n in zip(V,N)])))
  for q,L in((2.6,.150),(5.0,.135),(7.4,.110),(9.6,.080)):
    P=spline(tf,14);i=int(q);p=P[i];m.put('Tail','Crystal',horn([p[:3]+A(0,p[3]*.75,0),p[:3]+A(0,p[3]+L*.6,-.02),p[:3]+A(0,p[3]+L,-.075)],.030*L/.15+.004,.002,ramp(hx('#9fc4ee'),WH,W),10,7))
  e=A(.375,.212,-.720)
  for d,L,i in(((.9,.35,-.55),.150,4),((.75,.85,-.50),.135,5),((1,-.10,-.35),.120,3)):
    for z in feather(e-nrm(A(*d))*.02,d,L,.034,(-.4,.3,.8),cs[i],n=7):m.put('Tail','Feather',z)
  m.write(OUT+'/094-minezou.glb')
def jashin():
  ND,NV,IN,VI,VL=hx('#0a0c18'),hx('#161931'),hx('#282d54'),hx('#443b70'),hx('#7e72ae');SV0,SV,W1=hx('#7f8fb4'),hx('#cfd8ea'),hx('#f4f7ff');G0,G1,G2=hx('#a86c18'),hx('#eab548'),hx('#ffeaa8');PK0,PK,PK1=hx('#b03ad0'),hx('#ee86f4'),hx('#ffd8ff');CY0,CY,CY1=hx('#2f9fc4'),hx('#8fe6f4'),hx('#e8feff');BK=hx('#07070f')
  m=mk('094-minezou-jashin',[('Body',None,(0,0,0)),('Arm.L',None,(-.199,.771,.017)),('Arm.R',None,(.199,.771,.017)),('Head',None,(0,.89,.084)),('Wing.L',None,(-.224,.67,-.13)),('LowerWing.L',None,(-.193,.492,-.194)),('Wing.R',None,(.224,.67,-.13)),('LowerWing.R',None,(.193,.492,-.194)),('Spine',None,(0,.64,-.21)),('Tail',None,(0,.36,-.16))],('Head',(.155,1.005,.29),.95,0x9fe8ff),
    dict(MATS,Skin=dict(rough=.42),Feather=dict(rough=.34),Bone=dict(rough=.34),GlowP=dict(rough=.25,em=(.30,.03,.34)),GlowC=dict(rough=.14,em=(.03,.20,.27))))
  bf=join([ell((0,.680,-.035),(.272,.205,.200)),ell((0,.490,-.045),(.232,.190,.185)),chain([[0,.36,-.06,.150],[0,.255,-.075,.050]],5),ell((0,.860,.030),(.170,.12,.145))],.06)
  sk=lambda V,N:np.array([mix(mix(ND,NV,sst(.20,.62,v[1])),IN,sst(.05,1,n[2]*.55+n[1]*.55)*.80) for v,n in zip(V,N)]);m.put('Body','Skin',surf(bf,(-.33,.17,-.28),(.33,1.02,.23),.0175,1200,sk))
  # 胸の 段：銀と 紫が かわりばんこ（もとと 同じ）
  for i in range(8):
    y=.795-i*.062;wd=.92-.035*abs(i-3);G=np.zeros((5,13,3));K=np.zeros((5,13,3));c1,c0=((W1,SV0) if i%2==0 else (hx('#5a4f8c'),hx('#262048')))
    for j,q in enumerate(np.linspace(-wd,wd,13)):
      e=(1-(abs(q)/wd)**4);d=A(math.sin(q),0,math.cos(q))
      for a,(u,h) in enumerate(((.5,-.02),(.42,.022),(0,.030),(-.40,.016),(-.5,-.02))):p=hit(bf,(0,y+u*.066*(.5+.5*e),-.02),d,.5,1000);G[a,j]=p+d*h*(e*.85+.15 if h>0 else 1);K[a,j]=mix(c1,c0,(.5-u)*.85)
    V,N,F,C=sheet(G,K);N=N*np.sign((N*A(0,0,1)).sum());fw=(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])*N[F].mean(1)).sum(1)<0;F=F.copy();F[fw]=F[fw][:,::-1];m.put('Body','Bone' if i%2==0 else 'Belly',(V,N,F,C))
  # 首もとの 黒い 羽の えり
  for i,q in enumerate(np.linspace(-2.9,2.9,17)):
    if abs(q)<.66:continue
    p=hit(bf,(0,.865,.0),(math.sin(q),0,math.cos(q)),.6,900);n=normal(bf,p)
    for z in feather(p-n*.006,A(math.sin(q)*.6,-1,math.cos(q)*.6),.150,.046,n,(ND,NV,VI,VL) if i%2 else (NV,IN,VI,VL),bend=n*.12,n=6):m.put('Body','Feather',z)
  # 胸の 水色の 結晶と、それを つかむ 紫の つの
  z0=hit(bf,(0,.66,-.02),(0,0,1),.6)[2]
  m.put('Body','GlowC',crystal((0,.572,z0+.020),(.05,1,.03),.215,.054,CY0,CY1,6,.50,.75,c2=CY))
  for a,L in((-.42,.100),(.36,.110)):m.put('Body','GlowC',crystal((.030*np.sign(a),.592,z0+.018),(a,1,.03),L,.024,CY0,CY1,6,.5,.8,c2=CY))
  for y0,y1,y2,r in((.735,.690,.640,.019),(.500,.535,.585,.022)):
    P=[hit(bf,(0,y,-.02),(math.sin(q),0,math.cos(q)),.6,900)+A(math.sin(q),0,math.cos(q))*l for y,q,l in((y0,.95,.004),(y1,.62,.050),(y2,.34,.066))];m.both('Body','Belly',horn(P,r,.002,ramp(hx('#3a2a78'),hx('#7c52b4'),hx('#c69af0')),12,8))
  # うで
  ac=[[.185,.775,.005,.080],[.300,.715,.020,.086],[.395,.580,.055,.064],[.440,.505,.105,.062],[.462,.445,.155,.046]]
  af=join([chain(ac,14),ell((.255,.755,.010),(.090,.085,.088))],.04);acol=lambda V,N:np.array([mix(mix(NV,VI,sst(.80,.45,v[1])*.55+.15),VL,sst(.0,1,n[1]*.6+n[2]*.5)*.38) for v,n in zip(V,N)]);m.pair('Arm','Skin',surf(af,(.08,.36,-.12),(.56,.88,.24),.0150,420,acol))
  for i,(dx,dz) in enumerate(((-.040,.016),(-.014,.034),(.018,.032),(.044,.010))):
    b=A(.462+dx*.8,.440,.160+dz*.7);m.pair('Arm','Bone',horn([b,b+A(dx*.6,-.052,.036+dz*.3),b+A(dx*.5,-.130,.022+dz*.2)],.0225,.002,ramp(SV0,SV,W1),10,8))
  for y,k,L in((.735,5,.150),(.640,5,.140),(.550,4,.120)):
    cx=A(np.interp(-y,[-.775,-.715,-.58,-.505],[.185,.300,.395,.440]),y,np.interp(-y,[-.775,-.715,-.58,-.505],[.005,.020,.055,.105]));ax_=nrm(A(.52,-.80,.28))
    for i in range(k):
      a=-1.25+2.5*i/(k-1);d=nrm(A(math.cos(a)*.86,math.cos(a)*.45,math.sin(a)));d=nrm(d-ax_*(d@ax_));q=hit(af,cx,d,.25,700);n=normal(af,q)
      for z in feather(q-n*.007-ax_*.02,ax_+n*.16,L,.046,n,(IN,mix(IN,VI,.7),VI,VL) if i%2 else (mix(IN,VI,.5),VI,mix(VI,VL,.4),VL),bend=n*.10,n=6,th=.12):m.pair('Arm','Feather',z)
  for b,d,L,w in(((.375,.640,.0),(.45,.10,-.85),.150,.036),((.405,.580,.030),(.55,-.22,-.80),.125,.032),((.430,.525,.070),(.62,-.45,-.65),.095,.028)):
    for z in feather(b,d,L,w,(.8,.5,.3),(ND,NV,VI,VL),bend=(0,.05,0),n=7):m.pair('Arm','Feather',z)
  for b,d,L,w in(((.245,.795,.040),(.30,1,.06),.140,.050),((.318,.775,.045),(.85,.80,.10),.085,.028)):m.pair('Arm','Gold',crystal(b,d,L,w,G0,G2,6,.5,.9,tw=.4,c2=G1))
  # 頭
  hf=join([ell((0,1.005,.115),(.245,.178,.200)),ell((0,.945,.205),(.160,.105,.130))],.05);hs=lambda V,N:np.array([mix(mix(ND,NV,sst(.84,1.02,v[1])),IN,sst(.05,1,n[2]*.5+n[1]*.6)*.85) for v,n in zip(V,N)]);m.put('Head','Skin',surf(hf,(-.30,.78,-.13),(.30,1.23,.38),.0165,950,hs))
  bk=join([ell((0,.962,.290),(.134,.068,.112)),ell((0,.962,.350),(.098,.056,.090)),chain([[0,.966,.36,.056],[0,.952,.420,.044],[0,.928,.466,.024],[0,.905,.484,.007]],9)],.030);bc=lambda V,N:np.array([mix(hx('#2b2450'),hx('#6e629e'),sst(-.4,1,n[1])) for n in N]);m.put('Head','Belly',surf(lambda p:smax(bk(p),-(p[...,1]-.912+.12*np.clip(p[...,2]-.38,0,1)),.008),(-.20,.86,.15),(.20,1.06,.51),.0125,460,bc))
  lw=join([ell((0,.902,.280),(.116,.042,.105)),chain([[0,.898,.36,.036],[0,.892,.415,.018]],5)],.022);m.put('Head','Belly',surf(lw,(-.17,.83,.15),(.17,.965,.47),.0125,280,lambda V,N:np.array([mix(hx('#1b1738'),hx('#463c72'),sst(-.6,.7,n[1])) for n in N])))
  m.both('Head','Dark',ball(hit(bk,(0,.945,.40),(.62,.55,.45),.3),.0068,BK,7,5,(.8,.7,1.9)))
  eyeM(m,hf,(0,1.000,.115),(.67,.055,.74),.100,.056,.38,.62,.42,(BK,hx('#3a3c78')),(-.26,-.10,.32,.56),(hx('#c4fbff'),hx('#4fd8f2'),hx('#1787c4')),.15)
  for b,t,w,c,o in(((.060,1.022,.312),(.300,1.150,.140),.036,(hx('#3a3270'),VI,VL,VL),(0,.05,-.05)),((.195,.955,.190),(.385,1.105,.015),.056,(NV,VI,hx('#5e5290'),VL),(0,.05,-.04)),((.200,.915,.150),(.345,.985,-.040),.042,(ND,NV,VI,VL),(0,.04,-.04))):
    d=A(*t)-A(*b)
    for z in feather(b,d,np.linalg.norm(d),w,(.45,.35,.8),c,bend=o,n=8,th=.16):m.both('Head','Feather',z)
  # 銀の つの（内がわに 桃色の 光）
  HP=[(.150,1.120,.060),(.225,1.215,.035),(.272,1.330,-.005),(.262,1.475,-.055)];m.both('Head','Bone',horn(HP,.070,.003,ramp(hx('#8593b6'),SV,W1),20,11,ridge=.05,rn=8,pw=.85))
  C=spline(HP,20)[1:12];o=nrm(A(-.60,.15,.78));r=.070*(1-np.linspace(0,1,20)[1:12])**.85;t=np.linspace(0,1,11);V=[];K=[]
  m.both('Head','GlowP',tube(C+o*(r*.90)[:,None],.0195*np.sin(np.pi*np.clip(t*.92+.06,0,1))**.7+.001,np.array([mix(PK0,PK,x) for x in t]),7))
  m.put('Head','Gold',crystal((0,1.140,.150),(0,1,-.04),.245,.066,G0,G2,6,.55,.9,tw=.5,c2=G1));m.both('Head','Gold',crystal((.076,1.128,.150),(.22,1,-.06),.120,.032,G0,G2,6,.5,.9,tw=.5,c2=G1))
  gp=hit(hf,(0,1.0,.115),(0,.60,1));gn=normal(hf,gp);x,y,_=basis(gn);m.put('Head','GlowP',ball(gp,1,lambda V,N:np.array([mix(PK0,PK,sst(-.4,.7,n[1])) for n in N]),14,8,(.030,.042,.018),np.stack([x,y,gn],1)))
  # 黒い つばさ：大きい 羽＝こん色、上に 紫、つけ根がわに 銀と 水色の 刃。軸が 桃色・水色に 光る
  def wing(nd,S,rows):
    S=A(*S)
    for tips,cs,w,kl,up,rb,sv in rows:
      D=[A(*q) for q in tips];nv=nrm(np.cross(D[-1],D[0]));nv=-nv if nv[2]<0 else nv
      for i,d in enumerate(D):
        L=np.linalg.norm(d);R=rb[i%len(rb)];Z=feather(S+nv*(up+.004*i)+d*.02,d,L*kl,w,nv,cs[i%len(cs)],bend=A(0,1,0)*.12*(.5-i/len(D))-nv*.05,n=10,saw=sv,rw=(2.0 if R in('p','c') else 1),rib=(PK if R=='p' else CY if R=='c' else VL) if R else None)
        if R in('p','c') or (tips is T1 and kl==1 and i in(2,4)):c_='c' if i in(2,4) else R;m.pair(nd,'GlowP' if c_=='p' else 'GlowC',feather(S-nv*(.002-.004*i)+d*.02,d,L*kl*.92,w,-nv,cs[0],bend=A(0,1,0)*.12*(.5-i/len(D))-nv*.05,n=8,rib=PK if c_=='p' else CY,rw=3.2,th=.075)[-1])  # うしろから 見える 光の すじ
        for k,z in enumerate(Z):m.pair(nd,{'p':'GlowP','c':'GlowC'}.get(R,'Feather') if R and k==len(Z)-1 else 'Feather',z)
  T1=((.400,.800,-.250),(.590,.745,-.330),(.750,.630,-.420),(.850,.480,-.500),(.850,.310,-.570),(.770,.150,-.610),(.620,.010,-.600));mid=lambda T:[tuple((A(*a)+A(*b))/2) for a,b in zip(T,T[1:])]
  c1=((ND,NV,hx('#1f2346'),hx('#8a90c0')),(ND,hx('#1c1f40'),IN,VL));c2=((NV,hx('#332c5e'),VI,VL),(NV,IN,hx('#424a84'),hx('#a8b4e4')));c3=((SV0,SV,W1,CY1),(hx('#4a5a90'),hx('#8fa4d0'),SV,CY1),(NV,VI,VL,PK1))
  wing('Wing',(.224,.67,-.13),((T1,c1,.088,1,0,(0,'p',0),.12),(mid(T1),c2,.072,.72,.018,('v','p','v','c'),.10),(T1[:6],c3,.050,.50,.034,('c',0,0),.06),(mid(T1),c1,.046,.27,.048,(0,),0)))
  m.pair('Wing','Skin',surf(chain([[.150,.67,-.09,.080],[.235,.695,-.125,.062],[.310,.760,-.155,.030]],6),(.04,.56,-.24),(.37,.82,.02),.0150,200,sk))
  T2=((.600,.170,-.360),(.640,.040,-.500),(.560,-.080,-.600),(.400,-.160,-.630));cL=((hx('#1a1740'),hx('#2c2654'),VI,VL),(NV,hx('#382f64'),VI,VL));wing('LowerWing',(.193,.492,-.194),((T2,cL,.078,1,0,(0,'p',0,'p'),.10),(mid(T2),c2,.056,.60,.016,('v',),.06)))
  # 背中：紫の うろこ板に 水色の 結晶が 3つ、下に 桃色
  for y,w,L in((.880,.070,.120),(.770,.080,.140),(.655,.080,.140),(.545,.070,.120)):
    p=hit(bf,(0,y,-.03),(0,0,-1),.6,900)
    for x_,k in((0,1),(.085,.80)):
      q=p if x_==0 else hit(bf,(x_,y-.02,-.03),(.12,0,-1),.6,900);n=normal(bf,q)
      for z in feather(q-n*.010+A(0,.045,0),n*.42+A(x_*2.2,-1,0),L*k*1.15,w*k*.72,n,(NV,hx('#332c5e'),VI,VL),n=7,th=.20):(m.put if x_==0 else m.both)('Spine','Feather',z)
  def cz(x_,y,L,w,mt,c,b=0):
    p=hit(bf,(x_,y,-.03),(x_*1.2,0,-1),.6,900);k=crystal(p+A(0,0,.012),(x_*2.4,.62,-1),L,w,c[0],c[2],6,.45,.85,c2=c[1]);(m.put if x_==0 else m.both)('Spine',mt,k)
  cz(0,.850,.200,.048,'GlowC',(CY0,CY,CY1));cz(.105,.745,.180,.042,'GlowC',(CY0,CY,CY1));cz(0,.590,.210,.050,'GlowP',(PK0,PK,PK1))
  # しっぽ：桃色の すじと 羽の 先
  tf=[[0,.375,-.120,.135],[.015,.255,-.330,.108],[.110,.200,-.540,.078],[.265,.235,-.725,.046],[.385,.355,-.805,.016]];tc=chain(tf,16);m.put('Tail','Skin',surf(tc,(-.16,.09,-.87),(.43,.53,.03),.0175,440,lambda V,N:np.array([mix(mix(ND,NV,sst(-.1,-.6,v[2])),VI,sst(-.1,1,n[1])*.70) for v,n in zip(V,N)])))
  P=spline(tf,30)[5:27];t=np.linspace(0,1,22);T_=nrm(np.gradient(P[:,:3],axis=0));u=np.broadcast_to(A(0,1,0),T_.shape);u=nrm(u-T_*(u*T_).sum(1)[:,None]);m.put('Tail','GlowP',tube(P[:,:3]+u*(P[:,3]*.985)[:,None],.0125*np.sin(np.pi*(t*.94+.03))**.6+.001,np.array([mix(PK0,PK,sst(0,.5,x)) for x in t]),6))
  for q,L in((5,.105),(9,.100),(13,.085),(17,.065)):
    p=P[min(q,21)];ti=T_[min(q,21)];sd=nrm(np.cross(ti,(0,1,0)))
    for s_ in(-1,1):
      for z in feather(p[:3]+sd*s_*p[3]*.75+A(0,p[3]*.45,0),ti*1.1+sd*s_*.7+A(0,.35,0),L,.028,A(0,1,0)+sd*s_*.6,(NV,VI,hx('#5e5290'),VL),n=6,th=.18):m.put('Tail','Feather',z)
  e=A(.375,.340,-.800)
  for d,L,w,c in(((.35,1,-.18),.190,.040,(PK0,PK,PK1,PK1)),((.95,.75,-.30),.170,.038,(NV,VI,VL,PK1)),((-.25,.85,-.75),.150,.036,(NV,VI,VL,PK1)),((.45,.45,-1),.130,.034,(ND,IN,VI,VL))):
    for z in feather(e-nrm(A(*d))*.02,d,L,w,(-.4,.3,.8),c,n=7):m.put('Tail','GlowP' if c[1] is PK else 'Feather',z)
  m.write(OUT+'/094-minezou-jashin.glb')
def sazanami():
  N0,N1,B1,B2,WH=hx('#0b2f78'),hx('#1b56b4'),hx('#1f7fbe'),hx('#4fb2de'),hx('#f4fbff');AQ0,AQ1,AQ2=hx('#2fb4cf'),hx('#8fe9f2'),hx('#eaffff');PV=hx('#8fa8ff');ND=hx('#061838')
  m=mk('095-sazanami',[('Body',None,(0,0,0)),('Fin.L',None,(-.204,.557,-.054)),('Pectoral.L',None,(-.258,.447,.083)),('Fin.R',None,(.204,.557,-.054)),('Pectoral.R',None,(.258,.447,.083)),('Tail',None,(0,.489,-.459)),('Foam',None,(0,.743,-.183))],('Body',(.225,.465,.43),.55,0x9fe8ff),dict(MATS,Skin=dict(rough=.28),Belly=dict(rough=.45),Feather=dict(rough=.22),Foam=dict(rough=.08,em=(.10,.28,.34))))
  bf=join([ell((0,.478,.060),(.352,.212,.470)),ell((0,.455,.260),(.300,.165,.270)),chain([[0,.485,-.30,.165],[0,.490,-.46,.110],[0,.490,-.56,.085]],5)],.08)
  sk=lambda V,N:np.array([mix(mix(N0,N1,sst(.28,.50,v[1])),hx('#3f7fd6'),sst(.1,1,n[1]*.6+n[2]*.4)*.5) for v,n in zip(V,N)]);lo,hi=(-.42,.20,-.68),(.42,.76,.60);m.put('Body','Skin',surf(bf,lo,hi,.021,1300,sk))
  # 背中：波の 形の さかい目で 明るい 青
  an=lambda p:np.arctan2(p[...,0],p[...,2]+.04);wv=lambda p:.528+.016*np.sin(np.abs(an(p))*9.0)+.02*np.clip(-p[...,2]-.2,0,1)
  m.put('Body','Skin',patch(lambda p:smax(bf(p)-.0075,-(p[...,1]-wv(p)+.007),.003),lo,hi,.0135,2000,lambda V,N:np.array([mix(mix(B1,B2,sst(.50,.72,v[1])*.70),hx('#1a66b0'),sst(-.1,-.55,v[2])*.6) for v in V])))
  def edge(yf,qs,off,o=(0,0,.0)):   # 体の まわりを、高さ yf の ところで 一周する 線
    P=[]
    for q in qs:
      d=A(math.sin(q),0,math.cos(q));y=.50
      for _ in range(4):p=hit(lambda x:bf(x)-off,(d[0]*.0,y,.0),d,.9,1500);y=float(yf(p[None])[0])
      P.append(p)
    return P
  q=np.linspace(-np.pi,np.pi,97);E1=edge(wv,q,.0075);m.put('Body','Crystal',tube(E1,.0105,mix(AQ0,AQ1,.75),6,ref=(0,1,0),cap=False))
  # あごから おなか：白＋のびる みぞ
  mo=lambda p:.372+.030*np.clip(.30-p[...,2],0,1)-.05*np.clip(-.05-p[...,2],0,1);m.put('Body','Belly',patch(lambda p:smax(smax(bf(p)-.0095,p[...,1]-mo(p),.006),-(p[...,2]+.34),.03),lo,hi,.0140,1100,lambda V,N:np.array([mix(hx('#b8d8f0'),WH,sst(.24,.36,v[1])) for v in V])))
  gf=lambda p:bf(p)-.0095
  for x in(.0,.055,.110,.165,.215):
    P=[hit(gf,(x*(1-.25*max(0,-z)),.47,z),(x*.8,-1,0),.6,900)+A(0,-.0006,0) for z in np.linspace(.40-x*.55,-.22+x*.3,11)];T_=tube(P,.0066*np.sin(np.linspace(.35,2.9,11))+.0008,hx('#a9cbe6'),4);(m.put if x==0 else m.both)('Body','Belly',T_)
  # 口：ゆるやかに ほほえむ 線
  q=np.linspace(-1.02,1.02,23);m.put('Body','Dark',tube([hit(gf,(0,.381+.030*(abs(x)/1.02)**3,.12),(math.sin(x),0,math.cos(x)),.9,1300) for x in q],.0085*np.cos(q*1.35)**.6+.001,ND,6,ref=(0,1,0)))
  for z in(1,-1):
    q=np.linspace(1.0,2.55,22)*z;m.put('Body','Belly',tube(edge(mo,q,.0095),.0065*np.cos(np.linspace(-.6,1.2,22))+.001,WH,6,ref=(0,1,0)))
  eyeM(m,bf,(0,.452,.10),(.64,.0,.78),.050,.036,-.04,.20,.42,(ND,hx('#1c5aa8')),(-.26,-.04,.46,.66),(hx('#c8f8ff'),hx('#5fdcf0'),hx('#1f94d0')),.17,lid=(.0075,.0035,N0*.55),fr=.10)
  # ジンベエザメの 白い 水玉（背中の まん中は 大きく、横は 小さく）
  bk=lambda p:bf(p)-.0075;D=[]
  for z,xs in((.40,(.0,.10)),(.31,(.055,.165)),(.21,(.0,.115,.215)),(.10,(.06,.175,.265)),(-.02,(.0,.125,.235)),(-.14,(.055,.170)),(-.26,(.0,.095)),(-.37,(.045,))):
    for x in xs:D.append((x,z,(.0205 if x<.08 else .0165 if x<.18 else .0120)*(1-.25*abs(z-.05)/.45)))
  for x,z,r in D:s=dot(bk,(x*.55,.46,z),(x*.9,.62,0),r,mix(WH,AQ1,.12),9,.0022);(m.put if x==0 else m.both)('Body','Belly',s)
  for x,y,z,r in((.30,.52,.20,.011),(.33,.50,.05,.010),(.31,.50,-.10,.009),(.24,.44,.33,.008),(.33,.43,.10,.008),(.31,.44,-.06,.008)):m.both('Body','Belly',dot(bf,(0,y,z),(1,0,0),r,hx('#9fdcf5'),8,.0020))
  # 水の つばさ
  S=(.204,.557,-.054);tips=((.400,.540,-.050),(.480,.455,-.170),(.535,.340,-.290),(.555,.210,-.390),(.500,.090,-.470),(.380,-.005,-.480));cs=((hx('#189cbc'),hx('#5fd6e8'),hx('#c4f6fb'),W),(hx('#58aede'),hx('#b4e4fa'),hx('#f4fcff'),W),(hx('#4a6fdc'),hx('#8fb0ff'),hx('#dbe6ff'),W),(hx('#1f7cc8'),hx('#5fbdf0'),hx('#c8f0fc'),W),(hx('#4a6fdc'),hx('#9cb8ff'),hx('#e4ecff'),W),(hx('#189cbc'),hx('#5fd6e8'),hx('#c4f6fb'),W))
  fan(m,'Fin',S,tips,cs,.084,((1,1,0,0),(.66,.84,.016,.5),(.40,.68,.030,0)),rib=AQ2,saw=.10,arch=.16)
  m.pair('Fin','Skin',surf(chain([[.150,.545,-.03,.070],[.225,.585,-.060,.045],[.275,.640,-.080,.020]],6),(.05,.44,-.14),(.32,.70,.06),.0135,180,lambda V,N:np.broadcast_to(B1,V.shape)));m.pair('Fin','Crystal',ball((.232,.590,-.020),1,lambda V,N:np.array([mix(AQ0,W,sst(-.2,1,n[1])) for n in N]),10,6,(.020,.024,.014)))
  # 胸びれ：なめらかな 流線の ひれ
  def fin(nd,P,ww,nv,c,k,pairs=True,mt='Skin'):
    C=spline(P,13);t=np.linspace(0,1,13);T_=nrm(np.gradient(C,axis=0));nv=A(*nv);S_=nrm(np.cross(np.broadcast_to(nv,T_.shape),T_));U=nrm(np.cross(T_,S_));w_=ww*np.sin(np.pi*np.clip(.20+.80*t,0,1))**.75;w_[-1]=.002;h_=.026*(1-t)**.7*k+.003;V=[];N=[];K=[];g=12
    for i in range(13):
      for a in np.arange(g)*2*np.pi/g:e=math.cos(a);z=math.sin(a);V.append(C[i]+S_[i]*w_[i]*e+U[i]*h_[i]*z);N.append(nrm(S_[i]*e/w_[i]+U[i]*z/h_[i]));K.append(mix(mix(c[0],c[1],t[i]),c[2],sst(.35,1,abs(e))*.85*(e<0)+.25*sst(.6,1,t[i])))
    F=[]
    for i in range(12):
      for a in range(g):b_=(a+1)%g;F+=[[i*g+a,i*g+b_,(i+1)*g+b_],[i*g+a,(i+1)*g+b_,(i+1)*g+a]]
    V=np.array(V);N=np.array(N);F=np.array(F);fw=(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])*N[F].mean(1)).sum(1)<0;F[fw]=F[fw][:,::-1];q=(V,N,F,np.clip(np.array(K),0,1));(m.pair if pairs else m.put)(nd,mt,q)
  fin('Pectoral',((.250,.455,.110),(.380,.405,.060),(.500,.365,-.050),(.575,.350,-.190)),.080,(.15,1,.1),(N1,B1,AQ1),1.2)
  # 尾：上が 明るく 下が こい、三日月の 尾びれ
  m.put('Tail','Skin',surf(chain([[0,.490,-.40,.112],[.010,.492,-.56,.082],[.020,.500,-.70,.058],[.030,.505,-.78,.040]],8),(-.15,.34,-.86),(.17,.64,-.27),.0150,320,lambda V,N:np.array([mix(mix(N1,B1,sst(.0,.7,n[1])),N1,.25) for n in N])))
  fin('Tail',((.018,.490,-.710),(.085,.590,-.790),(.170,.700,-.865),(.255,.775,-.915)),.074,(.62,-.42,.66),(B1,PV,AQ2),1.0,False);fin('Tail',((.018,.515,-.710),(-.045,.450,-.800),(-.110,.395,-.880),(-.175,.360,-.945)),.068,(.62,-.42,.66),(N1,B1,AQ1),1.0,False)
  # 泡
  for c,r in(((.10,1.090,-.280),.034),((-.095,.990,-.300),.042),((-.170,.860,-.250),.036),((.205,.985,-.330),.020),((-.030,1.105,-.350),.015),((.030,.890,-.330),.017)):
    m.put('Foam','Foam',ball(c,r,lambda V,N:np.array([mix(hx('#1fa3c8'),hx('#a9f0fa'),sst(-.4,1.1,n[1]*.8+n[2]*.3)) for n in N]),14,9));m.put('Foam','EyeLight',ball(A(*c)+nrm(A(-.35,.6,.75))*r*.86,r*.22,W,7,4))
  m.write(OUT+'/095-sazanami.glb')
if __name__=='__main__':
  for k,f in dict(uppy=uppy,minezou=minezou,sazanami=sazanami,jashin=jashin).items():
    if len(sys.argv)<3 or k in sys.argv[2:]:f()
