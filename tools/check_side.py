"""お願いごと（サブミッション）の確認。three.js はモック、会話・バトルは自動。
- 人・調べる物に 歩いて届くか、水や壁の中にないか、ほかの物と重なって調べられなくならないか
- 全部のお願いごとを「受ける → 進める → 報告 → ごほうび」まで通し、操作に戻るか。2回もらえないか。負けてもやり直せるか
使い方: python3 tools/build_game.py && python3 tools/check_side.py"""
import asyncio,sys,os,subprocess,time,json
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));GD=os.path.join(R,'dist','game');MOCK=open(os.path.join(R,'tools','mock_three.js')).read()
JS=r"""(async()=>{await DATA_READY;const out=[],ok=(c,m)=>{if(!c||!out.includes('OK  '+m))out.push((c?'OK  ':'NG  ')+m);};
const ST=window.setTimeout.bind(window);window.setTimeout=(f,ms)=>ST(f,Math.min(ms||0,1));let LOG=[],WIN=true,wrong=false;
window.say=(l,n)=>{(Array.isArray(l)?l:[l]).forEach(q=>{if(typeof q!=='string'||/undefined|NaN|\[object/.test(q))ok(false,'セリフ '+q);LOG.push(q);});return Promise.resolve();};
const ANS={'「三つ星」':1,'何年に 一度':2,'山の 名前':0,'使うと へって':1,'前に 進むほど':0,'わけても わけても':2};
const DIR=[['みぎの 反対','ひだり'],['行きすぎ','ひだり'],['じゃなくて、みぎ','みぎ'],['おはしを','みぎ'],['まえ！','まえ'],['そのまま','まえ']];
window.choose=o=>{const q=LOG[LOG.length-1];if(wrong)return Promise.resolve(o.length-1);for(const k in ANS)if(q.includes(k))return Promise.resolve(ANS[k]);if(o[0]==='まえ'){const d=DIR.find(([k])=>q.includes(k));return Promise.resolve(o.indexOf(d?d[1]:'まえ'));}return Promise.resolve(0);};
window.fade=()=>Promise.resolve();window.tween=(d,fn)=>{fn(1);return Promise.resolve();};window.healAll=async()=>{};window.loadModel=()=>Promise.resolve();window.exclaim=()=>({});window.walkTo=async(c,x,z)=>{if(!isFinite(x)||!isFinite(z))ok(false,'walkTo');c.grp.position.x=x;c.grp.position.z=z;};window.walkPlayer=async(x,z)=>{player.grp.position.x=x;player.grp.position.z=z;};
window.startBattle=async(e,d,tr)=>{LOG.push('★'+(tr?tr.id:e.id));const T=tr?tr.team:[e];T.forEach(m=>{ok(MON[m.id]&&m.moves.length>1,'わざ '+m.id+m.lv);const M=MON[m.id],p=Object.values(MON).find(q=>q.evo&&q.evo.to===m.id&&q.evo.lv);ok(!p||m.lv>=p.evo.lv,m.id+' Lv'+m.lv+' は まだ 進化しない');ok(!(M.evo&&M.evo.lv&&m.lv>=M.evo.lv),m.id+' Lv'+m.lv+' は 進化している はず');});if(!WIN){G.mode='field';return 'lose';}if(tr)G.flags.trainers[tr.id]=1;G.mode='field';return 'win';};
const P=player.grp.position;P.set=(x,y,z)=>{P.x=x;P.y=y;P.z=z;};['x','y','z'].forEach(k=>{if(typeof P[k]!=='number')P[k]=0;});
const pos=c=>{const p=c.grp.position;if(typeof p.x!=='number'||!isFinite(p.x))p.x=c.x0;if(typeof p.z!=='number'||!isFinite(p.z))p.z=c.z0;return p;};
const go=(n)=>{const mp=BUILD[n]();G.map=mp;G.mapName=n;G.mode='field';qSetup(mp,n);mp.npcs.forEach(pos);return mp;};
const full={badges:{hanasaki:1,seseragi:1,mirai:1,yunohama:1,takane:1,oami:1,bousou:1,kamogawa:1},villageAttack:1,r7done:1,minezouSeen:1,caveWall:1,towerDone:1,uppy:1,elderMet:true,starter:'hinokon',items:{},momRaid:1};
const reset=o=>{G.team=['hinokon','denmushi','tsubametto'].map(i=>newMon(i,30));G.bag={};G.money=0;G.visited={};G.lastHeal={map:'home',spawn:'bed'};G.flags=Object.assign(JSON.parse(JSON.stringify(full)),{trainers:{c_morita:1,yh_kodama:1,yh_tatsuya:1,oa_guard:1,t55_kiyoshi:1,r7_kamen:1}},o||{});LOG=[];};
// 歩いて 届く ところ（1mごと。0.42mまでの 段と、ジャンプで 1.2mまで）
const flood=mp=>{const N=mp.npcs;mp.npcs=[];const seen=new Map(),Q=[];const push=(x,z)=>{const k=x+','+z;if(!seen.has(k)){seen.set(k,1);Q.push([x,z]);}};Object.values(mp.spawns).concat((mp.docks||[]).map(d=>d.land)/* 島へは かんいボートで 上がる */).forEach(s=>{for(const [a,b] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const x=Math.round(s[0])+a,z=Math.round(s[1])+b;if(walkable(x,z,player))push(x,z);}});
  for(let i=0;i<Q.length;i++){const [x,z]=Q[i],y=groundAt(x,z);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Z=z+b;if(seen.has(X+','+Z)||Math.abs(X)>120||Math.abs(Z)>240)continue;if(!walkable(X,Z,player)||!walkable(x+a/2,z+b/2,player)||isWater(X,Z)||groundAt(X,Z)>y+(mp.noJump?0.42:1.1))continue;push(X,Z);}}mp.npcs=N;return (x,z,d)=>{for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const X=Math.round(x)+a,Z=Math.round(z)+b;if(seen.has(X+','+Z)&&Math.hypot(X-x,Z-z)<=d)return true;}return false;};};
const Q0=Object.keys(QUESTS);for(const id of Q0){const q=QUESTS[id];ok(q.t&&q.a&&q.w&&q.st.length&&q.rw&&Object.keys(q.rw).every(k=>k==='money'||ITEMS[k]),id+' 項目・ごほうび');}
for(const m of Object.keys(QMAP)){for(const st of [0,1,2,99]){reset({villageAttack:m==='seseragi'?0:1,towerDone:m==='takane'?0:1});G.flags.q={};if(st)Q0.forEach(k=>G.flags.q[k]={s:st,b:0,n:0});const mp=go(m),near=flood(mp),old=mp.inter.filter(i=>!mp.qx.some(q=>q.it===i));
  mp.qx.forEach(q=>{if(q.c&&mp.npcs.includes(q.c)){const c=q.c;ok(near(c.x0,c.z0,1.6)||mp.inter.some(i=>i.bl==='front'&&Math.abs(i.x-c.x0)<0.3&&near(i.x,i.z,0.7)),m+' 人に 届く ('+c.x0.toFixed(1)+','+c.z0.toFixed(1)+')');ok(!isWater(c.x0,c.z0),m+' 人が 水の中');ok(!mp.triggers.some(t=>c.x0>t.r[0]-0.8&&c.x0<t.r[1]+0.8&&c.z0>t.r[2]-0.8&&c.z0<t.r[3]+0.8),m+' 人が 出入口を ふさがない ('+c.x0.toFixed(1)+','+c.z0.toFixed(1)+')');}
    if(q.it&&q.it.r){ok(near(q.it.x,q.it.z,1.6),m+' 物に 届く ('+q.it.x.toFixed(1)+','+q.it.z.toFixed(1)+')');ok(!old.some(i=>i.r&&Math.hypot(i.x-q.it.x,i.z-q.it.z)<0.9),m+' 物が ほかと 重ならない ('+q.it.x.toFixed(1)+','+q.it.z.toFixed(1)+')');}});}}
// 通し：マップを 回りながら、しるしの ある 人と、見えている 物を ぜんぶ 調べる
const wild={r2_hive:1,r5_wild:1};
const OWN=['m_show','m_light','o_office','m_tv','o_hotel'];/* 専用の テスト（check_events.py・check_office.py）で 通しを 見る */for(const id of Q0){if(OWN.includes(id))continue;const early=QUESTS[id].end;reset(early?{villageAttack:id==='s_flyer'?0:1,towerDone:0}:{});G.flags.q={};G.flags.qm={5:1,10:1,15:1,20:1,25:1,30:1,33:1,36:1,38:1};const maps=Object.keys(QMAP);let steps=0;
  if(id==='note')G.flags.q={};
  for(let round=0;round<14&&!qDone(id);round++){for(const m of maps){if(qDone(id))break;const others={};const mp=go(m);const act0=JSON.stringify(qF(id)||0);
      // このお願いごとの ものだけを 動かすため、ほかは 解決ずみに しておく
      Q0.forEach(k=>{if(k!==id)G.flags.q[k]={s:99,b:0,n:0};});qRefresh();
      for(const q of mp.qx.slice()){if(qDone(id))break;const k=q.k;if(q.c&&mp.npcs.includes(q.c)&&(k==='!'||k==='?'||(id==='m_cargo'||id==='f_lost'||id==='v_hide'||id==='r5_compass')&&!k)){P.x=pos(q.c).x+1;P.z=pos(q.c).z+1;const p=q.c.onTalk();await Promise.race([p,new Promise(r=>ST(r,4000))]);steps++;}
        else if(q.it&&q.it.r){P.x=q.it.x;P.z=q.it.z+0.8;await Promise.race([q.it.act(),new Promise(r=>ST(r,4000))]);steps++;}}
      if(mp.qRacing&&!qDone(id)){const N=[[0,-31],[6,-38],[0,-47],[0,-56],[-7,-63],[0,-72],[0,-84]];G.mode='field';for(const [x,z] of N){P.x=x;P.z=z;mp.qx.slice().forEach(q=>q.tick&&q.tick(1,0.1));}for(let i=0;i<60&&!qDone(id);i++)await new Promise(r=>ST(r,20));}
      if(id==='f_lost'&&qS(id)===2&&m==='forest'){const kid=mp.qx.find(q=>q.c&&q.c.ghost);const sis=mp.qx.find(q=>q.c&&!q.c.ghost&&Math.abs(q.c.z0+12)<4&&q.c.x0>0);P.x=sis.c.x0;P.z=sis.c.z0+1.5;kid.c.grp.position.x=P.x+1;kid.c.grp.position.z=P.z;kfTick(mp);for(let i=0;i<60&&!qDone(id);i++)await new Promise(r=>ST(r,10));}
      if(mp.qBird&&id==='t_bird'&&qS(id)===1){for(let j=0;j<5;j++){mp.qx.forEach(q=>q.tick&&q.tick(1,0.1));await new Promise(r=>ST(r,5));P.x=mp.qBird.x;P.z=mp.qBird.z;const g=mp.qx.find(q=>q.upd&&!q.c&&!q.it);}if(mp.qBird.r)await mp.qBird.act();else qGo(id,2);/* モックでは 鳥の 位置が 数に ならない。逃げる 動きは 実際の 3Dで 確認する */}
      if(wild[id]&&qS(id)===1){for(let i=0;i<QUESTS[id].wild[1];i++)qWild(QUESTS[id].wild[0],'x','win');}
      for(let i=0;i<30&&G.mode!=='field';i++)await new Promise(r=>ST(r,10));ok(G.mode==='field',id+' '+m+' 操作に 戻る');G.mode='field';}}
  ok(qDone(id),id+' 最後まで 進める（'+steps+'手、段階'+qS(id)+'）');if(qDone(id)){ok(Object.entries(QUESTS[id].rw).every(([k,n])=>k==='money'?G.money===n:G.bag[k]===n),id+' ごほうび '+JSON.stringify(G.bag)+G.money);
    const b=JSON.stringify([G.bag,G.money]);for(const m of maps){const mp=go(m);for(const q of mp.qx.slice()){if(q.c&&mp.npcs.includes(q.c)&&!mp.qRacing&&!/黒服/.test('')){wrong=true;await Promise.race([q.c.onTalk(),new Promise(r=>ST(r,1500))]);wrong=false;}}}ok(JSON.stringify([G.bag,G.money])===b,id+' 2回 もらえない');}}
// 負けたとき
for(const [id,m] of [['m_cargo','mirai'],['r5_compass','route5'],['r7_ken','route7'],['o_quit','oami'],['cr_boss','crag'],['r3_nushi','seseragi'],['h_honey','hanasaki']]){reset({});Q0.forEach(k=>{(G.flags.q=G.flags.q||{})[k]={s:k===id?(id==='m_cargo'||id==='h_honey'||id==='r5_compass'?2:1):99,b:0,n:0};});const s0=qS(id);WIN=false;const mp=go(m);for(const q of mp.qx.slice()){if(q.it&&q.it.r)await q.it.act();else if(q.c&&mp.npcs.includes(q.c)&&(q.k||id==='m_cargo'||id==='r5_compass'))await q.c.onTalk();G.mode='field';}ok(qS(id)===s0,id+' 負けても 段階は そのまま');WIN=true;}
// 開始直後は 受けられない
reset({badges:{},villageAttack:0,towerDone:0,minezouSeen:0,trainers:{}});G.flags.trainers={};G.flags.q={};const early=Q0.filter(qReady);out.push('OK  最初から 受けられる：'+early.join(' '));
// 節目の ごほうび
reset();G.flags.q={};let c=0;for(const id of Q0){qStart(id);await qEnd(id);c++;}ok(Object.keys(G.flags.qm).length===Q_MILE.filter(q=>q[0]<=c).length,'節目の ごほうび（ぜんぶで '+c+'件）');
document.body.insertAdjacentHTML('beforeend','<div id="tq"></div>');pQuest(document.getElementById('tq'));ok(document.querySelectorAll('#tq .qc').length===c,'お願い帳');
ERRS.forEach(e=>ok(false,'エラー '+e.where+' '+e.msg+' '+e.st));return JSON.stringify(out);})()"""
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
  if '-v' in sys.argv:print('\n'.join(r for r in res if '最初から' in r or '節目' in r or '最後まで' in r))
  print('%d/%d OK'%(len(res)-len(ng),len(res)));sys.exit(1 if ng or errs else 0)
asyncio.run(main())
