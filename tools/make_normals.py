"""通常モンスターの うち バランスの 悪い 6体の 3Dモデルを 直す（本人と 画像で 決めた 形・2027-01-01）。
使い方: python3 tools/make_normals.py [出力フォルダ|-] [gekkahyou yoroiken hakamajishi potsudake parasodake hamakimayu]
ゲッカヒョウ・ヨロイケン・ハカマジシは 全体を 作り直し、ポツダケ・パラソダケ・ハマキマユは 目（と 口・かさの 点）だけ。もとの 3つは tools/rare_base/
通常モンスターは「よほど バランスが 悪い ものだけ」直す（本人の 決まり）"""
import sys,os
from make_rare import *
INK,INK2=hx('#0d0a18'),hx('#3a3450');CRM=hx('#fff6dc')
def body(f,lo,hi,h,t,c0,c1,c2,y0=.22,y1=.48,k=.6):return surf(f,lo,hi,h,t,lambda V,N:np.array([mix(mix(c0,c1,sst(y0,y1,v[1])),c2,sst(.15,1,n[1]*.7+n[2]*.3)*k) for v,n in zip(V,N)]))
def mouth(m,f,o,y,c,w=.0050,a=1.9,up=.028,col=INK):
  q=np.linspace(-a,a,27);m.put('Head','Dark',tube([hit(f,(0,y+up*max(0,abs(t)-1.1),o),(math.sin(t),0,math.cos(t)),.35,900)+A(math.sin(t),0,math.cos(t))*.001 for t in q],w*np.cos(q/a*1.42)**.5,col,5,ref=(0,1,0)))
# ---------------------------------------------------------------- ゲッカヒョウ：月夜の 黒ひょう
def gekkahyou():
  P0,P1,P2=hx('#1b1930'),hx('#37334f'),hx('#625c86');S0,S1=hx('#100e20'),hx('#2a263e');LV=hx('#8a78ae');G0,G1,G2=hx('#c08a22'),hx('#f0c95a'),hx('#fff3b8')
  m=base('N43-kiyoshi-panther',(.105,.680,.43,.62),0xf0d070,dict(Glow=dict(rough=.3,em=(.30,.21,.04))).items())
  bf=join([ell((0,.445,.130),(.158,.160,.175)),ell((0,.440,-.110),(.132,.125,.230)),ell((0,.440,-.330),(.148,.150,.155)),chain([[0,.49,.19,.125],[0,.58,.26,.115]],4)],.07)
  m.put('Body','Skin',body(bf,(-.22,.24,-.54),(.22,.76,.35),.0155,1000,P0,P1,P2));legs(m,(P0,P1),(S0,S1),(hx('#cfc6e8'),hx('#ffffff')),.96,1.0,top=.16)
  hf=join([ell((0,.655,.290),(.195,.140,.180)),ell((.092,.605,.345),(.094,.074,.100)),ell((-.092,.605,.345),(.094,.074,.100)),ell((0,.625,.420),(.085,.066,.085))],.05);m.put('Head','Skin',body(hf,(-.24,.48,.07),(.24,.82,.54),.0150,850,P0,P1,P2,.50,.67))
  mz=join([ell((.050,.590,.480),(.070,.052,.066)),ell((-.050,.590,.480),(.070,.052,.066)),ell((0,.553,.462),(.066,.040,.068))],.012);m.put('Head','Belly',surf(mz,(-.14,.49,.37),(.14,.67,.57),.0100,380,lambda V,N:np.array([mix(P1,P2,sst(-.6,.8,n[1])) for n in N])))
  m.put('Head','Dark',ball((0,.632,.540),1,lambda V,N:np.array([mix(INK,INK2,sst(.1,1,n[1])) for n in N]),12,7,(.034,.023,.019)));mouth(m,lambda p:mz(p),.455,.566,INK,.0052,1.35,.02)
  # 長い 牙（もとの 目じるし）
  m.both('Head','Tooth',horn([(.058,.585,.520),(.062,.535,.536),(.058,.480,.526),(.052,.442,.506)],.0165,.0015,ramp(CRM,CRM,W),12,9))
  eyeM(m,hf,(0,.662,.290),(.560,.100,.82),.060,.038,.24,.30,.40,(INK,INK2),(-.14,-.02,.44,.72),(G2,G1,G0),.17,lid=(.0085,.0035,S0),fr=.25)
  # まるい 耳
  for f,mt,c0,c1 in((ell((.142,.765,.235),(.050,.052,.030)),'Skin',P1,P2),(ell((.144,.763,.258),(.031,.034,.016)),'Fur',LV,hx('#b5a4d6'))):m.both('Head',mt,surf(f,(.07,.69,.18),(.21,.83,.29),.0105,170,lambda V,N:np.array([mix(c0,c1,sst(-.6,.8,n[1])) for n in N])))
  # ひたいの 三日月
  a=np.linspace(-2.0,2.0,17);p=[]
  for q in a:x=hit(hf,(0,.66,.290),A(math.sin(q)*.034,.098-math.cos(q)*.034,.13),.5,900);p.append(x+normal(hf,x)*.0015)
  m.put('Head','Glow',tube(p,.0098*np.cos(a/2.0*1.45)**.8+.0006,G1,7))
  # うっすら 見える ひょうの 斑点
  for y,z,r in((.470,.02,.021),(.520,-.05,.018),(.445,-.09,.022),(.515,-.15,.020),(.465,-.21,.021),(.525,-.27,.019),(.470,-.33,.023),(.420,-.40,.019),(.530,.09,.017)):
    m.both('Body','Belly',dot(bf,(0,y,z),(1,.25,0),r,mix(P1,P2,.62),9,.0016))
  # しっぽ
  tf=[[0,.440,-.440,.050],[.02,.385,-.600,.042],[.09,.380,-.760,.036],[.20,.480,-.870,.033],[.275,.640,-.865,.036],[.290,.720,-.820,.016]];m.put('Tail','Skin',surf(chain(tf,18),(-.07,.32,-.93),(.34,.76,-.38),.0135,420,lambda V,N:np.array([mix(mix(P1,S0,sst(.42,.62,v[1])*sst(-.5,-.7,v[2])),P2,sst(.0,1,n[1])*.45) for v,n in zip(V,N)])))
  m.write(OUT+'/N43-kiyoshi-panther.glb')
