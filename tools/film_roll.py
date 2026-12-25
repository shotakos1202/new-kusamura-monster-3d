#!/usr/bin/env python3
"""スタッフロールの 背景の 映像を 撮る（文字は 入れない。文字は ゲームが 上に 流す）。ED_VIEW の 場面を 直したら 撮り直す。
使い方：python3 tools/build_game.py && python3 tools/film_roll.py wide|square|tall 作業フォルダ [場面の番号,…]
  場面ごとに 作業フォルダ/形_番号.mp4 を 作り、9つ そろったら つないで assets/video/roll-形.mp4 に する。とちゅうで 止まっても、残りから 続けられる"""
import asyncio,os,subprocess,sys,time
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));TD=os.environ.get('THREE_DIR','/tmp/kf')
SH={'wide':(1280,720),'square':(960,1040),'tall':(640,1400)};D,X,FPS=8.6,0.9,24
async def main():
  sh,wd=sys.argv[1],sys.argv[2];w,h=SH[sh];os.makedirs(wd,exist_ok=True);only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
  port=8920+os.getpid()%60;srv=subprocess.Popen([sys.executable,'-m','http.server',str(port)],cwd=os.environ.get('DIST',os.path.join(R,'dist','game')),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.7);n=9
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
      for i in range(n):
        f=f'{wd}/{sh}_{i}.mp4'
        if os.path.exists(f) or (only and i not in only):continue
        pg=await (await b.new_context(service_workers='block',viewport={'width':w,'height':h})).new_page();pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        async def js(r,q):await r.fulfill(body=open(os.path.join(TD,q)).read(),content_type='application/javascript')
        await pg.route('**/three.min.js',lambda r:js(r,'three.min.js'));await pg.route('**/GLTFLoader.js',lambda r:js(r,'GLTFLoader.js'));await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await pg.goto(f'http://localhost:{port}/index.html');await pg.wait_for_timeout(2500);await pg.add_script_tag(content=open(R+'/tools/opening/film.js').read())
        await pg.evaluate("""async([i,D])=>{await DATA_READY;heroTone=()=>{};hookFilm();$('title').style.display='none';document.head.insertAdjacentHTML('beforeend','<style>*{transition:none!important}body>*:not(canvas):not(#wrap):not(:has(canvas)){visibility:hidden!important}</style>');G.flags={elderMet:true,starter:'hinokon',items:{},trainers:{},badges:{},ending:1};G.fsScene=1;FOL.on=false;showField(false);
          window.MV0={ok:0};SH.skip=true;VT.now=VT.pn();VT.q=[];VT.on=true;await nap(300);edView(ED_VIEW[i],D+1).then(()=>{MV0.ok=1;$('fade').style.opacity=0;},e=>{MV0.ok=-1;MV0.err=String(e&&e.stack);});}""",[i,D])
        for _ in range(600):
          if await pg.evaluate("async()=>{await vstep(42);return MV0.ok;}"):break
        e=await pg.evaluate("()=>MV0.err||''")
        if e:print('ERR',i,e);return
        ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','14','-pix_fmt','yuv420p',f+'.tmp.mp4'],stdin=subprocess.PIPE);t0=time.time()
        for k in range(int((D+X)*FPS)+2):
          await pg.evaluate("async ms=>{SH.skip=false;await vstep(ms);}",1000/FPS);ff.stdin.write(await pg.screenshot(type='jpeg',quality=95))
        ff.stdin.close();ff.wait();os.rename(f+'.tmp.mp4',f);print(sh,i,'%.0f秒'%(time.time()-t0),flush=True);await pg.context.close()
      await b.close()
  finally:srv.terminate()
  L=[f'{wd}/{sh}_{i}.mp4' for i in range(n)]
  if all(map(os.path.exists,L)):
    fl,a='','0:v'
    for i in range(1,n):fl+=f'[{a}][{i}:v]xfade=transition=fade:duration={X}:offset={i*D:.3f}[x{i}];';a=f'x{i}'
    out=os.path.join(R,'assets','video',f'roll-{sh}.mp4');T=n*D
    subprocess.check_call(['ffmpeg','-v','error','-y',*sum((['-i',q] for q in L),[]),'-filter_complex',fl+f'[{a}]trim=0:{T+X:.3f},fade=in:0:14[v]','-map','[v]','-an','-c:v','libx264','-preset','slow','-crf','26','-maxrate','2400k','-bufsize','6000k','-g','48','-pix_fmt','yuv420p','-movflags','+faststart',out]);print(out,os.path.getsize(out)//1000,'KB')
asyncio.run(main())
