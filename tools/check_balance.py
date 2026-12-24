"""強さの ならび・野生の レベル・ジムリーダーの 再戦の 確認。three.js は モック。
使い方: python3 tools/build_game.py && python3 tools/check_balance.py"""
import asyncio,sys,os,subprocess,time,json
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));GD=os.path.join(R,'dist','game')
MOCK=open(os.path.join(R,'tools','mock_three.js')).read()
JS=r"""(async()=>{await DATA_READY;const out=[],ok=(c,m)=>out.push((c?'OK  ':'NG  ')+m);
// ---- 野生 ----
const pre={};Object.values(MON).forEach(m=>{if(m.evo)pre[m.evo.to]=m.evo.lv;});
Object.values(MON).forEach(m=>Object.entries(m.hab).forEach(([a,[lo,hi]])=>{if(!(lo<=hi&&lo>=1&&hi<=100))ok(0,'野生の レベル '+m.n+a);if(m.evo&&lo>m.evo.lv)ok(0,'進化が すぎている 野生 '+m.n+' '+a+' Lv'+lo);if(!newMon(m.id,lo).moves.some(v=>MV[v].p>0))ok(0,'攻撃わざが ない '+m.n+' '+a);}));
const r1=wildTable('1ばんどうろ'),cnt={};for(let i=0;i<20000;i++){const e=pickWildEntry(r1);cnt[e.id]=(cnt[e.id]||0)+1;}
ok(cnt.kamaleaf>4000&&cnt.kamaleaf<5200,'1ばんどうろ：カマリーフが 5回に 1回くらい（'+(cnt.kamaleaf/200).toFixed(1)+'%）');ok(cnt.hinokon<800&&cnt.mizutama<800&&cnt.happaru<800,'1ばんどうろ：御三家は 3%くらいの まま');
const avg=a=>{const w=wildTable(a).filter(e=>e.hi<70);return w.reduce((s,e)=>s+(e.lo+e.hi)/2,0)/w.length;};
for(const a of ['9ばんどうろ','10ばんどうろ','11ばんどうろ'])ok(avg(a)>avg('マウントフジ さんちょう')-1.5,a+' 野生の 平均 Lv'+avg(a).toFixed(1)+'（山頂 '+avg('マウントフジ さんちょう').toFixed(1)+'）');
// ---- トレーナー ----
const top=k=>Math.max(...TRAINERS[k].team.map(x=>x[1]));
for(const k in TRAINERS)TRAINERS[k].team.forEach(([id,lv])=>{if(!MON[id])return ok(0,k+' '+id);if(newMon(id,lv).moves.length<2)ok(0,k+' わざが 少ない '+id);if(!newMon(id,lv).moves.some(v=>MV[v].p>0))ok(0,k+' 攻撃わざが ない '+id+lv);});
const line=['hs_iwai','sg_shizuku','mg_satori','yg_hibana','yh_tatsuya','c_morita','tg_fuuka','r7_kamen','t53_ueno','t54_morita','t55_kiyoshi','og_shirasato','bg_matsunaga','mp_tatsuya','kg_wakashio','kr_ueno','fj_terui','fj_kiyoshi','fj_father','ed_terui','lg1'];
for(let i=1;i<line.length;i++)ok(top(line[i])>=top(line[i-1]),'強さの 順 '+TRAINERS[line[i-1]].name+' '+top(line[i-1])+' → '+TRAINERS[line[i]].name+' '+top(line[i]));
ok(egRoll().every((t,i)=>t.length===6&&t.every(x=>x[1]>=EG_LV[i][0]&&x[1]<=EG_LV[i][1]&&MON[x[0]])),'リーグの 手持ち 6体ずつ');
// ---- ジムリーダーの 再戦 ----
const L=[];let ans=[],res='win',seen=null;window.say=(l)=>{L.push(...l);return Promise.resolve();};window.choose=()=>Promise.resolve(ans.length?ans.shift():0);window.startBattle=async(e,d,tr)=>{seen=tr;return res;};
for(const id in GYM_RE){const T=TRAINERS[id],R=GYM_RE[id];ok(T&&T.cls==='ジムリーダー'&&R.team.length===6&&R.team.every(([m,lv])=>MON[m]&&lv<=100&&newMon(m,lv).moves.some(v=>MV[v].p>0)&&!(MON[m].evo&&lv>=MON[m].evo.lv)),'再戦の 手持ち '+(T&&T.name));
  const c={trainer:Object.assign({id},T),grp:new THREE.Group()},t0=c.trainer;G.bag={};G.flags={trainers:{[id]:1},badges:{}};seen=null;await trainerTalk(c);ok(!seen,T.name+'：クリア前は 再戦なし');
  G.flags.gameClear=1;ans=[1];await trainerTalk(c);ok(!seen,T.name+'：「また 今度」で 戦わない');ans=[0];res='win';await trainerTalk(c);
  ok(seen&&seen.team.length===6&&seen.id===id&&seen.prize===Math.max(...R.team.map(x=>x[1]))*T.rate/2,T.name+'：再戦が はじまる 賞金'+(seen&&seen.prize));ok(!Object.keys(G.flags.badges).length&&!Object.keys(G.bag).length,T.name+'：バッジと 道具は もう もらえない');ok(c.trainer===t0,T.name+'：もとに もどる');
  ans=[0];res='lose';await trainerTalk(c);ok(c.trainer===t0,T.name+'：負けても もとに もどる');}
return JSON.stringify(out);})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8811'],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);errs=[]
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page()
      pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
      await pg.route('**/three.min.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'))
      await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort());await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
      await pg.goto('http://localhost:8811/index.html');await pg.wait_for_timeout(2000)
      res=json.loads(await pg.evaluate(JS));await b.close()
  finally:srv.terminate()
  ng=[r for r in res if r.startswith('NG')]
  for r in res:print(r)
  for e in errs:print('ERR',e)
  print('%d/%d OK'%(len(res)-len(ng),len(res)));sys.exit(1 if ng or errs else 0)
asyncio.run(main())