# ---------------------------------------------------------------- ヨロイケン：よろいの 番犬
def yoroiken():
  P0,P1,P2=hx('#2a2738'),hx('#4a465c'),hx('#77728e');S0,S1=hx('#17142a'),hx('#332f46');A0,A1,A2=hx('#251a44'),hx('#4b3878'),hx('#8068b8');LV,LV2=hx('#9b80bb'),hx('#d8c4f2');RD,RD2=hx('#b82c50'),hx('#ee5c80');SV=hx('#c9c4dc')
  m=base('N40-armored-hound',(.115,.715,.38,.66),0xe8d8ff,dict(Armor=dict(rough=.30,metal=.15),Trim=dict(rough=.35)).items())
  bf=join([ell((0,.440,.120),(.192,.195,.190)),ell((0,.440,-.100),(.160,.150,.225)),ell((0,.435,-.325),(.165,.165,.160)),chain([[0,.50,.16,.145],[0,.61,.18,.140]],4)],.07)
  m.put('Body','Skin',body(bf,(-.25,.20,-.54),(.25,.79,.36),.0165,1000,P0,P1,P2));legs(m,(P0,P1),(S0,S1),(hx('#cfc8dc'),hx('#ffffff')),1.12,1.08,top=.13)
  ac=lambda y0,y1:(lambda V,N:np.array([mix(mix(A0,A1,sst(y0,y1,v[1])),A2,sst(.2,1,n[1]*.8+n[2]*.3)*.65) for v,n in zip(V,N)]))
  # 背中：帯の ような よろいを 5まい 重ねる（うしろほど 下に 入る）
  for i,z in enumerate((.055,-.055,-.165,-.285,-.395)):
    o=.034-.0035*i;w=.074;y0=(.530,.490,.482,.488,.494)[i]
    f=lambda p,z=z,o=o,w=w,y0=y0:smax(smax(bf(p)-o-.012+.16*np.clip(p[...,2]-(z-.06),0,.12),np.abs(p[...,2]-z)-w,.012),-(p[...,1]-y0-.030*np.cos(np.clip((p[...,2]-z)/w,-1,1)*1.5)*0),.012)
    m.put('Body','Armor',surf(f,(-.27,.44,z-.10),(.27,.74,z+.10),.0150,260,ac(.46,.66)))
    q=np.linspace(-1.42,1.42,19);P=[]
    for a in q:
      x=hit(lambda p:bf(p)-o-.012+.16*np.clip(p[...,2]-(z-.06),0,.12),(0,.455,z-w+.012),(math.sin(a),max(.03,math.cos(a)),0),.45,700);P.append(x)
    m.put('Body','Trim',tube(P,.0085,np.array([mix(LV,LV2,.5+.5*math.cos(a)) for a in q]),6,ref=(0,0,1)))
  # 首輪と とげ
  q=np.linspace(-np.pi,np.pi,33);c=A(0,.575,.165);P=[hit(bf,c,(math.sin(a),.30*math.cos(a)*-1,math.cos(a)),.4,700) for a in q];m.put('Body','Trim',tube(np.array(P),.0235,np.array([mix(RD,RD2,.5+.5*math.cos(a*2)) for a in q]),8,ref=(0,1,0),cap=False))
  for a in np.linspace(-2.0,2.0,7):x=hit(bf,c,(math.sin(a),-.30*math.cos(a),math.cos(a)),.4,700);n=normal(bf,x);m.put('Body','Tooth',horn([x,x+n*.040,x+n*.078+A(0,-.006,0)],.0200,.002,ramp(LV,LV2,W),8,7))
  # 前足の すね当て
  fg=chain([[.147,.285,.178,.088],[.150,.170,.182,.074]],6);m.pair('Fore','Armor',surf(lambda p:smax(smax(fg(p)-.012,np.abs(p[...,1]-.225)-.072,.012),-(p[...,2]-.165),.012),(.03,.13,.13),(.27,.32,.31),.0120,240,ac(.14,.30)))
  # 頭：太い 鼻先の 犬
  hf=join([ell((0,.710,.200),(.205,.160,.185)),ell((.095,.650,.245),(.090,.080,.105)),ell((-.095,.650,.245),(.090,.080,.105)),chain([[0,.670,.30,.108],[0,.652,.39,.090],[0,.645,.455,.074]],7)],.045);m.put('Head','Skin',body(hf,(-.25,.52,-.01),(.25,.90,.55),.0155,950,P0,P1,P2,.55,.74))
  jw=join([ell((0,.572,.330),(.088,.036,.105)),chain([[0,.570,.40,.050],[0,.574,.460,.036]],4)],.02);m.put('Head','Belly',surf(jw,(-.12,.51,.19),(.12,.64,.52),.0115,220,lambda V,N:np.array([mix(P0,P1,sst(-.8,.6,n[1])) for n in N])))
  hm=lambda p:np.minimum(hf(p),jw(p));mouth(m,hm,.39,.594,INK,.0068,2.0,.034)
  m.both('Head','Tooth',horn([hit(hm,(0,.590,.440),(1,0,.5),.3)+A(-.004,-.012,0),hit(hm,(0,.600,.440),(1,0,.5),.3)+A(.008,.006,.002),hit(hm,(0,.610,.440),(1,0,.5),.3)+A(.010,.034,.0)],.0135,.0015,ramp(SV,W),8,7))
  m.put('Head','Dark',ball((0,.688,.518),1,lambda V,N:np.array([mix(INK,INK2,sst(.1,1,n[1])) for n in N]),12,7,(.040,.029,.024)))
  eyeM(m,hf,(0,.715,.200),(.575,.030,.82),.060,.042,.26,.36,.40,(INK,INK2),(-.18,.02,.34,.58),(W,CRM,hx('#d8c0e8')),.17,lid=(.0100,.0040,S0),fr=.25)
  # かぶと：ひたいから 頭の うしろまで
  hp=lambda p:smax(smax(hf(p)-.022,-(p[...,1]-(.792-.45*np.clip(.18-p[...,2],0,.16)-.105*np.exp(-(p[...,0]/.042)**2)*(p[...,2]>.25))),.010),p[...,2]-.435,.012);m.put('Head','Armor',surf(hp,(-.25,.66,-.02),(.25,.92,.46),.0125,620,ac(.74,.88)))
  m.put('Head','Trim',tube([hit(lambda p:hf(p)-.022,(0,.71,.20),(0,math.sin(a),math.cos(a)),.4,800)+A(0,.001,0) for a in np.linspace(.30,2.5,17)],.0110*np.sin(np.pi*np.linspace(.12,.9,17))**.6+.001,LV,7,ref=(1,0,0)))
  ear(m,(.135,.835,.130),(.215,1.000,.105),.074,(.05,-.05,1),P0,S0,hx('#71608d'),LV2)
  m.both('Head','Tooth',horn([hit(hf,(0,.66,.22),(1,.05,-.1),.4)-A(.01,0,0),hit(hf,(0,.66,.22),(1,.05,-.1),.4)+A(.045,.006,-.02),hit(hf,(0,.66,.22),(1,.05,-.1),.4)+A(.085,.020,-.055)],.0230,.002,ramp(LV,LV2,W),9,8))
  tf=[[0,.450,-.440,.050],[.02,.450,-.580,.046],[.08,.500,-.710,.036],[.15,.600,-.770,.016]];m.put('Tail','Skin',surf(chain(tf,14),(-.07,.38,-.82),(.20,.64,-.38),.0135,260,lambda V,N:np.array([mix(P1,P2,sst(.0,1,n[1])*.5) for n in N])))
  P=spline(tf,14)
  for k in(3,6,9):
    t=nrm(P[k+1][:3]-P[k-1][:3]);x,y,_=basis(t);g_=[P[k][:3]+(x*math.cos(a)+y*math.sin(a))*(P[k][3]+.005) for a in np.linspace(0,2*np.pi,17)];m.put('Tail','Armor',tube(g_,.0150,A2,7,ref=tuple(t),cap=False))
  m.write(OUT+'/N40-armored-hound.glb')
