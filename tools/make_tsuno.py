"""ツノリュウ（069）と オオツノリュウ（070）の 3Dモデルを 作る（本人と 画像で 決めた 形・2026-12-31）。
使い方: python3 tools/make_tsuno.py [出力フォルダ]   （省略すると assets/models/monsters）。道具は tools/monkit.py
作りこみすぎた 前の 版（岩と 結晶の よろい）は コミット b815217 に ある"""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from monkit import *
OUT=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','models','monsters')
IV0,IV1,IV2=hx('#6d5140'),hx('#d9bf92'),hx('#fff4d6')
def scutes(m,nd,mt,f,rows,ang,th,c0,c1,nu=9):
  """おなかの 板：rows＝[(中心, 前後の 向き, 幅)]。体の 表面に そって 丸く まく"""
  for ctr,ax,w in rows:
    ax=nrm(A(*ax));dn=nrm(A(0,-1,0)-ax*(A(0,-1,0)@ax));sd=A(1,0,0);G=np.zeros((5,nu,3));K=np.zeros((5,nu,3))
    for j,q in enumerate(np.linspace(-ang,ang,nu)):
      d=dn*math.cos(q)+sd*math.sin(q);e=(1-(abs(q)/ang)**4)
      for i,(u,h) in enumerate(((-.5,-.02),(-.44,th),(0,th*1.15),(.40,th*.7),(.5,-.02))):
        s=hit(f,A(*ctr)+ax*u*w*(.55+.45*e),d,.6,260);G[i,j]=s+d*h*(e*.85+.15 if h>0 else 1);K[i,j]=mix(c1,c0,(u+.5)*.9)*(1-.18*(abs(q)/ang)**2)
    V,N,F,C=sheet(G,K);dd=nrm(V-A(*ctr));
    if (N*dd).sum()<0:N=-N;F=F[:,::-1]
    m.put(nd,mt,(V,N,F,C))
def chest(cs,phis,w):
  """のど→胸→おなか：向きを 前から 下へ まわしながら ならべる"""
  return [((0,y,z),(0,math.cos(math.radians(q)),math.sin(math.radians(q))),w) for (y,z),q in zip(cs,phis)]
def claws(m,nd,c,dirs,L,r,mt='Horn',col=None):
  col=col or ramp(IV0,IV1,IV2)
  for (x,z),k in dirs:
    d=nrm(A(x,0,z));b=A(*c)+d*k;m.pair(nd,mt,horn([b-d*L*.35+A(0,r*.3,0),b+d*L*.25+A(0,r*.75,0),b+d*L*.72+A(0,-r*.05,0),b+d*L+A(0,-r*1.1,0)],r,r*.10,col,5,6,pw=1.3))
SK,SKB,PALE,DARK=hx('#8c62ae'),hx('#69458c'),hx('#eadcf0'),hx('#4d3458')
IVD,IV,IVT=hx('#cdbb9c'),hx('#f1e6cc'),hx('#fffaea');LI0,LI1=hx('#8d6aa8'),hx('#e3cdee');PK0,PK1=hx('#8a4f86'),hx('#c98cc4')
def mats2(m):
  m.mat('Skin',.62);m.mat('Dark',.45);m.mat('Belly',.65);m.mat('Horn',.42);m.mat('Spike',.6);m.mat('Eye',.15);m.mat('EyeLight',.1,em=A(.9,.9,.9))
