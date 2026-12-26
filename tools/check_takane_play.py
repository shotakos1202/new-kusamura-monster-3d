"""タカネジムの風の床・6ばんどうろの橋と階段・ひびきの どうくつの湖の橋を、実際のゲームの動きで確認。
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
async function go(path,opt){opt=opt||{};let i=0;for(let f=0;f<(opt.max||60*40)&&i<path.length;f++){const [tx,tz,j]=path[i];const dx=tx-P.x,dz=tz-P.z,d=Math.hypot(dx,dz);if(d<0.35){i++;continue;}inp.jx=dx/d;inp.jz=dz/d;/* 木などに つかえたら 横へ よける */if(f%20===0){if(go.px!=null&&Math.hypot(P.x-go.px,P.z-go.pz)<0.25&&!(go.sk>0)){go.sk=26;go.sd=-(go.sd||1);}go.px=P.x;go.pz=P.z;}if(go.sk>0){go.sk--;inp.jx=-dz/d*go.sd;inp.jz=dx/d*go.sd;}if(j&&d<j&&S.y<=groundAt(P.x,P.z)+0.03)inp.jumpQ=0.15;T+=1/60;FU(1/60,T);}inp.jx=inp.jz=0;for(let f=0;f<90;f++){T+=1/60;FU(1/60,T);}return [P.x.toFixed(2),P.z.toFixed(2),S.y.toFixed(2)];}
const near=(x,z,y)=>Math.hypot(P.x-x,P.z-z)<1.3&&Math.abs(S.y-y)<1.1;
const tick=n=>{for(let f=0;f<n;f++){T+=1/60;FU(1/60,T);}};const wt=ms=>new Promise(r=>setTimeout(r,ms));
await goMap('takaneG','door',true);G.mode='field';Object.assign(G.flags.trainers,{tg_kaito:1,tg_aoi:1,tg_haruto:1});
put(0,5.5);tick(30);out.push('風の 床で 東へ 流される '+P.x.toFixed(2)+' ok='+(P.x>1.2));
let r=await go([[5.6,6],[5.6,1],[-5.6,-1.5],[-5.6,-6],[5.6,-8.5],[5.6,-12.6],[0,-12.6]],{max:5000});out.push('フウカの 前へ '+r+' ok='+(P.z<-12));
await goMap('route6','south',true);G.mode='field';Object.assign(G.flags.trainers,{r6_gou:1,r6_miyu:1,r6_souta:1});
r=await go([[0,-24],[0,-32],[-14,-44],[-14,-49],[-14,-55],[12,-66],[12,-69],[12,-75],[0,-88]],{max:6000});out.push('橋・階段2つ・どうくつの 前 '+r+' ok='+(S.y>2.3&&P.z<-86));
await goMap('cave','south',true);G.mode='field';Object.assign(G.flags.trainers,{c_daichi:1,c_mio:1,c_tetsu:1,c_ganji:1,c_hiro:1,c_nagi:1,c_kaname:1});
put(0,-46);r=await go([[0,-50],[0,-66]],{max:1600});out.push('湖の 橋 '+r+' ok='+(P.z<-65&&S.y>0.2));
return out.join('\n');})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8811'],cwd=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))),'dist','game'),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(service_workers='block',viewport={'width':400,'height':300})
    pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=TH,content_type='application/javascript'));await pg.route('**/*google*/**',lambda r:r.abort())
    await pg.goto('http://localhost:8811/index.html',wait_until='domcontentloaded');await pg.wait_for_timeout(2500)
    print(await pg.evaluate(JS));await b.close()
  srv.terminate()
asyncio.run(main())
