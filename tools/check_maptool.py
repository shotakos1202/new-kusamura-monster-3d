"""マップ管理ツール（dist/game/maptool.html）の動作確認。全マップを読み込んでエラーがないか確かめ、画面サイズ別のスクリーンショットを1枚にまとめる。
3Dは描かれない（three.jsを差し替えたモック）ので、真上の図・一覧・ワールドマップ・ボタン配置の確認用。
使い方: python3 tools/build_game.py && python3 tools/check_maptool.py [出力.png]"""
import asyncio,sys,os,subprocess,time,json
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/maptool.png';GD=os.path.join(R,'dist','game')
SIZES=[('スマホ縦',412,915),('スマホ横',915,412),('Fold7 開く',874,787)]
MOCK=open(os.path.join(R,'tools','mock_three.js')).read()
async def run(p,W,H,tag,check):
  b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page(viewport={'width':W,'height':H},has_touch=True,is_mobile=True);errs=[]
  pg.on('pageerror',lambda e:errs.append(str(e)[:300]));pg.on('console',lambda m:m.type=='error' and 'Failed to load resource' not in m.text and errs.append('console: '+m.text[:300]))
  await pg.route('**/three.min.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'))
  await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort());await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
  await pg.goto('http://localhost:8793/maptool.html#hanasaki');await pg.wait_for_timeout(2500);shots=[]
  async def s():f=f'/tmp/_mt_{tag}_{len(shots)}.png';await pg.screenshot(path=f);shots.append(f)
  if check:
    res=json.loads(await pg.evaluate("""(async()=>{const M=__mt;await M.mtAll();const out={};for(const k of Object.keys(M.MT.info)){M.mtLoad(k);const I=M.MT.info[k];
      out[k]={npc:I.npcs.length,tr:I.npcs.filter(n=>n.tr).length,doors:I.doors.map(d=>d.label),inter:I.inter.length,wild:I.wild.length,size:[Math.round(I.w),Math.round(I.d)]};}
      M.mtLoad('hanasaki');return JSON.stringify(out);})()"""))
    for k,v in res.items():print(k,v)
  await pg.evaluate("__mt.mtView('2d')");await pg.wait_for_timeout(300);await s()
  await pg.evaluate("__mt.mtPick(0,-9.5,1)");await pg.wait_for_timeout(200);await s()
  await pg.evaluate("__mt.mtView('list')");await pg.wait_for_timeout(1200);await s()
  await pg.evaluate("__mt.mtView('world');__mt.MT.w.sel=2;__mt.mtView('world')");await pg.wait_for_timeout(500);await s()
  await pg.evaluate("__mt.mtView('3d')");await pg.wait_for_timeout(300);await s()
  await b.close();return shots,errs
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8793'],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);rows=[];bad=[]
  try:
    async with async_playwright() as p:
      for i,(n,W,H) in enumerate(SIZES):
        shots,errs=await run(p,W,H,str(i),i==0);rows.append((n,shots))
        if errs:bad.append((n,errs))
  finally:srv.terminate()
  ims=[[Image.open(f) for f in sh] for _,sh in rows];sc=0.5;cw=max(sum(int(im.width*sc)+8 for im in r) for r in ims);ch=sum(int(max(im.height for im in r)*sc)+28 for r in ims)
  out=Image.new('RGB',(cw,ch),'white');d=ImageDraw.Draw(out);y=0
  fn=next((ImageFont.truetype(f,16) for f in ('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc','/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc') if os.path.exists(f)),None)
  for (n,_),r in zip(rows,ims):
    d.text((4,y+4),n,fill='black',font=fn);y+=26;x=0
    for im in r:t=im.resize((int(im.width*sc),int(im.height*sc)));out.paste(t,(x,y));x+=t.width+8
    y+=int(max(im.height for im in r)*sc)+2
  out.save(OUT);print(OUT)
  for n,e in bad:print('エラー',n,e)
  if bad:sys.exit(1)
asyncio.run(main())
