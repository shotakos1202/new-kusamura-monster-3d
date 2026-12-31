"""コウメ（086）・コタロー（087）・サスケ（088）の 3Dモデルを 作る（本人と 画像で 決めた 形・2026-12-31）。
使い方: python3 tools/make_beasts.py [出力フォルダ|-] [koume kotarou sasuke]   （- か 省略で assets/models/monsters）
守ること：色・大きさ・目の 形・まわりの 光は もとの まま、コウメ＝梅と 稲妻の 猫、コタロー＝刀の しっぽの 侍オオカミ、サスケ＝三日月と 手裏剣の 忍びの キツネと ひと目で わかる 体つきに"""
import sys,os
from make_gods import *
OUT=sys.argv[1] if len(sys.argv)>1 and sys.argv[1]!='-' else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'assets','models','monsters')
MT=dict(Skin=dict(rough=.55),Belly=dict(rough=.62),Fur=dict(rough=.5),Dark=dict(rough=.35),Eye=dict(rough=.16),EyeLight=dict(rough=.3,em=(.8,.8,.8)),Tooth=dict(rough=.35))
def seg(p0,p1,w0,w1,s,n,th,c0,c1,cr):
  """ひし形の 断面の 板（中央が 稜線）。w1=0 で とがる"""
  V=[p0+s*w0,p0+n*th*w0,p0-s*w0,p0-n*th*w0,p1+s*w1,p1+n*th*max(w1,0),p1-s*w1,p1-n*th*max(w1,0)];C=[c0,cr,c0,cr,c1,mix(cr,c1,.4),c1,mix(cr,c1,.4)];V=np.array(V);F=[]
  for i in range(4):j=(i+1)%4;F+=[[i,j,4+j],[i,4+j,4+i]]
  F+=[[0,1,2],[0,2,3],[4,5,6],[4,6,7]];F=np.array(F);a=V[F];fn=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]);ok=np.linalg.norm(fn,axis=1)>1e-10;F=F[ok];fn=fn[ok];mid=V[F].mean(1);t=np.clip(((mid-p0)@(p1-p0))/((p1-p0)@(p1-p0)),.02,.98);ax=p0+(p1-p0)*t[:,None];bad=(fn*(mid-ax)).sum(1)<0;F[bad]=F[bad][:,::-1];return flat(V,F,np.array(C))
def bolt(b,d,s,L,w,c0,c1,cr,th=.34):
  """稲妻：3つの 板を ずらして つなぐ"""
  b=A(*b);d=nrm(A(*d));s=A(*s);s=nrm(s-d*(s@d));n=np.cross(d,s);P=lambda u,v:b+d*L*u+s*w*v
  e=nrm(P(.44,.55)-P(0,-.15));q=lambda a,z,w0,w1,k0,k1:seg(a,z,w0*w,w1*w,nrm(np.cross(n,z-a)),n,th,mix(c0,c1,k0),mix(c0,c1,k1),cr)
  return [q(P(0,-.10),P(.46,.62),.44,.46,0,.35),q(P(.34,-.42),P(.76,.36),.44,.34,.3,.7),q(P(.66,-.42),P(1.0,.30),.34,.0,.6,1)]
def tear(P,r,col,n=13,k=9,sq=.62,pk=.55,ref=(0,0,1)):
  """炎の 舌：根もとが ふくらみ、先が 細く とがる"""
  C=spline(P,n);t=np.linspace(0,1,n);R=r*np.sin(np.pi*np.clip(t,0,1)**pk)**.85;R[0]=r*.35;R[-1]=.0012;return tube(C,R,np.array([col(x) for x in t]),k,ref=ref,sq=sq)
def tuft(f,o,d,to,L,w,c,far=.7,lift=.10,n=8,th=.20,sink=.010,bend=.12,k=7):
  """毛の ふさ：体の 表面から、毛の 流れの 向きへ 出る とがった 房"""
  p=hit(f,A(*o),nrm(A(*d)),far,900);nn=normal(f,p);t=nrm(A(*to));t=nrm(t-nn*(t@nn)*.85+nn*lift);q=p-nn*(sink+w*.10)
  return [tear([q-t*L*.10,q+t*L*.45+nn*L*(.05+bend*.45),q+t*L+nn*L*bend*.2],w,ramp(*c),n=n,k=k,sq=.52,pk=.62,ref=tuple(np.cross(nn,t)))]
def ear(m,b,t,w,nv,c0,c1,ci0,ci1,sq=.34,bend=(0,0,0)):
  """外がわは 体の 色、内がわは 明るい 色の 耳"""
  b=A(*b);t=A(*t);nv=nrm(A(*nv));d=t-b;nv=nrm(nv-d*(nv@d)/(d@d));P=[b-d*.10,b+d*.45+A(*bend),t];C=spline(P,11);u=np.linspace(0,1,11);R=w*np.minimum(1,.80+.7*u)*(1-u**1.7)**.85;R[-1]=.0015
  m.both('Head','Skin',tube(C,R,np.array([mix(c0,c1,x) for x in u]),12,ref=tuple(np.cross(nv,nrm(d))),sq=sq))
  for z in feather(b+d*.02+nv*w*sq*1.12,d+A(*bend)*.5-nv*w*sq*.62,np.linalg.norm(d)*.84,w*.74,nv,(ci0,mix(ci0,ci1,.35),ci1,mix(ci0,ci1,.6)),bend=nv*w*sq*.55,n=9,leaf=1,th=.02):m.both('Head','Fur',z)