SKD=hx('#43265f')
def fin(b,d,L,w,c0,c1,seed,lean=.42):
  """背びれ：前後に 広い、うしろへ 反った とがった 板"""
  d=nrm(A(*d));b=A(*b);side=nrm(np.cross(A(0,0,1),d));fw=np.cross(d,side);P=[];K=[];g=np.random.RandomState(seed)
  for t,q in ((-.12,1.0),(.18,1.06),(.45,.80),(.74,.44)):
    c=b+d*L*t-fw*L*lean*t*t;k=mix(c0,c1,sst(.05,.85,t));j=1+g.uniform(-.05,.05);P+=[c+fw*w*q*j,c+side*w*.36*q+fw*w*.25*q,c-fw*w*q*.92,c-side*w*.36*q+fw*w*.25*q];K+=[k*.92,k*1.04,k*.80,k*1.04]
  P.append(b+d*L-fw*L*lean);K.append(c1);F=[]
  for i in range(3):
    for q in range(4):
      a,e=i*4+q,i*4+(q+1)%4;F+=[[a,e,e+4],[a,e+4,a+4]]
  F+=[[12+q,12+(q+1)%4,16] for q in range(4)];V=np.array(P);F=np.array(F);T=V[F];n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);ax=np.array([b+d*((x-b)@d)-fw*L*lean*max(0,((x-b)@d)/L)**2 for x in T.mean(1)]);bad=(n*(T.mean(1)-ax)).sum(1)<0;F[bad]=F[bad][:,::-1];return flat(V,F,np.clip(np.array(K),0,1))
def sk(lo,hi,band=0,bw=20):
  def c(V,N):
    k=mix(mix(SK*.86,SK,sst(-.7,.1,N[:,1])),SKB,.8*sst(.45,.95,N[:,1])*sst(lo,hi,V[:,1]))
    if band:k=mix(k,SKD,sst(.15,.40,np.sin(V[:,2]*bw+np.abs(V[:,0])*bw*.5))*sst(-.25,.25,N[:,1])*band);k=mix(k,SKD,.55*band*sst(.80,.97,N[:,1])*sst(lo,hi,V[:,1]))
    return k
  return c
def sk0(lo,hi):
  return lambda V,N:mix(mix(SK*.86,SK,sst(-.7,.1,N[:,1])),SKB,.8*sst(.45,.95,N[:,1])*sst(lo,hi,V[:,1]))
def box(c,r,p=.03):return tuple(c[i]-r[i]-p for i in range(3)),tuple(c[i]+r[i]+p for i in range(3))
def E_(c,r,n,col,h=.012):
  lo,hi=box(c,r);return surf(ell(c,r),lo,hi,h,n,lambda V,N:np.broadcast_to(col,V.shape)*(1-.16*sst(.2,-.8,N[:,1]))[:,None])
def eyes(m,c,n,w,h,cols,slit):
  e,hl,_=eye(A(*c),nrm(A(*n)),w,h,ramp(*cols),hx('#1c1024'),hx('#140a18'),slit,kn=18);m.pair('Eye','Eye',e);m.pair('EyeHighlight','EyeLight',hl(-.28,.36,w*.24))
def nodes(m,hd,tail,te,re,fo,ey,arm):
  m.node('Body',None,(0,0,0));m.node('Head',None,hd);m.node('DorsalArmor','Body',arm);m.node('Tail',None,tail);m.node('TailEnd','Tail',te)
  for s,x in (('.L',-1),('.R',1)):
    m.node('Rear'+s,None,(x*re[0],re[1],re[2]));m.node('Fore'+s,None,(x*fo[0],fo[1],fo[2]));m.node('Eye'+s,'Head',(x*ey[0],ey[1],ey[2]),painK=1.1,painCol=0xfff2ff);m.node('EyeHighlight'+s,'Head',(x*ey[0],ey[1]+.02,ey[2]+.02))
