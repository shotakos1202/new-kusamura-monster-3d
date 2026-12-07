"""セセラギジム（水の高さ）と 3ばんどうろの飛び石・運河の石段を、実際のゲームの動きで通る確認。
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
async function go(path,opt){opt=opt||{};let i=0;for(let f=0;f<60*40&&i<path.length;f++){const [tx,tz,j]=path[i];const dx=tx-P.x,dz=tz-P.z,d=Math.hypot(dx,dz);if(d<0.35){i++;continue;}inp.jx=dx/d;inp.jz=dz/d;if(j&&d<j&&S.y<=groundAt(P.x,P.z)+0.03)inp.jumpQ=0.15;T+=1/60;FU(1/60,T);}inp.jx=inp.jz=0;for(let f=0;f<90;f++){T+=1/60;FU(1/60,T);}return [P.x.toFixed(2),P.z.toFixed(2),S.y.toFixed(2)];}
const near=(x,z,y)=>Math.hypot(P.x-x,P.z-z)<1.3&&Math.abs(S.y-y)<1.1;
// 3ばんどうろ：飛び石で東の岸へ
await goMap('seseragi','south',true);G.mode='field';G.flags.trainers.r3_tarou=1;G.flags.trainers.r3_nana=1;
put(12.6,-47.6);let r=await go([[14.3,-47.6,1.4],[14.9,-47.6],[15.9,-47.9,1.2],[16.5,-48],[17.5,-47.8,1.2],[18.1,-47.7],[19.1,-47.6,1.2],[19.7,-47.5],[21.6,-47.5],[23,-47.5]]);out.push('飛び石→東の岸 '+r+' ok='+(P.x>21));
// 運河の石段（指輪）
put(-25.4,-92.4);r=await go([[-25.4,-93.6,1.4],[-25.4,-94.7]]);out.push('運河の石段 '+r+' ok='+(Math.hypot(P.x+25.4,P.z+94.7)<0.8&&S.y>0.2));
// ジム
await goMap('sesG','door',true);G.mode='field';G.flags.trainers.sg_yuki=1;G.flags.trainers.sg_kai=1;const V=G.map.inter.filter(o=>/setWater/.test(String(o.act)));const vAt=(x,z)=>V.find(o=>Math.hypot(o.x-x,o.z-z)<0.3);
put(0,9.9);r=await go([[-4.5,7],[-4.5,4.8],[-4.6,2.6]]);out.push('入口→島1（低い水） '+r+' ok='+(P.z<3.6&&P.z>1.4));
await vAt(-5.2,2).act();r=await go([[-3.4,1.2],[-2.6,0.2],[3,0.2],[4.4,-0.8]]);out.push('島1→島2（高い水・いかだ） '+r+' ok='+(P.x>3.4));
r=await go([[4.6,-2.8],[4.4,-3.5],[-3,-3.5],[-4.4,-4],[-4.8,-5.2]]);out.push('高い水のまま石の道へ → '+r+'（島2から出られないはず）');
await vAt(5.9,-1.9).act();r=await go([[4.6,-2.8],[4.4,-3.5],[-3,-3.5],[-4.4,-4],[-4.8,-5.2]]);out.push('島2→島3（低い水・石の道） '+r+' ok='+(P.z<-4.4&&P.x<-3.4));
await vAt(-6,-4.9).act();r=await go([[-3,-5.4],[-1,-5.6],[-1,-8.2],[0,-9.4],[0,-10]]);out.push('島3→奥の台（高い水・いかだ） '+r+' ok='+(S.y>0.55&&P.z<-9));
inp.jumpQ=0.2;for(let f=0;f<30;f++){T+=1/60;FU(1/60,T);}out.push('ジャンプ禁止 vy='+S.vy.toFixed(2)+' y='+S.y.toFixed(2));
return out.join('\n');})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8803'],cwd=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))),'dist','game'),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(service_workers='block',viewport={'width':400,'height':300})
    pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=TH,content_type='application/javascript'));await pg.route('**/*google*/**',lambda r:r.abort())
    await pg.goto('http://localhost:8803/index.html',wait_until='domcontentloaded');await pg.wait_for_timeout(2500)
    print(await pg.evaluate(JS));await b.close()
  srv.terminate()
asyncio.run(main())