def legs(m,cs,sock,claw,fat=1,pw=1,tall=0,top=.19):
  """前足と うしろ足（Fore・Rear）。足先は こい 色、指 4本。cs＝体の 色 2つ、sock＝足先の 色 2つ"""
  def col(V,N):return np.array([mix(mix(sock[0],sock[1],sst(-.1,1,n[1]*.6+n[2]*.4)),mix(cs[0],cs[1],sst(-.2,1,n[1]*.4+n[2]*.4+n[0]*.3)),sst(top-.006,top+.006,v[1]+.016*math.sin(math.atan2(v[2]-(.19 if v[2]>-.05 else -.36),v[0]-.15)*6))) for v,n in zip(V,N)])
  k=fat;q=pw
  F=[chain([[.120,.410,.145,.098*k],[.145,.285,.175,.080*k],[.150,.160,.180,.064*k],[.152,.075,.200,.066*k]],9),ell((.153,.062,.220),(.080*q,.062,.092*q))]
  T=lambda z:[ell((.153+x*q,.046,z+dz*q),(.0262*q,.043,.042*q)) for x,dz in((-.053,.058),(-.018,.080),(.018,.080),(.053,.058))]
  m.pair('Fore','Skin',surf(join([join(F,.030),join(T(.225),.004)],.012),(.0,-.01,.02),(.32,.53,.38),.0132,640,col))
  H=[ell((.128,.365,-.315),(.092*k,.135,.128*k)),chain([[.140,.290,-.275,.084*k],[.156,.190,-.375,.058*k],[.160,.115,-.375,.054*k],[.160,.070,-.345,.058*k]],10),ell((.162,.060,-.315),(.077*q,.060,.088*q))]
  m.pair('Rear','Skin',surf(join([join(H,.030),join([ell((.162+x*q,.045,-.315+dz*q),(.0252*q,.042,.040*q)) for x,dz in((-.051,.054),(-.017,.075),(.017,.075),(.051,.054))],.004)],.012),(.0,-.01,-.48),(.32,.53,-.15),.0132,640,col))
  if claw is not None:
    for x,dz in((-.053,.060),(-.018,.082),(.018,.082),(.053,.060)):
      for nd,cx,cz in(('Fore',.153,.225),('Rear',.162,-.320)):z=cz+(dz+.030)*q;m.pair(nd,'Tooth',horn([(cx+x*q,.046,z-.008),(cx+x*q,.040,z+.016),(cx+x*q,.018,z+.030)],.0100,.0015,ramp(claw[0],claw[1]),6,6))
def base(name,eo,pain,extra=()):
  m=Model(name,'tools/make_beasts.py')
  for k,v in dict(MT,**dict(extra)).items():m.mat(k,**v)
  for n,p,o in(('Body',None,(0,0,0)),('Head',None,(0,.49,.15)),('Tail',None,(.0,.40,-.43)),('Fore.L',None,(-.13,.40,.16)),('Fore.R',None,(.13,.40,.16)),('Rear.L',None,(-.13,.38,-.31)),('Rear.R',None,(.13,.38,-.31))):m.node(n,p,o)
  for s,x in(('.L',-1),('.R',1)):m.node('Eye'+s,'Head',(x*eo[0],eo[1],eo[2]),painK=eo[3],painCol=pain);m.node('EyeHighlight'+s,'Head',(x*eo[0],eo[1]+.02,eo[2]+.02))
  return m
def blossom(m,nd,c,n,r,mt='Fur'):
  """梅の 花：丸い 花びら 5枚と 金の しべ"""
  c=A(*c);n=nrm(A(*n));x,y,_=basis(n)
  for i in range(5):
    a=i*2*np.pi/5+np.pi/2;d=x*math.cos(a)+y*math.sin(a);e=np.stack([np.cross(d,n),d,n],1);p=c+d*r*.55
    m.put(nd,mt,ball(p,1,lambda V,N:np.array([mix(hx('#f0709a'),hx('#fff2f6'),sst(-r*.45,r*.10,v[1])) for v in V@e]),12,7,(r*.45,r*.47,r*.20),e))
  m.put(nd,'Volt',ball(c+n*r*.10,1,hx('#ffd84a'),9,5,(r*.20,r*.20,r*.14),np.stack([x,y,n],1)))
  for i in range(5):a=i*2*np.pi/5+np.pi/2+.63;m.put(nd,'Volt',ball(c+n*r*.17+(x*math.cos(a)+y*math.sin(a))*r*.36,r*.065,hx('#ffe890'),6,4))