def child():
  m=Model('069-tsunoryuu','tools/make_tsuno.py');mats2(m);nodes(m,(0,.56,.20),(0,.42,-.36),(0,.34,-.62),(.16,.36,-.24),(.17,.40,.15),(.135,.755,.485),(0,.6,-.05))
  bf=join([chain([[0,.42,-.30,.165],[0,.445,-.10,.205],[0,.46,.10,.205],[0,.53,.22,.150]],12),ell((.115,.46,.14),(.095,.125,.115)),ell((-.115,.46,.14),(.095,.125,.115)),ell((.11,.41,-.24),(.095,.125,.125)),ell((-.11,.41,-.24),(.095,.125,.125))],.05);c=sk(.45,.65,.85,31)
  m.put('Body','Skin',surf(bf,(-.26,.18,-.52),(.26,.74,.42),.015,1000,c));scutes(m,'Body','Belly',bf,chest(((.58,.20),(.53,.17),(.49,.13),(.46,.07),(.44,-.01),(.43,-.10)),(14,34,56,78,90,92),.108),.80,.015,PALE*.72,PALE,7)
  hf=join([ell((0,.735,.33),(.225,.198,.205)),chain([[0,.52,.18,.135],[0,.64,.26,.14]],4)]+[chain([[x*.070,.812,.500,.020],[x*.125,.838,.480,.030],[x*.185,.850,.400,.020]],8) for x in(1,-1)],.035)
  m.put('Head','Skin',surf(hf,(-.27,.36,.02),(.27,.97,.58),.0135,980,sk(.75,.95,.6,26)))
  m.put('Head','Dark',E_((0,.675,.520),(.165,.098,.130),420,DARK));m.put('Head','Belly',E_((0,.600,.440),(.130,.062,.140),200,PALE))
  mf=ell((0,.675,.520),(.165,.098,.130));m.both('Head','Dark',ball(hit(mf,(.045,.70,.55),(.15,.35,1),.4),.013,hx('#1c1022'),7,4))
  eyes(m,(.135,.768,.478),(.52,.10,.85),.042,.050,(hx('#e08a1c'),hx('#ffc23c'),hx('#ffe588')),.42)
  hc=ramp(IVD,IV,IVT);m.both('Head','Horn',horn([(0.1100,0.8650,0.3100),(0.1748,0.9694,0.2776),(0.2360,1.0702,0.3028),(0.2540,1.1494,0.3964),(0.2324,1.1818,0.4900)],.068,.002,hc,18,9,pw=1.1,ridge=.13,rn=7))
  m.both('Head','Spike',rock((.190,.760,.29),(1,.40,-.65),.175,.050,LI0,LI1,3),rock((.185,.655,.30),(1,-.10,-.60),.145,.044,IVD,IVT,4))
  m.both('Head','Horn',horn([(.090,.610,.590),(.098,.648,.608),(.098,.685,.612)],.017,.001,hc,4,6,ref=(1,0,0)))
  claws(m,'Fore',(.200,.040,.195),[((-.42,1),.085),((0,1),.098),((.42,1),.085)],.050,.026,col=ramp(IV,IVT));claws(m,'Rear',(.195,.038,-.205),[((-.42,1),.080),((0,1),.092),((.42,1),.080)],.046,.024,col=ramp(IV,IVT))
  # 足
  f=chain([[.165,.42,.14,.122],[.205,.26,.120,.088],[.200,.12,.170,.078]],9);r=chain([[.160,.37,-.23,.128],[.200,.24,-.19,.090],[.195,.13,-.232,.068]],9)
  leg=lambda V,N:mix(SK*.86,SK,sst(-.6,.4,N[:,1]))
  m.pair('Fore','Skin',surf(f,(.02,.02,-.02),(.33,.56,.30),.0135,330,leg));m.pair('Rear','Skin',surf(r,(.02,.02,-.40),(.33,.53,-.08),.0135,330,leg))
  m.pair('Fore','Dark',E_((.200,.066,.195),(.100,.066,.120),190,DARK));m.pair('Rear','Dark',E_((.195,.064,-.205),(.094,.064,.115),190,DARK))
  for i,(z,L,w) in enumerate(((.15,.175,.058),(.03,.230,.070),(-.10,.245,.073),(-.225,.200,.064),(-.335,.145,.050))):
    b=hit(bf,(0,.44,z),(0,1,0),.5);m.put('DorsalArmor','Spike',fin(b,(0,1,-.12),L,w,*((IVD,IVT) if i%2 else (LI0,LI1)),10+i))
  for i,(z,L,w) in enumerate(((.05,.130,.044),(-.08,.140,.046),(-.20,.120,.042))):
    d=A(math.sin(.80),math.cos(.80),0);b=hit(bf,(0,.44,z),d,.5);m.both('DorsalArmor','Spike',rock(b,d+A(0,0,-.55),L,w,PK0,PK1,15+i))
  m.put('Tail','Skin',surf(chain([[0,.42,-.33,.135],[0,.37,-.50,.105],[0,.34,-.62,.080]],8),(-.17,.20,-.72),(.17,.58,-.17),.015,220,c))
  m.put('TailEnd','Skin',surf(chain([[0,.34,-.62,.080],[0,.35,-.74,.058],[0,.42,-.86,.034]],8),(-.1,.22,-.92),(.1,.48,-.52),.012,180,c));m.put('Tail','Spike',fin((0,.495,-.45),(0,1,-.2),.118,.043,IVD,IVT,21));m.put('Tail','Spike',fin((0,.430,-.57),(0,1,-.25),.098,.038,LI0,LI1,22));m.put('TailEnd','Spike',fin((0,.395,-.70),(0,1,-.3),.100,.036,IVD,IVT,23),rock((0,.430,-.865),(0,1,-.9),.155,.040,IVD,IVT,20));m.both('TailEnd','Spike',rock((.015,.420,-.850),(1,.55,-.6),.120,.034,LI0,LI1,24))
  m.scale(list(m.N),(0,0,0),(1.08,.93,.95))
  m.write(OUT+'/069-tsunoryuu.glb')
