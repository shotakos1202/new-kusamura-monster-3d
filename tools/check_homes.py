"""町の民家（サブイベント・交換）の動作確認。three.js はモックで、会話は自動で進める。
- 全マップ：組み立て・出入口の行き先・スポーン位置（壁や木に埋まっていないか）
- 交換・花の水やり・ずかんのごほうび・なかよし判定・タツヤの家・セーブの往復
使い方: python3 tools/build_game.py && python3 tools/check_homes.py"""
import asyncio,sys,os,subprocess,time,json
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));GD=os.path.join(R,'dist','game')
MOCK=open(os.path.join(R,'tools','mock_three.js')).read()
JS=r"""(async()=>{await DATA_READY;const out=[],ok=(c,m)=>out.push((c?'OK  ':'NG  ')+m);
const LOG=[];let ANS=[];window.say=(l,n)=>{LOG.push(...l);return Promise.resolve();};window.choose=o=>Promise.resolve(ANS.length?ANS.shift():0);window.fade=()=>Promise.resolve();
const talk=async(mp,pred)=>{const n=mp.npcs.find(pred);LOG.length=0;if(n.onTalk)await n.onTalk(n);else LOG.push(...n.lines);return LOG.join(' / ');};
// 1. 全マップ：組み立て・出入口・スポーン
const keys=Object.keys(BUILD);for(const k of keys){let mp;try{mp=BUILD[k]();}catch(e){ok(false,k+' 組み立て '+e);continue;}
  for(const t of mp.triggers){const s=String(t.go);const m=t.to?[0,t.to,t.sp]:s.match(/goMap\('(\w+)','(\w+)'/);if(!m)continue;if(!BUILD[m[1]]){ok(false,k+' → '+m[1]+' がない');continue;}const to=BUILD[m[1]]();ok(!!(to.spawns&&to.spawns[m[2]]),k+' → '+m[1]+'.'+m[2]);}
  for(const [sn,sp] of Object.entries(mp.spawns||{})){const gm=G.map,n0=mp.npcs;G.map=mp;mp.npcs=[];/* 段や島（solids）の上は立てる。壁・木・水だけを見る */const bad=!walkable(sp[0],sp[1],player)||(isWater(sp[0],sp[1])&&!boatWet(sp[0],sp[1])/* かんいボートの 入口は 水の 上 */)||mp.blocks.some(b=>inR(b,sp[0],sp[1],0.2));mp.npcs=n0;G.map=gm;ok(!bad,k+' スポーン '+sn+' が通れる場所');}}
// 2. 交換
G.team=[newMon('hinokon',6),newMon('piyotto',8)];G.flags={items:{},badges:{}};G.dex={seen:{},caught:{}};G.bag={};G.box=[];
let mp=BUILD.hsLaugh();ANS=[0];let t=await talk(mp,n=>n.onTalk);ok(G.team[1].id==='koroishi'&&G.team[1].nick==='ゴロタ'&&G.team[1].ot==='trade'&&G.team[1].lv===8,'交換：ピヨット→ゴロタ Lv8 '+t.slice(0,60));
ok(mName(G.team[1])==='ゴロタ','ニックネーム表示');t=await talk(mp,n=>n.onTalk);ok(/かけっこ/.test(t),'交換後のセリフ');
mp=BUILD.hsFlower();ANS=[0];G.team=[newMon('hinokon',6)];t=await talk(mp,n=>n.onTalk&&n.x0>1);ok(/ハッパルは/.test(t)&&!G.flags.trades.hsJouro,'持っていないときは交換しない');
// 3. 花の水やり
ANS=[0];t=await talk(mp,n=>n.onTalk&&n.x0<1);ok(G.flags.fwQ===1,'水やりを引き受ける');
let hs=BUILD.hanasaki();const beds=hs.inter.filter(o=>String(o.act).includes('fwQ')||o.act.length===0&&String(o.act).includes('F.fw'));
const bedActs=hs.inter.slice(-0).filter(o=>/fwQ/.test(String(o.act)));ok(bedActs.length===6,'花壇 6か所 '+bedActs.length);
LOG.length=0;await bedActs[0].act();ok(/みずタイプ/.test(LOG.join(''))&&!G.flags.fw,'みずタイプがいないと水をまけない');
G.team.push(newMon('happaru',6));mp=BUILD.hsFlower();ANS=[0];await talk(mp,n=>n.onTalk&&n.x0>1);ok(G.team[1].id==='mizutama'&&G.team[1].nick==='ジョウロ','交換：ハッパル→ジョウロ');
for(const b of bedActs)await b.act();ok(G.flags.fw===63,'6か所 水やり '+G.flags.fw);
const rv0=G.bag.revive||0;t=await talk(mp,n=>n.onTalk&&n.x0<1);ok(G.flags.fwDone&&G.bag.revive===rv0+2&&G.bag.ballplus===3,'水やりのお礼');
// 4. ずかん
DEX.slice(0,25).forEach(dexSeen);mp=BUILD.hsDex();t=await talk(mp,n=>n.onTalk);ok(G.flags.dexRw===2&&G.bag.superpotion===3,'ずかん 25種でごほうび2回 '+G.flags.dexRw);
t=await talk(mp,n=>n.onTalk);ok(G.flags.dexRw===2&&/あと \d+種類/.test(t),'次の目標 '+t.slice(-80));
// 5. なかよし
mp=BUILD.hsNap();G.team[0].fr=40;t=await talk(mp,n=>n.onTalk);ok(/緊張/.test(t),'なかよし 低');G.team[0].fr=210;t=await talk(mp,n=>n.onTalk);ok(/見たことが ない/.test(t),'なかよし 最高');
// 6. タツヤの家
mp=BUILD.tatsuya();const pt=G.team;G.team=[];t=await talk(mp,n=>n.onTalk&&n.x0<0);ok(/寝てる/.test(t),'旅の前');G.team=pt;
const p0=G.bag.potion||0;t=await talk(mp,n=>n.onTalk&&n.x0<0);ok(G.bag.potion===p0+2,'バッジ0のおくりもの');t=await talk(mp,n=>n.onTalk&&n.x0<0);ok(G.bag.potion===p0+2,'2回目はもらえない');
G.flags.badges={a:1,b:1};const s0=G.bag.superpotion;t=await talk(mp,n=>n.onTalk&&n.x0<0);ok(G.bag.superpotion===s0+3,'バッジ2のおくりもの');
// 7. セーブの往復
const u=unpackMon(JSON.parse(JSON.stringify(packMon(G.team[1]))));ok(u.nick==='ジョウロ'&&u.ot==='trade'&&u.fr===40,'セーブでニックネーム・交換・なかよしが残る');
const st=newMon('mizutama',5);ok(st.fr===40,'新しいモンスターのなかよし初期値');
return JSON.stringify(out);})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8794'],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);errs=[]
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page()
      pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
      await pg.route('**/three.min.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'))
      await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort());await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
      await pg.goto('http://localhost:8794/index.html');await pg.wait_for_timeout(2000)
      res=json.loads(await pg.evaluate(JS));await b.close()
  finally:srv.terminate()
  ng=[r for r in res if r.startswith('NG')]
  for r in res:
    if r.startswith('NG') or '交換' in r or '水' in r or 'ずかん' in r or 'なかよし' in r or 'タツヤ' in r or 'バッジ' in r or 'セーブ' in r or '旅' in r or 'お礼' in r or '花壇' in r or 'ニック' in r or '目標' in r:print(r)
  print(f'{len(res)-len(ng)}/{len(res)} OK');
  for e in errs:print('エラー',e)
  if ng or errs:sys.exit(1)
asyncio.run(main())