def koume():
  P0,P1,P2=hx('#c9709c'),hx('#ec9bc0'),hx('#ffcfe2');S0,S1=hx('#5e3658'),hx('#8a5480');CR,CR2=hx('#fff4ee'),hx('#f3cfd2');Y0,Y1,Y2=hx('#ee9a14'),hx('#ffcf2e'),hx('#ffee8c');CY,CY2=hx('#4fd8f4'),hx('#dcfcff');DK=hx('#4a2438')
  m=base('086-koume',(.108,.665,.40,.62),0x3a1428,dict(Volt=dict(rough=.30,em=(.14,.085,.005)),Spark=dict(rough=.18,em=(.06,.26,.34))).items())
  for i,o in enumerate(((.495,.42,.283),(-.54,.61,.314),(-.002,.80,-.57))):m.node('Wisp.%d'%(i+1),None,o)
  bf=join([ell((0,.415,.120),(.160,.165,.165)),ell((0,.420,-.090),(.138,.132,.210)),ell((0,.415,-.315),(.152,.158,.160)),chain([[0,.46,.17,.120],[0,.56,.19,.115]],4)],.07)
  sk=lambda V,N:np.array([mix(mix(P0,P1,sst(.22,.46,v[1])),P2,sst(.1,1,n[1])*.70) for v,n in zip(V,N)]);m.put('Body','Skin',surf(bf,(-.22,.20,-.52),(.22,.72,.33),.0150,1050,sk));legs(m,(P0,P1),(S0,S1),(hx('#fbe7a0'),hx('#fffbe6')),.98,.98)
  # おなかと 胸の 白い 毛
  m.put('Body','Belly',patch(lambda p:smax(bf(p)-.007,p[...,1]-(.345+.10*np.clip(p[...,2]/.25,0,1)+.012*np.sin(p[...,2]*46)),.006),(-.2,.2,-.40),(.2,.50,.32),.0125,420,lambda V,N:np.array([mix(CR2,CR,sst(-1,.4,n[1])) for n in N])))
  for row,(y,L,w,c) in enumerate(((.560,.120,.048,(P0,P1,P2,CR)),(.510,.120,.046,(CR2,CR,CR,CR)),(.455,.115,.044,(CR2,CR,CR,CR)))):
    for i,q in enumerate(np.linspace(-1.15,1.15,7) if row else np.linspace(-2.7,2.7,14)):
      if row==0 and abs(q)<.5:continue
      for z in tuft(bf,(0,y,.10),(math.sin(q),0,math.cos(q)),(math.sin(q)*.35,-1,math.cos(q)*.5),L*(1-.12*abs(q) if row else 1),w,c):m.put('Body','Fur',z)
  m.put('Body','Volt',crystal((0,.395,.262),(0,1,.10),.110,.032,Y0,Y2,6,.5,.7,c2=Y1))
  # わき腹の 稲妻の もよう（体の 丸みに そわせる）
  def mark(pts,w,o=(0,.415,0)):
    Q=[];ww=[]
    for i in range(len(pts)-1):
      for u in np.linspace(0,1,5)[:None if i==len(pts)-2 else -1]:Q.append(mix(A(*pts[i]),A(*pts[i+1]),u));ww.append(w[i]+(w[i+1]-w[i])*u if i!=1 else w[1]*.55)
    w=ww;p=[hit(bf,(0,a,b),(1,0,0),.5,900) for a,b in Q];n=np.array([normal(bf,x) for x in p]);p=np.array(p)+n*.0065;K=len(p)
    for i in range(K-1):
      d=p[i+1]-p[i];s=nrm(np.cross(n[i],d));wa,wb=w[i],w[i+1];q=np.array([p[i]+s*wa,p[i]-s*wa,p[i+1]-s*wb,p[i+1]+s*wb]);F=np.array([[0,1,2],[0,2,3]]);fn=np.cross(q[1]-q[0],q[2]-q[0]);F=F[:,::-1] if fn@n[i]<0 else F;m.both('Body','Volt',(q+n[i]*.002,np.repeat(n[i][None],4,0),F,np.array([mix(Y0,Y1,.6)]*4)))
  for z0 in(.03,-.10,-.23):mark([(.525,z0+.040),(.462,z0+.002),(.472,z0+.040),(.388,z0-.022)],[.005,.024,.024,.002])
  # 頭：丸い 猫の 顔
  hf=join([ell((0,.660,.215),(.228,.188,.198)),ell((.105,.600,.275),(.100,.085,.100)),ell((-.105,.600,.275),(.100,.085,.100))],.05);hs=lambda V,N:np.array([mix(mix(P0,P1,sst(.46,.66,v[1])),P2,sst(.15,1,n[1]*.6+n[2]*.4)*.65) for v,n in zip(V,N)]);m.put('Head','Skin',surf(hf,(-.27,.44,-.02),(.27,.88,.44),.0148,950,hs))
  mz=join([ell((.045,.578,.385),(.062,.050,.060)),ell((-.045,.578,.385),(.062,.050,.060)),ell((0,.548,.372),(.052,.034,.054))],.010);m.put('Head','Belly',surf(mz,(-.13,.50,.29),(.13,.65,.47),.0098,420,lambda V,N:np.array([mix(CR2,CR,sst(-.8,.3,n[1])) for n in N])))
  m.put('Head','Dark',ball((0,.608,.438),1,lambda V,N:np.array([mix(DK,hx('#8a4a68'),sst(.1,1,n[1])) for n in N]),12,7,(.026,.017,.014)))
  for s in(1,-1):m.put('Head','Dark',tube([hit(mz,(s*x,y,.36),(0,0,1),.2)+A(0,0,.001) for x,y in((.0,.590),(.004,.572),(.026,.560),(.050,.566),(.064,.578))],.0036,DK,5))
  m.both('Head','Tooth',horn([hit(mz,(.036,.562,.36),(0,0,1),.2)-A(0,-.002,.004),hit(mz,(.036,.552,.36),(0,0,1),.2)+A(0,0,.002),hit(mz,(.036,.552,.36),(0,0,1),.2)+A(0,-.018,.001)],.0085,.001,ramp(W,W),6,7))
  eyeM(m,hf,(0,.660,.215),(.455,.05,.89),.058,.080,0,0,.36,(DK,hx('#8c4c70')),(-.10,.0,.50,.68),(hx('#fffaf0'),hx('#fdeccb'),hx('#ffc65a')),.17)
  # 耳・耳の うしろの 稲妻の 角・ほおの 毛
  ear(m,(.135,.800,.170),(.215,.995,.150),.082,(-.05,-.05,1),P0,S1,hx('#e8a020'),Y2,bend=(.02,.0,.0))
  for z in bolt((.170,.790,.085),(.34,1,-.16),(1,-.3,.1),.330,.075,Y0,Y2,Y1):m.both('Head','Volt',z)
  for z in bolt((.045,.835,.150),(.16,1,-.10),(1,0,0),.200,.046,Y0,Y2,Y1):m.both('Head','Volt',z)
  for (y,z,L,w) in((.655,.300,.215,.040),(.595,.300,.150,.032)):
    p=hit(hf,(0,y,z),(1,0,0),.5);m.both('Head','Volt',tear([p+A(-.020,-.012,.030),p+A(.034,.030,-L*.42),p+A(.062,.115,-L)],w,ramp(Y0,Y1,Y2),n=10,k=8,sq=.42,ref=(0,1,.4)))
  p=hit(hf,(0,.660,.215),(-.62,.80,.42));blossom(m,'Head',p+nrm(A(-.62,.80,.50))*.012,(-.50,.62,.66),.088)
  # しっぽ：長く しなって、先が 稲妻
  tf=[[0,.420,-.430,.052],[.030,.385,-.570,.046],[.110,.450,-.690,.040],[.190,.590,-.700,.034],[.240,.700,-.660,.028]];m.put('Tail','Skin',surf(chain(tf,16),(-.08,.31,-.78),(.30,.76,-.36),.0125,420,lambda V,N:np.array([mix(mix(P0,S0,sst(-.46,-.62,v[2])),S1,sst(-.1,1,n[1]+n[0]*.4)*.7) for v,n in zip(V,N)])))
  for z in bolt((.232,.665,-.672),(.32,1,.02),(1,-.32,.25),.430,.108,Y0,Y2,Y1):m.put('Tail','Volt',z)
  for z in bolt((.215,.655,-.690),(-.25,1,-.12),(-1,-.25,.1),.250,.066,Y0,Y2,Y1):m.put('Tail','Volt',z)
  blossom(m,'Tail',(.200,.655,-.640),(-.25,.35,.9),.060)
  for i,o in enumerate(((.495,.42,.283),(-.54,.61,.314),(-.002,.80,-.57))):
    nd='Wisp.%d'%(i+1);o=A(*o);m.put(nd,'Volt',ball(o,.056,lambda V,N:np.array([mix(Y0,Y2,sst(-.6,.8,n[1]*.7+n[2]*.4)) for n in N]),14,9))
    for k in range(3):
      a=k*2*np.pi/3+i*.7;d=A(math.cos(a),math.sin(a),0)
      for z in bolt(o+d*.060,d,A(-math.sin(a),math.cos(a),0),.105,.026,CY,CY2,CY2):m.put(nd,'Spark',z)
  m.write(OUT+'/086-koume.glb')
