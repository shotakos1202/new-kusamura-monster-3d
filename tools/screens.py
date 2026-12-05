"""スマホ縦・スマホ横・Fold7（開いた状態・縦横）で主な画面のスクリーンショットを撮って1枚にまとめる。
3Dは描かれない（three.jsを差し替えたモック）ので、文字・ボタン・枠の配置の確認用。
使い方: python3 tools/screens.py [出力.png] [ゲームのフォルダ（既定: dist/game。先に build_game.py を実行）]"""
import asyncio,sys,os,subprocess,time,shutil
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/screens.png';GD=os.path.abspath(sys.argv[2] if len(sys.argv)>2 else os.path.join(R,'dist','game'))
SIZES=[('スマホ縦',412,915),('スマホ横',915,412),('Fold7 開く（横長）',874,787),('Fold7 開く（縦長）',787,874)]
SCENES=['オープニング','フィールド','メニュー','手持ち','図鑑','バッグ','回復アイテム','会話','バトル','わざ選択','新しい技','対戦トレーナー','進化','開発モード']
MOCK=open(os.path.join(R,'tools','mock_three.js')).read()
async def shoot(p,W,H,tag):
  b=await p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or shutil.which('google-chrome'));pg=await b.new_page(service_workers='block',viewport={'width':W,'height':H},has_touch=True,is_mobile=True);errs=[]
  pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
  await pg.route('**/three.min.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'))
  await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort());await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
  await pg.goto('http://localhost:8790/index.html');await pg.wait_for_timeout(1200);await pg.evaluate("localStorage.clear()");await pg.evaluate("(async()=>{await DATA_READY;G.team=[newMon('hinokon',5)];G.slot=0;document.getElementById('title').style.display='none';await goMap('village','homeDoor',true);showField(true);G.mode='field'})()")
  await pg.evaluate("document.body.style.background='#6a9';document.querySelectorAll('#toast').forEach(e=>e.style.display='none')")
  shots=[]
  async def s(n):f=f'/tmp/_sc_{tag}_{len(shots)}.png';await pg.screenshot(path=f);shots.append(f)
  await pg.evaluate("void playOpening()");await pg.locator('#opening button').wait_for();await pg.wait_for_function("document.querySelector('#opening video')?.currentTime > 0");await s(0)
  await pg.locator('#opening button').click()
  await s(1)
  await pg.evaluate("__dbg.G.bag.potion=3;__dbg.G.bag.ball=5")
  for js in ("__dbg.menuOpen()","__dbg.menuOpenAt('party')","__dbg.dexSyncTeam();__dbg.menuOpenAt('dex')","__dbg.menuOpenAt('bag')"):
    await pg.evaluate("try{__dbg.menuClose()}catch(e){};"+js);await pg.wait_for_timeout(500);await s(len(shots))
  await pg.evaluate("G.team[0].hp=1;document.querySelector('#mnu [data-k=potion]').click();document.querySelector('#bagUse [data-i]').click()")
  await s(len(shots))
  await pg.evaluate("__dbg.menuClose()");await pg.wait_for_timeout(300)
  await pg.evaluate("void __dbg.say(['テスト用の会話です。長めの文章が入ったときに、文字がはみ出さないか、視界をふさぎすぎないかを確認します。'],'おかあさん')");await pg.wait_for_timeout(1500);await s(5)
  await pg.keyboard.press('KeyE');await pg.wait_for_timeout(600)
  await pg.evaluate("void __dbg.startBattle(__dbg.newMon('koroishi',5))")
  for i in range(80):
    await pg.wait_for_timeout(300)
    if await pg.evaluate("getComputedStyle(document.getElementById('cmd')).display!=='none'"):break
  await s(2)
  await pg.keyboard.press('KeyE');await pg.wait_for_timeout(500);await s(3)
  await pg.evaluate("menu?.close(menu.items.length-1);__dbg.G.team[0].moves=['butsukaru','hinoiki','niramitsukeru','kamitsuku'];void learnMove(__dbg.G.team[0],'moeagaru')")
  await pg.locator('#moves button',has_text='覚えない').wait_for()
  await s(len(shots))
  await pg.evaluate("menuKey('back')")
  await pg.evaluate("bmsg('また 勝負しよう。',4000,'しょうねんの タクミ');void showBattleTrainer(TRAINERS.r1_takumi)")
  await s(len(shots))
  await pg.evaluate("void evoAnim(__dbg.G.team[0],'homurakon')")
  await pg.get_by_text('進化',exact=True).wait_for()
  await s(len(shots))
  await pg.get_by_role('button',name='進化を やめる').tap()
  await pg.locator('#evoTag').wait_for(state='hidden')
  await pg.goto('http://localhost:8790/index.html')
  await pg.evaluate("(async()=>{await DATA_READY;G.team=[newMon('hinokon',5)];await goMap('village','homeDoor',true);$('title').style.display='none';showField(true);G.mode='field'})()")
  await pg.locator('#devBtn').tap()
  await pg.locator('#dev [data-t=etc]').tap()
  await s(len(shots))
  await b.close();return shots,errs
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8790'],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
  try:
    async with async_playwright() as p:
      res=[await shoot(p,W,H,i) for i,(n,W,H) in enumerate(SIZES)]
  finally:srv.terminate()
  sc=0.36;fn=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',18) if os.path.exists('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc') else None
  rows=[]
  for (n,W,H),(shots,errs) in zip(SIZES,res):
    ims=[Image.open(f).resize((int(W*sc),int(H*sc))) for f in shots];rows.append((n,ims,errs))
  TW=max(sum(i.width+8 for i in ims) for _,ims,_ in rows)+8;TH=sum(ims[0].height+34 for _,ims,_ in rows)+8
  o=Image.new('RGB',(TW,TH),'white');d=ImageDraw.Draw(o);y=4
  for n,ims,errs in rows:
    d.text((8,y),n+'： '+' / '.join(SCENES)+('  エラー:'+str(errs) if errs else ''),fill='black',font=fn);y+=28;x=8
    for i in ims:o.paste(i,(x,y));x+=i.width+8
    y+=ims[0].height+6
  o.save(OUT);print(OUT)
asyncio.run(main())
