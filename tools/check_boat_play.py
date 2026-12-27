"""かんいボートを、実際のゲームの動き（fieldUpdate・pressA）で 通す確認：店で買う→5ばんどうろ→うみ→ユノハマ→3つの 水路→島→もどる。
使い方: python3 tools/build_game.py && THREE_DIR=/tmp/kf python3 tools/check_boat_play.py"""
import asyncio,sys,subprocess,time,os
from playwright.async_api import async_playwright
TH=open(os.path.join(os.environ.get('THREE_DIR','/tmp/kf'),'three.min.js')).read()
JS=r"""(async()=>{await DATA_READY;localStorage.clear();G.team=[newMon('hinokon',40)];G.party=G.team[0];G.flags.starter='hinokon';G.flags.badges={hanasaki:1,seseragi:1};G.flags.uppy=1;G.flags.villageAttack=1;G.flags.elderMet=1;G.flags.trainers={};DEV.noEnc=true;
document.getElementById('title').style.display='none';await goMap('route5','south',true);showField(true);G.mode='field';
window.said=[];window.say=(l)=>{said.push([].concat(l).join('／'));return Promise.resolve();};window.tween=(d,fn)=>{fn(1);return Promise.resolve();};window.fade=()=>Promise.resolve();
let CH=0;window.choose=async(o)=>{said.push('えらぶ:'+JSON.stringify(o));return CH;};
let WON=[];window.startBattle=async(e,lv,tr)=>{WON.push(tr&&(tr.id||tr.n)||'野生');if(tr&&tr.id)G.flags.trainers[tr.id]=1;G.mode='field';return 'win';};
window.warmMap=()=>{};POST.render=()=>{};const FU=fieldUpdate;window.SIM=1;window.fieldUpdate=(dt,t)=>{if(!window.SIM)FU(dt,t);};let T=0;
const P=player.grp.position,S=player.st,out=[],wt=ms=>new Promise(r=>setTimeout(r,ms));const ok=(n,c,x)=>{const l=(c?'○ ':'× ')+n+' '+(x||'');out.push(l);console.log('#'+l);};
const pos=()=>P.x.toFixed(1)+','+P.z.toFixed(1)+' '+G.mapName+(S.boat?' 船':' 徒歩');
const step=()=>{T+=1/60;FU(1/60,T);};const calm=()=>{inp.jx=inp.jz=0;inp.dash=false;inp.crouch=false;};
async function idle(n){calm();for(let f=0;f<n;f++){step();if(f%20===0)await wt(0);}}
async function go(path,o){o=o||{};let i=0,m=G.mapName;for(let f=0;f<(o.max||3000)&&i<path.length;f++){if(G.mode!=='field'&&G.mapName===m){for(let k=0;k<300&&G.mode!=='field';k++){step();await wt(10);}}if(G.mapName!==m){calm();return 'map';}if(f%10===0)await wt(0);const [tx,tz]=path[i],dx=tx-P.x,dz=tz-P.z,d=Math.hypot(dx,dz);if(d<(o.r||0.5)){i++;continue;}inp.dash=!!o.dash;let hold=o.wait&&o.wait(tx,tz);inp.jx=hold?0:dx/d;inp.jz=hold?0:dz/d;step();}calm();for(let k=0;k<30&&G.mapName===m&&o.exit;k++){await wt(20);step();}return G.mapName!==m?'map':i>=path.length?'ok':'stuck '+i;}
async function A(){pressA();for(let k=0;k<25;k++)await wt(8);await idle(5);}
async function settle(){for(let k=0;k<60&&G.mode!=='field';k++)await wt(20);await idle(3);}
async function at(m,sp){await goMap(m,sp,true);await settle();}
const put=(x,z)=>{P.set(x,0,z);S.y=null;S.v=[0,0];S.vy=0;boatInit();};
let r;
/* 1 店：バッジなし → 出ない */
await at('mirai','south');await goMap('miraiS','door',true).catch(()=>0);await settle();ok('ミライの店に 入れる',G.mapName==='miraiS',G.mapName);
ok('バッジ前は 売り場に 出ない',!shopItems().some(i=>(i.id||i)==='boat'),JSON.stringify(shopItems()).slice(0,120));
const clerk=()=>{const q=G.map.inter.concat(G.map.npcs||[]);return q;};
/* 店員の 会話を よぶ */
const talkClerk=async()=>{const s=G.map.shopTalk;if(s)return s();return null;};
G.money=2500;G.flags.badges.mirai=1;await at('miraiS','door');ok('バッジ後は 売り場に 出る',shopItems().some(i=>(i.id||i)==='boat'));
CH=0;said.length=0;r=await go([[-2.2,1],[-2.2,-0.9]],{max:400,r:0.25});await A();ok('店員と 話す',said.length>0,pos()+' '+said.join('｜').slice(0,420));
ok('お金が 足りなくても 買える',boatHas(),'所持金 '+G.money);
G.bag.boat=0;G.money=20000;await at('miraiS','door');said.length=0;await go([[-2.2,1],[-2.2,-0.9]],{max:300});await A();ok('ふつうに 買える（8000円）',boatHas()&&G.money===12000,'所持金 '+G.money);ok('2そう目は 買えない',!shopItems().some(i=>(i.id||i)==='boat'));
/* 2 ボート なしで 乗り場 */
G.bag.boat=0;await at('route5','pier');const dk=()=>G.map.docks;said.length=0;await go([dk()[0].land],{max:500,r:0.35});await A();ok('ボートが 無いと 教えてくれる',!S.boat&&said.length>0,pos()+' '+said.join('｜').slice(0,140));
/* 3 5ばんどうろ → うみ → ユノハマ */
G.bag.boat=1;await A();ok('乗れる',S.boat,pos());r=await go([[-36,-82.0],[-41,-81]],{exit:1});await settle();ok('うみへ',G.mapName==='sea5'&&S.boat,r+' '+pos());
r=await go([[60,-3.6],[50,-4.6],[42.6,-7.6]],{max:2000});ok('うみを こぐ',r==='ok',r+' '+pos());
/* 島の 乗り場 ぜんぶ */for(const d of dk()){put(d.wet[0],d.wet[1]);await idle(4);const b=S.boat;await A();const l=!S.boat;const y=S.y;await A();ok('乗り場 '+d.land.map(v=>v.toFixed(1)),b&&l&&S.boat,'船→陸 '+l+' 高さ '+(y||0).toFixed(2)+'→船 '+S.boat);}
/* トレーナー */for(const id of ['s5_jin','s5_kana']){await at('sea5','east');const n=G.map.npcs.find(q=>q.trainer&&(q.trainer.id===id||q.trainer.key===id||q.tid===id));const q=n.grp.position,L=[q.x+5,q.z];put(L[0],L[1]);WON.length=0;for(let k=0;k<200&&!WON.length;k++){step();await wt(10);}ok('水上の 勝負 '+id,WON.length>0&&S.boat,pos()+' 間 '+Math.hypot(P.x-q.x,P.z-q.z).toFixed(1));await settle();}
await at('sea5','east');G.flags.trainers={};r=await go([[60,-3.6],[50,-4.6],[42.6,-7.6],[34,-8.4],[29.5,-8.4],[27.6,-6.6],[24,-8.2],[17,-4.2],[7,-1.4],[-4,-2.6],[-15,-6.4],[-20,-7.6],[-24,-6],[-28,-7.6],[-37,-6.6],[-48,-4.4],[-59,-4.4],[-72,-4.4]],{max:6000,exit:1});await settle();ok('海を 端から 端まで（トレーナー前も 通る）',G.mapName==='yunohama',r+' '+pos());
ok('ユノハマの 港に 船で 着く',S.boat,pos());r=await go([dk()[0].wet],{max:900});await A();ok('ユノハマに 上がる',!S.boat&&r==='ok',pos());r=await go([[36.4,-16],[30,-17]],{max:700});ok('町へ 歩ける',r==='ok',r+' '+pos());
r=await go([[36.4,-16],dk()[0].land],{max:900,r:0.35});await A();r=await go([[42,-9.9]],{exit:1,max:900});await settle();ok('もどれる（ユノハマ→うみ）',G.mapName==='sea5'&&S.boat,pos());
await at('sea5','east');r=await go([[72,-3.4]],{exit:1});await settle();ok('うみ→5ばんどうろ',G.mapName==='route5'&&S.boat,pos());r=await go([dk()[0].wet],{max:900});await A();ok('5ばんどうろに 上がる',!S.boat,pos());r=await go([[-34.4,-85.8],[-30.6,-86]],{max:900});ok('道へ 歩ける',r==='ok',r+' '+pos());
/* 4 水路（クリア前・後） */
const W={suiA:{from:'beach',isle:'isleA',path:[[1.9,-6],[1.9,-10],[0,-13],[-11,-27],[-12,-41],[6,-55],[9,-67],[0,-72.5],[-6,-80],[-3.2,-87],[1.8,-93],[-1.6,-100],[0,-106],[0,-116]]},suiB:{from:'route7',isle:'isleB',path:[[1.6,-8],[1.6,-14],[13,-28],[14,-43],[1,-55],[-13,-67],[-14,-81],[0,-94],[0,-104],[0,-120]]},suiC:{from:'village',isle:'isleC',path:[[-2,-9],[-2,-15],[-2.6,-24],[-1,-32],[0.6,-39],[1.4,-46],[1.0,-54],[0.6,-58.5],[0.4,-64],[8,-67],[10.8,-74],[11,-79],[6,-85],[1.4,-88],[1.4,-92],[-1.6,-95],[1.6,-99],[0,-106],[0,-116]]}};
for(const k in W){const w=W[k];
  await at(w.from,'sui');ok(k+' 入口の 水の 上に いる',S.boat,pos());r=await go([dk()[0].wet],{max:900});await A();ok(k+' 岸に 上がれる',!S.boat&&r==='ok',r+' '+pos());await A();ok(k+' もう一度 乗る',S.boat,pos());
  const tr=G.map.triggers.find(t=>(''+t.go).includes("'"+k+"'"));const c=[(tr.r[0]+tr.r[1])/2,(tr.r[2]+tr.r[3])/2];r=await go([c],{max:1500,exit:1});await settle();ok(k+' へ 入る',G.mapName===k&&S.boat,r+' '+pos());
  for(const c of [0,1]){G.flags.gameClear=c;await at(k,'south');let hits=0;const TO=window.toast;window.toast=(m,x)=>{if(/流されて/.test(m))hits++;};
    const wait=()=>{const m=G.map;const nx=(q,rr)=>Math.hypot(P.x-q.x,P.z-q.z)<rr;if(m.bolts){return m.bolts.some(s=>nx(s,3.4)&&!nx(s,1.7)&&(m.boltState(s,T)>0||m.boltState(s,T+0.9)>0));}if(m.jets)return m.jets.some(j=>nx(j,2.8)&&!nx(j,1.2)&&(m.jetOn(j,T)||m.jetOn(j,T+0.8)));return false;};
    said.length=0;const t0=T;for(let n=0;n<6;n++){const near=w.path.findIndex(q=>q[1]<P.z-1);r=await go(w.path.slice(Math.max(0,near)),{max:5000,exit:1,wait,dash:n>1});await settle();if(G.mapName!==k||(!c&&said.length))break;}
    window.toast=TO;if(c)ok(k+' クリア後 島に 着く',G.mapName===w.isle,r+' '+pos()+' 流された '+hits+' 回 '+(T-t0).toFixed(0)+'秒');else ok(k+' クリア前 とめられる',G.mapName===k&&said.length>0,r+' '+pos()+' '+(said[0]||'').slice(0,40));}
  /* 流されたら */await at(k,'south');const z0=P.z;suiBack(G.map,'テスト');await wt(200);await settle();ok(k+' 流されても もどれる',G.mode==='field'&&S.boat,pos());
  /* 宝の 小島 */for(const d of (dk()||[])){put(d.wet[0],d.wet[1]);await idle(3);await A();const l=!S.boat;const it=G.map.inter.filter(q=>/F\.items\[id\]/.test(''+q.act)).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];said.length=0;await go([[it.x+0.2,it.z+(d.land[1]>it.z?0.7:-0.2)]],{max:240,r:0.4});player.grp.rotation.y=Math.atan2(it.x-P.x,it.z-P.z);await A();const got=/見つけた/.test(said.join());await go([d.land],{max:300,r:0.35});await A();ok(k+' 宝の 乗り場',l&&got&&S.boat,(got?said[0]:'ひろえない '+pos())+' '+d.land.map(v=>v.toFixed(1))+'');}
  /* 島から もどる */await at(w.isle,'boat');const b=G.map.inter.find(q=>q.fz===16);for(const c of [0,1]){await at(w.isle,'boat');CH=c;said.length=0;await go([[b.x-0.4,b.z]],{max:300,r:0.35});await A();await settle();ok(w.isle+' から もどる '+c,G.mapName===(c?w.from:k)&&S.boat,pos()+' '+(said.join('｜')).slice(0,160));}}
/* 5 セーブ・再開 */
await at('suiB','south');await go([[1.6,-10]],{max:300});if(typeof saveGame==='function'){saveGame();const px=P.x;const K=Object.keys(localStorage);ok('水の 上で セーブ',K.length>0,K.join());}
/* 6 前の セーブ */G.bag.boat=0;G.flags.badges.yunohama=1;ok('海の 先まで 進んだ セーブに 持たせる',boatFix()&&boatHas());
G.bag.boat=0;G.flags.badges={mirai:1};G.flags.trainers={};G.flags.gameClear=0;G.flags.minezouSeen=0;G.visited={};ok('まだの セーブには 持たせない',!boatFix());
return out.join('\n');})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8811'],cwd=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'dist','game'),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(service_workers='block',viewport={'width':320,'height':240});pg.on('console',lambda m:m.text.startswith('#') and print(m.text[1:],flush=True));pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=TH,content_type='application/javascript'));await pg.route('**/*google*/**',lambda r:r.abort())
    await pg.goto('http://localhost:8811/index.html',wait_until='domcontentloaded');await pg.wait_for_timeout(2500)
    s=await pg.evaluate(JS);n=s.count('× ')+s.count('\n× ')*0;print('NG '+str(n) if n else 'OK');await b.close()
  finally:srv.terminate()
asyncio.run(main())
