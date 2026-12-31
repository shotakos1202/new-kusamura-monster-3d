"""マップを まるごと 点検する 写真集：歩ける 場所を 等間隔に えらび、プレイ中と 同じ カメラで 撮って 1枚に 並べる。
使い方: python3 tools/build_game.py && python3 tools/atlas.py 出力フォルダ [マップ名,…（省くと 外の マップ ぜんぶ）] [間隔(m) 省くと 15]
three.js の 本物（/tmp/th に r128）と google-chrome が 必要。左上の 数字は 座標。"""
import asyncio,sys,subprocess,time,os,base64,io,json
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));TH=open('/tmp/th/build/three.min.js').read();GL=open('/tmp/th/examples/js/loaders/GLTFLoader.js').read()
OUT=sys.argv[1];ONLY=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else None;GAP=float(sys.argv[3]) if len(sys.argv)>3 else 15;W,H=560,315
INIT="""(async()=>{await DATA_READY;const s=DEV_SCN[DEV_SCN.length-1],F=G.flags;for(const k in s.f)if(k!=='badges'&&k!=='tr')F[k]=s.f[k];F.badges={};(s.f.badges||[]).forEach(b=>F.badges[b]=1);F.tr=F.tr||{};(s.f.tr||[]).forEach(b=>F.tr[b]=1);F.starter='hinokon';F.items=F.items||{};G.team=[newMon('hinokon',70)];G.party=G.team[0];G.slot=0;DEV.noEnc=true;$('title').style.display='none';window.requestAnimationFrame=()=>0;R.setPixelRatio(1);R.setSize(%d,%d,false);cam.aspect=%f;cam.updateProjectionMatrix();return Object.keys(BUILD);})()"""%(W,H,W/H)
LOAD="""async m=>{const t=()=>new Promise(r=>setTimeout(r,30));goMap(m,'x',true).catch(e=>0);showField(true);G.mode='field';for(let i=0;i<50;i++)await t();const mp=G.map,b=(mp.areas||[mp.bounds]).reduce((a,b)=>[Math.min(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.max(a[3],b[3])]),o=[];const gz=%f*0.75,gx=%f;
 for(let z=b[3]-3;z>b[2]+1;z-=gz)for(let x=(b[0]+b[1])/2-Math.floor((b[1]-b[0])/2/gx)*gx;x<b[1];x+=gx){let f=null;for(let r=0;r<=4&&!f;r+=1)for(let k=0;k<8&&!f;k++){const q=k*0.785,X=x+Math.cos(q)*r,Z=z+Math.sin(q)*r;if(walkable(X,Z,player)&&!isWater(X,Z))f=[X,Z];}if(f)o.push(f);}return o;}"""%(GAP,GAP)
SHOT="""async([x,z])=>{player.grp.position.set(x,0,z);player.st.y=null;player.st.v=[0,0];G.mode='x';camT.set(x,groundAt(x,z)*0.75,z);for(let i=0;i<3;i++){for(const tw of tweens.splice(0)){try{tw.fn(1);}catch(e){}tw.res();}fieldUpdate(0.033,3+i*0.03);}camT.set(x,groundAt(x,z)*0.75,z);fieldUpdate(0.0001,3.2);if(typeof seeTick==='function'){G.mode='field';seeTick();G.mode='x';}motes.material.uniforms.c.value.set(cam.position.x,0,cam.position.z-9);gUni.time.value=LK.time.value=3;skySync();POST.on=true;POST.render(fieldScene,cam);return R.domElement.toDataURL('image/jpeg',0.9);}"""
async def main():
  os.makedirs(OUT,exist_ok=True);port=str(8900+os.getpid()%90);srv=subprocess.Popen([sys.executable,'-m','http.server',port],cwd=os.path.join(R,'dist','game'),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);errs=[]
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);todo=ONLY;first=True
    while first or todo:
      pg=await b.new_page(service_workers='block',viewport={'width':W,'height':H});pg.set_default_timeout(120000);pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
      await pg.route('**/three.min.js',lambda r:r.fulfill(body=TH,content_type='application/javascript'));await pg.route('**/GLTFLoader.js',lambda r:r.fulfill(body=GL,content_type='application/javascript'));await pg.route('**/*google*/**',lambda r:r.abort())
      await pg.goto(f'http://localhost:{port}/index.html',wait_until='domcontentloaded');await pg.wait_for_timeout(2500);ks=await pg.evaluate(INIT)
      if todo is None:todo=[k for k in ks if k in('village','hanasaki','forest','seseragi','beach','cove','mirai','miraiHill','route5','sea5','yunohama','route6','cave','takane','route7','oami','route8','bousou','crag','kamogawa','kamoSea','kamoRuins','fuji1','fuji2','towerRoof','route9','route10','route11','stadium','suiA','suiB','suiC','isleA','isleB','isleC')]
      first=False
      for _ in range(3):
        if not todo:break
        m=todo.pop(0);t0=time.time()
        try:
          pts=await pg.evaluate(LOAD,m);ims=[]
          for q in pts:
            im=Image.open(io.BytesIO(base64.b64decode((await pg.evaluate(SHOT,q)).split(',')[1])));d=ImageDraw.Draw(im);d.rectangle([0,0,96,14],fill=(0,0,0));d.text((3,2),f'{q[0]:.0f},{q[1]:.0f}',fill=(255,255,0));ims.append(im)
          for s in range(0,len(ims),12):
            c=ims[s:s+12];S=Image.new('RGB',(W*3,H*((len(c)+2)//3)))
            for i,im in enumerate(c):S.paste(im,(i%3*W,i//3*H))
            S.save(f'{OUT}/{m}_{s//12}.jpg',quality=88)
          print(m,len(pts),'枚',round(time.time()-t0),'秒',flush=True)
        except Exception as e:print(m,'×',str(e)[:90],flush=True)
      await pg.close()
    await b.close()
  finally:srv.terminate()
  print('エラー',len(errs),errs[:5])
asyncio.run(main())
