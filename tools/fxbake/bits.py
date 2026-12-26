"""技の 演出で 使う 小さな 形（しずく・葉・花びら・いなずま・つめあとなど）を 1枚に ならべた 絵を 作る。8列×4行、1つ 128px（描くのは 4倍）。
明るさ＝色の こさ（暗い＝ふち、中くらい＝その色、明るい＝白っぽい）、透明度＝形。並びは game/js/elem.js の BIT と 同じ"""
import math,random,sys
import numpy as np,cairocffi as C,cv2
S=512;random.seed(5)
def new():
  s=C.ImageSurface(C.FORMAT_ARGB32,S,S);c=C.Context(s);c.scale(S,S);c.set_line_cap(C.LINE_CAP_ROUND);c.set_line_join(C.LINE_JOIN_ROUND);return s,c
def fin(s):
  a=np.frombuffer(s.get_data(),np.uint8).reshape(S,S,4).astype(np.float32);al=a[...,3:]/255;l=np.where(al>0,a[...,2:3]/np.maximum(al,1e-3),0)
  im=np.concatenate([l,al*255],2);pm=np.concatenate([im[...,:1]*al,al],2);sm=cv2.resize(pm,(128,128),interpolation=cv2.INTER_AREA);A=sm[...,1:];L=np.where(A>1e-3,sm[...,:1]/np.maximum(A,1e-3),0);return np.concatenate([L,A*255],2)
def g(c,v,a=1):c.set_source_rgba(v,v,v,a)
def lin(c,x0,y0,x1,y1,st):
  p=C.LinearGradient(x0,y0,x1,y1);[p.add_color_stop_rgba(o,v,v,v,a) for o,v,a in st];c.set_source(p)
def rad(c,x,y,r,st,fx=None,fy=None):
  p=C.RadialGradient(fx if fx is not None else x,fy if fy is not None else y,0,x,y,r);[p.add_color_stop_rgba(o,v,v,v,a) for o,v,a in st];c.set_source(p)
def drop(c,fat=1):# しずく（上が とがる）
  c.move_to(.5,.05);c.curve_to(.56,.30,.5+.28*fat,.46,.5+.28*fat,.66);c.curve_to(.5+.28*fat,.84,.5+.16*fat,.95,.5,.95);c.curve_to(.5-.16*fat,.95,.5-.28*fat,.84,.5-.28*fat,.66);c.curve_to(.5-.28*fat,.46,.44,.30,.5,.05);c.close_path()
def d_drop():
  s,c=new();drop(c);rad(c,.5,.68,.42,[(0,.52,1),(.55,.42,1),(.85,.24,1),(1,.14,1)],.46,.62);c.fill_preserve();g(c,.12);c.set_line_width(.022);c.stroke()
  c.save();c.translate(.40,.60);c.rotate(.25);c.scale(.045,.13);c.arc(0,0,1,0,7);c.restore();g(c,1);c.fill();c.arc(.60,.82,.05,0,7);g(c,.8);c.fill();return s
def d_ball():
  s,c=new();c.arc(.5,.5,.42,0,7);rad(c,.5,.5,.42,[(0,.55,1),(.6,.42,1),(.9,.26,1),(1,.16,1)],.42,.40);c.fill();c.save();c.translate(.36,.33);c.rotate(-.7);c.scale(.12,.065);c.arc(0,0,1,0,7);c.restore();g(c,1);c.fill();c.arc(.5,.5,.34,.4,1.3);g(c,.85);c.set_line_width(.035);c.stroke();return s
def d_foam():
  s,c=new();P=[(min(.80,max(.20,random.gauss(.5,.16))),min(.80,max(.20,random.gauss(.5,.13))),random.uniform(.05,.15)) for _ in range(34)]
  for x,y,r in sorted(P,key=lambda q:q[1]):
    c.arc(x,y,r,0,7);rad(c,x,y,r,[(0,1,1),(.6,.92,1),(.9,.6,1),(1,.38,1)],x-r*.25,y-r*.35);c.fill()
  return s
