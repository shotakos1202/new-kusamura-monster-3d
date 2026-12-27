"""2ばんどうろ（ハナサキタウンとつながったマップ）・まよいの もり・ひすいの うろ の確認。three.js はモックで、会話は自動で進める。
- 到達確認：スポーンから歩き・段差・ジャンプ・はしご・はねるキノコで、どうぐ・トレーナー・出入口・しずく に届くか
- 地名：2ばんどうろの中は「2ばんどうろ」（野生の出現表・落とし物・曲）
- イベント：タツヤ（1回目）・森の神ウッピー（倒れない戦い）・しずくをささげる・ヒスイコ
使い方: python3 tools/build_game.py && python3 tools/check_forest.py"""
import asyncio,sys,os,subprocess,time,json
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));GD=os.path.join(R,'dist','game')
MOCK=open(os.path.join(R,'tools','mock_three.js')).read()
JS=r"""(async()=>{await DATA_READY;const out=[],ok=(c,m)=>out.push((c?'OK  ':'NG  ')+m);
const LOG=[];window.say=(l,n)=>{LOG.push(...l);return Promise.resolve();};window.choose=o=>Promise.resolve(0);window.fade=()=>Promise.resolve();window.wait=()=>Promise.resolve();window.tween=(d,fn)=>{fn(1);return Promise.resolve();};
window.healAll=async w=>{G.team.forEach(m=>{m.hp=stat(m).hp;});if(w)G.lastHeal=w;};window.walkTo=(c,x,z)=>{c.grp.position.x=x;c.grp.position.z=z;return Promise.resolve();};window.walkPlayer=(x,z)=>{player.grp.position.x=x;player.grp.position.z=z;return Promise.resolve();};
let BATTLE=null;window.startBattle=async(e,deep,tr,opt)=>{BATTLE={e,tr,opt};if(tr){G.flags.trainers=G.flags.trainers||{};G.flags.trainers[tr.id]=1;}return opt&&opt.god?'god':'win';};
window.goMap=async(n,sp)=>{G.mapName=n;G.map=BUILD[n]();return;};window.loadModel=()=>Promise.resolve();
G.team=[newMon('hinokon',12),newMon('piyotto',11)];G.flags={items:{},badges:{hanasaki:1},starter:'hinokon'};G.dex={seen:{},caught:{}};G.bag={};G.box=[];G.party=G.team[0];
// ---- 到達確認 ----
function reach(mp,sp){G.map=mp;const npcs0=mp.npcs;mp.npcs=[];/* モックでは人の位置が取れないので、人による通せんぼは見ない */const S=0.5,seen=new Set(),Q=[],st=[];const K=(x,z,y)=>Math.round(x/S)+','+Math.round(z/S)+','+Math.round(y*5);
  const push=(x,z,y)=>{const k=K(x,z,y);if(seen.has(k))return;seen.add(k);Q.push([x,z,y]);st.push([x,z,y]);};
  const WK=new Map(),wk=(x,z)=>{const k=Math.round(x*20)+','+Math.round(z*20);let v=WK.get(k);if(v===undefined){v=walkable(x,z,player);WK.set(k,v);}return v;};
  const ok=(x,z)=>wk(x,z)&&!isWater(x,z);
  const clearLine=(x0,z0,x1,z1)=>{const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/0.1);for(let i=1;i<=n;i++){if(!wk(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n))return false;}return true;};
  const D=[];for(let a=0;a<16;a++)D.push([Math.cos(a/16*6.283),Math.sin(a/16*6.283)]);
  /* かんいボート：水の 上は 高さ -5 と して 記録。乗りおりは 乗り場だけ */push(sp[0],sp[1],boatWet(sp[0],sp[1])?-5:groundAt(sp[0],sp[1]));let guard=0;
  while(Q.length&&guard++<300000){const [x,z,y]=Q.shift();let edge=false;if(y===-5){for(let i=0;i<16;i+=2){const nx=x+D[i][0]*S,nz=z+D[i][1]*S;if(wk(nx,nz)&&boatWet(nx,nz))push(nx,nz,-5);}for(const q of mp.docks||[])if(Math.hypot(x-q.wet[0],z-q.wet[1])<1.2)push(q.land[0],q.land[1],groundAt(q.land[0],q.land[1]));continue;}for(const q of mp.docks||[])if(Math.hypot(x-q.land[0],z-q.land[1])<0.8)push(q.wet[0],q.wet[1],-5);
    for(let i=0;i<16;i+=2){const nx=x+D[i][0]*S,nz=z+D[i][1]*S;if(!ok(nx,nz)||!clearLine(x,z,nx,nz)){edge=true;continue;}const g=groundAt(nx,nz);if(g<=y+0.42)push(nx,nz,g);if(Math.abs(g-y)>0.4)edge=true;}
    const bo=(mp.bouncers||[]).find(b=>Math.hypot(x-b.c[0],z-b.c[1])<b.c[2]&&Math.abs(y-b.top)<0.1);
    if((edge||bo)&&!mp.noJump){const rise=bo?3.6:1.2,dist=bo?[1,2,3,3.6]:[0.8,1.5,2.1];
      for(const [dx,dz] of D)for(const r of dist){const nx=x+dx*r,nz=z+dz*r;if(!ok(nx,nz)||!clearLine(x,z,nx,nz))continue;const g=groundAt(nx,nz);if(g<=y+rise)push(nx,nz,g);}}
    for(const l of mp.ladders)if(inR(l.r,x,z,0.3)&&y<l.top-0.3){const nx=x+l.dir[0]*1.0,nz=z+l.dir[1]*1.0;if(walkable(nx,nz,player))push(nx,nz,l.top);}}
  mp.npcs=npcs0;return st;}
const near=(st,x,z,y,r,dy)=>st.some(p=>Math.hypot(p[0]-x,p[1]-z)<r&&(y==null||Math.abs(p[2]-y)<(dy||1.1)));
const inside=(st,r)=>st.some(p=>inR(r,p[0],p[1],0.25));/* 歩幅0.5で 細い 入口を 飛びこすことが あるので 少し 余裕を 見る */
// 2ばんどうろ（町から）
G.mapName='hanasaki';let hs=BUILD.hanasaki();G.map=hs;player.grp.position.set(0,0,-100);
ok(areaAt(hs,0,-100)==='2ばんどうろ'&&areaAt(hs,0,-20)==='ハナサキタウン','地名：町と2ばんどうろ');ok(wildTable('2ばんどうろ').length>=5,'2ばんどうろの野生の表 '+wildTable('2ばんどうろ').map(e=>e.id).join(','));

let st=reach(hs,hs.spawns.south);ok(st.length>2000,'到達 2ばんどうろ '+st.length+'か所');
const r2items=hs.inter.filter(o=>/G\.flags\.items\[id\]/.test(String(o.act))&&o.z<-48);for(const it of r2items)ok(near(st,it.x,it.z,it.y,1.2),'2ばんどうろ どうぐ ('+it.x.toFixed(1)+','+it.z.toFixed(1)+',y'+it.y+')');
const ftr=hs.triggers.find(t=>/forest/.test(String(t.go)));ok(ftr&&inside(st,ftr.r),'森の門まで行ける');
for(const n of hs.npcs.filter(n=>n.trainer&&/^r2_/.test(n.trainer.id)))ok(near(st,n.x0,n.z0,null,1.6),'トレーナー '+n.trainer.name+' に話しかけられる');
const camper=hs.npcs.find(n=>n.onTalk&&/キャンプ/.test(String(n.onTalk)));ok(camper&&near(st,camper.x0,camper.z0,null,1.6),'キャンプの お兄さん');
LOG.length=0;await camper.onTalk(camper);ok(G.lastHeal&&G.lastHeal.map==='hanasaki'&&G.lastHeal.spawn==='camp','たき火で回復・負けたらキャンプへ');
// まよいの もり
G.mapName='forest';let fo=BUILD.forest();st=reach(fo,fo.spawns.south);ok(st.length>3000,'到達 まよいの もり '+st.length+'か所');
for(const it of fo.inter.filter(o=>/F\.items\[id\]/.test(String(o.act))))ok(near(st,it.x,it.z,it.y,1.2),'森 どうぐ ('+it.x.toFixed(1)+','+it.z.toFixed(1)+',y'+it.y+')');
for(const n of fo.npcs)ok(near(st,n.x0,n.z0,null,1.6,9),'話しかけられる '+(n.trainer?n.trainer.name:'人')+' ('+n.x0+','+n.z0+')');
ok(inside(st,fo.triggers.find(t=>/hanasaki/.test(String(t.go))).r),'入口から2ばんどうろへ戻れる');
ok(inside(st,fo.triggers.find(t=>/forestTatsuya/.test(String(t.go))).r),'タツヤの場所を通る');
{const ui=fo.inter.find(o=>o.uppy);ok(ui&&near(st,ui.x,ui.z,0.6,1.6),'ほこらの前のウッピーに話しかけられる');ok(!fo.triggers.some(t=>/forestUppy/.test(String(t.go))),'近づいただけでは始まらない');}
fo.droplets.forEach(d=>{ok(near(st,d.x,d.z,d.y0-0.8,1.25),'しずく'+(d.i+1)+' ('+d.x+','+d.z+')');});
const hol=fo.triggers.find(t=>/hisui/.test(String(t.go)));ok(!inside(st,hol.r),'根が閉じているうちは うろへ行けない');
// ほかの道を通らずに千年樹の上・高い岩へ
const L2=near(st,22.2,-118.2,6.2,1.0,0.3),L3=near(st,26.4,-123.4,9.0,1.0,0.3),WP=near(st,-30,-100,4.5,1,0.3);ok(L2,'はねるキノコで高い岩（y6.2）');ok(L3,'3つ目のキノコで いちばん高い岩（y9）');ok(WP,'西の木の上（y4.5）');
// ---- イベント ----
G.mapName='forest';fo=BUILD.forest();G.map=fo;player.grp.position.set(0,0,-8.5);LOG.length=0;await forestTatsuya(fo);
ok(BATTLE.tr&&BATTLE.tr.id==='fo_tatsuya'&&BATTLE.tr.team.map(m=>m.id).join()==='tsubametto,koroishi,mizutama','タツヤ：ヒノコンを選ぶと有利なミズタマ '+BATTLE.tr.team.map(m=>m.id+m.lv).join());
ok(/くやしー/.test(LOG.join(''))&&!fo.npcs.some(n=>n.trainer&&n.trainer.id==='fo_tatsuya'),'タツヤ：負けて素に戻り、去る');fo=BUILD.forest();ok(!fo.npcs.some(n=>n.trainer&&n.trainer.id==='fo_tatsuya'),'タツヤ：勝ったあとは出ない');
G.map=fo;LOG.length=0;G.mode='field';await fo.inter.find(o=>o.uppy).act();ok(BATTLE.opt&&BATTLE.opt.god&&BATTLE.e.id==='uppy'&&BATTLE.e.lv===50,'ウッピー：倒れない戦い Lv50');ok(G.flags.uppy===1&&G.dex.seen.uppy&&/また、この 森で/.test(LOG.join('')),'ウッピー：消えて声だけ残る');ok(!fo.inter.some(o=>o.uppy)&&!BUILD.forest().inter.some(o=>o.uppy),'ウッピーは そのあと いない');
ok(fo.droplets.every(d=>d.d.visible),'しずくが現れる');LOG.length=0;await forestTablet(fo);ok(/三つの しずく/.test(LOG.join(''))&&/0／3/.test(LOG.join(''))&&!/行き止まり」/.test(LOG.join('')),'石碑は なぞなぞだけ（場所は言わない）');
for(const d of fo.droplets){const it=fo.inter.find(o=>o.x===d.x&&o.z===d.z);await it.act();}ok(G.flags.fdrop0&&G.flags.fdrop1&&G.flags.fdrop2,'しずくを3つ集める');
LOG.length=0;await forestTablet(fo);ok(G.flags.hisuiOpen===1&&!fo.blocks.some(b=>b[0]===-1.6&&b[2]===-154.2),'しずくをささげると根がひらく');
st=reach(fo,fo.spawns.south);ok(inside(st,fo.triggers.find(t=>/hisui/.test(String(t.go))).r),'ひらいたあと うろへ行ける');
fo=BUILD.forest();ok(!fo.blocks.some(b=>b[0]===-1.6&&b[2]===-154.2),'セーブ後も根はひらいたまま');
G.mapName='hisui';let hh=BUILD.hisui();G.map=hh;st=reach(hh,hh.spawns.door);const ped=hh.inter.find(o=>/台座だ/.test(String(o.act)));ok(near(st,ped.x,ped.z,null,1.3),'台座まで行ける');ok(inside(st,hh.triggers[0].r),'うろから森へ戻れる');
const mi=hh.mirrors.map(q=>hh.inter.find(o=>o.x===q.x&&o.fz===q.z));hh.mirrors.forEach((q,i)=>ok(mi[i]&&near(st,mi[i].x,mi[i].z,null,1.25),'水晶'+(i+1)+'を調べられる'));
const n0=G.team.length;LOG.length=0;await ped.act();ok(/光を 待って/.test(LOG.join(''))&&G.team.length===n0,'2段目：光が届くまでボールはない');
await mi[3].act();await mi[2].act();ok(!G.flags.hisuiLight,'まちがった向きでは届かない');
await mi[0].act();await mi[1].act();for(let k=0;k<3;k++)await mi[2].act();await mi[3].act();await mi[3].act();await mi[3].act();
// 水晶3の向きを北にそろえる（上で余分に回した分を調整）
for(let k=0;k<4&&!G.flags.hisuiLight;k++)await mi[2].act();ok(G.flags.hisuiLight===1&&hh.mirrors.slice(0,3).map(q=>q.f).join('')==='nwn','光が台座に届く（北・西・北）');
LOG.length=0;await ped.act();ok(G.flags.hisuiGot&&G.team.length===n0+1&&G.team[G.team.length-1].id==='hisuiko'&&G.team[G.team.length-1].lv===25&&G.dex.caught.hisuiko,'ヒスイコ Lv25 が仲間に');
LOG.length=0;await ped.act();ok(/何も ない/.test(LOG.join(''))&&G.team.length===n0+1,'2回目は何もない');
// 番人：バッジがないと通れない
G.flags.badges={};G.mapName='hanasaki';hs=BUILD.hanasaki();G.map=hs;const wt=hs.triggers.find(t=>/forest/.test(String(t.go)));player.grp.position.set(0,0,-198);G.mapName='hanasaki';await wt.go();ok(G.mapName==='hanasaki','バッジなしでは森へ入れない');
G.flags.badges={hanasaki:1};await wt.go();ok(G.mapName==='forest','バッジがあれば森へ');
return JSON.stringify(out);})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8795'],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);errs=[]
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page()
      pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
      await pg.route('**/three.min.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'))
      await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort());await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
      await pg.goto('http://localhost:8795/index.html');await pg.wait_for_timeout(2000)
      res=json.loads(await pg.evaluate(JS));await b.close()
  finally:srv.terminate()
  ng=[r for r in res if r.startswith('NG')]
  for r in res:print(r)
  for e in errs:print('ERR',e)
  print('%d/%d OK'%(len(res)-len(ng),len(res)));sys.exit(1 if ng or errs else 0)
asyncio.run(main())
