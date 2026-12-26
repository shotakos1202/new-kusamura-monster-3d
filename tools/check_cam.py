"""技の演出のあと、カメラが寄ったまま固まらないかの確認。全部の演出を再生し、終わったあとに引きに戻っているかを見る。
使い方: python3 tools/build_game.py && python3 tools/check_cam.py（数分かかる）"""
import asyncio,sys,os,subprocess,time,json
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));GD=os.path.join(R,'dist','game')
MOCK=open(os.path.join(R,'tools','mock_three.js')).read()
JS=r"""(async()=>{await DATA_READY;const out=window.__out=[];
G.team=[newMon('raidenga',25)];G.party=G.team[0];G.mode='field';
startBattle(newMon('namitama',19),false);
for(let i=0;i<300;i++){await wait(100);if(B.on&&B.pm&&B.em&&$('cmd').style.display!=='none')break;}
out.push('start w='+B.cam.w.toFixed(2)+' intro='+B.intro);
SET.bspd=3;const keys=Object.keys(NFX).concat(['fire','water','leaf','rock','spark','glare','buff','sweet','sand','tackle','peck']);
const by={};Object.values(MV).forEach(m=>{if(m&&m.fx)by[m.fx]=m;});/* 技の タイプも 入れて、本番と 同じ 描き方で 確かめる */
for(const k of keys){let err=null;B.curMv=by[k]||null;const p=fxPlay(k,B.pm,B.em,0xffffff,1).catch(e=>{err=String(e).slice(0,120);});
 B.camLeak=null;const r=await Promise.race([p.then(()=>'done'),wait(15000).then(()=>'timeout')]);
 await wait(300);
 if(r!=='done'||err||B.camLeak||B.cam.w>0.02)out.push(k+' '+r+' leak='+B.camLeak+' w='+B.cam.w.toFixed(2)+(err?' ERR '+err:''));
 B.cam.w=0;}
out.push('tested '+keys.length);return JSON.stringify(out);})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8811'],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);errs=[]
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page(service_workers='block') if False else await (await b.new_context(service_workers='block')).new_page()
      pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
      await pg.route('**/three.min.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'))
      await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort());await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
      await pg.goto('http://localhost:8811/index.html');await pg.wait_for_timeout(2000)
      res=json.loads(await pg.evaluate(JS));await b.close()
  finally:srv.terminate()
  bad=[r for r in res if ' w=' in r and (' w=0.00' not in r or 'timeout' in r or 'ERR' in r)]
  leak=[r for r in res if 'leak=' in r]
  for r in bad:print('NG',r)
  for e in errs[:20]:print('ERR',e)
  print(res[-1],'/ 寄ったまま終わる演出 %d（すべて自動で戻した）'%len(leak));sys.exit(1 if bad or errs else 0)
asyncio.run(main())