def d_streak():# 水の すじ・火花の すじ（よこ長）
  s,c=new();c.move_to(.02,.5);c.curve_to(.4,.44,.75,.36,.92,.40);c.curve_to(1.0,.44,1.0,.56,.92,.60);c.curve_to(.75,.64,.4,.56,.02,.5);c.close_path();lin(c,0,0,1,0,[(0,.25,1),(.5,.45,1),(1,1,1)]);c.fill();return s
def leaf(c,w,b):
  c.move_to(.5,.04);c.curve_to(.5+w,.22+b,.5+w*1.05,.62,.5,.93);c.curve_to(.5-w*1.05,.62,.5-w,.22+b,.5,.04);c.close_path()
def d_leaf(w=.40,b=0,n=6):
  s,c=new();leaf(c,w,b);c.save();c.clip_preserve();lin(c,.2,0,.8,0,[(0,.30,1),(.499,.42,1),(.501,.56,1),(1,.44,1)]);c.paint()
  c.set_line_width(.016);
  for i in range(n):
    y=.86-i*.72/n;l=.42
    for sg in(-1,1):
      c.move_to(.5,y);c.curve_to(.5+sg*.12,y-.05,.5+sg*.24,y-.12,.5+sg*l,y-.24);g(c,.74,.9);c.stroke()
  c.restore();c.new_path();leaf(c,w,b);g(c,.13);c.set_line_width(.028);c.stroke();c.move_to(.5,.10);c.line_to(.5,.99);g(c,.86);c.set_line_width(.028);c.stroke();return s
def d_petal():
  s,c=new();c.move_to(.5,.95);c.curve_to(.10,.70,.06,.25,.34,.08);c.curve_to(.42,.06,.47,.10,.5,.18);c.curve_to(.53,.10,.58,.06,.66,.08);c.curve_to(.94,.25,.90,.70,.5,.95);c.close_path();lin(c,.5,.05,.5,.95,[(0,.80,1),(.5,.60,1),(1,.34,1)]);c.fill_preserve();g(c,.24);c.set_line_width(.02);c.stroke()
  for k in(-.14,0,.14):c.move_to(.5,.88);c.curve_to(.5+k*.6,.6,.5+k,.45,.5+k*1.2,.28);g(c,.9,.55);c.set_line_width(.013);c.stroke()
  return s
def d_bubble():
  s,c=new();c.arc(.5,.5,.42,0,7);rad(c,.5,.5,.42,[(0,.5,.10),(.7,.5,.22),(.92,.45,.75),(1,.25,1)]);c.fill();c.arc(.5,.5,.41,0,7);g(c,.7);c.set_line_width(.02);c.stroke();c.arc(.5,.5,.31,3.5,4.6);g(c,1);c.set_line_width(.06);c.stroke();c.arc(.66,.68,.045,0,7);c.fill();return s
def d_flake():
  s,c=new()
  for w,v in((.075,.18),(.040,.92)):
    c.set_line_width(w);g(c,v)
    for i in range(6):
      a=i*math.pi/3;ca,sa=math.cos(a),math.sin(a);c.move_to(.5,.5);c.line_to(.5+ca*.43,.5+sa*.43)
      for r,l in((.20,.12),(.31,.10)):
        for q in(1,-1):b=a+q*.95;c.move_to(.5+ca*r,.5+sa*r);c.line_to(.5+ca*r+math.cos(b)*l,.5+sa*r+math.sin(b)*l)
    c.stroke()
  return s
def poly(c,P,v,ln=None):
  c.move_to(*P[0]);[c.line_to(*q) for q in P[1:]];c.close_path();g(c,v);c.fill_preserve();g(c,ln if ln is not None else v);c.set_line_width(.008);c.stroke()
def d_ice():
  s,c=new();o=[(.5,.02),(.70,.30),(.66,.72),(.5,.98),(.33,.74),(.30,.28)];poly(c,o,.4);poly(c,[(.5,.02),(.70,.30),(.52,.36)],.72);poly(c,[(.5,.02),(.52,.36),(.30,.28)],.98);poly(c,[(.30,.28),(.52,.36),(.48,.76),(.33,.74)],.62);poly(c,[(.52,.36),(.70,.30),(.66,.72),(.48,.76)],.36);poly(c,[(.33,.74),(.48,.76),(.5,.98)],.45);poly(c,[(.48,.76),(.66,.72),(.5,.98)],.24)
  c.move_to(*o[0]);[c.line_to(*q) for q in o[1:]];c.close_path();g(c,.16);c.set_line_width(.022);c.stroke();return s
