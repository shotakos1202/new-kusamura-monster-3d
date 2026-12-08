"""経験値の配り方とレベルアップの確認。three.js はモックで、戦闘の演出は飛ばして gainExp だけを動かす。
- 先頭（戦ったモンスター）は全部、ほかの元気な手持ちは3分の1（トレーナー戦は1.5倍、よその人のモンスターはさらに1.5倍）
- 気絶している仲間・Lv100 はもらわない
- レベルアップ：経験値が次のレベルの境目（(Lv+1)の3乗）をこえたら上がる。1回で何レベルも上がるとき・ちょうど境目のとき
- 同じ戦いを続けたとき、先頭のほうが早く育つ
使い方: python3 tools/build_game.py && python3 tools/check_exp.py"""
import asyncio,sys,os,subprocess,time,json
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));GD=os.path.join(R,'dist','game')
MOCK=open(os.path.join(R,'tools','mock_three.js')).read()
JS=r"""(async()=>{await DATA_READY;const out=[],ok=(c,m)=>out.push((c?'OK  ':'NG  ')+m);
window.bmsg=()=>Promise.resolve();window.tween=(d,fn)=>{fn(1);return Promise.resolve();};window.updB=()=>{};window.showLevelUp=()=>Promise.resolve();window.learnMove=()=>Promise.resolve();window.evolveMon=()=>Promise.resolve();window.sfx=()=>{};
const run=async(team,enemy,tr)=>{G.team=team;B.p=team[0];B.e=enemy;B.tr=tr||null;await gainExp(false);};
const base=(e,tr)=>MON[e.id].x*e.lv/7*EXP_RATE*(tr?EXP_TRAINER:1);
// 1回分の量
let a=newMon('hinokon',16),b=newMon('mizutama',16),c=newMon('happaru',12),d=newMon('piyotto',10);d.hp=0;let e=newMon('koroishi',14);
const ex0=[a,b,c,d].map(m=>m.exp);await run([a,b,c,d],e);const g0=base(e);
ok(a.exp-ex0[0]===Math.max(1,Math.floor(g0)),'先頭は全部もらう（'+(a.exp-ex0[0])+'）');
ok(b.exp-ex0[1]===Math.max(1,Math.floor(g0/3)),'控えは3分の1（'+(b.exp-ex0[1])+'）');
ok(c.exp-ex0[2]===Math.max(1,Math.floor(g0/3)),'レベルの低い控えも同じ3分の1（'+(c.exp-ex0[2])+'）');
ok(d.exp===ex0[3],'気絶している仲間はもらわない');
// トレーナー戦・よその人のモンスター
a=newMon('hinokon',16);b=newMon('mizutama',16);b.ot=1;let t0=[a.exp,b.exp];await run([a,b],newMon('koroishi',14),{who:'テスト'});const gt=base(newMon('koroishi',14),1);
ok(a.exp-t0[0]===Math.floor(gt),'トレーナー戦は1.5倍（'+(a.exp-t0[0])+'）');ok(b.exp-t0[1]===Math.floor(gt/3*1.5),'よその人のモンスターの控えは さらに1.5倍（'+(b.exp-t0[1])+'）');
// Lv100
a=newMon('hinokon',16);b=newMon('mizutama',100);t0=b.exp;await run([a,b],newMon('koroishi',14));ok(b.exp===t0&&b.lv===100,'Lv100 はもらわない');
// レベルアップの境目
const lvOf=m=>{let l=1;while((l+1)**3<=m.exp)l++;return l;};
a=newMon('hinokon',10);a.exp=11**3-1;b=newMon('mizutama',10);b.exp=11**3-1;await run([a,b],newMon('piyotto',2));ok(a.lv===11&&lvOf(a)===11,'先頭：境目をこえて Lv11');ok(b.lv===lvOf(b),'控え：レベルと経験値が合っている（Lv'+b.lv+'）');
a=newMon('hinokon',5);b=newMon('mizutama',5);await run([a,b],newMon('koroishi',30));ok(a.lv===lvOf(a)&&a.lv>=7,'先頭：1回で何レベルも上がる（Lv5→'+a.lv+'）');ok(b.lv===lvOf(b),'控え：何レベル上がっても経験値と合う（Lv5→'+b.lv+'）');
// 同じ戦いを続けたとき
for(const [la,lb] of [[16,16],[16,12],[8,8]]){a=newMon('hinokon',la);b=newMon('mizutama',lb);const s=[];for(let i=0;i<40;i++){await run([a,b],newMon('koroishi',Math.max(3,la-2)));if(i===9||i===39)s.push(a.lv+'/'+b.lv);}
  ok(a.lv-la>b.lv-lb,'先頭Lv'+la+'・控えLv'+lb+'で10戦→ '+s[0]+'、40戦→ '+s[1]+'（先頭/控え）');}
// 全員の レベルと経験値が合っているか（ずれがあると 経験値バーやレベルアップがおかしくなる）
ok([a,b].every(m=>m.lv===lvOf(m)),'レベルと経験値のずれなし');
return JSON.stringify(out);})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8807'],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);errs=[]
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page()
      pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
      await pg.route('**/three.min.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'))
      await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort());await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
      await pg.goto('http://localhost:8807/index.html');await pg.wait_for_timeout(2000)
      res=json.loads(await pg.evaluate(JS));await b.close()
  finally:srv.terminate()
  ng=[r for r in res if r.startswith('NG')]
  for r in res:print(r)
  for e in errs:print('ERR',e)
  print('%d/%d OK'%(len(res)-len(ng),len(res)));sys.exit(1 if ng or errs else 0)
asyncio.run(main())
