"""全部の 技を、本番と 同じ 流れ（useMove：メッセージ・演出・ダメージ・状態異常・能力の 上下）で、敵と 味方の 両方から 出して 確かめる。
エラー・終わらない 技・画面に 残る 物・もとの 場所や 大きさに もどらない モンスターを 数える。
使い方: python3 tools/build_game.py && python3 tools/check_moves.py [dist の場所] [--hz 120]"""
import asyncio,sys,os,subprocess,time
sys.argv_=sys.argv[:];R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.join(R,'tools'))
GD=next((a for a in sys.argv[1:] if os.path.isdir(a)),os.path.join(R,'dist','game'));HZ=int(sys.argv[sys.argv.index('--hz')+1]) if '--hz' in sys.argv else 60
SRC=open(os.path.join(R,'tools','fx_sheet.py')).read();CLOCK=SRC.split('CLOCK="""')[1].split('"""')[0].replace('1000/60','1000/%d'%HZ);SETUP=SRC.split('SETUP="""')[1].split('"""')[0]
from playwright.async_api import async_playwright
TN=os.environ.get('THREE_NPM','/tmp/m/three/node_modules/three');PORT=8977
RUN="""async([ks,HZ])=>{const out=[];POST.render=()=>{};const ids=Object.values(window.__who);const real=Math.random;for(const [i,k] of ks.entries())for(const side of ['p','e']){const mv=MV[k];
 B.p=G.party=newMon(ids[(i+3)%ids.length],60);B.e=newMon(ids[(i*7+1)%ids.length],60);for(const [m,q] of [[B.p,'pm'],[B.e,'em']]){const o=B[q],n=makeMon(m.id);n.position.copy(q==='pm'?PPOS:EPOS);n.rotation.copy(o.rotation);battleScene.remove(o);battleScene.add(n);B[q]=n;}
 B.es={};B.ps={};B.p.hp=Math.ceil(stat(B.p).hp*.6);B.e.hp=stat(B.e).hp;B.on=true;const E0=ERRS.length,kids=new Set(battleScene.children),a=B.pm,b=B.em,ra=a.rotation.clone(),rb=b.rotation.clone(),sa=a.scale.x,sb=b.scale.x;let done=false,err=null,f=0;useMove(side,k).then(()=>done=true,e=>{err=String(e);done=true;});
 while(!done&&f<HZ*60){await __step();f++;if(B.adv&&f%Math.round(HZ*.3)===0)B.adv();}for(let j=0;j<HZ*3.2;j++)await __step();
 const left=battleScene.children.filter(o=>!kids.has(o)&&o!==B.pm&&o!==B.em).map(o=>o.type+(o.geometry?':'+o.geometry.type:'')),off=[];
 if(!done)off.push('終わらない');if(err)off.push(err);if(ERRS.length>E0)off.push(ERRS.slice(E0).map(e=>e.where+' '+e.msg).join('/'));if(left.length)off.push('残り '+left.slice(0,5));
 for(const [m,P,r,s,n] of [[a,PPOS,ra,sa,'味方'],[b,EPOS,rb,sb,'相手']]){if(m.position.distanceTo(P)>.02)off.push(n+' 位置');if(Math.abs(m.rotation.x-r.x)+Math.abs(m.rotation.z-r.z)+Math.abs(Math.sin((m.rotation.y-r.y)/2))>.02)off.push(n+' 向き');if(Math.abs(m.scale.x-s)>.01||Math.abs(m.scale.y-s)>.01)off.push(n+' 大きさ '+m.scale.x.toFixed(2)+','+m.scale.y.toFixed(2));if(!m.visible)off.push(n+' 消えた');const q=m.elAct;if(q&&(Math.abs(q.x)+Math.abs(q.y)+Math.abs(q.rx)+Math.abs(q.rz)+Math.abs(q.s)>.01||q.busy))off.push(n+' 体の 動き');}
 if(B.cam.w>.02)off.push('カメラ');if(ELD.k>.01)off.push('暗いまま '+ELD.k);if(B.fxT)off.push('タイプ');if(off.length)out.push(mv.n+'('+side+') '+off.join(' / '));}return out;}"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server',str(PORT)],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.7);bad=[]
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE','/usr/bin/google-chrome'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
      pg=await (await b.new_context(service_workers='block',viewport={'width':240,'height':135})).new_page();pg.set_default_timeout(600000);pg.on('pageerror',lambda e:bad.append('ページ '+str(e)[:200]))
      async def js(r,f):await r.fulfill(body=open(os.path.join(TN,f)).read(),content_type='application/javascript')
      await pg.route('**/three.min.js',lambda r:js(r,'build/three.min.js'));await pg.route('**/GLTFLoader.js',lambda r:js(r,'examples/js/loaders/GLTFLoader.js'));await pg.route('**/fonts.g*/**',lambda r:r.abort())
      await pg.add_init_script(CLOCK);await pg.goto(f'http://localhost:{PORT}/index.html',wait_until='commit');await pg.wait_for_function("typeof devWarp==='function'&&typeof playOpening==='function'&&typeof NFX==='object'")
      await pg.evaluate(SETUP,[240,135]);await pg.evaluate("__set('normal')");await pg.wait_for_function("B.on&&B.pm&&B.em");await pg.wait_for_timeout(9000);await pg.evaluate("__go();SET.bspd=1;")
      ks=await pg.evaluate("Object.keys(MV).filter(k=>MV[k]&&MV[k].n)");n=0
      for i in range(0,len(ks),12):bad+=await pg.evaluate(RUN,[ks[i:i+12],HZ]);n+=len(ks[i:i+12])
      await b.close()
  finally:srv.terminate()
  print('\n'.join(bad));print('技',n,'×両側  問題',len(bad),'件')
asyncio.run(main())
