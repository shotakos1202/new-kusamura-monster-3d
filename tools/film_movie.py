#!/usr/bin/env python3
"""ゲームの中の ムービー（movie.js で 作る 場面）を、時計を 1コマずつ 進めて 撮る。見た目の 確認用（音は 入らない）。
使い方：python3 tools/build_game.py && python3 tools/film_movie.py 出力 場面 [--at 2,5.5,9] [--every 2] [--size 960x540] [--fps 24]
  --at：その 秒の 静止画だけ。--every：何秒おきに 静止画。どちらも なければ 映像（出力.mp4）
場面を 足すときは SC に「マップ・入口・前もって 立てる フラグ・始める JS」を 書く。THREE_DIR に three.min.js（r128）と GLTFLoader.js"""
import asyncio,subprocess,sys,time,os,json
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));TD=os.environ.get('THREE_DIR','/tmp/kf')
SC={'miraic':dict(map='mirai',sp='south',at=[0,-64],f={},go="await mrArrive(G.map);"),
 'satoc':dict(map='village',sp='homeDoor',at=[-7,3],f={},go="await viArrive(G.map);"),
 'sesec':dict(map='seseragi',sp='south',at=[0,-62.6],f={},go="await seArrive(G.map);"),
 'hanac':dict(map='hanasaki',sp='south',at=[0,-0.4],f={},go="await hnArrive(G.map);"),
 'bousouc':dict(map='bousou',sp='west',at=[-33.6,-30],f={},go="await boArrive(G.map);"),
 'oamic':dict(map='oami',sp='south',at=[0,-2.4],f={},go="await oaArrive(G.map);"),
 'yunoc':dict(map='yunohama',sp='boat',at=[38,-9.9],f={},go="await yhArrive(G.map);"),
 'takanec':dict(map='takane',sp='south',at=[0,-1.8],f={},go="await tkArrive(G.map);"),
 'kamo':dict(map='kamoSea',sp='elev',at=[0,1.6],f={},go="await kmArrive(G.map);"),
 'kamowin':dict(map='kamoSea',sp='elev',at=[-24.1,-20],f={},go="window.choose=async()=>0;await kmWindow(G.map);"),
 'star':dict(map='stadium',sp='front',at=[0,-34],f={'ending':1,'gameClear':1},go="await stNight(G.map);"),
 'star2':dict(map='hz4',sp='heal',at=[0,-82],f={'champion':1,'starNight':1,'hzIn':1,'hzN':3,'hz4M':3,'hz4h':1,'trainers':{'hz4k':1}},go="const mp=G.map;for(let i=0;i<60&&!mp.lord;i++)await new Promise(r=>setTimeout(r,50));const A=['kiyoshi','terui','tatsuya','konishi'].map((m,i)=>kfCast(mp,m,[-2,2,4,-4][i],-81.4,Math.PI));await stFinal(mp,A);"),
 'end':dict(map='fuji2',sp='south',at=[0,-46.6],f={'ending':1,'trainers':{'fj_father':1}},go="window.__edAuto=6000;G.playerName=G.playerName||'たこちゃん';await loadModels(['hinokon','mizutama','happaru','koroishi','uppy','sazanami']);G.team=['hinokon','happaru','mizutama','koroishi','uppy','sazanami'].map(k=>newMon(k,68));G.playTime=93600;G.party=G.team[0];await edReturn();await edRoll();await goMap('home','mom',true);await edDinner(G.map);"),
 'sorry':dict(map='village',sp='title',at=[-7,4],f={'ending':1,'gameClear':1,'tatsuEnd':1,'villageAttack':1,'towerDone':1},go="await smSorry(G.map);"),
 'ano':dict(map='fuji2',sp='south',at=[0,-46.6],f={'fjT':1,'fujiTop':1,'sazanami':1,'mzFree':1,'trainers':{'fj_terui':1,'fj_kiyoshi':1}},go="const mp=G.map,te=kfCast(mp,'kamen',1.6,-47,Math.PI),el=kfCast(mp,'elder',-3,-51,0.5),ki=kfCast(mp,'kiyoshi',1.9,-51.4,0);setPart(te,'Mask',false);mp.fsSet={te,el,ki};await anReveal(mp);"),
 'rescue':dict(map='fuji2',sp='south',at=[0,-46.6],f={'fjT':1,'fujiTop':1,'sazanami':1,'mzFree':1,'trainers':{'fj_terui':1,'fj_kiyoshi':1,'fj_father':1}},go="const mp=G.map,te=kfCast(mp,'kamen',1.6,-47,Math.PI),el=kfCast(mp,'elder',-3,-51,0.5),ki=kfCast(mp,'kiyoshi',1.9,-51.4,0);setPart(te,'Mask',false);mp.fsSet={te,el,ki};mp.fsFa=kfCast(mp,'anokata',0,-51.8,0);await loadModels(['uppy','minezou','sazanami']);await fmFather(mp);await fmRescue(mp);"),
 'dawn':dict(map='fuji2',sp='south',at=[0,-46.6],f={'ending':1,'trainers':{'fj_father':1}},go="await loadModels(['uppy','minezou','sazanami']);G.team=['hinokon','uppy','sazanami'].map(k=>newMon(k,68));await edReturn();"),
 'mask':dict(map='fuji2',sp='south',at=[0,-12.6],f={'fjT':1,'fujiTop':1,'sazanami':1},go="const km=G.map.km;window.choose=async()=>0;await kmMask(G.map,km);"),
 'saza':dict(map='kamoRuins',sp='south',at=[0,-27],f={'ruinsU':1,'trainers':{'kr_ueno':1}},go="const w=kfCast(G.map,'wakashio',-1.7,-26.6,Math.PI);await sgWake(G.map,w);"),
 'tower':dict(map='towerRoof',sp='down',at=[0,4.6],f={'towerDone':1},go="await tmRoof(G.map);"),
 'yuno':dict(map='yunohama',sp='gym',at=[-16,-55],f={'villageAttack':1,'minezouSeen':1,'badges':{'yunohama':1}},go="await ymFly(G.map);"),
 'raid1':dict(map='village',sp='title',at=[0,10],f={'raidOn':1,'raidSeen':1},go="await rdArrive(G.map);"),
 'raid2':dict(map='village',sp='title',at=[1,5],f={'raidOn':1,'raidSeen':1},go="await rdTaken(G.map);"),
 'terui':dict(map='route7',sp='south',at=[0,-69],f={'villageAttack':1,'r7done':1},go="const km=kfCast(G.map,'kamen',0,-71,0);km.talking=true;await rmTerui(G.map,km);")}