# ---------------------------------------------------------------- ハカマジシ：袴の 獅子の 師範
def hakamajishi():
  T0,T1,T2=hx('#8a5530'),hx('#bd824f'),hx('#e6b47e');D0,D1=hx('#3e261e'),hx('#6b4836');C0,C1=hx('#d6a56c'),hx('#f3cf98');B0,B1,B2=hx('#234a78'),hx('#3f72a6'),hx('#7fb0dc');R0,R1=hx('#a83426'),hx('#e8664c');WH=hx('#fffaf0')
  m=Model('N16-dojo-lion','tools/make_normals.py')
  for k,v in dict(MT,Cloth=dict(rough=.75)).items():m.mat(k,**v)
  for n,p,o in(('Body',None,(0,0,0)),('Head',None,(0,.834,.036)),('Mantle','Head',(0,.89,-.02)),('Arm.L',None,(-.255,.790,.01)),('Arm.R',None,(.255,.790,.01)),('Tail',None,(0,.40,-.22))):m.node(n,p,o)
  for s,x in(('.L',-1),('.R',1)):m.node('Eye'+s,'Head',(x*.095,1.03,.27),painK=.66,painCol=0x2a1a10);m.node('EyeHighlight'+s,'Head',(x*.095,1.05,.29))
  # 袴：ひだの ある 広がった すそ
  Rh=lambda y:np.interp(y,[.0,.06,.30,.50,.58],[.335,.330,.275,.225,.205])
  def hk(p):
    a=np.arctan2(p[...,0],p[...,2]);fr=np.clip((.52-p[...,1])/.50,0,1);R=Rh(p[...,1])+fr*(.016*np.abs(np.cos(a*7))-.012)-fr*.050*np.exp(-(p[...,0]/.022)**2)*(p[...,2]>0)
    return smax((np.sqrt(p[...,0]**2+(p[...,2]/.82)**2)-R)*.66,np.abs(p[...,1]-.300)-.255,.012)
  m.put('Body','Cloth',surf(hk,(-.38,.02,-.32),(.38,.58,.32),.0145,1900,lambda V,N:np.array([mix(mix(B0,B1,sst(.04,.40,v[1])),B2,sst(.1,1,n[1]*.6+n[2]*.4+abs(math.cos(math.atan2(v[0],v[2])*7))*.25)*.42) for v,n in zip(V,N)])))
  ft=join([ell((.115,.040,.180),(.078,.040,.100))]+[ell((.115+x,.034,.265),(.026,.032,.036)) for x in(-.044,0,.044)],.012);m.both('Body','Skin',surf(ft,(.02,-.01,.06),(.22,.10,.32),.0110,260,lambda V,N:np.array([mix(T0,T2,sst(-.2,1,n[1])) for n in N])))
  # 胴
  bf=join([ell((0,.700,.0),(.245,.170,.175)),ell((0,.570,.0),(.195,.120,.150))],.06);m.put('Body','Skin',body(bf,(-.28,.46,-.21),(.28,.90,.21),.0165,520,T0,T1,T2,.50,.78))
  q=np.linspace(-np.pi,np.pi,33)
  for y,r,w in((.548,.0,.0225),(.575,-.004,.0150)):m.put('Body','Cloth',tube([(math.sin(a)*(.222+r),y,math.cos(a)*(.182+r)) for a in q],w,np.array([mix(R0,R1,.55+.35*math.cos(a)) for a in q]),8,ref=(0,1,0),cap=False))
  k=A(0,.555,.200);m.put('Body','Cloth',ball(k,1,R1,10,7,(.034,.027,.022)))
  for x,L in((-.040,.150),(.036,.185)):m.put('Body','Cloth',tube([k+A(x*.3,-.01,.004),k+A(x*.9,-L*.45,.050),k+A(x*1.3,-L,.075)],[.0150,.0190,.0210],np.array([R1,R1,R0]),7,ref=(0,0,1),sq=.40))
  # うで組み：右うでが 上
  for nd,sx,hy,hz in(('Arm.R',1,.672,.262),('Arm.L',-1,.612,.244)):
    af=join([chain([[sx*.225,.795,.0,.078],[sx*.325,.690,.050,.072],[sx*.330,.610,.125,.066],[sx*.190,hy-.010,hz-.025,.056],[sx*.030,hy,hz,.050]],14),ell((sx*-.035,hy+.004,hz+.004),(.060,.046,.046))],.030);lo,hi=(sorted((sx*-.12,sx*.42)));m.put(nd,'Skin',surf(af,(lo,.50,-.10),(hi,.90,.33),.0145,560,lambda V,N:np.array([mix(mix(T0,T1,sst(-.8,.2,n[1])),T2,sst(.1,1,n[1]*.7+n[2]*.4)*.75) for n in N])))
    m.put(nd,'Cloth',tube([(sx*(.118+.008*math.cos(a)),hy-.003+math.sin(a)*.062,hz-.014+math.cos(a)*.060) for a in np.linspace(0,2*np.pi,17)],.0120,WH,7,ref=(1,0,0),cap=False))
  # 顔
  hf=join([ell((0,1.020,.085),(.190,.180,.180)),ell((0,.960,.170),(.120,.090,.115))],.05);m.put('Head','Skin',body(hf,(-.23,.81,-.12),(.23,1.23,.32),.0150,760,C0,C1,hx('#ffe8c4'),.84,1.02,.45))
  mz=join([ell((.044,.965,.262),(.062,.047,.058)),ell((-.044,.965,.262),(.062,.047,.058)),ell((0,.930,.250),(.052,.034,.052))],.010);m.put('Head','Belly',surf(mz,(-.13,.88,.17),(.13,1.03,.35),.0100,360,lambda V,N:np.array([mix(C1,WH,sst(-.6,.6,n[1])) for n in N])))
  m.put('Head','Dark',surf(join([ell((0,1.012,.308),(.036,.022,.022)),ell((0,.995,.310),(.014,.018,.016))],.012),(-.05,.96,.27),(.05,1.05,.35),.0075,120,lambda V,N:np.array([mix(hx('#4a241c'),hx('#94584a'),sst(.1,1,n[1])) for n in N])))
  eyeM(m,hf,(0,1.030,.085),(.500,.0,.87),.046,.044,.12,.28,.42,(hx('#1c1210'),hx('#4a322a')),(-.16,.10,.34,.44),(W,CRM,hx('#e8c890')),.17,fr=.25)
  # 師範の 白い まゆ・ひげ
  for P,r in(([(.050,1.098,.255),(.110,1.120,.225),(.175,1.095,.165),(.205,1.040,.140)],.027),([(.022,.962,.318),(.075,.950,.318),(.125,.890,.290),(.135,.800,.270),(.118,.745,.275)],.026)):m.both('Head','Fur',tear(P,r,ramp(hx('#e4dccb'),WH,W),n=14,k=8,sq=.62,pk=.62,ref=(0,.3,1)))
  for x,L,r in((0,.200,.034),(.040,.165,.028)):
    z=tear([(x,.925,.268),(x*1.25,.925-L*.5,.290),(x*1.0,.925-L,.270)],r,ramp(hx('#e4dccb'),WH,W),n=11,k=8,sq=.6,pk=.55,ref=(1,0,0));(m.put if x==0 else m.both)('Head','Fur',z)
  # 耳
  for f,mt,c0,c1 in((ell((.165,1.195,.050),(.056,.056,.032)),'Skin',T1,T2),(ell((.166,1.190,.076),(.036,.036,.018)),'Fur',D1,T1)):m.both('Head',mt,surf(f,(.08,1.11,-.01),(.25,1.28,.12),.0100,150,lambda V,N:np.array([mix(c0,c1,sst(-.6,.8,n[1])) for n in N])))
  # たてがみ：顔の まわりから 放射に 広がる 毛の ふさ（茶と うす茶が かわりばんこ）
  c=A(0,1.000,.040)
  for row,(z,r0,L,w,n_,zs) in enumerate(((.110,.150,.180,.060,15,-.35),(.030,.160,.235,.072,15,-.60),(-.060,.120,.250,.078,13,-1.0),(-.115,.030,.215,.080,8,-1.3))):
    for i in range(n_):
      a=(i+(.5 if row%2 else 0))/n_*2*np.pi;d=A(math.sin(a),math.cos(a),0);dn=max(0,-math.cos(a));l=L*(1+.35*dn-.10*max(0,math.cos(a)));b=c+d*r0*A(1.05,1.0,1)+A(0,0,z-.04);e=nrm(d+A(0,-.12,zs*.6));dk=(i+row)%2
      m.put('Mantle','Fur',tear([b-e*.05,b+e*l*.50+d*.012,b+e*l+A(0,-.030*dn-.012,-.01)],w,ramp(D0,D1,D1,hx('#8a6048')) if dk else ramp(T0,T1,T2,T2),n=10,k=7,sq=.55,pk=.60,ref=tuple(np.cross(d,(0,0,1)))))
  # しっぽ
  tf=[[0,.420,-.215,.036],[.02,.330,-.380,.030],[.10,.320,-.540,.026],[.22,.430,-.640,.024],[.27,.520,-.650,.020]];m.put('Tail','Skin',surf(chain(tf,16),(-.05,.27,-.70),(.32,.57,-.17),.0120,260,lambda V,N:np.array([mix(T0,T1,sst(-.6,.8,n[1])) for n in N])));e=A(.265,.500,-.650)
  for d,L in(((.35,1,-.1),.200),((-.35,.9,-.2),.165),((.85,.6,.1),.160)):d=nrm(A(*d));m.put('Tail','Fur',tear([e-d*.04,e+d*L*.5,e+d*L],.050,ramp(D0,D1,hx('#8a6048')),n=11,k=8,sq=.75,pk=.5))
  m.write(OUT+'/N16-dojo-lion.glb')
