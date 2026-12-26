"""cull.js の あり・なしで 絵が 1ピクセルも 変わらないか くらべる。使い方: python3 tools/perf_pixels.py dist/game village:elderDoor,forest:south"""
import asyncio,sys,os,subprocess,time,json
from playwright.async_api import async_playwright
TN='/tmp/m/three/node_modules/three';GD=sys.argv[1];MAPS=sys.argv[2].split(',');PROF=len(sys.argv)>3 and sys.argv[3]=='prof'
JS=r"""async(MAPS)=>{await DATA_READY;$('title').style.display='none';started=true;G.playerName='テスト';
const now0=performance.now.bind(performance);let T=now0();const adv=ms=>{T+=ms;};
window.requestAnimationFrame=()=>0;const cl=clock;cl.getDelta=()=>{cl.elapsedTime+=1/60;return 1/60;};
await new Promise(r=>setTimeout(r,300));R.setPixelRatio(0.08);R.setPixelRatio(.55);PF.pr=.55;await devWarp(50,'hinokon');G.mode='field';const st=(a,p)=>{a=a.slice().sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.floor(a.length*p))];};const out=[];
window.__walk=async(name,N)=>{await goMap(name,Object.keys(G.map.spawns||{})[0],true).catch(()=>{});};
for(const q of MAPS){const[name,sp]=q.split(':');const t0=now0();await goMap(name,sp||'south',true);const load=now0()-t0;await new Promise(r=>setTimeout(r,2500));G.mode='field';G.camAt=null;G.team.forEach(m=>m.hp=0);/* 目が あっても 戦わない */
 const mp=G.map,ar=(mp.areas||[mp.bounds]);const P=[];const p0=player.grp.position.clone();
 /* 地図の まん中を たてに 往復（1コマ 0.103 = はしる 速さ） */
 const b=mp.bounds,x=p0.x,L=Math.min(90,b[3]-b[2]-4),dir=(p0.z-b[2]>b[3]-p0.z)?-1:1;const n=Math.floor(L/0.103);
 let objs=0,mesh=0;mp.g.traverse(o=>{objs++;if(o.isMesh)mesh++;});
 mp.triggers=[];mp.waterEnc=null;const enc=window.wildEncounter;window.wildEncounter=()=>{};mp.tall=[];mp.deep=[];

 const gl=R.getContext(),grab=()=>{POST.render(fieldScene,cam);const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,b=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);return b;};
 const res=[];const xs=[x,b[0]+7,b[1]-7];for(let i=0;i<5;i++){player.grp.position.set(xs[i%3],0,b[2]+(b[3]-b[2])*(.12+.19*i));player.st.y=0;camT.copy(player.grp.position);for(let q=0;q<3;q++){player.grp.position.set(xs[i%3],0,b[2]+(b[3]-b[2])*(.12+.19*i));G.mode='field';POST.on=false;const r0=R.render;R.render=()=>{};loop0();R.render=r0;POST.on=true;}
  CULL.off=true;const A=grab();CULL.off=false;const B=grab();let d=0,mx=0;for(let q=0;q<A.length;q++){const v=Math.abs(A[q]-B[q]);if(v){d++;if(v>mx)mx=v;}}let sum=0;for(let q=0;q<A.length;q+=97)sum+=A[q];res.push([d,mx,Math.round(sum/(A.length/97))]);}
 await plog({name,ちがうピクセル:res});
}
return out;}"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8961'],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.7)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=await b.new_context(service_workers='block',viewport={'width':882,'height':980});pg=await ctx.new_page();pg.set_default_timeout(560000);pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    async def js(r,f):await r.fulfill(body=open(os.path.join(TN,f)).read(),content_type='application/javascript')
    await pg.route('**/three.min.js',lambda r:js(r,'build/three.js' if PROF else 'build/three.min.js'));await pg.route('**/GLTFLoader.js',lambda r:js(r,'examples/js/loaders/GLTFLoader.js'));await pg.route('**/fonts.g*/**',lambda r:r.abort())
    await pg.goto('http://localhost:8961/index.html',wait_until='commit');await pg.wait_for_function("typeof devWarp==='function'&&typeof playOpening==='function'")
    if PROF:
      c=await ctx.new_cdp_session(pg);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{'interval':250});await c.send('Profiler.start')
    await pg.expose_function('plog',lambda o:print(json.dumps(o,ensure_ascii=False),flush=True))
    await pg.evaluate(JS,MAPS)
    if PROF:
      pr=(await c.send('Profiler.stop'))['profile'];nd={n['id']:n for n in pr['nodes']};par={}
      for n in pr['nodes']:
        for k in n.get('children',[]):par[k]=n['id']
      dt=dict();
      for s,d in zip(pr['samples'],pr['timeDeltas']):dt[s]=dt.get(s,0)+d
      nm=lambda n:n['callFrame']['functionName']+'@'+n['callFrame']['url'].split('/')[-1].split('?')[0]+':'+str(n['callFrame']['lineNumber']+1)
      def inl(i):
        while i:
          if nd[i]['callFrame']['functionName']=='loop0':return True
          i=par.get(i)
        return False
      S={};TT={};tot=0
      for i,d in dt.items():
        if not inl(i):continue
        tot+=d;S[nm(nd[i])]=S.get(nm(nd[i]),0)+d;seen=set();k=i
        while k:
          x=nm(nd[k])
          if x not in seen:seen.add(x);TT[x]=TT.get(x,0)+d
          k=par.get(k)
      print('--self');[print(f'{v/tot*100:5.1f}% {k}') for k,v in sorted(S.items(),key=lambda q:-q[1])[:28]]
      print('--total');[print(f'{v/tot*100:5.1f}% {k}') for k,v in sorted(TT.items(),key=lambda q:-q[1])[:45]]
    await b.close()
  finally:srv.terminate()
asyncio.run(main())
