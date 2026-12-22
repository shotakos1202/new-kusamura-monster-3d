"""セセラギビーチ：砂の道（潮）・岩のすき間（しゃがむ）・防波堤・見張り台を、実際のゲームの動きで通る確認。
three.js は本物（/tmp/th に r128 を置く。check_hero.py と同じ）。使い方: python3 tools/build_game.py && python3 tools/check_forest_play.py"""
import asyncio,sys,subprocess,time
from playwright.async_api import async_playwright
TH=open('/tmp/th/build/three.min.js').read()
JS=r"""(async()=>{await DATA_READY;localStorage.clear();G.team=[newMon('hinokon',12)];G.party=G.team[0];G.flags.starter='hinokon';G.flags.badges={hanasaki:1};G.flags.uppy=1;G.flags.items={};G.flags.trainers={fo_yuuta:1,fo_aya:1,fo_gonzou:1,fo_hayato:1,fo_misaki:1,fo_tatsuya:1};DEV.noEnc=true;
document.getElementById('title').style.display='none';await goMap('forest','south',true);showField(true);G.mode='field';
window.say=()=>Promise.resolve();window.tween=(d,fn)=>{fn(1);return Promise.resolve();};const FU=fieldUpdate;window.SIM=1;window.fieldUpdate=(dt,t)=>{if(!window.SIM)FU(dt,t);};let T=0;
const P=player.grp.position,S=player.st,out=[];
const put=(x,z)=>{G.mode='field';if(dlg.open)dlgNext();P.set(x,0,z);S.y=null;S.v=[0,0];S.vy=0;S.climb=false;inp.crouch=false;inp.jx=inp.jz=0;FU(1/60,T);};
// 目標へ歩く（mode: jumpAt=距離, steer=空中で向かう先）
async function go(path,opt){opt=opt||{};let i=0;for(let f=0;f<(opt.max||60*40)&&i<path.length;f++){const [tx,tz,j]=path[i];const dx=tx-P.x,dz=tz-P.z,d=Math.hypot(dx,dz);if(d<0.35){i++;continue;}inp.jx=dx/d;inp.jz=dz/d;if(j&&d<j&&S.y<=groundAt(P.x,P.z)+0.03)inp.jumpQ=0.15;T+=1/60;FU(1/60,T);}inp.jx=inp.jz=0;for(let f=0;f<90;f++){T+=1/60;FU(1/60,T);}return [P.x.toFixed(2),P.z.toFixed(2),S.y.toFixed(2)];}
const near=(x,z,y)=>Math.hypot(P.x-x,P.z-z)<1.3&&Math.abs(S.y-y)<1.1;
await goMap('beach','east',true);G.mode='field';Object.assign(G.flags.trainers,{bc_gou:1,bc_marin:1,bc_tanaka:1});
const tick=n=>{for(let f=0;f<n;f++){T+=1/60;FU(1/60,T);}};
beachClock=8;tick(2);put(22,-58.5);let r=await go([[22,-62],[22,-70],[22,-78],[23,-84]]);out.push('潮が引いて 砂の道→小島 '+r+' ok='+(P.z<-79&&S.y>0.45));
inp.crouch=true;r=await go([[23,-91.5],[23,-94],[23,-95.3]]);await new Promise(res=>setTimeout(res,2500));out.push('しゃがんで 岩のすき間へ → map='+G.mapName+' ok='+(G.mapName==='cove'));inp.crouch=false;
await goMap('beach','east',true);G.mode='field';beachClock=50;tick(2);put(22,-58.5);r=await go([[22,-62],[22,-66]],{max:300});out.push('満ち潮では海へ入れない '+r+' ok='+(P.z>-60.5));
await goMap('beach','east',true);G.mode='field';beachClock=TIDE.fall+TIDE.low-0.5;tick(2);put(22,-66);r=await go([[22,-67]]);tick(120);await new Promise(res=>setTimeout(res,2500));out.push('砂の道の上で満ちてくると岸へ '+[P.x.toFixed(1),P.z.toFixed(1)]+' ok='+(P.z>-60));
put(-23.4,-60.6);r=await go([[-24.28,-61.15,1.2],[-25,-61.6],[-26.21,-62.65,1.2],[-27.2,-63.5],[-28.08,-64.77,1.2],[-28.8,-65.8],[-29.57,-67.12,1.2],[-30.2,-68.2],[-30.97,-69.52,1.2],[-31.6,-70.6],[-32.48,-72.14,1.2],[-33.2,-73.4]]);out.push('防波堤の先 '+r+' ok='+(Math.hypot(P.x+33.2,P.z+73.4)<1.2&&S.y>0.4));
put(4,-42.6);r=await go([[4,-43.8],[4,-44.4]]);for(let f=0;f<200&&!(S.y>2.9);f++){inp.jx=0;inp.jz=-1;T+=1/60;FU(1/60,T);}inp.jz=0;tick(60);out.push('見張り台 はしご '+[P.x.toFixed(1),P.z.toFixed(1),S.y.toFixed(2)]+' ok='+(S.y>2.9));
return out.join('\n');})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8805'],cwd=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))),'dist','game'),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(service_workers='block',viewport={'width':400,'height':300})
    pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=TH,content_type='application/javascript'));await pg.route('**/*google*/**',lambda r:r.abort())
    await pg.goto('http://localhost:8805/index.html',wait_until='domcontentloaded');await pg.wait_for_timeout(2500)
    print(await pg.evaluate(JS));await b.close()
  srv.terminate()
asyncio.run(main())