# ---------------------------------------------------------------- 目の 位置だけ 直す 3体
def move(m,nm,d,c=None,k=1):
  nd=m.N[nm];d=A(*d);nd['o']=nd['o']+d
  for mt,L in nd['g'].items():nd['g'][mt]=[((V-(c if c is not None else 0))*k+(c if c is not None else 0)+d,N,F,C) for V,N,F,C in L]
def ray(m,nd,o,d):
  """もとの 形（三角形）に 線を 当てて、いちばん 外がわの 点と 向き"""
  o=A(*o);d=nrm(A(*d));b=(0,None,None)
  for L in m.N[nd]['g'].values():
    for V,N,F,C in L:
      T=V[F];e1=T[:,1]-T[:,0];e2=T[:,2]-T[:,0];h=np.cross(d,e2);a=(e1*h).sum(1);ok=np.abs(a)>1e-12;f=np.where(ok,1/np.where(ok,a,1),0);s=o-T[:,0];u=f*(s*h).sum(1);q=np.cross(s,e1);v=f*(q@d);t=f*(e2*q).sum(1);g=ok&(u>=-1e-6)&(v>=-1e-6)&(u+v<=1+1e-6)&(t>1e-4)
      if g.any():
        i=int(np.argmax(np.where(g,t,-1)))
        if t[i]>b[0]:n=nrm(np.cross(e1[i],e2[i]));b=(t[i],o+d*t[i],n if n@d>0 else -n)
  return b[1],b[2]