def kotarou():
  R0,R1,R2=hx('#7e2118'),hx('#bd3727'),hx('#e05a3c');S0,S1=hx('#30120f'),hx('#5a2820');C0,C1=hx('#d98f34'),hx('#f8cf7c');F0,F1,F2,F3=hx('#d02a0c'),hx('#ff5c14'),hx('#ffa02a'),hx('#ffe27a');G0,G1,G2=hx('#a8640c'),hx('#f0ae28'),hx('#ffdc78');DK=hx('#1f0f10');ST0,ST1,ST2=hx('#a9b7cc'),hx('#e6edf6'),hx('#ffffff');fl=ramp(F0,F0,F1,F2,F3)
  m=base('087-kotarou',(.108,.690,.36,.70),0x1a0706,dict(Flame=dict(rough=.40,em=(.26,.05,.003)),Gold=dict(rough=.28,metal=.35),Steel=dict(rough=.16,metal=.45)).items())
  WS=((.495,.42,.283),(-.311,.61,.542),(-.495,.80,-.283),(.311,.42,-.542))
  WS=((.520,.42,.300),(-.520,.56,.300),(-.480,.80,-.330),(.420,.46,-.560))
  for i,o in enumerate(WS):m.node('Wisp.%d'%(i+1),None,o)
  bf=join([ell((0,.430,.115),(.200,.205,.190)),ell((0,.430,-.090),(.160,.155,.220)),ell((0,.420,-.315),(.168,.165,.165)),chain([[0,.50,.15,.160],[0,.60,.16,.150]],4)],.07)
  sk=lambda V,N:np.array([mix(mix(R0,R1,sst(.22,.48,v[1])),R2,sst(.15,1,n[1])*.60) for v,n in zip(V,N)]);m.put('Body','Skin',surf(bf,(-.26,.16,-.54),(.26,.80,.36),.0162,1050,sk));legs(m,(R0,R1),(S0,S1),(hx('#d8c8a0'),hx('#fffbe6')),1.12,1.10,top=.17)
  m.put('Body','Belly',patch(lambda p:smax(bf(p)-.007,p[...,1]-(.345+.10*np.clip(p[...,2]/.25,0,1)+.014*np.sin(p[...,2]*46)),.006),(-.24,.17,-.40),(.24,.50,.35),.0135,420,lambda V,N:np.array([mix(C0,C1,sst(-1,.4,n[1])) for n in N])))
  # 胸の 毛（クリーム）→ 首の まわりの 炎の たてがみ
  for row,(y,L,w) in enumerate(((.560,.150,.058),(.490,.150,.056),(.420,.130,.052))):
    for q in np.linspace(-.95,.95,6 if row%2 else 5):
      for z in tuft(bf,(0,y,.10),(math.sin(q),0,math.cos(q)),(math.sin(q)*.4,-1,math.cos(q)*.6),L*(1-.12*abs(q)),w,(C0,mix(C0,C1,.6),C1,C1),lift=.20):m.put('Body','Fur',z)
  for row,(y,L,w,c) in enumerate(((.500,.210,.056,(R0,F0,F1,F2)),(.570,.220,.054,(R0,F0,F1,F2)),(.640,.210,.050,(F0,F1,F2,F3)))):
    for i,q in enumerate(np.linspace(1.36,math.pi,6)):
      s_=[1] if q>3.1 else [1,-1]
      for s in s_:
        for z in tuft(bf,(0,y,.10),(s*math.sin(q),0,math.cos(q)),(s*math.sin(q)*.6,-.25+.55*(q-1.1)/2,-1),L*(1+.20*math.sin(i*2.4+row*1.7)),w,c,lift=.36,bend=.50):m.put('Body','Flame' if row>1 else 'Fur',z)
  for k,(z0,h) in enumerate(((-.04,.120),(-.15,.105),(-.26,.090),(-.36,.075))):
    y0=float(hit(bf,(0,.43,z0),(0,1,0),.5)[1]);m.put('Body','Flame',tear([(0,y0-.03,z0+.02),(0,y0+h*.5,z0-.01),(0,y0+h*.95,z0-.075)],.036-.004*k,fl,sq=.45,ref=(1,0,0)))
  # 頭：長い 鼻先の オオカミ
  hf=join([ell((0,.685,.180),(.212,.172,.195)),ell((.100,.625,.235),(.095,.080,.105)),ell((-.100,.625,.235),(.095,.080,.105)),chain([[0,.650,.28,.118],[0,.632,.38,.098],[0,.624,.460,.080]],7)],.045);hs=lambda V,N:np.array([mix(mix(R0,R1,sst(.52,.70,v[1])),R2,sst(.15,1,n[1]*.7+n[2]*.3)*.60) for v,n in zip(V,N)]);m.put('Head','Skin',surf(hf,(-.26,.49,-.05),(.26,.89,.56),.0155,1000,hs))
  mc=lambda p:smax(hf(p)-.008,p[...,1]-(.628-.10*np.clip(.36-p[...,2],0,1)),.006);m.put('Head','Belly',patch(lambda p:smax(mc(p),-(p[...,2]-.19),.01),(-.25,.49,.15),(.25,.70,.57),.0120,520,lambda V,N:np.array([mix(C0,C1,sst(-.9,.5,n[1])) for n in N])))
  jw=join([ell((0,.548,.330),(.096,.038,.110)),chain([[0,.546,.40,.056],[0,.550,.465,.040]],4)],.02);m.put('Head','Belly',surf(jw,(-.11,.51,.20),(.11,.63,.52),.0105,240,lambda V,N:np.array([mix(C0*.85,C1,sst(-.8,.5,n[1])) for n in N])))
  hm=lambda p:np.minimum(hf(p)-.008,jw(p))
  q=np.linspace(-2.0,2.0,33);m.put('Head','Dark',tube([hit(hm,(0,.570+.030*max(0,abs(a)-1.35)+.006*math.cos(a*2.4),.400),(math.sin(a),0,math.cos(a)),.3,900)+A(math.sin(a),0,math.cos(a))*.0012 for a in q],.0062*np.cos(q/2.0*1.42)**.5,DK,6,ref=(0,1,0)))
  m.both('Head','Tooth',horn([hit(hm,(0,.580,.452),(1,0,.5),.3)+A(-.004,.006,0),hit(hm,(0,.570,.452),(1,0,.5),.3)+A(.004,-.006,.002),hit(hm,(0,.570,.452),(1,0,.5),.3)+A(.003,-.036,.002)],.0125,.001,ramp(C1,W),7,7))
  m.put('Head','Dark',ball((0,.668,.525),1,lambda V,N:np.array([mix(DK,hx('#5a3a3a'),sst(.1,1,n[1])) for n in N]),12,7,(.040,.030,.024)))
  eyeM(m,hf,(0,.690,.180),(.560,.040,.83),.066,.046,.32,.45,.40,(DK,hx('#6a2a20')),(-.22,-.10,.36,.62),(hx('#fff3c0'),hx('#ffe06a'),hx('#ff9a28')),.16,lid=(.0165,.0060,S0),fr=.25)
  ear(m,(.128,.815,.125),(.200,.975,.100),.064,(.05,-.05,1),R0,S0,F1,F3)
  # 兜の かざりの ような 金の 角・ひたいの 炎
  H=[(.050,.820,.262),(.160,.885,.250),(.262,.975,.200),(.292,1.110,.120)];C=spline(H,14);t=np.linspace(0,1,14);R=.036*np.sin(np.pi*np.clip(.26+.74*t,0,1))**.8;R[-1]=.0015;m.both('Head','Gold',tube(C,R,np.array([ramp(hx('#a8640c'),hx('#eaa21e'),hx('#ffcf4a'),hx('#ffe48a'))(x) for x in t]),9,ref=(-.5,1,0),sq=.34))
  p=hit(hf,(0,.690,.18),(0,.72,1));m.put('Head','Gold',ball(p,1,lambda V,N:np.array([mix(G0,G2,sst(-.5,.9,n[1])) for n in N]),14,8,(.040,.040,.018)));m.put('Head','Flame',ball(p+A(0,.010,.016),1,F2,10,6,(.018,.020,.010)))
  m.put('Head','Flame',tear([(0,.835,.17),(0,.950,.135),(0,1.115,.020)],.060,fl,ref=(1,0,0),sq=.55));m.both('Head','Flame',tear([(.040,.840,.145),(.065,.930,.105),(.085,1.030,.005)],.040,fl,ref=(1,0,0),sq=.55),tear([(.065,.815,.06),(.085,.870,-.01),(.095,.915,-.11)],.042,fl,ref=(1,0,0),sq=.55));m.put('Head','Flame',tear([(0,.835,.06),(0,.900,-.02),(0,.950,-.14)],.050,fl,ref=(1,0,0),sq=.55))
  for (a,b,c,L,w) in((.96,-.02,.10,.170,.058),(.96,-.26,.16,.190,.062),(.92,-.50,.22,.170,.058),(.70,-.75,.26,.130,.050)):
    for z in tuft(hf,(0,.685,.18),(a,b,c),(.80,-.42+b*.45,-.36),L,w,(C0,mix(C0,C1,.6),C1,C1),lift=.34):m.both('Head','Fur',z)
  # しっぽ：つか（ひも巻き）・金の つば・炎の 刃文の 刀
  T=[(0,.430,-.450),(.040,.440,-.560),(.105,.510,-.635),(.160,.600,-.665)];m.put('Tail','Skin',surf(chain([[0,.430,-.42,.066],[.018,.425,-.500,.050],[.045,.443,-.560,.036]],5),(-.1,.33,-.62),(.12,.52,-.34),.0135,150,lambda V,N:np.array([mix(R0,R1,sst(-.4,1,n[1])) for n in N])))
  C=spline(T,19);t=np.linspace(0,1,19);m.put('Tail','Dark',tube(C,.032+.003*np.sin(t*40),np.array([hx('#2c1512') if i%3 else hx('#8c3a2a') for i in range(19)]),10));dz=nrm(C[-1]-C[-2])
  for i in range(3,17,3):
    x,y,_=basis(dz);m.put('Tail','Gold',crystal(C[i]+A(0,0,.030),(0,.6,1),.022,.013,G0,G2,4,.5,.8,c2=G1))
  x,y,_=basis(dz);Rr=np.stack([x,y,dz],1);e=C[-1];m.put('Tail','Gold',ball(e,1,lambda V,N:np.array([mix(G0,G2,sst(-.6,.9,n[1]*.6+n[2]*.6)) for n in N]),18,8,(.078,.062,.016),Rr),ball(e+dz*.018,1,G1,12,6,(.034,.026,.022),Rr))
  B=spline([e+dz*.010,e+dz*.20+A(.020,.0,.010),e+dz*.40+A(.012,.030,.040),e+dz*.600+A(-.035,.075,.085)],15);bt=nrm(np.gradient(B,axis=0));n_=nrm(np.cross(bt,np.broadcast_to(nrm(np.cross(dz,A(0,0,1))),bt.shape)));sd=nrm(np.cross(n_,bt));n_=np.cross(bt,sd);u=np.linspace(0,1,15);w=.034*np.ones(15);w[-1]=.0;w[-2]=.016;w[-3]=.028;V=[];K=[]
  ham=lambda i:.10+.16*math.sin(i*2.1)
  for i in range(15):
    pr=[(-1,0,ST0),(-.55,.34,ST0),(ham(i),.26,ST1),(.32+ham(i)*.4,.18,F2),(1,0,ST2)]
    for a,h,c in pr:V.append(B[i]+sd[i]*w[i]*a+n_[i]*w[i]*h*.62);K.append(c)
    for a,h,c in pr[-2:0:-1]:V.append(B[i]+sd[i]*w[i]*a-n_[i]*w[i]*h*.62);K.append(c)
  V=np.array(V);K=np.array(K);g=8;F=[]
  for i in range(14):
    for a in range(g):b_=(a+1)%g;F+=[[i*g+a,i*g+b_,(i+1)*g+b_],[i*g+a,(i+1)*g+b_,(i+1)*g+a]]
  F=np.array(F);fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);ok=np.linalg.norm(fn,axis=1)>1e-9;F=F[ok];fn=fn[ok];md=V[F].mean(1);cn=np.repeat(B,2,0);ax=np.array([B[np.argmin(((B-q)**2).sum(1))] for q in md]);bad=(fn*(md-ax)).sum(1)<0;F[bad]=F[bad][:,::-1];m.put('Tail','Steel',flat(V,F,K))
  for (k,a,L) in((3,.9,.120),(6,1.0,.140),(9,1.0,.125),(11,.9,.100)):m.put('Tail','Flame',tear([B[k]-sd[k]*.030,B[k]-sd[k]*.060+bt[k]*L*.45,B[k]-sd[k]*(.050)+bt[k]*L],.020,fl,sq=.5,ref=tuple(n_[k])))
  for i,o in enumerate(WS):
    nd='Wisp.%d'%(i+1);o=A(*o);m.put(nd,'Flame',tear([o+A(0,-.075,0),o+A(.012,.030,0),o+A(-.022,.175,-.01)],.070,ramp(F1,F0,F1,F2),sq=.85,pk=.50),tear([o+A(.030,-.045,.02),o+A(.060,.030,.01),o+A(.058,.115,0)],.032,fl,sq=.8),tear([o+A(-.034,-.045,.01),o+A(-.066,.010,.01),o+A(-.078,.085,0)],.030,fl,sq=.8));m.put(nd,'Flame',tear([o+A(0,-.060,.050),o+A(.004,.000,.052),o+A(-.006,.075,.030)],.034,ramp(F2,F3,F3,F2),sq=.8))
  m.write(OUT+'/087-kotarou.glb')
