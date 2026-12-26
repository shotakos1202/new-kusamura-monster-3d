"""地図の 絵（背景・アイコン）を ゲームの 3Dの 部品から 撮る。
使い方: python3 tools/build_game.py && python3 tools/worldmap/film_map.py icons|land 出力先 [名前…]"""
import asyncio,subprocess,sys,time,os,base64,json
from playwright.async_api import async_playwright
H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(H));TD=os.getenv('THREE_DIR','/tmp/kf')
T3=open(TD+'/three.min.js').read();GL=open(TD+'/GLTFLoader.js').read()
async def main():
  mode,out,names=sys.argv[1],sys.argv[2],sys.argv[3:];os.makedirs(out,exist_ok=True)
  s=subprocess.Popen([sys.executable,'-m','http.server','9751'],cwd=R+'/dist/game',stdout=-3,stderr=-3);time.sleep(.6)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
      g=await (await b.new_context(service_workers='block',viewport={'width':640,'height':480})).new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
      async def rt(r,body):await r.fulfill(body=body,content_type='application/javascript')
      await g.route('**/three.min.js',lambda r:rt(r,T3));await g.route('**/GLTFLoader.js',lambda r:rt(r,GL));await g.route('**/fonts.googleapis.com/**',lambda r:r.abort())
      await g.add_init_script("const gc=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){if(/webgl/.test(t))o=Object.assign({},o,{preserveDrawingBuffer:true});return gc.call(this,t,o);};")
      await g.goto('http://localhost:9751/index.html');await g.wait_for_timeout(2500)
      await g.evaluate("async()=>{await DATA_READY;window.requestAnimationFrame=()=>0;}");await g.wait_for_timeout(400)
      if mode=='icons':
        await g.add_script_tag(path=H+'/icons.js')
        for k in names or await g.evaluate("Object.keys(WI)"):
          rd=await g.evaluate(f"!!WI['{k}'].round");W,Hh=(720,720) if rd else (816,680)
          for t,u in zip(['c','n','d'],await g.evaluate(f"wiShoot('{k}',{W},{Hh})")):open(f'{out}/{k}_{t}.png','wb').write(base64.b64decode(u.split(',')[1]))
          print(k,flush=True)
      if mode=='sprites':
        await g.add_script_tag(path=H+'/icons.js')
        for k in names or await g.evaluate("Object.keys(WS)"):
          for t,u in zip(['w','b'],await g.evaluate(f"wiSprite('{k}',512)")):open(f'{out}/{k}_{t}.png','wb').write(base64.b64decode(u.split(',')[1]))
      await b.close()
  finally:s.terminate()
asyncio.run(main())