def kinoko(f,wide):
  m=load(SRC+f,f[:-4],skip=('HeadDetails',));dt=load(SRC+f,'x')
  # かさの 点：お皿の ように つき出て いたのを、かさの 丸みに はりつける
  for mt,L in dt.N['HeadDetails']['g'].items():
    for V,N,F,C in L:
      # つながった かたまりごとに
      par=list(range(len(V)));key={}
      def fd(i):
        while par[i]!=i:par[i]=par[par[i]];i=par[i]
        return i
      for i,p in enumerate(np.round(V*1e4).astype(int)):
        k=tuple(p)
        if k in key:par[fd(i)]=fd(key[k])
        key[k]=i
      for a,b,c in F:par[fd(a)]=fd(b);par[fd(b)]=fd(c)
      G_={}
      for i in np.unique(F):G_.setdefault(fd(i),[]).append(i)
      for g in G_.values():
        P=V[g];c=(P.min(0)+P.max(0))/2;w=(P.max(0)-P.min(0)).max()/2;p,n=ray(m,'Head',(0,c[1]-.02,0),(c[0],.0,c[2]));x,y,_=basis(n);m.put('HeadDetails',mt,ball(p,1,np.ones(3),12,6,(w*(.80 if wide else .95),w*(.80 if wide else .95),w*.26),np.stack([x,y,n],1)))
  X=.112 if wide else .078
  for s,x in(('.L',-1),('.R',1)):
    V=np.vstack([g[0] for L in m.N['Eye'+s]['g'].values() for g in L]);c=(V.min(0)+V.max(0))/2;y=.468;p,n=ray(m,'Body',(x*X,y,0),(0,0,1));d=A(x*X,y,p[2]+.004)-c;z=V[:,2];
    for nm in('Eye'+s,'EyeHighlight'+s):move(m,nm,d,c,A(.86 if wide else 1.0,.98,.75))
  # 小さな 口
  q=np.linspace(-1,1,9);P=[]
  for t in q:p,n=ray(m,'Body',(t*.030,.408-.012*(1-t*t),0),(0,0,1));P.append(p+n*.001)
  m.mat('Dark',rough=.4);m.put('Body','Dark',tube(P,.0055*np.cos(q*1.2)+.0008,hx('#4a2f62'),5))
  m.write(OUT+'/'+f)
