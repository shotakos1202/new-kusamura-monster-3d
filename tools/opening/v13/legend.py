import asyncio,subprocess,sys,time,os,base64,json
from playwright.async_api import async_playwright
# 伝説の 4体を ゲームの モデルで 影絵に する。使い方：YAW='[0.25,0.5,0.9,0.6]' legend.py 出力フォルダ 176（0なら 下見）
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..'));H=R+'/tools/opening';TD=os.environ.get('THREE_DIR','/tmp/kf');T3=open(TD+'/three.min.js').read();GL=open(TD+'/GLTFLoader.js').read()
IDS=['voidrem','reiou','rinshion','yuira'];YAW=json.loads(os.environ.get('YAW','[0.6,0.5,0.9,0.6]'));BOX=1.35
async def main(out,ts,modes):
  os.makedirs(out,exist_ok=True);srv=subprocess.Popen([sys.executable,'-m','http.server','8891'],cwd=R+'/dist/game',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.7)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
      pg=await (await b.new_context(service_workers='block',viewport={'width':640,'height':640})).new_page();pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
      async def rt(r,body):await r.fulfill(body=body,content_type='application/javascript')
      await pg.route('**/three.min.js',lambda r:rt(r,T3));await pg.route('**/GLTFLoader.js',lambda r:rt(r,GL));await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
      await pg.goto('http://localhost:8891/index.html');await pg.wait_for_timeout(2500)
      await pg.add_script_tag(content=open(H+'/film.js').read()+open(sys.argv[0].replace('.py','.js')).read())
      await pg.evaluate('async([i,y])=>{await DATA_READY;await legSet(i,y);VT.on=true;await nap(300);}',[IDS,YAW])
      for i,n in enumerate(IDS):
        for mo in modes:
          for k,t in enumerate(ts):
            d=await pg.evaluate('([i,t,m,b])=>legShot(i,t,m,b)',[i,t,mo,BOX]);open(f'{out}/{n}_{mo}_{k:03d}.png','wb').write(base64.b64decode(d.split(',')[1]))
      await b.close()
  finally:srv.terminate()
if __name__=='__main__':
  n=int(sys.argv[2]);fps=48
  asyncio.run(main(sys.argv[1],[1+q*.5 for q in range(2)] if n==0 else [1+q/fps for q in range(n)],[0,1] if n==0 else [0,1]))