async def main():
  a=sys.argv[1:];opt={}
  for k in('at','every','size','fps','port'):
    if '--'+k in a:i=a.index('--'+k);opt[k]=a[i+1];del a[i:i+2]
  out,name=a[0],a[1];S=SC[name];w,h=map(int,opt.get('size','960x540').split('x'));still='at' in opt or 'every' in opt;fps=int(opt.get('fps',24));port=int(opt.get('port',8894))
  at=sorted(float(x) for x in opt['at'].split(',')) if 'at' in opt else None;srv=subprocess.Popen([sys.executable,'-m','http.server',str(port)],cwd=os.path.join(R,'dist','game'),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.7)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
      pg=await (await b.new_context(service_workers='block',viewport={'width':w,'height':h})).new_page();pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
      async def js(r,f):await r.fulfill(body=open(os.path.join(TD,f)).read(),content_type='application/javascript')
      await pg.route('**/three.min.js',lambda r:js(r,'three.min.js'));await pg.route('**/GLTFLoader.js',lambda r:js(r,'GLTFLoader.js'));await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
      await pg.goto(f'http://localhost:{port}/index.html');await pg.wait_for_timeout(2500);await pg.add_script_tag(content=open(R+'/tools/opening/film.js').read())
      await pg.evaluate("""async S=>{await DATA_READY;heroTone=()=>{};hookFilm();$('title').style.display='none';document.head.insertAdjacentHTML('beforeend','<style>*{transition:none!important}</style>');await setMap(S.map,S.sp,S.at[0],S.at[1],Math.PI,[],S.f);G.mode='trans';kfHold();showField(true);
        window.MV0={done:0,cap:[]};window.LOG_CAP=(n,t)=>MV0.cap.push(t);SH.skip=true;VT.now=VT.pn();VT.q=[];VT.on=true;await nap(300);(new (Object.getPrototypeOf(async()=>{}).constructor)(S.go))().then(()=>MV0.done=1,e=>{MV0.done=1;MV0.err=String(e&&e.stack);});}""",S)
      ff=None if still else subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate',str(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',out+'.mp4'],stdin=subprocess.PIPE)
      if still:os.makedirs(out,exist_ok=True)
      n=0;on=None;t0=time.time();nx=0
      while n<fps*300:
        t=None if on is None else (n-on)/fps
        shot=on is not None and (not still or (at and nx<len(at) and t>=at[nx]) or ('every' in opt and t>=nx*float(opt['every'])))
        st=await pg.evaluate("async([s,ms])=>{SH.skip=!s;for(let r=ms;r>0;r-=42)await vstep(Math.min(42,r));return [CINE.on?1:0,MV0.done];}",[bool(shot),1000/fps])
        if on is None and st[0]:on=n+1
        if shot:
          j=await pg.screenshot(type='jpeg',quality=90)
          if ff:ff.stdin.write(j)
          else:open(f'{out}/{name}_{t:06.2f}.jpg','wb').write(j);nx+=1
        n+=1
        if st[1] or (at and nx>=len(at)):break
      if ff:ff.stdin.close();ff.wait()
      print(name,'%.1f秒'%((n-(on or 0))/fps),'撮影 %.0f秒'%(time.time()-t0),await pg.evaluate("()=>[MV0.err,MV0.cap,ERRS.map(e=>e.where+' '+e.msg)]"))
      await b.close()
  finally:srv.terminate()
asyncio.run(main())
