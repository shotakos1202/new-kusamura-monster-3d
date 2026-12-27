"""ジェットパックを、実際の ゲームの 動きで 通す 確認：店 → マップの ボタン → 10の 町へ 飛ぶ → 使えない 場所。
使い方: python3 tools/build_game.py && THREE_DIR=/tmp/kf python3 tools/check_jet_play.py"""
import asyncio,sys,subprocess,time,os
from playwright.async_api import async_playwright
TH=open(os.path.join(os.environ.get('THREE_DIR','/tmp/kf'),'three.min.js')).read()
JS=r"""(async()=>{await DATA_READY;localStorage.clear();G.team=[newMon('hinokon',60)];G.party=G.team[0];G.flags.starter='hinokon';
Object.assign(G.flags,{elderMet:1,uppy:1,villageAttack:1,raidSeen:1,momRaid:1,minezouSeen:1,masked1:1,caveWall:1,r7done:1,towerK:1,towerDone:1});G.flags.badges={hanasaki:1,seseragi:1,mirai:1,yunohama:1,takane:1};G.flags.trainers={fo_tatsuya:1,yh_kodama:1,yh_tatsuya:1,c_morita:1,r7_kamen:1,oa_guard:1,t55_kiyoshi:1};DEV.noEnc=true;
document.getElementById('title').style.display='none';showField(true);G.mode='field';POST.render=()=>{};
window.said=[];window.say=(l)=>{said.push([].concat(l).join('／'));return Promise.resolve();};window.tween=(d,fn)=>{fn(0);fn(0.5);fn(1);return Promise.resolve();};window.fade=()=>Promise.resolve();const TS=[],TO=window.toast;window.toast=(m,x)=>{TS.push(m);TO(m,x);};
const P=player.grp.position,S=player.st,wt=ms=>new Promise(r=>setTimeout(r,ms)),ok=(n,c,x)=>console.log('#'+(c?'○ ':'× ')+n+' '+(x||''));const all=()=>WMAP.forEach(w=>G.visited[w[0]]=1);
async function settle(){for(let k=0;k<200&&G.mode!=='field';k++)await wt(30);await wt(120);}async function at(m,sp){await goMap(m,sp,true);await settle();}
const ids=()=>shopItems();
/* 1 店 */
await at('miraiS','door');ok('ほかの 町の 店には ない',!ids().includes('jetpack')&&!ids().includes('fuel'));await at('oamiS','door');ok('オオアミの 店に ならぶ（バッジ なしで）',ids().includes('jetpack'));ok('ねんりょうは まだ ない',!ids().includes('fuel'));
const buy=async(k,n)=>{openShop('town');await wt(60);MENU.pick={k,n:n||1};render();const g=$('shGo');const d=!g||g.disabled;if(!d)g.click();await wt(30);menuClose();await settle();return !d;};
G.money=49999;ok('お金が 足りないと 買えない',!await buy('jetpack'));G.money=60000;ok('50,000円で 買える',await buy('jetpack')&&jetHas()&&G.money===10000,G.money+'円');ok('2つ目は ならばない',!ids().includes('jetpack'));ok('ねんりょうを 10こ 買う（800円）',await buy('fuel',10)&&G.bag.fuel===10&&G.money===2000,G.money+'円');
await at('hanasakiS','door');ok('ほかの 町でも ねんりょうが 買える',ids().includes('fuel')&&!ids().includes('jetpack'));await at('stadiumIn','door');ok('スタジアムでも 買える',ids().includes('fuel'));
openShop('town');MENU.shopTab='sell';render();ok('ジェットパックは 売れない',!document.querySelector('#mnuB [data-k="jetpack"]'));menuClose();await settle();
/* 2 マップの ボタン */
G.visited={'オオアミシティ':1,'ハナサキタウン':1,'8ばんどうろ':1};await at('oami','center');const open=a=>{menuOpen('map');MENU.mapSel=WMAP.findIndex(w=>w[0]===a);render();return $('mapJet');};
let b=open('ハナサキタウン');ok('行った 町に ボタンが 出る',b&&!b.disabled,$('mapInfo').textContent.slice(0,70));menuClose();b=open('8ばんどうろ');ok('道路には 出ない',!b);menuClose();b=open('ミライポート');ok('行ったことの ない 町には 出ない',!b||b.dataset.a!=='ミライポート');menuClose();b=open('オオアミシティ');ok('いまの 町へは 飛べない',b&&b.disabled,$('mapInfo').textContent.slice(0,50));menuClose();
b=open('ハナサキタウン');b.click();await wt(300);await settle();ok('ボタンで 飛べる',G.mapName==='hanasaki'&&G.bag.fuel===9,G.mapName+' のこり '+G.bag.fuel);
/* バッグから */menuOpen('bag');MENU.bagTab='key';render();document.querySelector('#mnuB [data-k="jetpack"]').click();const bj=$('bagJet');if(bj)bj.click();ok('バッグから マップが ひらく',MENU.page==='map',MENU.page);menuClose();await settle();
/* 3 ぜんぶの 町へ */
all();for(const a of Object.keys(JET_TO)){if(wmBase(areaName())===a)await at('route','south');G.bag.fuel=3;const r=await jetFly(a);await settle();const near=[[0.6,0],[-0.6,0],[0,0.6],[0,-0.6]].filter(([x,z])=>canStand(P.x+x,P.z+z,player,S.y,false)).length;await wt(150);
 ok(a,r===true&&wmBase(areaName())===a&&G.mode==='field'&&!S.jet&&near===4&&walkable(P.x,P.z,player)&&Math.abs(S.y-groundAt(P.x,P.z))<0.1&&G.bag.fuel===2&&!JET.g.visible&&(!player.hero||player.hero.cape.on)&&G.mapName===JET_TO[a][0]&&G.camAt==null&&G.camZoom===1&&FOL.on,G.mapName+' '+P.x.toFixed(1)+','+P.z.toFixed(1)+' '+G.mode);}
/* 4 使えない 所 */
const no=async(n,re)=>{const f=G.bag.fuel,m=G.mapName,c=jetCan('ハナサキタウン'),r=await jetFly('ハナサキタウン');ok('使えない：'+n,r===false&&c!=='ok'&&re.test(c)&&G.bag.fuel===f&&G.mapName===m,c);};G.bag.fuel=3;
await at('oamiC','door');await no('建物の 中',/外に/);await at('cave',null);await no('どうくつ',/外に/);await at('kamoSea','elev');await no('海の 底',/外に/);G.bag.boat=1;await at('suiA','south');await wt(200);await no('ボートの 上',/水の 上/);
await at('oami','center');G.bag.fuel=0;await no('ねんりょう なし',/ねんりょう/);G.bag.fuel=3;G.flags.raidOn=1;G.flags.villageAttack=0;await no('村の 襲撃の あいだ',/はなれられない/);G.flags.villageAttack=1;delete G.flags.raidOn;G.bag.jetpack=0;ok('持っていないと 飛べない',await jetFly('ハナサキタウン')===false&&!jetBtnH('ハナサキタウン'));G.bag.jetpack=1;
/* 5 高い 所・草むらから */await at('crag','south');G.bag.fuel=2;ok('山から 飛べる',await jetFly('カモガワシティ')===true&&G.mapName==='kamogawa',P.x.toFixed(1)+','+P.z.toFixed(1));
/* 6 マツナガの 案内 */said.length=0;G.bag.jetpack=0;await TRAINERS.bg_matsunaga.onWin();const s1=said.join();said.length=0;G.bag.jetpack=1;await TRAINERS.bg_matsunaga.onWin();ok('マツナガが 教えてくれる（持っていれば 言わない）',/ジェットパック/.test(s1)&&!/ジェットパック/.test(said.join()));
/* 参考 */{let q=0;for(const t of Object.values(TRAINERS)){const m=Math.max(...t.team.map(x=>x[1]));if(t.rate&&m<=44)q+=t.rate*m;}console.log('#（参考）オオアミシティに 着くまでの 賞金（Lv44までの 相手） およそ '+q.toLocaleString()+'円');}
return 1;})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8813'],cwd=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'dist','game'),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);L=[]
  def con(m):
    if m.text.startswith('#'):L.append(m.text[1:]);print(m.text[1:],flush=True)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(service_workers='block',viewport={'width':400,'height':700});pg.on('console',con);pg.on('pageerror',lambda e:(L.append('× ERR'),print('ERR',str(e)[:300])))
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=TH,content_type='application/javascript'));await pg.route('**/*google*/**',lambda r:r.abort())
    await pg.goto('http://localhost:8813/index.html',wait_until='domcontentloaded');await pg.wait_for_timeout(3500)
    await pg.evaluate(JS);n=sum(l.startswith('×') for l in L);print('NG '+str(n) if n else 'OK');await b.close()
  finally:srv.terminate()
asyncio.run(main())
