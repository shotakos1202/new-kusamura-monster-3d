"""BGMの 早い 点検：全曲を 読めるか・どのマップと トレーナーにも 曲が あるか・あたらしい曲が 鳴るか（three.js は モック）
使い方: python3 tools/build_game.py && python3 tools/check_bgm_map.py"""
import asyncio,sys,os,subprocess,time,shutil,json
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));GD=R+'/dist/game';PORT=8831;MOCK=open(R+'/tools/mock_three.js').read()
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server',str(PORT)],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or shutil.which('google-chrome'))
      if 1:
        c=await b.new_context(service_workers='block',viewport={'width':412,'height':915},has_touch=True,is_mobile=True);pg=await c.new_page();pg.on('pageerror',lambda e:print('ERR',str(e)[:200]))
        await pg.route('**/three.min.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'));await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort())
        async def ft(r):
          await r.abort()
        await pg.route('**/fonts.googleapis.com/**',ft)
        await pg.goto(f'http://localhost:{PORT}/index.html');await pg.wait_for_timeout(1200)
        await pg.mouse.click(5,600)
        r=await pg.evaluate("""async()=>{await DATA_READY;const out=[],ok=(c,m)=>out.push((c?'○ ':'× ')+m),wt=ms=>new Promise(r=>setTimeout(r,ms)),until=async(f,ms)=>{const t=Date.now();while(!f()&&Date.now()-t<ms)await wt(50);return f();};
 audioInit();await AC.resume();ok(AC.state==='running','AudioContext '+AC.state);const an=AC.createAnalyser();an.fftSize=8192;BGM.bus.connect(an);const buf=new Float32Array(8192),rms=async()=>{let m=0;for(let i=0;i<10;i++){await wt(60);an.getFloatTimeDomainData(buf);m=Math.max(m,Math.sqrt(buf.reduce((a,v)=>a+v*v,0)/8192));}return m;};
 const bad=[];for(const n of Object.keys(BGM_LIST)){const b=await bgmLoad(n);if(!b||b.duration<.3+BGM_LIST[n].L+.02)bad.push(n+':'+(b&&b.duration));}ok(!bad.length,'全'+Object.keys(BGM_LIST).length+'曲を 読める '+bad);ok(BGM_JINGLES.every(j=>BGM.buf.has('j_'+j)),'短い曲 '+BGM_JINGLES.length);
 const used={},no=[];for(const k of Object.keys(BUILD)){try{const x=BUILD[k]();if(!BGM_LIST[x.song])no.push(k+':'+x.song);(used[x.song]=used[x.song]||[]).push(k);}catch(e){no.push(k+' '+String(e).slice(0,40));}}ok(!no.length,'マップの曲が ある '+no.slice(0,8));out.push(JSON.stringify(Object.fromEntries(Object.entries(used).filter(([k])=>/tower|ruins|league|hz|hazama|shadow/.test(k)))));
 const src=startBattle.toString().match(/bgm\\((opt\\.bgm\\?opt\\.bgm.*?)\\);/)||startBattle.toString().match(/bgm\\((opt.*?)\\);/);const f=new Function('opt','tr','return '+src[1]);const C={};for(const [k,t] of Object.entries(TRAINERS)){const b=f({},{...t});if(!BGM_LIST[b])out.push('× '+k+' '+b);(C[b]=C[b]||[]).push(k);}for(const k of Object.keys(C))if(k!=='trainer')out.push(k+'： '+C[k].join(' '));
 for(const n of ['kuro','kanbu','kiyoshi','kamen','final','void','tower','ruins','league','hazama']){bgm(n);await until(()=>BGM.cur&&BGM.cur.n===n,6000);await wt(500);const v=await rms();ok(BGM.cur&&BGM.cur.n===n&&v>.005,n+' が 鳴る '+v.toFixed(3));}
 return out.join('\\n');}""");print(r);await c.close()
  finally:srv.terminate()
asyncio.run(main())