def adult():
  m=Model('070-ootsunoryuu','tools/make_tsuno.py');mats2(m);nodes(m,(0,.74,.34),(0,.56,-.50),(0,.44,-.86),(.23,.50,-.36),(.26,.60,.22),(.150,.985,.70),(0,.85,-.05))
  two=lambda c,r:[ell(c,r),ell((-c[0],c[1],c[2]),r)]
  bf=join([chain([[0,.56,-.42,.205],[0,.60,-.14,.260],[0,.67,.14,.285],[0,.74,.32,.215]],14)]+two((.20,.72,.18),(.155,.215,.190))+two((.09,.60,.32),(.115,.120,.110))+two((.16,.53,-.36),(.140,.185,.175)),.065);c=sk(.65,.95,.9,21)
  m.put('Body','Skin',surf(bf,(-.40,.26,-.70),(.40,1.02,.60),.0195,1500,c));scutes(m,'Body','Belly',bf,chest(((.80,.32),(.74,.29),(.68,.25),(.64,.18),(.62,.08),(.60,-.03),(.59,-.15),(.57,-.27)),(12,30,48,66,80,88,90,92),.132),.82,.020,PALE*.70,PALE,7)
  hf=join([ell((0,.950,.50),(.250,.215,.235)),chain([[0,.70,.32,.205],[0,.86,.42,.19]],4)]+[chain([[x*.070,1.022,.715,.026],[x*.140,1.062,.690,.040],[x*.225,1.095,.580,.028]],8) for x in(1,-1)],.04)
  m.put('Head','Skin',surf(hf,(-.32,.46,.08),(.32,1.22,.82),.017,1150,sk(.98,1.18,.7,20)))
  mc,mr=(0,.880,.745),(.180,.112,.175);m.put('Head','Dark',E_(mc,mr,460,DARK));m.put('Head','Belly',E_((0,.790,.640),(.150,.072,.190),260,PALE))
  mf=ell(mc,mr);m.both('Head','Dark',ball(hit(mf,(.055,.92,.80),(.2,.45,1),.4),.016,hx('#1c1022'),7,4))
  hc=ramp(IVD,IV,IVT)
  m.both('Head','Horn',horn([(.105,.795,.800),(.136,.860,.840),(.140,.945,.860)],.034,.002,hc,5,6,ref=(1,0,0)))  # 下あごの キバ
  eyes(m,(.150,.992,.690),(.55,.08,.83),.048,.046,(hx('#c81c14'),hx('#ff6a1c'),hx('#ffc850')),.32)
  m.both('Head','Horn',horn([(0.1300,1.0800,0.4700),(0.3000,1.2075,0.3807),(0.4487,1.3690,0.4105),(0.4955,1.5135,0.5805),(0.4445,1.5815,0.7760),(0.3638,1.5900,0.9077)],.108,.002,hc,26,10,pw=1.08,ridge=.14,rn=10))
  m.put('Head','Horn',horn([(0,.950,.850),(0,1.090,.900),(0,1.205,1.010),(0,1.255,1.110)],.068,.002,hc,11,8,ridge=.12,rn=5,ref=(1,0,0)))
  for i,(b,d,L,w,k) in enumerate((((.215,.980,.42),(1,.25,-.62),.250,.066,(IVD,IVT)),((.205,.860,.44),(1,-.20,-.55),.200,.056,(PK0,PK1)))):m.both('Head','Spike',rock(b,d,L,w,*k,30+i))
  m.put('Head','Spike',fin((0,1.130,.40),(0,1,-.45),.260,.075,LI0,LI1,34))
  f=chain([[.260,.64,.19,.185],[.325,.42,.130,.135],[.318,.18,.225,.108]],10);r=chain([[.225,.49,-.34,.178],[.290,.33,-.26,.122],[.282,.17,-.345,.086]],10)
  leg=lambda V,N:mix(SK*.84,SK,sst(-.6,.4,N[:,1]))
  m.pair('Fore','Skin',surf(f,(.05,.03,.00),(.50,.82,.40),.017,560,leg));m.pair('Rear','Skin',surf(r,(.04,.03,-.56),(.44,.69,-.16),.017,480,leg))
  m.pair('Fore','Dark',E_((.318,.088,.250),(.138,.088,.158),230,DARK,.015));m.pair('Rear','Dark',E_((.282,.078,-.315),(.120,.078,.142),210,DARK,.014))
  cl=ramp(IV,IVT);claws(m,'Fore',(.318,.055,.250),[((-.45,1),.125),((0,1),.142),((.45,1),.125)],.066,.036,col=cl);claws(m,'Rear',(.282,.050,-.315),[((-.45,1),.110),((0,1),.128),((.45,1),.110)],.058,.031,col=cl)
  m.pair('Fore','Spike',rock((.360,.76,.16),(.9,.95,-.45),.300,.090,IVD,IVT,40),rock((.395,.66,.20),(1,.30,-.35),.215,.072,LI0,LI1,41))
  for i,(z,L,w) in enumerate(((.26,.330,.092),(.11,.480,.116),(-.05,.540,.124),(-.21,.470,.114),(-.35,.350,.094),(-.47,.250,.072))):
    b=hit(bf,(0,.60,z),(0,1,0),.7);m.put('DorsalArmor','Spike',fin(b,(0,1,-.12),L,w,*((IVD,IVT) if i%2 else (LI0,LI1)),50+i))
  for i,(z,L,w) in enumerate(((.12,.230,.070),(-.03,.260,.076),(-.18,.240,.070),(-.32,.190,.060))):
    d=A(math.sin(.72),math.cos(.72),0);b=hit(bf,(0,.60,z),d,.7);m.both('DorsalArmor','Spike',rock(b,d+A(0,0,-.50),L,w,PK0,PK1,60+i))
  m.put('Tail','Skin',surf(chain([[0,.56,-.45,.180],[0,.49,-.68,.145],[0,.44,-.86,.112]],9),(-.23,.26,-1.0),(.23,.78,-.24),.020,280,c));m.put('TailEnd','Skin',surf(chain([[0,.44,-.86,.112],[0,.45,-1.02,.080],[0,.54,-1.17,.048]],9),(-.14,.28,-1.24),(.14,.63,-.72),.016,240,c))
  for nd,b,L,w,k in (('Tail',(0,.700,-.55),.260,.078,(LI0,LI1)),('Tail',(0,.610,-.72),.220,.068,(IVD,IVT)),('TailEnd',(0,.545,-.88),.180,.058,(LI0,LI1)),('TailEnd',(0,.525,-1.02),.140,.046,(IVD,IVT))):m.put(nd,'Spike',fin(b,(0,1,-.25),L,w,*k,int(L*1000)))
  m.put('TailEnd','Spike',rock((0,.555,-1.18),(0,1,-.8),.290,.074,IVD,IVT,71));m.both('TailEnd','Spike',rock((.02,.540,-1.16),(1,.45,-.55),.200,.058,LI0,LI1,72))
  m.scale(list(m.N),(0,0,0),(1.17,.96,.94))
  m.write(OUT+'/070-ootsunoryuu.glb')
if __name__=='__main__':child();adult()
