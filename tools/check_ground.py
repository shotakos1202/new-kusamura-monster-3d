"""置いた 物の 足もとの 点検：花壇・植木ばち・ベンチ・街灯・小物が、地面に めりこんで いないか・浮いて いないか・道を ふさいで いないか。
全マップを 本物の three.js で 開き、物の 底の 高さと、まわりの 床の 高さ（真上から 線を おろす）を くらべる。
使い方: python3 tools/build_game.py && python3 tools/check_ground.py [マップ名,…（省くと 全マップ）]
three.js の 本物（/tmp/th に r128）と google-chrome が 必要（atlas.py と 同じ）。船（水に 浮く）と、根を わざと 地面に うめた 岩・水晶・しげみは 見ない。0件 なら OK。"""
import os,sys,asyncio,json,time,subprocess
MAPS=sys.argv[1] if len(sys.argv)>1 else ''
HERE=os.path.dirname(os.path.abspath(__file__));src=open(os.path.join(HERE,'atlas.py')).read().replace('asyncio.run(main())','').replace('__file__',repr(os.path.join(HERE,'atlas.py')))
sys.argv=['atlas','/tmp/_ground',MAPS];g={'__name__':'ground'};exec(src,g)
from playwright.async_api import async_playwright
# 物を 置く 関数を 包んで、どこに 何を 置いたかを おぼえる
WRAP="""(()=>{window.__put=[];const W=(n,f)=>{const o=window[n];if(typeof o!=='function')return;window[n]=function(mp){const k=mp&&mp.g?mp.g.children.length:0,r=o.apply(this,arguments);if(mp&&mp.g){const a=arguments;__put.push({n:f(a),mp,c:mp.g.children.slice(k),a:Array.from(a).slice(1)});}return r;};};
 W('putProp',a=>a[1]);W('flowerBed',a=>'花壇');W('bench',a=>'ベンチ');W('lampPost',a=>'街灯');W('makeSign',a=>'看板');})()"""
SCAN="""()=>{const mp=G.map,out=[],V=()=>new THREE.Vector3();mp.g.updateMatrixWorld(true);const fl=[];mp.g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.visible)return;for(let q=o;q;q=q.parent)if(q.userData&&q.userData.noFloor)return;fl.push(o);});const rc=new THREE.Raycaster();
 __put.filter(q=>q.mp===mp).forEach(q=>{const bb=new THREE.Box3();q.c.forEach(m=>bb.expandByObject(m));if(bb.isEmpty()||!isFinite(bb.min.y))return;const own=new Set();q.c.forEach(m=>m.traverse(o=>own.add(o)));const a=bb.min,b=bb.max,lift=q.n!=='花壇'&&q.a[4]&&q.a[4].y;if(lift)return;
  const cx=(a.x+b.x)/2,cz=(a.z+b.z)/2,w=Math.min(1.6,(b.x-a.x)/2)+0.10,d=Math.min(1.6,(b.z-a.z)/2)+0.10,H=[];[[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1],[-1,0],[1,0]].forEach(([i,j])=>{rc.set(V().set(cx+i*w,a.y+0.9,cz+j*d),V().set(0,-1,0));rc.far=3;const h=rc.intersectObjects(fl,false).filter(x=>!own.has(x.object)&&x.face&&V().copy(x.face.normal).transformDirection(x.object.matrixWorld).y>0.6);if(h.length)H.push(h[0].point.y);});if(!H.length)return;H.sort((x,y)=>x-y);const f=H[H.length>>2],s=f-a.y;
  let why='';const base=q.n==='街灯'||q.n==='看板'?0.16:0.085;if(/^(boat|buoy|raft|lotus|lily|duck|obsid|crys|icec|corals|cairn|bush)/.test(q.n))why='';else if(s>base)why='めりこみ';else if(s<-0.13)why='浮き';
  /* 道ふさぎ：花壇が 道の はばの 半分より 多く かかる */if(q.n==='花壇'){const r=q.a[0];mp.paths.forEach((p,i)=>{if(p.nofx||(mp.paveC||{})[i]==='#city')return;const X=p[1]-p[0],Z=p[3]-p[2],n=Math.min(X,Z);if(n>6||Math.max(X,Z)<5)return;const ox=Math.min(p[1],r[1])-Math.max(p[0],r[0]),oz=Math.min(p[3],r[3])-Math.max(p[2],r[2]);if(ox>0.05&&oz>0.05&&(X<Z?ox:oz)>n*0.5)why+=' 道ふさぎ';});for(let x=r[0]+0.3;x<r[1];x+=0.4)if(onTrail(mp,x,cz,-0.4)){why+=' 道ふさぎ';break;}}
  out.push({n:q.n,x:+cx.toFixed(1),z:+cz.toFixed(1),s:+s.toFixed(3),why});});__put=[];/* 床の 材質が 手前へ 出すぎて（polygonOffset）、上の 物の 足もとを かくして いないか */let k=0,wo=0;fl.forEach(o=>[].concat(o.material).forEach(m=>{if(m&&m.polygonOffset&&m.polygonOffsetFactor<-6&&o.geometry.type!=='SphereGeometry'){k++;wo=Math.min(wo,m.polygonOffsetFactor);}}));if(k)out.push({n:'床の 材質 '+k+'枚',x:0,z:0,s:-wo,why:'足もとを かくす（polygonOffsetFactor '+wo+'）'});return out;}"""
async def main():
  R=g['R'];port=str(8600+os.getpid()%90);srv=subprocess.Popen([sys.executable,'-m','http.server',port],cwd=os.path.join(R,'dist','game'),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);ng=tot=0;todo=[m for m in MAPS.split(',') if m] or None;first=True
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    while first or todo:
      pg=await b.new_page(service_workers='block',viewport={'width':g['W'],'height':g['H']});pg.set_default_timeout(120000);pg.on('pageerror',lambda e:print('ERR',str(e)[:200]))
      await pg.route('**/three.min.js',lambda r:r.fulfill(body=g['TH'],content_type='application/javascript'));await pg.route('**/GLTFLoader.js',lambda r:r.fulfill(body=g['GL'],content_type='application/javascript'));await pg.route('**/*google*/**',lambda r:r.abort())
      await pg.goto(f'http://localhost:{port}/index.html',wait_until='domcontentloaded');await pg.wait_for_timeout(2500);ks=await pg.evaluate(g['INIT']);await pg.evaluate(WRAP)
      if todo is None:todo=[k for k in ks if k not in('miraiV','dpRoof')]  # 展望台・デパートの 屋上から 見下ろす 町は、まとめた 絵なので mirai で 見る
      first=False
      for m in todo[:12]:
        try:await pg.evaluate(g['LOAD'],m);L=await pg.evaluate(SCAN)
        except Exception as e:print('×',m,str(e)[:160]);ng+=1;continue
        tot+=len(L)
        for q in L:
          if q['why']:ng+=1;print('×',m,q['n'],f"({q['x']},{q['z']})",f"床との 差 {q['s']:+.2f}",q['why'])
      todo=todo[12:];await pg.close()
    await b.close()
  finally:srv.kill()
  print(f'足もとの 点検：{tot}個、問題 {ng}件')
asyncio.run(main())