def sasuke():
  P0,P1,P2=hx('#5a3596'),hx('#8a5cca'),hx('#c4a0f2');S0,S1=hx('#25124e'),hx('#4c2c86');L0,L1=hx('#c49aec'),hx('#f3e4ff');K0,K1,K2=hx('#c23a92'),hx('#f07ac6'),hx('#ffd6f0');M0,M1,M2=hx('#7a26e0'),hx('#c04cf0'),hx('#ffd0ff');DK=hx('#180c38');G1,G2=hx('#f6d98a'),hx('#fffbe0')
  m=base('088-sasuke',(.105,.680,.36,.70),0x160a34,dict(Glow=dict(rough=.20,em=(.26,.05,.30)),Moon=dict(rough=.25,em=(.26,.21,.10))).items())
  WS=((.495,.42,.283),(-.54,.61,.314),(-.002,.86,-.62))
  for i,o in enumerate(WS):m.node('Wisp.%d'%(i+1),None,o)
  bf=join([ell((0,.430,.115),(.150,.160,.165)),ell((0,.435,-.090),(.120,.120,.220)),ell((0,.425,-.315),(.138,.145,.155)),chain([[0,.48,.16,.115],[0,.60,.175,.105]],4)],.07)
  sk=lambda V,N:np.array([mix(mix(P0,P1,sst(.24,.48,v[1])),P2,sst(.2,1,n[1])*.55) for v,n in zip(V,N)]);m.put('Body','Skin',surf(bf,(-.21,.22,-.52),(.21,.74,.32),.0148,1000,sk));legs(m,(P0,P1),(S0,S1),(hx('#b9a6e6'),hx('#fbf6ff')),.88,.92,top=.245)
  m.put('Body','Belly',patch(lambda p:smax(bf(p)-.007,p[...,1]-(.362+.10*np.clip(p[...,2]/.25,0,1)+.012*np.sin(p[...,2]*46)),.006),(-.2,.2,-.40),(.2,.50,.32),.0125,380,lambda V,N:np.array([mix(L0,L1,sst(-1,.4,n[1])) for n in N])))
  # えりまきの ような 首の 毛（前は 明るく、うしろへ 影の ように 流れる）
  for row,(y,L,w) in enumerate(((.585,.130,.050),(.530,.150,.052),(.465,.140,.050))):
    for q in np.linspace(-1.0,1.0,5+row%2):
      for z in tuft(bf,(0,y,.12),(math.sin(q),0,math.cos(q)),(math.sin(q)*.3,-1,math.cos(q)*.5),L*(1-.10*abs(q)),w,(L0,mix(L0,L1,.6),L1,W),lift=.20):m.put('Body','Fur',z)
  for row,(y,L,w,c) in enumerate(((.500,.200,.050,(S0,S1,P1,K1)),(.580,.200,.050,(S0,S1,P1,P2)))):
    for i,q in enumerate(np.linspace(1.40,math.pi,5)):
      for s in([1] if q>3.1 else [1,-1]):
        for z in tuft(bf,(0,y,.12),(s*math.sin(q),0,math.cos(q)),(s*math.sin(q)*.55,-.30+.40*(q-1.1)/2,-1),L*(1+.10*math.sin(i*2.2)),w,c,lift=.24,bend=.22):m.put('Body','Fur',z)
  # わき腹：三日月の もよう
  def cres(z0,y0,r):
    a=np.linspace(-1.15,1.15,11);p=[]
    for q in a:x=hit(bf,(0,y0+math.sin(q)*r,z0+math.cos(q)*r*.8),(1,0,0),.5,700);p.append(x+normal(bf,x)*.0015)
    m.both('Body','Glow',tube(p,.0125*np.cos(a/1.15*1.45)+.0008,K1,6,ref=(1,0,0),sq=1))
  for z0,r in((.02,.062),(-.13,.056),(-.27,.050)):cres(z0,.445,r)
  # 頭：細い 鼻先の キツネ
  hf=join([ell((0,.680,.175),(.200,.162,.185)),ell((.100,.625,.215),(.088,.072,.095)),ell((-.100,.625,.215),(.088,.072,.095)),chain([[0,.652,.29,.086],[0,.625,.40,.052],[0,.612,.500,.030]],8)],.045);hs=lambda V,N:np.array([mix(mix(P0,P1,sst(.52,.68,v[1])),P2,sst(.2,1,n[1]*.7+n[2]*.3)*.55) for v,n in zip(V,N)]);m.put('Head','Skin',surf(hf,(-.25,.49,-.04),(.25,.87,.55),.0148,1000,hs))
  m.put('Head','Belly',patch(lambda p:smax(smax(hf(p)-.007,p[...,1]-(.634-.10*np.clip(p[...,2]-.33,0,1)+.05*np.clip(np.abs(p[...,0])-.08,0,1)),.006),-(p[...,2]-.17),.01),(-.25,.49,.12),(.25,.74,.55),.0118,520,lambda V,N:np.array([mix(L0,L1,sst(-.9,.4,n[1])) for n in N])))
  q=np.linspace(-2.35,2.35,35);m.put('Head','Dark',tube([hit(lambda p:hf(p)-.007,(0,.596+.022*max(0,abs(a)-1.5),.430),(math.sin(a),0,math.cos(a)),.3,900)+A(math.sin(a),0,math.cos(a))*.0008 for a in q],.0042*np.cos(q/2.35*1.42)**.5,DK,5,ref=(0,1,0)))
  m.put('Head','Dark',ball((0,.622,.530),1,lambda V,N:np.array([mix(DK,hx('#5a48a0'),sst(.1,1,n[1])) for n in N]),12,7,(.024,.019,.016)))
  eyeM(m,hf,(0,.685,.175),(.560,.035,.83),.066,.042,.26,.30,.40,(DK,hx('#4a3490')),(-.18,-.06,.36,.64),(hx('#fff6ff'),hx('#ffd6f6'),hx('#e86ad0')),.17,lid=(.0090,.0035,S0),fr=.25)
  # 目の うしろの くまどり
  for a,b in(((.150,.690,.300),(.205,.735,.205)),((.150,.655,.305),(.208,.672,.215))):
    q=np.linspace(0,1,7);m.both('Head','Glow',tube([hit(hf,(0,.68,.175),mix(A(*a),A(*b),x)-A(0,.68,.175))+nrm(mix(A(*a),A(*b),x)-A(0,.68,.175))*.001 for x in q],.0088*np.sin(np.pi*(q*.8+.12))+.0008,K1,6))
  ear(m,(.115,.810,.125),(.215,1.080,.095),.078,(.10,-.05,1),P0,S0,K0,hx('#ff9fdc'),bend=(.015,0,0))
  for (a,b,c,L,w) in((.96,-.04,.14,.165,.050),(.96,-.28,.20,.185,.054),(.90,-.54,.26,.150,.050)):
    for z in tuft(hf,(0,.68,.175),(a,b,c),(.92,-.22+b*.5,-.26),L,w,(L0,mix(L0,L1,.6),L1,W),lift=.42):m.both('Head','Fur',z)
  # 頭の 上の 三日月と 桃色の 玉（もとの かざり）
  a=np.linspace(-2.02,2.02,23);c=A(0,.936,.125);m.put('Head','Moon',tube([c+A(math.sin(q)*.088,-math.cos(q)*.088,-.02*(1-math.cos(q))) for q in a],.0235*np.cos(a/2.02*1.5)**.8+.0008,np.array([mix(G1,G2,sst(.4,1.6,abs(q))) for q in a]),9,sq=.6));m.put('Head','Glow',ball(c+A(0,.010,0),.036,lambda V,N:np.array([mix(K0,K2,sst(-.6,.9,n[1]*.7+n[2]*.5)) for n in N]),14,9))
  # しっぽ：影の ように ゆらぐ 大きな しっぽ（先が 3つに 分かれる）
  tf=[[0,.425,-.425,.042],[.030,.400,-.540,.070],[.100,.465,-.655,.098],[.175,.600,-.700,.092],[.215,.715,-.690,.060]];tc=lambda V,N:np.array([mix(mix(P1,S1,sst(-.48,-.64,v[2])),mix(P2,S1,sst(.45,.70,v[1])),sst(.0,1,n[1]*.6+n[2]*.5)*.55) for v,n in zip(V,N)]);tb=chain(tf,16);m.put('Tail','Skin',surf(tb,(-.12,.28,-.83),(.35,.80,-.36),.0150,460,tc))
  dk=ramp(P1,S1,S0,M0,K1);e=A(.205,.660,-.690)
  for d,L,r in(((.18,1,-.06),.400,.082),((.62,.80,.04),.300,.062),((-.34,.90,-.02),.310,.062),((.25,.75,-.55),.260,.055),((.10,.85,.42),.240,.050)):d=nrm(A(*d));m.put('Tail','Fur',tear([e-d*.05,e+d*L*.45+A(d[0]*.05,0,0),e+d*L+A(-d[0]*.10,.03,.02)],r,dk,n=15,k=9,sq=.62))
  for k,L in((4,.150),(6,.165),(8,.165),(10,.150)):
    P=spline(tf,16);q=P[k];t=nrm(P[k+1][:3]-q[:3]);sd=nrm(np.cross(t,(0,0,1)))
    for a in(-1.0,.0,1.0,2.4):
      o=nrm(sd*math.cos(a+1.57)+np.cross(t,sd)*math.sin(a+1.57));
      for z in feather(q[:3]+o*q[3]*.80,t+o*.40,L,.040,o,(P1,S1,P1,P2),bend=o*.1,n=6,th=.2):m.put('Tail','Fur',z)
  # 手裏剣の 形の 光
  for i,o in enumerate(WS):
    nd='Wisp.%d'%(i+1);o=A(*o);ax=nrm(A(.25*(-1)**i,.15,1));x,y,_=basis(ax)
    for k in range(4):
      a=k*np.pi/2+.35*i;d=x*math.cos(a)+y*math.sin(a);s=-x*math.sin(a)+y*math.cos(a);m.put(nd,'Glow',seg(o+d*.012+s*.006,o+d*.066+s*.020,.034,.026,s,ax,.40,M0,M1,M1),seg(o+d*.064+s*.019,o+d*.150-s*.010,.026,.0,s,ax,.40,M1,M2,M1))
    m.put(nd,'Glow',ball(o,1,M2,12,7,(.034,.034,.026),np.stack([x,y,ax],1)))
  m.write(OUT+'/088-sasuke.glb')
if __name__=='__main__':
  for k,f in dict(koume=koume,kotarou=kotarou,sasuke=sasuke).items():
    if len(sys.argv)<3 or k in sys.argv[2:]:f()
