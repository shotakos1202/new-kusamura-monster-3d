"""黒服の集団のイベント（3〜5章）と ブラックタワーの確認。three.js はモックで、会話・バトルは自動で進める。
- 場面：入ると始まる・終わるとフラグが立つ・終わったあと操作に戻る・負けても やり直せる・2回は起きない
- 塔：各階の 階段・どうぐ・トレーナーに 歩いて届くか、出入口のつながり
- トレーナー：モンスターid・技・レベルが 前後の章と つじつまが合うか
使い方: python3 tools/build_game.py && python3 tools/check_kurofuku.py"""
import asyncio,sys,os,subprocess,time,json,re
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));GD=os.path.join(R,'dist','game')
MOCK=open(os.path.join(R,'tools','mock_three.js')).read()
src=open(os.path.join(R,'tools','check_oami.py')).read();REACH=src[src.index('function reach(mp,sp)'):src.index('window.startBattle=')]
JS=r"""(async()=>{await DATA_READY;const out=[],ok=(c,m)=>out.push((c?'OK  ':'NG  ')+m);
const ST=window.setTimeout.bind(window);window.setTimeout=(f,ms)=>ST(f,Math.min(ms||0,2));const LOG=[];let WIN=true;window.say=(l,n)=>{LOG.push(...l.map(q=>(n||'')+'｜'+q));return Promise.resolve();};window.choose=o=>Promise.resolve(0);window.fade=()=>Promise.resolve();window.wait=()=>Promise.resolve();window.tween=(d,fn)=>{fn(1);return Promise.resolve();};
window.healAll=async w=>{if(w)G.lastHeal=w;};window.loadModel=()=>Promise.resolve();window.walkTo=async(c,x,z)=>{if(typeof x!=='number'||isNaN(x)||isNaN(z))ok(false,'walkTo の 行き先が 数でない');c.grp.position.x=x;c.grp.position.z=z;};window.walkPlayer=async(x,z)=>{player.grp.position.x=x;player.grp.position.z=z;};window.exclaim=()=>({});
const P0=player.grp.position;['x','y','z'].forEach(k=>{if(typeof P0[k]!=='number')P0[k]=0;});
P0.set=(x,y,z)=>{P0.x=x;P0.y=y;P0.z=z;};window.goMap=async(n,sp)=>{G.mode='trans';const mp=BUILD[n]();G.map=mp;G.mapName=n;const q=mp.spawns[sp]||Object.values(mp.spawns)[0];player.grp.position.x=q[0];player.grp.position.z=q[1];G.mode='field';if(mp.onEnter)await mp.onEnter();};
window.startBattle=async(e,d,tr)=>{LOG.push('★'+tr.id);if(!WIN){G.mode='trans';await goMap(G.lastHeal.map,G.lastHeal.spawn);G.mode='field';return 'lose';}G.flags.trainers[tr.id]=1;G.mode='field';return 'win';};
window.__fsAuto=true;window.LOG_CAP=(n,t)=>LOG.push((n||'')+'｜'+t);
const reset=(f,tr)=>{G.team=[newMon('hinokon',30)];G.party=G.team[0];G.bag={};G.visited={};G.lastHeal={map:'miraiC',spawn:'nurse'};G.flags=Object.assign({elderMet:true,starter:'hinokon',items:{},trainers:{},badges:{}},f);(tr||[]).forEach(k=>G.flags.trainers[k]=1);LOG.length=0;WIN=true;dlg.open=false;};
const idle=()=>new Promise(r=>setTimeout(r,60));const go=async(x,z)=>{player.grp.position.x=x;player.grp.position.z=z;kfTick(G.map);for(let i=0,n=0;i<4000&&n<4;i++){await new Promise(r=>setTimeout(r,5));n=G.mode==='field'?n+1:0;}};
const F=()=>G.flags,has=t=>LOG.some(l=>l.includes(t));
// ---- 3章
reset({badges:{mirai:1}});await goMap('route5','south');await go(0,-60);ok(!LOG.length,'5ばんどうろの 途中では 起きない');await go(-6,-78);ok(F().raidOn&&G.mapName==='village','村の人 → 村へ');ok(has('あの方')&&F().raidSeen,'村：到着の 場面');
WIN=false;await go(2,5);ok(!F().villageAttack&&!F().raidOn&&G.mapName==='miraiC'&&G.mode==='field','キヨシに 負ける → センターへ');
WIN=true;LOG.length=0;await goMap('route5','south');await go(-6,-78);ok(F().raidOn&&has('もう一度'),'負けた あと もう一度 呼ばれる');await go(2,5);ok(F().villageAttack&&!F().raidOn&&F().oldMap&&G.mapName==='route5'&&G.mode==='field','キヨシに 勝つ → 地図 → 5ばんどうろへ もどる');ok(Math.abs(player.grp.position.z+78)<1,'もとの 場所に もどる');
LOG.length=0;await go(-6,-78);ok(!LOG.length,'2回は 起きない');await goMap('village','title');ok(!G.map.raid,'あとの 村は ふつう');await goMap('elder','door');ok(!G.map.npcs.includes(G.map.elder),'長老は いない');
// 途中で 中断（襲撃中の 村を 読みこむ）
reset({raidOn:1,raidSeen:1,badges:{mirai:1}});await goMap('village','title');ok(!!G.map.raid,'襲撃中に 中断しても 続きから');G.flags.trainers.kf_kiyoshi1=1;await go(2,5);ok(F().villageAttack&&!LOG.includes('★kf_kiyoshi1'),'勝った 直後の 中断は 戦わずに 続きへ');
// ---- 4章
reset({villageAttack:1,badges:{mirai:1}});await goMap('yunohama','center');await go(0,-34);ok(LOG.includes('★yh_kodama')&&F().trainers.yh_kodama&&G.mode==='field','コダマ戦');ok(!kfNorthOpen(),'ジムの 前は 北へ 行けない');
F().badges.yunohama=1;LOG.length=0;WIN=false;G.lastHeal={map:'yunoC',spawn:'nurse'};await goMap('yunohama','gym');await go(-16,-55);ok(F().minezouSeen&&has('笛の 調べ')&&LOG.includes('★yh_tatsuya')&&G.mapName==='yunoC','ミネゾーウ・昔話 → タツヤ戦2（負け）');ok(kfNorthOpen(),'北の 岩が なくなる');
WIN=true;LOG.length=0;await goMap('yunohama','center');await go(0,-71);ok(F().trainers.yh_tatsuya&&!has('昔々')&&G.mode==='field','タツヤは 北で 待っていて やり直せる');
await goMap('cave','south');WIN=false;await go(0,-103);ok(!F().trainers.c_morita&&G.mapName==='yunoC','モリタに 負ける');WIN=true;await goMap('cave','south');await go(0,-103);ok(F().trainers.c_morita&&G.mode==='field'&&!G.map.blocks.some(b=>b[2]===-106.4),'モリタに 勝つと 出口が 開く');
reset({villageAttack:1,badges:{yunohama:1}});G.visited['6ばんどうろ']=1;ok(kfNorthOpen(),'前から 進んでいた セーブは 北へ 行ける');G.visited['タカネシティ']=1;await goMap('cave','north');ok(!G.map.morita,'タカネに 着いている セーブでは モリタは いない');
// ---- 5章
reset({villageAttack:1,badges:{takane:1}});await goMap('route7','south');await go(2,-69);ok(F().r7done&&LOG.includes('★r7_kamen')&&G.mode==='field'&&has('ブラックタワー'),'仮面の男 → キヨシ');ok(has('キヨシ｜……テルイ。')&&has('（それは……兄さんの 名前だ。）')===false&&!CINE.on&&!document.body.classList.contains('cine')&&player.grp.position.z===-71.2&&!G.map.npcs.some(n=>n.look&&/kamen|kiyoshi/.test(n.look.model||'')),'「……テルイ。」の ムービーが 終わって 元に もどる');ok(LOG.every(l=>!/兄|父/.test(l)||!/キヨシ｜|仮面の男｜/.test(l)),'正体は まだ 言わない');
await goMap('oami','south');ok(!G.map.triggers.some(t=>/tower1/.test(String(t.go))),'見はりが いる 間は 入れない');await go(0,-74.4);ok(F().trainers.oa_guard&&G.map.triggers.some(t=>/tower1/.test(String(t.go))),'見はりに 勝つと 入れる');
LOG.length=0;await kfGym6();ok(has('留守')&&G.mapName==='oami','ジム6は まだ 留守');
"""+REACH+r"""
for(const k of ['tower1','tower50','tower51','tower52','tower53','tower54','tower55']){G.mode='trans';await goMap(k,Object.keys(BUILD[k]().spawns)[0]);const mp=G.map,D=TOWER[k];ok(D.rows.every(r=>r.length===D.rows[0].length),k+' 間取りの 幅');
  for(const sn in mp.spawns){const st=reach(mp,mp.spawns[sn]);ok(walkable(mp.spawns[sn][0],mp.spawns[sn][1],player),k+' スポーン '+sn);
    for(const t of mp.triggers)ok(inside(st,t.r),k+' '+sn+' → 階段・出口');for(const it of mp.inter)ok(near(st,it.x,it.z,null,1.3),k+' '+sn+' → 調べる ('+it.x+','+it.z+')');for(const n of mp.npcs)ok(near(st,n.x0,n.z0,null,1.7),k+' '+sn+' → '+(n.trainer?n.trainer.id:'人'));}}
for(const [k,D] of Object.entries(TOWER)){if(D.up)ok(D.up==='towerRoof'||TOWER[D.up].down===k,k+' 上の 階と つながる');if(D.down)ok(TOWER[D.down].up===k,k+' 下の 階と つながる');}
await goMap('tower55','down');WIN=false;G.lastHeal={map:'oamiC',spawn:'nurse'};const X=x=>(x-5.5)*2;await go(X(5),X(3));ok(!F().towerK&&G.mapName==='oamiC','キヨシに 負ける');WIN=true;await goMap('tower55','down');await go(X(5),X(3));ok(F().towerK&&G.mode==='field','キヨシに 勝つ');
LOG.length=0;await goMap('towerRoof','down');ok(F().towerDone&&G.mapName==='oamiC'&&G.mode==='field'&&has('終末の 山')&&has('シラサト'),'屋上 → シラサトに 助けられる');ok(G.lastHeal.map==='oamiC','回復場所は オオアミ');
await goMap('oami','south');ok(G.map.triggers.some(t=>/route8/.test(String(t.go)))&&G.map.triggers.some(t=>/tower1/.test(String(t.go))),'塔の あと 東へ 行ける・塔にも 入れる');await goMap('tower51','down');ok(!G.map.npcs.length,'あとの 塔は もぬけの から');await kfGym6();ok(G.mapName==='oamiG','ジム6が 開く');
// 先に 進んでいた セーブ：オオアミで 村の 場面が 始まる
reset({badges:{takane:1}});await goMap('oami','south');await go(0,-6);ok(F().raidOn,'オオアミまで 進んだ セーブでも 村の 場面が 始まる');await go(2,5);ok(F().villageAttack&&G.mapName==='oami','オオアミへ もどる');
// ---- トレーナー
for(const id of Object.keys(TRAINERS).filter(k=>/^(kf_|yh_|c_osugi|c_kuro|c_morita|r7_kamen|oa_|t\d)/.test(k))){const T=TRAINERS[id];T.team.forEach(([m,lv])=>{const M=MON[m];ok(!!M,id+' モンスター '+m);if(!M)return;const w=newMon(m,lv);ok(w.mv?w.mv.length>=2:(w.moves||[]).length>=2,id+' '+m+' わざ');ok(!(M.evo&&M.evo.lv&&lv>=M.evo.lv),id+' '+m+' Lv'+lv+' は 進化している はず');const pre=Object.values(MON).find(q=>q.evo&&q.evo.to===m&&q.evo.lv);ok(!pre||lv>=pre.evo.lv,id+' '+m+' Lv'+lv+' は まだ 進化しない');});ok(T.look.model&&T.win&&(T.after||[]).length>0,id+' 見た目・セリフ');}
DEV_SCN.forEach(s=>ok(!!BUILD[s.map[0]]&&!!BUILD[s.map[0]]().spawns[s.map[1]],'シナリオワープ '+s.n));
ERRS.forEach(e=>ok(false,'エラー '+e.where+' '+e.msg+' '+e.st));return JSON.stringify(out);})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8829'],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);errs=[]
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page();pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
      await pg.route('**/three.min.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'));await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort());await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
      await pg.goto('http://localhost:8829/index.html');await pg.wait_for_timeout(2000);res=json.loads(await pg.evaluate(JS));await b.close()
  finally:srv.terminate()
  ng=[r for r in res if r.startswith('NG')]
  for r in ng:print(r)
  for e in errs:print('ERR',e)
  print('%d/%d OK'%(len(res)-len(ng),len(res)));sys.exit(1 if ng or errs else 0)
asyncio.run(main())