def d_rock():
  s,c=new();o=[(.28,.12),(.66,.06),(.93,.36),(.86,.76),(.52,.95),(.14,.80),(.05,.42)];m=(.46,.42);sh=[.78,.60,.38,.24,.30,.50,.70]
  for i in range(7):poly(c,[o[i],o[(i+1)%7],m],sh[i])
  poly(c,[(.28,.12),(.66,.06),(.62,.34),(.36,.36)],.86);c.move_to(*o[0]);[c.line_to(*q) for q in o[1:]];c.close_path();g(c,.12);c.set_line_width(.026);c.stroke();return s
def star(c,n,r0,r1,j=0,ph=0):
  for i in range(2*n):
    r=(r0 if i%2 else r1*(1-random.random()*j));a=i*math.pi/n+ph;(c.line_to if i else c.move_to)(.5+math.cos(a)*r,.5+math.sin(a)*r)
  c.close_path()
def d_glint():
  s,c=new();star(c,4,.055,.49);rad(c,.5,.5,.5,[(0,1,1),(.10,1,1),(.30,.74,1),(.6,.52,1),(1,.34,1)]);c.fill();return s
def d_hit():
  s,c=new();random.seed(3);st=random.getstate();star(c,11,.23,.49,.38);g(c,.20);c.fill();random.setstate(st);c.save();c.translate(.5,.5);c.scale(.84,.84);c.translate(-.5,-.5);star(c,11,.23,.49,.38);c.restore();g(c,.52);c.fill();random.setstate(st);c.save();c.translate(.5,.5);c.scale(.50,.50);c.translate(-.5,-.5);star(c,11,.25,.49,.38);c.restore();g(c,1);c.fill();return s
def d_zap():# ちいさな いなずま
  s,c=new();P=[(.60,.02),(.26,.52),(.47,.52),(.34,.98),(.76,.40),(.54,.40),(.72,.02)];poly(c,P,.62);c.move_to(*P[0]);[c.line_to(*q) for q in P[1:]];c.close_path();g(c,.10);c.set_line_width(.045);c.stroke_preserve();g(c,.66);c.fill();poly(c,[(.60,.09),(.38,.46),(.55,.46),(.47,.74),(.64,.46),(.49,.46),(.655,.09)],1);return s
def cres(c,k=0):
  c.move_to(.06,.94);c.curve_to(.02+k,.40,.40,.02+k,.94,.06);c.curve_to(.52,.18+k*.6,.20+k*.6,.50,.06,.94);c.close_path()
def d_cres():
  s,c=new();cres(c);lin(c,0,.0,.5,.5,[(0,1,1),(.30,.85,1),(.50,.55,1),(1,.25,1)]);c.fill();return s
def d_claw():
  s,c=new()
  for i,(dx,l) in enumerate(((-.27,.86),(0,1),(.27,.86))):
    x=.5+dx;
    for w,v in((.075,.16),(.052,.55),(.024,1)):
      c.move_to(x+.13,.5-.46*l);c.curve_to(x+.10+w,.35,x+.02+w,.65,x-.13,.5+.46*l);c.curve_to(x-.02-w,.65,x+.06-w,.35,x+.13,.5-.46*l);c.close_path();g(c,v);c.fill()
  return s
def d_feather():
  s,c=new();c.move_to(.5,.03);c.curve_to(.80,.20,.78,.62,.52,.80);c.curve_to(.24,.66,.20,.24,.5,.03);c.close_path();lin(c,.2,0,.8,0,[(0,.42,1),(.5,.80,1),(.51,.58,1),(1,.30,1)]);c.fill_preserve();g(c,.12);c.set_line_width(.026);c.stroke()
  for y in(.30,.44,.58):
    for q in(1,-1):c.move_to(.5,y+.08);c.line_to(.5+q*.22,y-.06);g(c,.28,.8);c.set_line_width(.013);c.stroke()
  c.move_to(.5,.08);c.curve_to(.48,.5,.51,.8,.55,.98);g(c,.25);c.set_line_width(.022);c.stroke();return s
