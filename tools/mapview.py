"""マップを真上から見た図（2D）を描く。3Dが描けない環境で、配置・道・草むら・当たり判定を確かめる用。
使い方: python3 tools/mapview.py マップ名 [出力.png] [スポーン名]   例: python3 tools/mapview.py hanasaki /tmp/h.png
色：茶=道 / 薄茶=わき道 / 黄緑=草むら / 濃緑=背の高い草むら / 青=水 / 灰=通れない / 橙=段差・台（数字は高さ）/ 赤丸=人 / 黄=調べられる所 / 紫=出入口"""
import asyncio,sys,os,subprocess,time,json
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAME=sys.argv[1] if len(sys.argv)>1 else 'village';OUT=sys.argv[2] if len(sys.argv)>2 else f'/tmp/map_{NAME}.png';SP=sys.argv[3] if len(sys.argv)>3 else None
GD=os.path.join(R,'dist','game');MOCK=open(os.path.join(R,'tools','mock_three.js')).read()
JS="""(async()=>{const D=__dbg;await D.goMap(%s,%s,true);await new Promise(r=>setTimeout(r,300));const m=D.G.map;
const A=a=>Array.isArray(a)?{r:a}:a;return JSON.stringify({bounds:m.bounds,areas:m.areas||[m.bounds],paths:m.paths,trails:m.trails.map(A),tall:m.tall.map(A),deep:m.deep.map(d=>({a:A(d.a),y:d.y})),water:m.water,blocks:m.blocks,circles:m.circles,solids:m.solids,ladders:m.ladders.map(l=>l.r),
npcs:m.npcs.map(n=>({x:n.x0,z:n.z0,t:!!n.trainer})),inter:m.inter.map(o=>[o.x,o.z]),triggers:m.triggers.map(t=>t.r),spawns:m.spawns});})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8792'],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page();errs=[]
      pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
      await pg.route('**/three.min.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'))
      await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort());await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
      await pg.goto('http://localhost:8792/index.html');await pg.wait_for_timeout(1200);await pg.evaluate("localStorage.clear()");await pg.keyboard.press('Enter');await pg.wait_for_timeout(3000)
      d=json.loads(await pg.evaluate(JS%(json.dumps(NAME),json.dumps(SP))));await b.close()
  finally:srv.terminate()
  if errs:print('エラー',errs)
  xs=[a[0] for a in d['areas']]+[a[1] for a in d['areas']];zs=[a[2] for a in d['areas']]+[a[3] for a in d['areas']]
  x0,x1,z0,z1=min(xs)-1,max(xs)+1,min(zs)-1,max(zs)+1;S=max(6,min(22,int(1400/max(x1-x0,z1-z0))))
  W,H=int((x1-x0)*S),int((z1-z0)*S);im=Image.new('RGB',(W,H),(120,170,90));dr=ImageDraw.Draw(im,'RGBA')
  P=lambda x,z:((x-x0)*S,(z-z0)*S)
  def rect(r,fill,outline=None):a=P(r[0],r[2]);c=P(r[1],r[3]);dr.rectangle([min(a[0],c[0]),min(a[1],c[1]),max(a[0],c[0]),max(a[1],c[1])],fill=fill,outline=outline)
  def shape(a,fill):
    if 'r' in a and a['r']:rect(a['r'],fill)
    elif 'e' in a:x,z,rx,rz=a['e'];dr.ellipse([*P(x-rx,z-rz),*P(x+rx,z+rz)],fill=fill)
    elif 'a' in a and 'b' in a:
      (ax,az),(bx,bz),w=a['a'],a['b'],a.get('w',1);dr.line([P(ax,az),P(bx,bz)],fill=fill,width=max(1,int(w*2*S)))
  for a in d['areas']:rect(a,(140,190,105))
  for w in d['water']:shape(w,(70,140,220,230))
  for t in d['tall']:shape(t,(170,215,80,200))
  for t in d['deep']:shape(t['a'],(40,110,50,220))
  for t in d['trails']:shape(t,(200,170,120,230))
  for r in d['paths']:rect(r,(170,130,85))
  for s in d['solids']:
    if s.get('c'):x,z,r=s['c'];dr.ellipse([*P(x-r,z-r),*P(x+r,z+r)],fill=(220,150,70,170))
    else:rect(s['r'],(220,150,70,150),(150,90,40))
  for r in d['blocks']:rect(r,(70,70,75,200))
  for x,z,r in d['circles']:dr.ellipse([*P(x-r,z-r),*P(x+r,z+r)],fill=(50,60,45,210))
  for r in d['ladders']:rect(r,(255,255,255,200))
  for r in d['triggers']:rect(r,(180,80,220,170))
  for x,z in d['inter']:dr.ellipse([*P(x-0.35,z-0.35),*P(x+0.35,z+0.35)],fill=(255,220,40))
  for n in d['npcs']:dr.ellipse([*P(n['x']-0.4,n['z']-0.4),*P(n['x']+0.4,n['z']+0.4)],fill=(230,40,40) if not n['t'] else (255,120,0),outline='white')
  fn=None
  for f in ('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc','/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc'):
    if os.path.exists(f):fn=ImageFont.truetype(f,max(10,S));break
  for k,(x,z,*_) in d['spawns'].items():dr.text(P(x,z),'▼'+k,fill='white',font=fn)
  for gx in range(int(x0)//10*10,int(x1)+1,10):dr.line([P(gx,z0),P(gx,z1)],fill=(255,255,255,40))
  for gz in range(int(z0)//10*10,int(z1)+1,10):dr.line([P(x0,gz),P(x1,gz)],fill=(255,255,255,40));dr.text(P(x0,gz),str(gz),fill='white',font=fn)
  im.save(OUT);print(OUT,f'{x1-x0:.0f}x{z1-z0:.0f}m')
asyncio.run(main())