def potsudake():kinoko('N23-spored-button.glb',0)
def parasodake():kinoko('N24-spore-parasol.glb',1)
def hamakimayu():
  m=load(SRC+'N27-leaf-cocoon.glb','N27-leaf-cocoon',skip=('Eye.L','Eye.R','EyeHighlight.L','EyeHighlight.R'));m.mat('EyeN',rough=.16);m.mat('EyeLight',rough=.3,em=(.8,.8,.8))
  for s,x in(('.L',-1),('.R',1)):
    p,n=ray(m,'Head',(0,.700,.145),(x*.50,.13,.86));n=nrm(n*.4+nrm(A(x*.42,.08,1)));bx,by,_=basis(n);RR=np.stack([bx,by,n],1);m.N['Eye'+s]['o']=p;m.N['EyeHighlight'+s]['o']=p+n*.02
    m.put('Eye'+s,'EyeN',ball(p,1,lambda V,N:np.array([mix(hx('#12201c'),hx('#2c403a'),sst(-.6,-1,q[1])) for q in N]),18,10,(.057,.070,.034),RR));h=p+n*.031-bx*np.sign(bx[0])*.018+by*.022;m.put('EyeHighlight'+s,'EyeLight',ball(h,1,CRM,9,6,(.0145,.020,.010),RR))
  m.write(OUT+'/N27-leaf-cocoon.glb')
ALL=dict(gekkahyou=gekkahyou,yoroiken=yoroiken,hakamajishi=hakamajishi,potsudake=potsudake,parasodake=parasodake,hamakimayu=hamakimayu)
if __name__=='__main__':
  for k,f in ALL.items():
    if len(sys.argv)<3 or k in sys.argv[2:]:f()
