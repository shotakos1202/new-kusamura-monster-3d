#!/usr/bin/env python3
# オープニングの 3Dの場面を ゲームで 撮る。使い方：film.py 出力フォルダ 場面 [場面 ...] [--probe 0.1,0.5,0.9]
# --probe：その時点の 静止画だけ 書き出す（下見）。なければ 48fps の 映像 1本（場面.mp4）
# 前もって：python3 tools/build_game.py。three.js r128 と GLTFLoader の 場所は 環境変数 THREE_DIR（three.min.js・GLTFLoader.js）
import asyncio,subprocess,sys,time,os,base64
from playwright.async_api import async_playwright
H=os.path.dirname(os.path.abspath(__file__));R=os.path.join(H,'..','..');TD=os.environ.get('THREE_DIR','/tmp/kf');T3=open(TD+'/three.min.js').read();GL=open(TD+'/GLTFLoader.js').read()
FILM=open(H+'/film.js').read();SHOTS=open(H+'/shots.js').read()
async def main():
  a=sys.argv[1:];pr=None;port=8890;fps=48
  if '--port' in a:i=a.index('--port');port=int(a[i+1]);del a[i:i+2]
  if '--probe' in a:i=a.index('--probe');pr=[float(x) for x in a[i+1].split(',')];del a[i:i+2]
  if pr is not None:fps=24
  out=a[0];os.makedirs(out,exist_ok=True);srv=subprocess.Popen([sys.executable,'-m','http.server',str(port)],cwd=os.path.join(R,'dist','game'),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.7)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
      pg=await (await b.new_context(service_workers='block',viewport={'width':1280,'height':720})).new_page();pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
      async def rt(r,body):await r.fulfill(body=body,content_type='application/javascript')
      await pg.route('**/three.min.js',lambda r:rt(r,T3));await pg.route('**/GLTFLoader.js',lambda r:rt(r,GL));await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
      await pg.goto(f'http://localhost:{port}/index.html');await pg.wait_for_timeout(2500)
      await pg.add_script_tag(content=FILM+SHOTS);await pg.evaluate('async()=>{await DATA_READY;hookFilm();}')
      for n in a[1:]:
        t0=time.time()
        try:N=await pg.evaluate("async([n,fps])=>{const s=FILM[n],Z=fps/24;VT.on=false;await s.set();SH.f=0;SH.k=0;VT.now=VT.pn();VT.q=[];VT.on=true;SH.skip=true;await nap(400);for(let i=0;i<(s.warm==null?8:s.warm)*Z;i++)await vstep(1000/fps);if(s.go)s.go();for(let i=0;i<(s.pre||0)*Z;i++)await vstep(1000/fps);SH.skip=false;return s.n*Z;}",[n,fps])
        except Exception as e:print(n,'だめ',str(e)[:400]);continue
        t1=time.time();ff=None
        if pr is None:ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate',str(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','12','-pix_fmt','yuv420p',f'{out}/{n}.tmp.mp4'],stdin=subprocess.PIPE)
        want=None if pr is None else {round(q*(N-1)) for q in pr}
        for i in range(N):
          d=await pg.evaluate("async([n,i,N,w,fps])=>{const s=FILM[n];SH.f=i;SH.k=i/(N-1);if(s.at)s.at(i,SH.k);SH.skip=!w;await vstep(1000/fps);return w?grab():'';}",[n,i,N,want is None or i in want,fps])
          if d:
            j=base64.b64decode(d.split(',')[1])
            if ff:ff.stdin.write(j)
            else:open(f'{out}/{n}_{i:03d}.jpg','wb').write(j)
        if ff:
          ff.stdin.close()
          if ff.wait()==0:os.replace(f'{out}/{n}.tmp.mp4',f'{out}/{n}.mp4')
        er=await pg.evaluate("()=>{const e=ERRS.map(e=>e.where+' '+e.msg);ERRS.length=0;return e;}");print(n,N,'コマ 準備%.0f秒 撮影%.0f秒'%(t1-t0,time.time()-t1),er[:3],flush=True)
      await b.close()
  finally:srv.terminate()
asyncio.run(main())
