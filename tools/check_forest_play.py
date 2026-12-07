"""まよいの もり の しずく3つを、実際のゲームの動き（歩く・しゃがむ・ジャンプ・はねるキノコ）で取りに行く確認。
three.js は本物（/tmp/th に r128 を置く。check_hero.py と同じ）。使い方: python3 tools/build_game.py && python3 tools/check_forest_play.py"""
import asyncio,sys,subprocess,time
from playwright.async_api import async_playwright
TH=open('/tmp/th/build/three.min.js').read()
JS=r"""(async()=>{await DATA_READY;localStorage.clear();G.team=[newMon('hinokon',12)];G.party=G.team[0];G.flags.starter='hinokon';G.flags.badges={hanasaki:1};G.flags.uppy=1;G.flags.items={};G.flags.trainers={fo_yuuta:1,fo_aya:1,fo_gonzou:1,fo_hayato:1,fo_misaki:1,fo_tatsuya:1};DEV.noEnc=true;
document.getElementById('title').style.display='none';await goMap('forest','south',true);showField(true);G.mode='field';
const FU=fieldUpdate;window.SIM=1;window.fieldUpdate=(dt,t)=>{if(!window.SIM)FU(dt,t);};let T=0;
const P=player.grp.position,S=player.st,out=[];
const put=(x,z)=>{G.mode='field';if(dlg.open)dlgNext();P.set(x,0,z);S.y=null;S.v=[0,0];S.vy=0;S.climb=false;inp.crouch=false;inp.jx=inp.jz=0;FU(1/60,T);};
// 目標へ歩く（mode: jumpAt=距離, steer=空中で向かう先）
async function go(path,opt){opt=opt||{};let i=0;for(let f=0;f<60*40&&i<path.length;f++){const [tx,tz,j]=path[i];const dx=tx-P.x,dz=tz-P.z,d=Math.hypot(dx,dz);if(d<0.35){i++;continue;}inp.jx=dx/d;inp.jz=dz/d;if(j&&d<j&&S.y<=groundAt(P.x,P.z)+0.03)inp.jumpQ=0.15;T+=1/60;FU(1/60,T);}inp.jx=inp.jz=0;for(let f=0;f<90;f++){T+=1/60;FU(1/60,T);}return [P.x.toFixed(2),P.z.toFixed(2),S.y.toFixed(2)];}
const near=(x,z,y)=>Math.hypot(P.x-x,P.z-z)<1.3&&Math.abs(S.y-y)<1.1;
// しずく1：霧の谷の分かれ道2から脇道へ
put(-31,-56);let r=await go([[-34.5,-58],[-38,-60],[-39,-65],[-40,-70],[-42.5,-73.8]]);out.push('しずく1 到着 '+r+' near='+near(-43,-74.6,0));
// しずく2：滝つぼからしゃがんで滝の裏へ
put(19,-62);r=await go([[21,-60.9],[22.8,-59.3],[28.8,-59.3]]);out.push('滝の裏の手前 '+r);
inp.crouch=true;r=await go([[29.8,-60.6],[30.5,-61.6],[31.2,-62.4]]);out.push('しずく2 到着（しゃがみ） '+r+' near='+near(31.6,-62.8,0));inp.crouch=false;
put(28.8,-59.3);r=await go([[29.8,-60.6],[30.5,-61.6],[31.2,-62.4]]);out.push('しゃがまずに進むと '+r+'（止まるはず）');
// しずく3：地面のキノコ→1段目→2段目→いちばん上
put(10.2,-104.4);r=await go([[12.5,-106,1.6],[15.6,-108.2]]);out.push('キノコ1→1段目 '+r);
r=await go([[17.6,-112.1],[18.4,-112.9,1.6],[20.4,-115.4]]);out.push('キノコ2→2段目 '+r);
r=await go([[22.6,-119.2],[23.4,-120,1.6],[25.6,-122.6]]);out.push('キノコ3→いちばん上 '+r);
r=await go([[26.2,-123.0]]);out.push('しずく3 到着 '+r+' near='+near(26.4,-123.4,9));
return out.join('\n');})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8799'],cwd=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))),'dist','game'),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(service_workers='block',viewport={'width':400,'height':300})
    pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=TH,content_type='application/javascript'));await pg.route('**/*google*/**',lambda r:r.abort())
    await pg.goto('http://localhost:8799/index.html',wait_until='domcontentloaded');await pg.wait_for_timeout(2500)
    print(await pg.evaluate(JS));await b.close()
  srv.terminate()
asyncio.run(main())