def d_flower():
  s,c=new()
  for i in range(5):
    a=i*math.pi*2/5-math.pi/2;x,y=.5+math.cos(a)*.25,.5+math.sin(a)*.25;c.save();c.translate(x,y);c.rotate(a);c.scale(.22,.17);c.arc(0,0,1,0,7);c.restore();rad(c,.5,.5,.48,[(0,.35,1),(.5,.62,1),(1,.85,1)]);c.fill_preserve();g(c,.22);c.set_line_width(.018);c.stroke()
  c.arc(.5,.5,.11,0,7);g(c,1);c.fill_preserve();g(c,.3);c.stroke();return s
def d_heart():
  s,c=new();c.move_to(.5,.92);c.curve_to(.10,.62,.02,.42,.08,.26);c.curve_to(.16,.04,.42,.06,.5,.28);c.curve_to(.58,.06,.84,.04,.92,.26);c.curve_to(.98,.42,.90,.62,.5,.92);c.close_path();rad(c,.4,.35,.6,[(0,.75,1),(.5,.5,1),(1,.3,1)]);c.fill_preserve();g(c,.14);c.set_line_width(.03);c.stroke();c.save();c.translate(.28,.28);c.rotate(-.6);c.scale(.09,.05);c.arc(0,0,1,0,7);c.restore();g(c,1);c.fill();return s
def d_note():
  s,c=new()
  for w,v in((.05,.12),(0,.72)):
    c.save();c.translate(.32,.80);c.rotate(-.35);c.scale(.17+w/2,.12+w/2);c.arc(0,0,1,0,7);c.restore();g(c,v);c.fill();c.set_line_width(.055+w);c.move_to(.46,.78);c.line_to(.46,.10);c.stroke();c.move_to(.46,.12);c.curve_to(.55,.28,.86,.26,.72,.55);c.stroke()
  return s
def d_ring():# 衝撃の 輪
  s,c=new();rad(c,.5,.5,.5,[(0,.5,0),(.62,.5,0),(.72,.30,.40),(.82,.45,1),(.89,.80,1),(.945,.42,1),(1,.2,0)]);c.paint();return s
def d_line():# 集中線の 1本（たて長、上が 太い）
  s,c=new();c.move_to(.40,.02);c.line_to(.60,.02);c.line_to(.5,.98);c.close_path();lin(c,.4,0,.6,0,[(0,.35,1),(.5,1,1),(1,.35,1)]);c.fill();return s
def d_wisp():# 人魂
  s,c=new();c.move_to(.56,.03);c.curve_to(.60,.22,.88,.36,.86,.64);c.curve_to(.84,.84,.68,.96,.5,.96);c.curve_to(.32,.96,.14,.84,.15,.62);c.curve_to(.16,.42,.32,.40,.36,.24);c.curve_to(.46,.30,.52,.18,.56,.03);c.close_path();rad(c,.5,.68,.52,[(0,1,1),(.32,.92,1),(.58,.55,1),(.88,.28,1),(1,.12,1)]);c.fill();return s
def d_scale():
  s,c=new();c.move_to(.5,.04);c.curve_to(.90,.20,.94,.62,.5,.96);c.curve_to(.06,.62,.10,.20,.5,.04);c.close_path();lin(c,.2,.1,.8,.9,[(0,.95,1),(.4,.6,1),(1,.22,1)]);c.fill_preserve();g(c,.12);c.set_line_width(.03);c.stroke();c.move_to(.5,.16);c.line_to(.5,.84);g(c,.85);c.set_line_width(.02);c.stroke();return s
