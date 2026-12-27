"""新章「三つ星の夜」（はざまの 世界）と「はざまの塔」の 確認。three.js は モック。
使い方: python3 tools/build_game.py && python3 tools/check_hazama.py"""
import asyncio,sys,os,subprocess,time,json
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));GD=os.path.join(R,'dist','game')
MOCK=open(os.path.join(R,'tools','mock_three.js')).read()
JS=r"""(async()=>{await DATA_READY;const out=[],ok=(c,m)=>{const l=(c?'OK  ':'NG  ')+m;out.push(l);console.log('#'+l+' '+Math.round((performance.memory||{}).usedJSHeapSize/1e6)+'MB');};
const LOG=[];let ANS=[];window.say=(l,n)=>{LOG.push(...l);return Promise.resolve();};window.choose=o=>Promise.resolve(ANS.length?ANS.shift():0);window.fade=()=>Promise.resolve();window.wait=()=>Promise.resolve();window.tween=(d,fn)=>{fn(1);return Promise.resolve();};
window.healAll=async w=>{if(w)G.lastHeal=w;};window.goMap=async(n,sp)=>{G.mapName=n;G.map=BUILD[n]();};window.loadModel=()=>Promise.resolve();
G.team=[newMon('hinokon',14)];G.flags={items:{},badges:{hanasaki:1},starter:'hinokon'};G.dex={seen:{},caught:{}};G.bag={};G.box=[];G.party=G.team[0];
// ---- 到達確認 ----
function reach(mp,sp){G.map=mp;const npcs0=mp.npcs;mp.npcs=[];/* モックでは人の位置が取れないので、人による通せんぼは見ない */const S=0.5,seen=new Set(),Q=[],st=[];const K=(x,z,y)=>Math.round(x/S)+','+Math.round(z/S)+','+Math.round(y*5);
  const push=(x,z,y)=>{const k=K(x,z,y);if(seen.has(k))return;seen.add(k);Q.push([x,z,y]);st.push([x,z,y]);};
  const WK=new Map(),wk=(x,z)=>{const k=Math.round(x*20)+','+Math.round(z*20);let v=WK.get(k);if(v===undefined){v=walkable(x,z,player);WK.set(k,v);}return v;};
  const ok=(x,z)=>wk(x,z)&&!isWater(x,z);
  const clearLine=(x0,z0,x1,z1)=>{const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/0.1);for(let i=1;i<=n;i++){if(!wk(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n))return false;}return true;};
  const D=[];for(let a=0;a<16;a++)D.push([Math.cos(a/16*6.283),Math.sin(a/16*6.283)]);
  /* かんいボート：水の 上は 高さ -5 と して 記録。乗りおりは 乗り場だけ */push(sp[0],sp[1],boatWet(sp[0],sp[1])?-5:groundAt(sp[0],sp[1]));let guard=0;
  while(Q.length&&guard++<1500000){const [x,z,y]=Q.shift();let edge=false;if(y===-5){for(let i=0;i<16;i+=2){const nx=x+D[i][0]*S,nz=z+D[i][1]*S;if(wk(nx,nz)&&boatWet(nx,nz))push(nx,nz,-5);}for(const q of mp.docks||[])if(Math.hypot(x-q.wet[0],z-q.wet[1])<1.2)push(q.land[0],q.land[1],groundAt(q.land[0],q.land[1]));continue;}for(const q of mp.docks||[])if(Math.hypot(x-q.land[0],z-q.land[1])<0.8)push(q.wet[0],q.wet[1],-5);
    for(let i=0;i<16;i+=2){const nx=x+D[i][0]*S,nz=z+D[i][1]*S;if(!ok(nx,nz)||!clearLine(x,z,nx,nz)){edge=true;continue;}const g=groundAt(nx,nz);if(g<=y+0.42)push(nx,nz,g);if(Math.abs(g-y)>0.4)edge=true;}
    const bo=(mp.bouncers||[]).find(b=>Math.hypot(x-b.c[0],z-b.c[1])<b.c[2]&&Math.abs(y-b.top)<0.1);
    if((edge||bo)&&!mp.noJump){const rise=bo?3.6:1.2,dist=bo?[1,2,3,3.6]:[0.8,1.5,2.1];
      for(const [dx,dz] of D)for(const r of dist){const nx=x+dx*r,nz=z+dz*r;if(!ok(nx,nz)||!clearLine(x,z,nx,nz))continue;const g=groundAt(nx,nz);if(g<=y+rise)push(nx,nz,g);}}
    for(const l of mp.ladders)if(inR(l.r,x,z,0.3)&&y<l.top-0.3){const nx=x+l.dir[0]*1.0,nz=z+l.dir[1]*1.0;if(walkable(nx,nz,player))push(nx,nz,l.top);}}
  mp.npcs=npcs0;return st;}
window.twPick=(t,k)=>Promise.resolve(k[0]);window.toast=()=>{};
const near=(st,x,z,y,r,dy)=>st.some(p=>Math.hypot(p[0]-x,p[1]-z)<r&&(y==null||Math.abs(p[2]-y)<(dy||1.1)));
const inside=(st,r)=>st.some(p=>inR(r,p[0],p[1],0.25));/* 歩幅0.5で 細い 入口を 飛びこすことが あるので 少し 余裕を 見る */

window.startBattle=async(e,d,tr)=>{if(tr){G.flags.trainers=G.flags.trainers||{};G.flags.trainers[tr.id]=1;}return 'win';};
const chk=(key,sp,minN,extra)=>{G.mapName=key;const mp=BUILD[key]();G.map=mp;const st=reach(mp,mp.spawns[sp]);ok(st.length>minN,key+' 到達 '+st.length);
  for(const it of mp.inter.filter(o=>/F\.items\[id\]/.test(String(o.act))))ok(near(st,it.x,it.z,it.y,1.2),key+' どうぐ ('+it.x+','+it.z+')');
  for(const n of mp.npcs)ok(near(st,n.x0,n.z0,null,1.6)||mp.inter.some(o=>Math.hypot(o.x-n.x0,o.z-n.z0)<2.2&&near(st,o.x,o.z,null,1.2)),key+' 話しかけられる '+(n.trainer?n.trainer.name:'人')+' ('+n.x0+','+n.z0+')');
  for(const t of mp.triggers.filter(t=>/goMap/.test(String(t.go))))ok(inside(st,t.r),key+' 出入口 '+(String(t.go).match(/goMap\(([^,]+)/)||[])[1]);
  for(const k in mp.spawns){const q=mp.spawns[k];ok(walkable(q[0],q[1],player),key+' スポーン '+k);}return [mp,st];};
const ALLB={hanasaki:1,seseragi:1,mirai:1,yunohama:1,takane:1,oami:1,bousou:1,kamogawa:1};G.team=[newMon('yuira',88),newMon('raidenga',88)];G.party=G.team[0];Object.assign(G.flags,{badges:ALLB,towerDone:1,caveWall:1,r7done:1,ending:1,gameClear:1,champion:1,champN:1,sazanami:1,fujiTop:1,minezouGot:1});const F0=()=>G.flags;let RES='win',CALLS=[];const sb=async(e,d,tr,o)=>{CALLS.push({id:e.id,lv:e.lv,tr,o:o||{}});if(tr&&RES==='win'){F0().trainers=F0().trainers||{};F0().trainers[tr.id]=1;}return RES;};window.startBattle=sb;const load=async(n,s)=>{await goMap(n,s);const mp=G.map;for(let i=0;i<4;i++)await new Promise(r=>setTimeout(r,0));return mp;};window.__fsAuto=1;
const go0=window.goMap;let WENT=[];window.goMap=async(n,sp)=>{WENT.push(n+':'+sp);G.mapName=n;G.map=BUILD[n]();const q=G.map.spawns[sp];ok(!!q,'行き先 '+n+':'+sp);player.grp.position.x=q[0];player.grp.position.z=q[1];};
/* ---- はじまり ---- */
{let mp=await load('stadium','front');ok(mp.kz&&mp.kz.length===1&&mp.kz[0].cond(),'スタジアム：チャンピオンに なった夜の 場面が 待っている');ANS=[1];await mp.kz[0].go();ok(F0().starNight===1&&G.mapName==='stadium','したくを する → スタジアムに 残る');mp=G.map;const te=mp.npcs.find(n=>/さざなみが、みんな/.test(String(n.onTalk)));ok(!!te,'兄さんが 待っている');ANS=[0];await te.onTalk();ok(G.mapName==='fuji2','山頂へ');ok(G.map.triggers.some(t=>/hazama/.test(String(t.go))),'山頂に さけめ');}
{const [mp,st]=chk('fuji2','rift',800);}
/* ---- はざまの 間 ---- */
for(let n=0;n<5;n++){F0().hzN=n;if(n===4)F0().hzDone=1;const [mp,st]=chk('hazama','south',1200);const T=mp.triggers.map(t=>String(t.go)).filter(q=>/q\.k/.test(q)).length;ok(T===Math.min(4,n+1),'門が '+Math.min(4,n+1)+'つ 開いている');if(n===4)ok(near(st,0,-41.5,null,1.2),'塔の 入口に 着く');}
F0().hzN=0;delete F0().hzDone;{const mp=await load('hazama','south');const z=mp.kz.find(q=>q.cond());ok(!!z,'はじめての 場面');await z.go();ok(F0().hzIn===1,'はじめての 場面 おわり');}
/* ---- 1 さかさの 村：鐘の なぞ ---- */
{const mp=await load('hz1','south'),BL=[[3.4,-5.3],[15.6,-17.3],[-1.8,-30.3]],seen={},Q=[[0,[0,-2]]],E={},all=[];while(Q.length){const [u,p]=Q.shift(),k0=u+':'+BL.findIndex(b=>Math.hypot(b[0]-p[0],b[1]-p[1])<0.1);if(seen[k0])continue;seen[k0]=1;hzFlip(mp,!!u);const st=reach(mp,p);all.push(...st);BL.forEach((b,i)=>{if(near(st,b[0],b[1],null,0.9)){(E[k0]=E[k0]||[]).push((u?0:1)+':'+i);Q.push([u?0:1,b]);}});if(near(st,0,-1.2,null,1))(E[k0]=E[k0]||[]).push('home');}
 ok(near(all,0,-52,null,1),'hz1 主の 島に 着く');ok(!reach.x&&Object.keys(seen).length>=5,'hz1 鐘の 組み合わせ '+Object.keys(seen).length);for(const k in seen){const S=new Set([k]),q=[k];while(q.length)(E[q.shift()]||[]).forEach(n=>{if(!S.has(n)){S.add(n);q.push(n);}});ok(S.has('home'),'hz1 どこからでも もどれる '+k);}for(const it of mp.inter.filter(o=>/F\.items\[id\]/.test(String(o.act))))ok(near(all,it.x,it.z,null,1.2),'hz1 どうぐ '+it.x);for(const n of mp.npcs)ok(near(all,n.x0,n.z0,null,1.6),'hz1 トレーナー '+(n.trainer||{}).name);hzFlip(mp,false);const s0=reach(mp,[0,-2]);ok(!near(s0,0,-50,null,2),'hz1 はじめは 主の 島へ 行けない');}
/* ---- 2 水の 底：海流 ---- */
{const mp=await load('hz2','south'),LN=[[-9,-6,-19,-13,-1],[6,9,-19,-13,1],[-1.5,1.5,-36,-30,1],[-11,-8,-53,-47,-1],[8,11,-53,-47,1]],V=[[10,-23.9],[-13,-37.5]],B0=mp.blocks.slice();const R=(rev,p,dir)=>{mp.blocks=B0.concat(LN.filter(l=>(rev?-l[4]:l[4])!==dir).map(l=>l.slice(0,4)));const s=reach(mp,p);mp.blocks=B0;return s;};
 const run=(p0,rev0,dir)=>{const seen={},Q=[[rev0,p0]],all=[];while(Q.length){const [r,p]=Q.shift(),k=r+':'+p;if(seen[k])continue;seen[k]=1;const s=R(r,p,dir);all.push(...s);V.forEach(v=>{if(near(s,v[0],v[1],null,0.9))Q.push([r?0:1,v]);});}return all;};
 const up=run([0,-2],0,-1);ok(near(up,0,-60,null,1.2),'hz2 主の 前に 着く');ok(!near(R(0,[0,-2],-1),0,-45,null,3),'hz2 そのままでは 通れない');for(const it of mp.inter.filter(o=>/F\.items\[id\]/.test(String(o.act))))ok(near(up,it.x,it.z,null,1.2),'hz2 どうぐ '+it.x);for(const n of mp.npcs)ok(near(up,n.x0,n.z0,null,1.6),'hz2 トレーナー '+(n.trainer||{}).name);ok(near(run([0,-58],0,1),0,-3,null,1.5),'hz2 帰れる（海流 ふつう）');ok(near(run([0,-58],1,1),0,-3,null,1.5),'hz2 帰れる（海流 逆）');}
/* ---- 3 夜：灯の じゅんばん ---- */
{let mp=await load('hz3','south');let st=reach(mp,[0,-2]);HZ_LAMP.forEach(q=>ok(near(st,q[2],q[3]+1.2,null,0.8),'hz3 灯 '+q[0]+' に 着く'));ok(!near(st,0,-52,null,2),'hz3 やみの かべで 通れない');for(const i of [0,2]){ANS=[0];await hzLight(mp,i);}ok(mp.lit.length===0,'hz3 じゅんばんが ちがうと 消える');for(const i of [0,1,2,3]){ANS=[0];await hzLight(mp,i);}ok(F0().hz3L===1,'hz3 4つ ともった');st=reach(mp,[0,-2]);ok(near(st,0,-57,null,1.5),'hz3 奥へ 行ける');chk('hz3','south',2500);}
/* ---- 主との 場面：にげる・負ける・勝つ・捕まえる ---- */
for(const [k,n,id] of [['hz1',1,'reiou'],['hz2',2,'rinshion'],['hz3',3,'yuira']]){F0().hzN=n-1;let mp=await load(k,'south');const z=()=>(G.map.kz||[]).find(q=>q.cond());RES='run';ANS=[0];await z().go();ok(F0().hzN===n-1&&!!z(),k+' にげても もう一度');RES='lose';ANS=[0];await z().go();ok(F0().hzN===n-1,k+' 負けても もう一度');ANS=[1];await z().go();RES=n===2?'win':'catch';CALLS=[];ANS=[0];await z().go();const c=CALLS[0];ok(c&&c.id===id&&c.o.hpx>1&&c.o.ally.length===1&&!c.o.boss,k+' '+MON[id].n+' Lv'+(c&&c.lv)+' 味方の えんご');ok(F0().hzN===n&&(n===2)===!F0()[id+'Got'],k+' 進む・図鑑の しるし');ok(G.map.triggers.some(t=>/hazama/.test(String(t.go))&&t.r[2]<-50),k+' 奥の 帰り道');
 if(n===2){mp=await load(k,'south');ok(!z()&&!!mp.lordI,k+' 倒したら あとで 会える');RES='catch';ANS=[0];await mp.lordI.act();ok(F0().rinshionGot===1,k+' もう一度 会って 仲間に');}RES='win';}
/* ---- 4 無の はて ---- */
{F0().hzN=3;let mp=await load('hz4','south');const st=reach(mp,[0,-2.6]);ok(near(st,-10,-20,null,1.5)&&near(st,9,-33,null,1.5)&&near(st,-7,-47,null,1.5)&&near(st,0,-60,null,2),'hz4 思い出の 島を 通って 進める');ok(near(st,15.6,-19,null,1.2)&&near(st,-13.6,-36.2,null,1.2),'hz4 どうぐの 島');ok(!near(st,0,-76,null,2),'hz4 影に 勝つまで 橋は 渡れない');const z=()=>(G.map.kz||[]).filter(q=>q.cond());for(let i=1;i<=3;i++){ANS=[i%2];await z().find(q=>/hzMem/.test(String(q.go))).go();ok(F0().hz4M===i,'hz4 思い出 '+i);}
 RES='lose';const sh=()=>z().find(q=>/hzShadow/.test(String(q.go)));await sh().go();ok(!trainerDone('hz4k'),'hz4 影に 負けたら もう一度');RES='win';await sh().go();ok(trainerDone('hz4k'),'hz4 影に 勝った');const s2=reach(mp,[0,-60]);ok(near(s2,0,-80,null,1.5),'hz4 橋が 渡れる');chk('hz4','south',900);mp=await load('hz4','heal');const fin=()=>z().find(q=>/hzFinal/.test(String(q.go)));RES='lose';ANS=[0];await fin().go();ok(!F0().hzDone,'最後の 主に 負けても もう一度');RES='win';CALLS=[];ANS=[0];await fin().go();ok(CALLS[0].id==='voidrem'&&CALLS[0].o.ally.length===4&&CALLS[0].o.boss>1,'ヴォイドレム 4人の えんご');ok(F0().hzDone===1&&F0().hzTw===1&&F0().hzN===4&&G.mapName==='hazama','章の おわり → 塔が 立つ');ok(G.team.concat(G.box).some(m=>m.id==='voidrem'),'ヴォイドレムが 仲間に');ok(LOG.some(l=>/新章「三つ星の 夜」 おわり/.test(l)),'おわりの ことば');}
for(const k of ['hazama','hz1','hz2','hz3','hz4'])await load(k,Object.keys(BUILD[k]().spawns)[0]);{const [mp]=chk('stadium','rift',2500);ok(mp.triggers.some(t=>/tower/.test(String(t.go))),'スタジアムから 塔への 近道');}
/* ---- 塔 ---- */
{let [mp,st]=chk('twBase','door',500);const KI=()=>G.map.npcs.find(n=>/twDesk/.test(String(n.onTalk)));RES='win';ANS=[1,2];await twDesk(mp,KI());/* しくみ → つぎの 答え */ANS=[0];await twDesk(G.map,KI()||mp.npcs[0]);ok(G.mapName==='twFloor'&&twRun().f===1,'1階へ');const seen={};let bad=0,maxLv=0,sz=0;
 for(let g=0;g<400&&twRun();g++){const r=twRun(),m=G.map;if(m.area!=='はざまの塔 '+r.f+'階')bad++;seen[r.t]=(seen[r.t]||0)+1;if(r.f%9===1||seen[r.t]===1||r.t==='boss'){const s=reach(m,m.spawns.in);if(!near(s,0,-1.4,null,1.6)||!near(s,3.4,8,null,1))bad++;}
  const a=m.inter.find(o=>o.x===0&&o.z<0),fz=(m.kz||[]).find(q=>q.cond());ANS=[];if(fz){CALLS=[];await fz.go();const c=CALLS[0];maxLv=Math.max(maxLv,...c.tr.team.map(q=>q.lv));if(c.tr.team.some(q=>!MON[q.id]))bad++;}else if(r.t==='shop'){G.money=999999;await m.npcs.find(n=>/twShop/.test(String(n.onTalk))).onTalk();}else await a.act();
  sz=Math.max(sz,JSON.stringify(F0().tw).length);if(!twRun())break;const R2=twRun();if(R2.s!==1){bad++;break;}const D=G.map.doors;if(!D.length){bad++;break;}const L=R2.dr;if((R2.f+1)%10===0?L[0]!=='boss':L.length!==2)bad++;const s=reach(G.map,G.map.spawns.in);if(!D.every(d=>near(s,d.x,d.z+0.8,null,1)))bad++;const tr=G.map.triggers;await tr[g%tr.length].go();}
 const T=F0().tw;ok(bad===0,'塔：100階 とおして 登れる（おかしな所 '+bad+'）');ok(T.clear===1&&T.best===100&&!T.run,'塔：登りきった 記録');ok(Object.keys(T.rw).length===10&&G.bag.hzCrown===1,'塔：10階ごとの ごほうびと 冠');ok(['fight','elite','box','rest','shop','boss'].every(k=>seen[k]),'塔：部屋の 種類 '+JSON.stringify(seen));ok(maxLv<=100,'塔：相手の いちばん 高い Lv'+maxLv);ok(sz<3000,'塔：記録の 大きさ '+sz);ok(T.cp.f===90,'塔：つづきは 91階から');
 ANS=[0];const mp2=await load('twBase','door');await twDesk(mp2,KI()||mp2.npcs[0]);ok(twRun().f===91&&Object.keys(twRun().b).length>3,'塔：91階から 強化つきで 登れる');RES='lose';const m0=G.money;const f0=(G.map.kz||[]).find(q=>q.cond());await f0.go();ok(!twRun()&&G.mapName==='twBase'&&G.money===m0,'塔：負けると 広間へ（お金は へらない）');RES='win';
 for(const t of Object.keys(TW_ROOM)){F0().tw.run={f:t==='boss'?50:33,b:{atk:2,t_fire:1},t,s:0,seed:0.3};chk('twFloor','in',500);}F0().tw.run={f:12,b:{atk:3,t_fire:2,rev:1,guard:1},t:'fight',s:0,seed:0.2};const M0=twMods(12);ok(Math.abs(M0.p.atk-1.15)<1e-9&&M0.p.typ.fire===0.2&&M0.p.guard===1,'塔：強化の 数字');ok(canUseOn('potion',G.team[0])!=='','塔：どうぐは 使えない')||0;}
/* 手持ち・図鑑 */ok(['reiou','rinshion','yuira','voidrem'].every(id=>F0()[id+'Got']),'4体とも 出会える');for(const id in TRAINERS)if(/^hz/.test(id)){const T=TRAINERS[id];ok(T.team.every(([m,l])=>MON[m]&&MON[m].b),'トレーナー '+id);}for(const f in TW_BOSS){const T=TW_BOSS[f].T;ok((typeof T==='function'?T():T).every(m=>MON[m]&&MON[m].b),'番人 '+f+'階');}
return JSON.stringify(out);})()
"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8839'],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);errs=[]
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page()
      pg.on('console',lambda m:print(m.text[1:],flush=True) if m.text.startswith('#') and os.environ.get('V') else None);pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
      await pg.route('**/three.min.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'))
      await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort());await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
      await pg.goto('http://localhost:8839/index.html');await pg.wait_for_timeout(2000)
      res=json.loads(await pg.evaluate(JS));await b.close()
  finally:srv.terminate()
  ng=[r for r in res if r.startswith('NG')]
  for r in res:print(r)
  for e in errs:print('ERR',e)
  print('%d/%d OK'%(len(res)-len(ng),len(res)));sys.exit(1 if ng or errs else 0)
asyncio.run(main())
