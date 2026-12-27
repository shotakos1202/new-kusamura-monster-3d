"""クリアの あと（9〜11ばんどうろ・スタジアム・チャンピオンリーグ・3つの 島）の 確認。three.js は モック。
使い方: python3 tools/build_game.py && python3 tools/check_endgame.py"""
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
const near=(st,x,z,y,r,dy)=>st.some(p=>Math.hypot(p[0]-x,p[1]-z)<r&&(y==null||Math.abs(p[2]-y)<(dy||1.1)));
const inside=(st,r)=>st.some(p=>inR(r,p[0],p[1],0.25));/* 歩幅0.5で 細い 入口を 飛びこすことが あるので 少し 余裕を 見る */

window.startBattle=async(e,d,tr)=>{if(tr){G.flags.trainers=G.flags.trainers||{};G.flags.trainers[tr.id]=1;}return 'win';};
const chk=(key,sp,minN,extra)=>{G.mapName=key;const mp=BUILD[key]();G.map=mp;const st=reach(mp,mp.spawns[sp]);ok(st.length>minN,key+' 到達 '+st.length);
  for(const it of mp.inter.filter(o=>/F\.items\[id\]/.test(String(o.act))))ok(near(st,it.x,it.z,it.y,1.2),key+' どうぐ ('+it.x+','+it.z+')');
  for(const n of mp.npcs)ok(near(st,n.x0,n.z0,null,1.6)||mp.inter.some(o=>Math.hypot(o.x-n.x0,o.z-n.z0)<2.2&&near(st,o.x,o.z,null,1.2)),key+' 話しかけられる '+(n.trainer?n.trainer.name:'人')+' ('+n.x0+','+n.z0+')');
  for(const t of mp.triggers.filter(t=>/goMap/.test(String(t.go))))ok(inside(st,t.r),key+' 出入口 '+(String(t.go).match(/goMap\(([^,]+)/)||[])[1]);
  for(const k in mp.spawns){const q=mp.spawns[k];ok(walkable(q[0],q[1],player),key+' スポーン '+k);}return [mp,st];};
const ALLB={hanasaki:1,seseragi:1,mirai:1,yunohama:1,takane:1,oami:1,bousou:1,kamogawa:1};G.team=[newMon('yuira',80)];G.party=G.team[0];
// クリア前：入口は 閉じている
Object.assign(G.flags,{towerDone:1,badges:Object.assign({},ALLB),caveWall:1,r7done:1});const opened=k=>{G.mapName=k;return BUILD[k]().triggers.some(t=>/o\.map/.test(String(t.go)));};
for(const k of ['seseragi','takane','crag'])ok(!opened(k),k+' クリア前は 通れない');
const gate=k=>{G.mapName=k;const mp=BUILD[k]();G.map=mp;const st=reach(mp,mp.spawns.south),t=mp.triggers.find(t=>/o\.isle/.test(String(t.go)));return [inside(st,t.r),st.length];};
for(const k of ['suiA','suiB','suiC']){const [a,n]=gate(k);ok(!a&&n>400,k+' クリア前は 島へ 行けない '+n);}
G.flags.gameClear=1;for(const k of ['seseragi','takane','crag'])ok(opened(k),k+' クリア後は 開く');
chk('seseragi','r9',2500);chk('takane','r11',2500);chk('crag','south',2500);
{G.mapName='beach';const mp=BUILD.beach();ok(!!mp.spawns.boat,'船頭が いる');G.map=mp;const st=reach(mp,mp.spawns.boat);ok(st.length>3000,'ビーチの 船着き場から 歩ける '+st.length);ok(near(st,10.6,-57.0,null,1.6),'船頭に 話しかけられる');}
chk('route9','east',2500);chk('route10','south',2500);chk('route11','west',2500);chk('stadium','south',2500);chk('stadiumIn','door',300);
for(const k of ['suiA','suiB','suiC']){ok(gate(k)[0],k+' クリア後は 島へ 行ける');chk(k,'south',500);}
for(const k of ['isleA','isleB','isleC']){const [m,st]=chk(k,'boat',1500);ok(near(st,0,-16.2,null,1.6),k+' 祭だんに 上がれる');}
ok(['9ばんどうろ','10ばんどうろ','11ばんどうろ','セセラギおきの しま','こうげんの かくれす','とよっちょ にしの しま'].every(a=>wildTable(a).length>=5),'野生の 表');
// リーグの 手持ち
let bad=0;for(let i=0;i<300;i++){egRoll().forEach((t,q)=>{if(t.length!==6||new Set(t.map(x=>MON[x[0]].t)).size!==6||t.some(x=>MON[x[0]].evo||EG_NG.test(x[0])||x[1]<EG_LV[q][0]||x[1]>EG_LV[q][1]))bad++;});}ok(!bad,'リーグの 手持ち 300回：6体・タイプが 別々・最終進化・レベルの はんい '+bad);
G.flags.badges={hanasaki:1};G.mapName='stadiumIn';await egDesk();ok(G.mapName==='stadiumIn'&&!G.flags.lgTeams,'バッジが 足りないと 出られない');
G.flags.badges=Object.assign({},ALLB);await egDesk();ok(G.mapName==='lg1'&&G.flags.lgTeams.length===4&&G.lastHeal.map==='stadiumIn','受付から 1つめの 部屋へ');
for(const [k,nx] of [['lg1','lg2'],['lg2','lg3'],['lg3','lg4'],['lg4','lgF']]){G.mapName=k;let mp=BUILD[k]();G.map=mp;const st=reach(mp,mp.spawns.door);ok(st.length>200,k+' 歩ける '+st.length);const c=mp.npcs.find(n=>n.trainer);ok(near(st,c.x0,c.z0,null,1.6),k+' 相手に 近づける');ok(!mp.triggers.length,k+' 勝つまで 出口なし');ok(c.trainer.team===G.flags.lgTeams[['lg1','lg2','lg3','lg4'].indexOf(k)],k+' 手持ちは 受付で 決まった もの');
  await trainerBattle(c);ok(mp.triggers.length===1&&inside(st,mp.triggers[0].r),k+' 勝つと とびらが 開き、届く');const m2=BUILD[k]();ok(m2.triggers.length===1,k+' 入り直しても 開いている');await mp.triggers[0].go();ok(G.mapName===nx,k+' → '+nx);}
{const mp=G.map,c=mp.npcs.find(n=>n.trainer);const st=reach(mp,mp.spawns.door);ok(near(st,c.x0,c.z0,null,1.6),'決勝：タツヤに 近づける');ok(c.trainer.team.length===6&&c.trainer.team[5][1]===82&&!MON[c.trainer.team[5][0]].evo,'タツヤの 手持ち '+c.trainer.team.map(x=>MON[x[0]].n+x[1]).join());
  const b0=G.bag.candy||0;await trainerBattle(c);ok(G.flags.champion===1&&G.flags.champN===1&&G.mapName==='stadiumIn'&&G.bag.candy===b0+5,'優勝 1回目');await egDesk();ok(!trainerDone('lgF')&&!trainerDone('lg1'),'もう一度 挑戦できる');}
// 準伝説
for(const [k,id] of [['isleA','koume'],['isleB','sasuke'],['isleC','kotarou']]){G.mapName=k;let mp=BUILD[k]();G.map=mp;const sb=window.startBattle;window.startBattle=async(e,d,tr,o)=>{ok(e.id===id&&e.lv===70&&o.bgm==='legend',k+' '+MON[id].n+' Lv70');return 'win';};await egSemi(mp,k);ok(!G.flags[id+'Got'],k+' たおしても また 会える');mp=BUILD[k]();G.map=mp;window.startBattle=async()=>'catch';await egSemi(mp,k);ok(G.flags[id+'Got']===1&&!BUILD[k]().inter.some(o=>/egSemi/.test(String(o.act))),k+' 捕まえると いなくなる');window.startBattle=sb;}
ok(BV_GYM.lgF==='final'&&!!BV.gym_final,'決勝の 背景');
return JSON.stringify(out);})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8831'],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);errs=[]
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page()
      pg.on('console',lambda m:print(m.text[1:],flush=True) if m.text.startswith('#') and os.environ.get('V') else None);pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
      await pg.route('**/three.min.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'))
      await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort());await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
      await pg.goto('http://localhost:8831/index.html');await pg.wait_for_timeout(2000)
      res=json.loads(await pg.evaluate(JS));await b.close()
  finally:srv.terminate()
  ng=[r for r in res if r.startswith('NG')]
  for r in res:print(r)
  for e in errs:print('ERR',e)
  print('%d/%d OK'%(len(res)-len(ng),len(res)));sys.exit(1 if ng or errs else 0)
asyncio.run(main())
