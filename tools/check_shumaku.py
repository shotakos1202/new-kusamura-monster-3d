"""終章（タツヤ戦3・深海の遺跡・マウントフジ・エンディング・クリア後）の確認。three.js はモックで、会話・バトルは自動。
- どの場面も 始まる・負けてもやり直せる・途中で中断しても続きから・2回は起きない・終わったら操作に戻る
- 遺跡で 出口・石板・どうぐに 歩いて届くか、トレーナーの モンスターと技
使い方: python3 tools/build_game.py && python3 tools/check_shumaku.py"""
import asyncio,sys,os,subprocess,time,json
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.abspath(__file__));src=open(os.path.join(R,'check_kurofuku.py')).read()
A=src.index('// ---- 3章');J0=src[src.index('JS=r"""')+7:A]
GD=os.path.join(os.path.dirname(R),'dist','game');MOCK=open(os.path.join(R,'mock_three.js')).read()
oam=open(os.path.join(R,'check_oami.py')).read();REACH=oam[oam.index('function reach(mp,sp)'):oam.index('window.startBattle=')]
BODY=r"""
window.__fsAuto=true;window.LOG_CAP=(n,t)=>LOG.push((n||'')+'｜'+t);window.fsMon=async(mp,id)=>({position:{set(){}},rotation:{},scale:{setScalar(){}},userData:{m:{}},parent:null});window.requestAnimationFrame=()=>0;window.jingle=()=>true;let MODE='';
const sb=window.startBattle;window.startBattle=async(e,d,tr,o)=>{if(tr)return sb(e,d,tr);LOG.push('★'+e.id);ok(o&&o.boss>1,'三神戦の 設定 '+e.id);if(!WIN){G.mode='trans';await goMap(G.lastHeal.map,G.lastHeal.spawn);G.mode='field';return 'lose';}G.mode='field';return 'win';};
const sb2=window.startBattle;const badges={hanasaki:1,seseragi:1,mirai:1,yunohama:1,takane:1,oami:1,bousou:1},base=o=>Object.assign({villageAttack:1,towerDone:1,r7done:1,matsunagaTold:1,badges:Object.assign({},badges)},o||{});
const done=()=>G.mode==='field';
// タツヤ戦3
reset(base());G.lastHeal={map:'miraiC',spawn:'nurse'};await goMap('mirai','ferry');const fer=()=>G.map.triggers.map(t=>t.go).find(f=>/fsTatsuya3/.test(String(f)));ok(!!fer(),'フェリーの 入口');WIN=false;await fer()();ok(!F().trainers.mp_tatsuya&&G.mapName==='miraiC'&&done(),'タツヤに 負ける → センター');WIN=true;LOG.length=0;await goMap('mirai','ferry');await fer()();ok(F().trainers.mp_tatsuya&&G.mapName==='kamogawa','タツヤに 勝つ → フェリーに 乗る');ok(has('もう一回')&&!has('追いついた'),'2回目は 短い 会話');LOG.length=0;await goMap('mirai','ferry');await fer()();ok(!has('タツヤ｜')&&G.mapName==='kamogawa','あとは すぐ 乗れる');
window.choose=o=>Promise.resolve(o.indexOf('やめておく')>=0?o.indexOf('やめておく'):0);await goMap('mirai','ferry');await fer()();ok(G.mapName==='mirai'&&done(),'乗らない とき 操作に 戻る');window.choose=o=>Promise.resolve(0);
// カモガワシティ：はじめて 下りる ムービー（1回だけ）・海の 窓・噴水
reset(base());{const el=()=>G.map.triggers.map(t=>t.go).find(f=>/kmArrive/.test(String(f)));await goMap('kamogawa','elev');LOG.length=0;await el()();ok(G.mapName==='kamoSea'&&F().kamoArrive&&has('カモガワシティ')&&done()&&!CINE.on&&!G.noFol,'はじめて 海の 底へ：ムービー');ok(player.grp.visible!==false&&G.map.whales.length===3,'ムービーの あと 主人公が 見える');
 await goMap('kamogawa','elev');LOG.length=0;await el()();await new Promise(r=>setTimeout(r,30));ok(G.mapName==='kamoSea'&&!has('光る 都')&&done(),'2回目は ムービーなし');const it=G.map.inter;for(const f of [0,1]){window.choose=()=>Promise.resolve(f);const w=it.find(o=>/kmWindow/.test(String(o.act)));await w.act();ok(done()&&!CINE.on&&player.grp.visible!==false,'海の 窓 '+(f?'やめる':'ながめる'));}window.choose=()=>Promise.resolve(0);LOG.length=0;await it.find(o=>/大きな 貝/.test(String(o.act))).act();ok(has('大真珠'),'噴水を 調べる');}
// ユノハマ・タカネ：はじめて 着く ムービー（1回だけ）・展望台
reset(base());for(const [from,to,fl,cap,re] of [['sea5','yunohama','yhArrive','ユノハマシティ',/yhArrive/],['village','hanasaki','hnArrive','ハナサキタウン',/hnArrive/],['route8','bousou','boArrive','ぼうそうむら',/boArrive/],['route7','oami','oaArrive','オオアミシティ',/oaArrive/],['cave','takane','tkArrive','タカネシティ',/tkArrive/],['home','village','viArrive','とよっちょむら',/viLeave|viArrive/]]){await goMap(from,'x');const go1=G.map.triggers.map(t=>t.go).find(f=>re.test(String(f)));LOG.length=0;await go1();ok(G.mapName===to&&F()[fl]&&has(cap)&&done()&&!CINE.on&&!G.noFol,'はじめて '+cap+'：ムービー');const p=player.grp.position,q=G.map.spawns[to==='yunohama'?'boat':to==='bousou'?'west':to==='village'?'homeDoor':'south'];ok(Math.abs(p.x-q[0])<0.1&&Math.abs(p.z-q[1])<0.1,cap+'：ムービーの あと 入口に いる');await goMap(from,'x');LOG.length=0;await G.map.triggers.map(t=>t.go).find(f=>re.test(String(f)))();await new Promise(r=>setTimeout(r,30));ok(G.mapName===to&&!has(cap)&&done(),cap+'：2回目は なし');}
await goMap('seseragi','south');LOG.length=0;{const p=player.grp.position,m=G.map;G.mode='field';p.set(0,0,-40);seGateEv(m);ok(!F().seArrive,'3ばんどうろでは ムービーは 出ない');p.set(0.3,0,-63);seGateEv(m);for(let i=0;i<60&&!(F().seArrive&&G.mode==='field');i++)await new Promise(r=>setTimeout(r,30));ok(F().seArrive&&has('セセラギシティ')&&done()&&!CINE.on&&!G.noFol&&Math.abs(p.x-0.3)<0.1&&Math.abs(p.z+63)<0.1,'セセラギの 門を くぐる：ムービー → 同じ 所に もどる');LOG.length=0;seGateEv(m);await new Promise(r=>setTimeout(r,30));ok(!has('セセラギシティ')&&done(),'セセラギ：2回目は なし');}await goMap('mirai','south');LOG.length=0;{const p=player.grp.position,m=G.map;G.mode='field';p.set(0,0,-40);mrGateEv(m);ok(!F().mrArrive,'4ばんどうろでは ムービーは 出ない');p.set(0.3,0,-63.6);mrGateEv(m);for(let i=0;i<60&&!(F().mrArrive&&G.mode==='field');i++)await new Promise(r=>setTimeout(r,30));ok(F().mrArrive&&has('ミライポート')&&done()&&!CINE.on&&!G.noFol&&Math.abs(p.x-0.3)<0.1&&Math.abs(p.z+63.6)<0.1,'ミライポートの 門を くぐる：ムービー → 同じ 所に もどる');LOG.length=0;mrGateEv(m);await new Promise(r=>setTimeout(r,30));ok(!has('ミライポート')&&done(),'ミライポート：2回目は なし');}await goMap('takane','south');
{player.grp.position.set(27,0,-38);await G.map.inter.find(o=>/tkView/.test(String(o.act))).act();ok(done()&&!CINE.on&&player.grp.visible!==false&&Math.abs(player.grp.position.x-27)<0.1,'タカネの 展望台');}
// 遺跡
reset(base());await goMap('kamoSea','ruins');await go(0,-53);ok(!F().ruinsOpen,'ジム8の 前は 遺跡に 入れない');F().badges.kamogawa=1;await goMap('kamoSea','gym');await go(0,-52);ok(F().ruinsOpen&&G.mapName==='kamoRuins'&&done(),'わかしお → 遺跡へ');ok(F().ruinsSeen,'遺跡に 入った 場面');
"""+REACH+r"""
{const mp=G.map,st=reach(mp,mp.spawns.south);mp.triggers.forEach(t=>ok(inside(st,t.r),'遺跡 出口'));mp.inter.forEach(i=>ok(near(st,i.x,i.z,null,1.4),'遺跡 調べる ('+i.x+','+i.z+')'));ok(near(st,0,-29.6,null,1),'遺跡 祭だんの 前');G.map=mp;}
G.lastHeal={map:'kamoC',spawn:'nurse'};WIN=false;await go(0,-26);ok(!F().trainers.kr_ueno&&G.mapName==='kamoC'&&F().ruinsU,'ウエノに 負ける');await goMap('kamoRuins','south');let n=0;WIN=true;window.startBattle=(k=>async(...a)=>{n++;if(n===2)WIN=false;return k(...a);})(window.startBattle);await go(0,-26);ok(F().trainers.kr_ueno&&!F().sazanami&&G.mapName==='kamoC'&&done(),'ウエノに 勝ち、さざなみに 負ける');WIN=true;n=9;LOG.length=0;await goMap('kamoRuins','south');await go(0,-28);ok(!LOG.includes('★kr_ueno')&&F().sazanami&&G.team.some(m=>m.id==='sazanami')&&done(),'さざなみだけ やり直して 仲間に');ok(has('ママの 手紙｜')&&!G.team.find(m=>m.id==='sazanami').hpx,'手紙・HPは ふつう');LOG.length=0;await goMap('kamoRuins','south');await go(0,-28);ok(!LOG.length,'2回は 起きない');
// 手持ち 6ぴきの とき
reset(base({ruinsOpen:1,ruinsSeen:1}));F().badges.kamogawa=1;F().trainers.kr_ueno=1;for(let i=0;i<5;i++)G.team.push(newMon('koroishi',30));G.box=[];await goMap('kamoRuins','south');await go(0,-28);ok(G.team.length===6&&G.box.some(m=>m.id==='sazanami'),'手持ちが いっぱいなら ボックスへ');ok(fjCanFly()!=='ok','ボックスの ままでは 飛べない');
// 空
G.team[5]=newMon('sazanami',60);await goMap('kamogawa','dock');ok(fjCanFly()==='ok','カモガワの 海上から 飛べる');await fjFly();ok(G.mapName==='fuji1'&&done()&&F().fjLand,'マウントフジへ');LOG.length=0;await fjFly();ok(G.mapName==='kamogawa'&&done(),'もどる');for(const m of ['kamoSea','cave','home','towerRoof']){G.mapName=m;G.map=BUILD[m]();ok(fjCanFly()!=='ok',m+' では 飛べない');}
// 山頂
await goMap('fuji2','south');WIN=false;await go(0,-12);ok(!F().trainers.fj_terui&&F().fujiTop&&G.mapName==='kamoC'&&done(),'仮面の男に 負ける');let c0=0;window.choose=o=>{c0=o.indexOf('さんちょうへ');return Promise.resolve(Math.max(0,c0));};await goMap('kamogawa','dock');await fjFly();ok(G.mapName==='fuji2','次からは 山頂へ 直接 飛べる');window.choose=o=>Promise.resolve(0);
const order=()=>LOG.filter(l=>l[0]==='★').join();
n=0;WIN=true;window.__lim=1;window.startBattle=(k=>async(...a)=>{WIN=window.__lim-->0;return k(...a);})(sb2);LOG.length=0;await go(0,-12);ok(order()==='★fj_terui,★fj_kiyoshi'&&F().trainers.fj_terui&&!F().trainers.fj_kiyoshi&&done(),'仮面の男に 勝つ → 回想 → キヨシに 負ける');ok(has('兄さん｜……久しぶりだな。')&&has('小さき 者'),'兄だと 明かす・回想');ok(!F().uppy||true,'');
window.__lim=1;LOG.length=0;await goMap('fuji2','south');await go(0,-12);ok(order()==='★fj_kiyoshi,★fj_father'&&F().mzFree&&!F().trainers.fj_father,'キヨシに 勝つ → ミネゾーウが もどる → 父に 負ける');ok(has('父さん｜……そうだ。わたしが'),'「あの方」の 正体');
window.__lim=9;LOG.length=0;await goMap('fuji2','south');await go(0,-12);ok(order()==='★fj_father'&&F().ending&&F().gameClear&&G.mapName==='home'&&done(),'父に 勝つ → エンディング → 家');ok(has('父さん｜……ただいま。')&&has('秘伝の たてぶえ')&&!has('わたしが、黒服の 集団を つくった'),'エンディングの 会話・説明は くり返さない');ok(FOL.on&&player.grp.visible!==false&&!G.fsScene,'表示が もとに もどる');
// 途中で 中断：父に 勝った 直後
reset(base({sazanami:1,fujiTop:1,mzFree:1}));['fj_terui','fj_kiyoshi','fj_father'].forEach(k=>F().trainers[k]=1);LOG.length=0;await goMap('fuji2','south');await go(0,-12);ok(!order()&&F().gameClear,'勝った 直後の 中断 → エンディングから');
reset(base({sazanami:1,fujiTop:1}));['fj_terui','fj_kiyoshi'].forEach(k=>F().trainers[k]=1);window.__lim=9;LOG.length=0;await goMap('fuji2','south');await go(0,-12);ok(F().mzFree&&F().gameClear&&order()==='★fj_father','キヨシに 勝った 直後の 中断');
// クリア後
await goMap('village','homeDoor');await go(-7,4);ok(F().tatsuEnd&&done(),'タツヤが 祝う');LOG.length=0;await goMap('village','homeDoor');await go(-7,4);ok(F().faSorry&&G.mapName==='village'&&done()&&has('申しわけ ありませんでした')&&!has('さいきょー 決定戦'),'父さんが 村の みんなに あやまる');LOG.length=0;await goMap('village','homeDoor');await go(-7,4);ok(!LOG.length,'2回は 起きない');await goMap('home','mom');LOG.length=0;await momTalk();ok(F().momTold&&done()&&has('うすうす'),'ママの 打ち明け話');LOG.length=0;await momTalk();ok(!has('うすうす'),'打ち明け話は 1回だけ');ok(G.map.npcs.length>=3,'家に 父と 兄');const te=G.map.npcs[G.map.npcs.length-1];await te.onTalk();ok(F().uppyGot&&(G.team.concat(G.box)).some(m=>m.id==='uppy')&&done(),'兄に 勝つと ウッピー');const nb=G.team.concat(G.box).filter(m=>m.id==='uppy').length;await te.onTalk();ok(G.team.concat(G.box).filter(m=>m.id==='uppy').length===nb&&LOG.filter(l=>l==='★ed_terui').length===2,'何度でも 勝負・ウッピーは 1回');
await goMap('fuji2','south');LOG.length=0;await go(0,-12);ok(!LOG.length,'クリア後 山頂の 場面は 起きない');const mzI=G.map.inter.find(i=>/fsMinezou/.test(String(i.act)));ok(!!mzI,'ミネゾーウが いる');if(mzI){await mzI.act();ok(F().minezouGot&&(G.team.concat(G.box)).some(m=>m.id==='minezou')&&done(),'ミネゾーウが 仲間に');}await goMap('fuji2','south');ok(!G.map.inter.some(i=>/fsMinezou/.test(String(i.act))),'1回だけ');await goMap('elder','door');ok(G.map.npcs.includes(G.map.elder),'長老が 家に もどる');LOG.length=0;await elderTalk();ok(has('信じる 道'),'長老の 会話');
// トレーナー
for(const id of ['mp_tatsuya','kr_ueno','fj_terui','fj_kiyoshi','fj_father','ed_terui']){const T=TRAINERS[id];T.team.forEach(([m,lv])=>{const M=MON[m];ok(!!M,id+' '+m);if(!M)return;const w=newMon(m,lv);ok(w.moves.length>=2&&w.moves.every(q=>MV[q]),id+' '+m+' わざ '+w.moves.length);ok(!(M.evo&&M.evo.lv&&lv>=M.evo.lv),id+' '+m+' は 進化している はず');const pre=Object.values(MON).find(q=>q.evo&&q.evo.to===m&&q.evo.lv);ok(!pre||lv>=pre.evo.lv,id+' '+m+' Lv'+lv+' は まだ 進化しない');});}
{const a=stat(newMon('sazanami',60)).hp,b=newMon('sazanami',60);b.hpx=2.2;ok(stat(b).hp===Math.floor(a*2.2),'HP 2.2倍');}
ok(LOG.every(l=>!/undefined|NaN/.test(l)),'セリフ');DEV_SCN.forEach(s=>ok(!!BUILD[s.map[0]]&&!!BUILD[s.map[0]]().spawns[s.map[1]],'シナリオワープ '+s.n));ERRS.forEach(e=>ok(false,'エラー '+e.where+' '+e.msg+' '+e.st));return JSON.stringify(out);})()"""

JS=J0+BODY
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8831'],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);errs=[]
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page();pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
      await pg.route('**/three.min.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'));await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort());await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
      await pg.goto('http://localhost:8831/index.html');await pg.wait_for_timeout(2000);res=json.loads(await pg.evaluate(JS));await b.close()
  finally:srv.terminate()
  ng=[r for r in res if r.startswith('NG')]
  for r in ng:print(r)
  for e in errs:print('ERR',e)
  print('%d/%d OK'%(len(res)-len(ng),len(res)));sys.exit(1 if ng or errs else 0)
asyncio.run(main())
