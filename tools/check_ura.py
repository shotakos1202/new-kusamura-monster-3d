"""裏エンディング（areas/ura.js）の 確認。本物の three.js で、長老に 話す → 図鑑 150体 → 相棒と ユイラ → ムービー → ミナモリが 仲間に なる までを 通す。
使い方: python3 tools/build_game.py && THREE_NPM=three@0.128.0 を入れた node_modules/three  python3 tools/check_ura.py [dist の 場所] [静止画の フォルダー]"""
import asyncio,sys,os,subprocess,time
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));GD=sys.argv[1] if len(sys.argv)>1 else os.path.join(R,'dist','game');SH=sys.argv[2] if len(sys.argv)>2 else None
TN=os.environ.get('THREE_NPM','/tmp/m/three/node_modules/three');PORT=8931
JS=r"""(async()=>{await DATA_READY;const out=[],ok=(c,m)=>out.push((c?'OK  ':'NG  ')+m);window.__LOG=[];
const say0=window.say;window.say=async(l,n)=>{__LOG.push(...[].concat(l).map(x=>(n||'')+'：'+x));};let ANS=[];window.choose=async o=>{__LOG.push('?'+o.join('/'));return ANS.length?ANS.shift():0;};window.wait=()=>Promise.resolve();
let mov=0,ret='end';const po=playOpening;window.playOpening=async s=>{mov++;__LOG.push('ムービー '+s);return ret;};
const has=t=>__LOG.some(l=>l.includes(t)),clr=()=>__LOG.length=0;
$('title').style.display='none';started=true;G.playerName='テスト';
ok(DEX.length===151&&MON.minamori.dex===151,'図鑑の 表 '+DEX.length);const b=MON.minamori.b;ok(b.reduce((x,y)=>x+y,0)===456,'能力の 合計 456');
ok(Object.values(MON).every(m=>m.ls.every(q=>MV[q[1]])),'技が すべて ある');
await devWarp(50,'mizutama');ok(G.mapName==='elder','ワープ '+G.mapName);/* 前に クリアした データ */delete G.bag.pocketbox;await elderTalk();ok(G.bag.pocketbox===1&&has('どこでもボックスを もらった')&&!G.flags.urTold&&G.mode==='field','長老から どこでもボックス');clr();let d=dexCount();ok(d.c===150&&d.all===150,'出会うまで 150／150（'+d.c+'／'+d.all+'）');
/* 図鑑が 足りない とき */delete G.dex.caught.koroishi;await elderTalk();ok(!G.flags.urTold&&has('150体 すべて'),'149体では はじまらない');G.dex.caught.koroishi=1;clr();
/* 1回目：ひみつ */await elderTalk();ok(G.flags.urTold&&has('図鑑')===false&&has('完成した')&&!mov,'1回目：お祝いと ひみつ');ok(G.mode==='field','1回目の あと 動ける');ok(has('ふたり おる')&&G.flags.urYu,'ユイラが 生まれた 夜の 話');const yd=dexDesc('yuira');clr();
/* ユイラが いない */const T=G.team.slice();G.team=T.filter(m=>m.id!=='yuira');await elderTalk();ok(!mov&&has('ユイラ')&&!has('最初の 相棒'),'ユイラが いないと 教えて くれる');clr();
G.team=T.filter(m=>!urLine('mizutama').includes(m.id));await elderTalk();ok(!mov&&has('最初の 相棒 '+MON.mizutama.n),'最初の 相棒が いないと 教えて くれる');clr();G.team=T;
/* あとに する */ANS=[1];await elderTalk();ok(!mov&&G.mode==='field'&&!G.flags.minamoriGot,'あとに する');clr();
/* 池へ */const n0=G.team.length;await elderTalk();ok(mov===1&&G.flags.minamoriGot,'ムービー → ゲット');const m=G.team.concat(G.box).find(x=>x.id==='minamori');ok(m&&m.lv===85&&m.moves.join()==='gokkannoibuki,psychokinesis,mn_mamori,mn_okaeri','Lv85・技 '+(m&&m.moves));ok(G.mapName==='village'&&G.mode==='field'&&!G.fsScene,'村で 動ける');ok(!G.map.npcs.some(c=>c.model==='elder'||c.kfRy===-1.0),'場面の 人が かたづく');ok(has('種の 声')&&has('ユイッ')&&!(G.map.mons||[]).some(m=>m.userData.id==='yuira'&&m.scale.x===0.62),'ユイラと ミナモリの 再会（あとかたづけも）');ok(dexDesc('yuira')!==yd&&dexDesc('minamori')===MON.minamori.ds,'図鑑：ユイラの ひみつが 書きたされる');d=dexCount();ok(d.c===151&&d.all===151,'図鑑 151／151');window.__S1=__LOG.slice();clr();
/* もう一度 */await goMap('elder','door',true);G.mode='field';ANS=[0];await elderTalk();ok(mov===2&&G.team.concat(G.box).filter(x=>x.id==='minamori').length===1,'もう一度 見ても 2体に ならない');ok(G.mode==='field','見た あと 動ける');ANS=[1];await elderTalk();ok(has('池の 水'),'話を する');
/* 読みこめない とき */delete G.flags.minamoriGot;G.team=T.slice(0,2).concat(T.filter(m=>m.id==='yuira'));G.box=[];ret='error';clr();await elderTalk();ok(G.flags.minamoriGot&&has('読みこめません'),'動画が だめでも 仲間に なる');
/* ほかの 相手の 手持ちに 出ない */let bad=0;for(let i=0;i<60;i++)if(JSON.stringify(egRoll()).includes('minamori'))bad++;ok(!bad,'リーグの 相手に 出ない');
window.playOpening=po;return out;})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server',str(PORT)],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.7);bad=0
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE','/usr/bin/google-chrome'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
      async def page(w,h):
        pg=await (await b.new_context(service_workers='block',viewport={'width':w,'height':h})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        async def js(r,f):await r.fulfill(body=open(os.path.join(TN,f)).read(),content_type='application/javascript')
        await pg.route('**/three.min.js',lambda r:js(r,'build/three.min.js'));await pg.route('**/GLTFLoader.js',lambda r:js(r,'examples/js/loaders/GLTFLoader.js'));await pg.route('**/fonts.g*/**',lambda r:r.abort())
        await pg.goto(f'http://localhost:{PORT}/index.html',wait_until='commit',timeout=120000);await pg.wait_for_function("typeof devWarp==='function'&&typeof playOpening==='function'",timeout=120000);await pg.wait_for_timeout(1500);return pg,errs
      pg,errs=await page(480,270)
      for l in await pg.evaluate(JS):print(l);bad+=l.startswith('NG')
      for e in errs+await pg.evaluate("(typeof ERRS!=='undefined'?ERRS:[]).map(e=>e.where+' '+e.msg)"):print('NG  エラー',e);bad+=1
      await pg.close()
      if SH:
        os.makedirs(SH,exist_ok=True)
        for nm,w,h in(('tate',390,844),('yoko',844,390),('fold',882,980)):
          pg,errs=await page(w,h);await pg.evaluate("""(async()=>{window.__hold=0;const s0=say;window.say=async(l,n)=>{const L=[].concat(l);if(L.some(x=>x.includes('おかえり、ミナモリ'))){window.__hold=1;await s0(L,n);}else if(L.some(x=>x.includes('最初の 相棒')||x.includes('手持ちに 入れて'))){window.__hold=2;await s0(L,n);}};window.choose=async()=>0;window.playOpening=async()=>'end';$('title').style.display='none';started=true;G.playerName='テスト';await devWarp(50,'hinokon');G.flags.urTold=1;elderTalk();})()""")
          for i in range(200):
            if await pg.evaluate("__hold"):break
            await pg.wait_for_timeout(250)
          await pg.wait_for_timeout(5000);await pg.screenshot(path=f'{SH}/{nm}.png')
          for e in errs:
            print('NG  ',nm,e);bad+=1
          await pg.close()
      await b.close()
  finally:srv.terminate()
  print('問題',bad,'件');sys.exit(1 if bad else 0)
asyncio.run(main())