def d_web():
  s,c=new()
  for w,v in((.028,.25),(.013,1)):
    c.set_line_width(w);g(c,v)
    for i in range(8):a=i*math.pi/4+.2;c.move_to(.5,.5);c.line_to(.5+math.cos(a)*.48,.5+math.sin(a)*.48)
    for r in(.13,.24,.35,.45):
      for i in range(8):
        a,b=i*math.pi/4+.2,(i+1)*math.pi/4+.2;m=(a+b)/2;c.move_to(.5+math.cos(a)*r,.5+math.sin(a)*r);k=r*.80;c.curve_to(.5+math.cos(m)*k,.5+math.sin(m)*k,.5+math.cos(m)*k,.5+math.sin(m)*k,.5+math.cos(b)*r,.5+math.sin(b)*r)
    c.stroke()
  return s
def d_sand():
  s,c=new();random.seed(8)
  for _ in range(90):
    x,y=random.gauss(.5,.17),random.gauss(.5,.17);r=random.uniform(.008,.030);v=random.choice((.3,.5,.75,.95));c.arc(x,y,r,0,7);g(c,v);c.fill()
  return s
def d_crack():
  s,c=new();random.seed(12);L=[]
  for i in range(9):
    a=i/9*6.28+random.uniform(-.2,.2);x=y=.5;P=[(x,y)];r=0
    while r<.44:
      st=random.uniform(.06,.12);a+=random.uniform(-.5,.5);x+=math.cos(a)*st;y+=math.sin(a)*st;r=math.hypot(x-.5,y-.5);P.append((x,y))
    L.append(P)
  for P in L:
    for i in range(len(P)-1):
      w=.050*(1-i/len(P))+.008;c.set_line_width(w);g(c,.12);c.move_to(*P[i]);c.line_to(*P[i+1]);c.stroke()
  return s
def d_arrow():# 上向きの 矢じるし（能力の 上がり下がり）
  s,c=new();P=[(.5,.04),(.94,.50),(.68,.50),(.68,.95),(.32,.95),(.32,.50),(.06,.50)];c.move_to(*P[0]);[c.line_to(*q) for q in P[1:]];c.close_path();lin(c,0,.04,0,.95,[(0,.98,1),(.35,.72,1),(1,.40,1)]);c.fill_preserve();g(c,.13);c.set_line_width(.05);c.stroke();return s
def d_star5():
  s,c=new();star(c,5,.20,.47,0,-math.pi/2+math.pi/5);rad(c,.45,.4,.55,[(0,1,1),(.4,.75,1),(1,.4,1)]);c.fill_preserve();g(c,.18);c.set_line_width(.03);c.stroke();return s
def d_smear():# なめらかな 弧（尾）
  s,c=new();c.move_to(.02,.62);c.curve_to(.35,.20,.70,.22,.98,.50);c.curve_to(.72,.40,.36,.42,.02,.62);c.close_path();lin(c,0,0,1,0,[(0,.2,0),(.4,.5,1),(1,1,1)]);c.fill();return s
def d_eye():
  s,c=new();c.move_to(.03,.5);c.curve_to(.25,.18,.75,.18,.97,.5);c.curve_to(.75,.82,.25,.82,.03,.5);c.close_path();g(c,1);c.fill_preserve();g(c,.12);c.set_line_width(.04);c.stroke();c.arc(.5,.5,.19,0,7);g(c,.45);c.fill();c.save();c.translate(.5,.5);c.scale(.06,.17);c.arc(0,0,1,0,7);c.restore();g(c,.05);c.fill();return s
L=[d_drop,d_ball,d_foam,d_streak,d_leaf,lambda:d_leaf(.24,.05,8),lambda:d_leaf(.50,.10,5),d_petal, d_bubble,d_flake,d_ice,d_rock,d_glint,d_hit,d_zap,d_cres, d_claw,d_feather,d_flower,d_heart,d_note,d_ring,d_line,d_wisp, d_scale,d_web,d_sand,d_crack,d_arrow,d_star5,d_smear,d_eye]
im=np.zeros((512,1024,2),np.float32)
for i,f in enumerate(L):y,x=divmod(i,8);im[y*128:y*128+128,x*128:x*128+128]=fin(f())
np.save(sys.argv[1],im.clip(0,255).astype(np.uint8))
