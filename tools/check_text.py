"""文字の表示くずれチェック：スマホ縦・スマホ横・Fold7（開いた状態）で主な画面を開き、
・1行におさまるはずのボタン・見出しが2行になっていないか
・最後の行が1〜2文字だけになっていないか（「…メニュ／ー」のような変な改行）
・行の頭に「ー」「）」「、」「。」や小さい「ゃゅょっ」が来ていないか
・文字が枠からはみ出していないか
を調べて一覧にする。3Dは描かない（モック）。
使い方: python3 tools/check_text.py [ゲームのフォルダ（既定: dist/game。先に build_game.py を実行）]
画面に手を入れたら screens.py（見た目）とあわせて実行する。"""
import asyncio,sys,os,subprocess,time,shutil
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GD=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(R,'dist','game'))
SIZES=[('スマホ縦',412,915),('スマホ横',915,412),('Fold7 開く（横）',874,787),('Fold7 開く（縦）',787,874)]
MOCK=open(os.path.join(R,'tools','mock_three.js')).read()
PORT=8795
CHECK=r"""(scene)=>{
const ONE='#devBtn,#dev .dh b,#dev button,#opening button,button.big,#mnu .tile .t,#mnuT,#mnu .seg button,#mnu .mh button,.ab,#mnuConf .row .btn';
const ANY=ONE+',#evoTag,#bSpeaker,.learn-card .mi-t,.learn-card .mi-s,.learn-card .mi-d,#eN,#pN,#cmd button,#moves button,#toast,#mnu .tile .s,#mnu .note,#mnu .msub,#mnu .card .n,#dlgT,#dlgN,#title .sub,#bmT,#mnuConf>div,#mnu .btn,#mnuConf .pk .btn>span>*';
const BAD_HEAD='ーｰ）)」』、。，．！？ゃゅょっャュョッぁぃぅぇぉァィゥェォ';
const vis=e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;let x=e;while(x&&x!==document.body){const s=getComputedStyle(x);if(s.display==='none'||s.visibility==='hidden'||+s.opacity===0)return false;x=x.parentElement;}return true;};
const lines=el=>{const rg=document.createRange(),w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;const rows=[];
 while(n=w.nextNode()){for(let i=0;i<n.length;i++){rg.setStart(n,i);rg.setEnd(n,i+1);const b=rg.getClientRects()[0];if(!b||!b.width)continue;
  let row=rows.find(x=>Math.abs(x.y-b.top)<b.height*0.5);if(!row){row={y:b.top,s:''};rows.push(row);}row.s+=n.data[i];}}
 rows.sort((a,b)=>a.y-b.y);return rows.map(x=>x.s.replace(/\s+/g,' ').trim()).filter(Boolean);};
const out=[];const seen=new Set();
document.querySelectorAll(ANY).forEach(el=>{if(seen.has(el)||!vis(el))return;seen.add(el);
 // 子に同じチェック対象があるなら、いちばん内側だけを見る
 if([...el.querySelectorAll(ANY)].some(c=>vis(c)))return;
 const L=lines(el);if(!L.length)return;const nm=(el.id?'#'+el.id:el.className?'.'+String(el.className).split(' ')[0]:el.tagName.toLowerCase());
 const txt=L.join('／');
 if(el.matches(ONE)&&L.length>1)out.push(scene+'｜'+nm+'｜1行のはずが'+L.length+'行：'+txt);
 else if(L.length>1&&L[L.length-1].replace(/[）)」。！？]/g,'').length<=2)out.push(scene+'｜'+nm+'｜最後の行が短い：'+txt);
 for(let i=1;i<L.length;i++)if(BAD_HEAD.includes(L[i][0])){out.push(scene+'｜'+nm+'｜行の頭が「'+L[i][0]+'」：'+txt);break;}
 if(el.scrollWidth>el.clientWidth+2&&getComputedStyle(el).overflowX!=='auto')out.push(scene+'｜'+nm+'｜横にはみ出し：'+txt);
});return out;}"""
sys.path.insert(0,os.path.join(R,'tools'))
import story_index
_B=[b for b in story_index.collect(os.path.join(R,'game'))[0] if b['k']=='say' and b['f'] in('areas/kurofuku.js','areas/side.js','areas/shumaku.js','areas/hazama.js','areas/hztower.js','areas/ura.js')]
import re as _re
_T=open(os.path.join(R,'game','js','trainers.js'),encoding='utf-8').read();_T=_T[_T.index('  kf_kiyoshi1:'):]
_S=''.join(open(os.path.join(R,'game','js','areas',f),encoding='utf-8').read() for f in('side.js','hazama.js','hztower.js','ura.js'))
SIDE=[t.replace('\u3000',' ') for t in _re.findall(r"'([^'\n]*[ぁ-ん][^'\n]*[。！？…」）])'",_S)]
STORY=SIDE+[l for b in _B for l in b['l'] if '〈' not in l]+[q for m in _re.finditer(r"(?:pre|after):\[(.*?)\]",_T) for q in _re.findall(r"'([^']+)'",m.group(1))]
async def run(p,W,H):
  b=await p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or shutil.which('google-chrome'))
  ctx=await b.new_context(service_workers='block',viewport={'width':W,'height':H},has_touch=True,is_mobile=True);pg=await ctx.new_page();errs=[];res=[]
  pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
  await pg.route('**/three.min.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'))
  await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort());await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
  E=pg.evaluate
  async def chk(scene,wait=500):await pg.wait_for_timeout(wait);res.extend(await E(CHECK,scene))
  # タイトル（つづきから あり）→ つづきから
  await pg.goto(f'http://localhost:{PORT}/index.html');await pg.wait_for_timeout(800);await E("localStorage.clear()");await pg.evaluate("(async()=>{await DATA_READY;G.team=[newMon('hinokon',5)];G.slot=0;document.getElementById('title').style.display='none';await goMap('village','homeDoor',true);showField(true);G.mode='field'})()")
  await E("__dbg.G.bag.potion=3;__dbg.G.bag.candy=1;__dbg.G.bag.pocketbox=1;__dbg.G.box=[__dbg.newMon(__dbg.G.team[0].id,8)];__dbg.dexSyncTeam();__dbg.saveGame('manual');__dbg.G.noSuspend=true")
  await pg.reload();await chk('タイトル',1500)
  await E("document.getElementById('start').click()");await chk('はじめから：データ選択',600)
  await E("document.querySelector('#mnuConf [data-pk=\"-1\"]').click()");await pg.wait_for_timeout(300)
  await E("void playOpening()");await pg.locator('#opening button').wait_for();await chk('オープニング',0)
  await pg.locator('#opening button').click()
  await E("document.getElementById('cont').click()");await chk('つづきから直後',2500)
  await E("document.getElementById('toast').style.display='none'")
  for n,js in [('メニュー',"__dbg.menuOpen()"),('手持ち',"__dbg.menuOpenAt('party')"),('ずかん',"__dbg.menuOpenAt('dex')"),('バッグ',"__dbg.menuOpenAt('bag')"),
               ('マップ',"__dbg.menuOpenAt('map')"),('マップ（ジェットパック）',"(G.bag.jetpack=1,G.bag.fuel=3,WMAP.forEach(w=>G.visited[w[0]]=1),__dbg.menuOpenAt('map',{mapSel:WMAP.findIndex(w=>w[0]==='オオアミシティ')}))"),('マップ（ねんりょうなし）',"(G.bag.fuel=0,__dbg.menuOpenAt('map',{mapSel:WMAP.findIndex(w=>w[0]==='チャンピオンスタジアム')}))"),('バッグ（大事なもの）',"(G.bag.fuel=3,__dbg.menuOpenAt('bag',{bagTab:'key',bagSel:'jetpack'}))"),('お願い帳',"(Object.keys(QUESTS).forEach((k,i)=>{G.flags.q=G.flags.q||{};G.flags.q[k]={s:i%3===0?99:i%3===1?1:2,b:255,n:1};}),__dbg.menuOpenAt('quest'))"),('レポート',"__dbg.menuOpenAt('report')"),('せってい',"__dbg.menuOpenAt('settings')"),('バージョンアップ',"__dbg.menuOpenAt('ver')"),
               ('ボックス',"__dbg.openBox();setTimeout(()=>document.querySelector('#mnuB [data-w]').click(),50)"),('ショップ',"__dbg.openShop('town')"),('わざを 思い出す',"openRecall();document.querySelector('#mnuB [data-i]').click()"),('マップ：町の 説明',"G.visited['オオアミシティ']=1;__dbg.menuOpenAt('map');document.getElementById('mapInfo').innerHTML=mapInfoH('オオアミシティ')")]:
    await E("try{__dbg.menuClose()}catch(e){};__dbg.G.mode='field';"+js);await chk(n,700)
    if n=='バッグ':
      await E("G.team[0].hp=1;document.querySelector('#mnu [data-k=potion]').click();document.querySelector('#bagUse [data-i]').click()")
      await chk('バッグ：道具を続けて使う',0)
  await E("__dbg.menuClose();__dbg.G.mode='field';void __dbg.say(['テスト用の会話です。長めの文章が入ったときに、文字がはみ出さないか、変なところで改行されないかを確認します。'],'おかあさん')");await chk('会話',2000)
  await E("dlg.typing=false;dlgNext();void say(TRAINERS.r1_takumi.pre,'しょうねんの タクミ')")
  await chk('1ばんどうろ：タクミの 挑戦',1800)
  await E("dlg.typing=false;dlgNext();void say(TRAINERS.r1_takumi.after,'しょうねんの タクミ')")
  await chk('1ばんどうろ：タクミの 助言',1800)
  await E("dlg.typing=false;dlgNext();void say(['足元に 低い岩の すきまがある。','しゃがんで 進めば、奥まで 行けそうだ。'])")
  await chk('1ばんどうろ：岩の すきま',1200)
  # 黒服の集団の 場面（js/areas/kurofuku.js と トレーナーの セリフ）を 1行ずつ 出して 調べる
  await E("dlg.typing=false;clearInterval(dlg.tm)")
  res.extend(await E("([src,L])=>{const f=eval('('+src+')'),o=[];L.forEach(t=>{document.getElementById('dlgT').textContent=t;f('セリフ').forEach(q=>{if(q.includes('#dlgT'))o.push(q);});});return o;}",[CHECK,STORY]))
  # はざまの塔：強化を えらぶ 札
  await E("dlg.typing=false;G.flags.tw={best:0,clear:0,rw:{},run:{f:12,b:{atk:3},t:'fight',s:0,seed:0.4}};void twPick('強化を ひとつ えらぼう（1／2）',['atk','rev','t_psychic'])");await chk('塔：強化を えらぶ',300)
  await E("menu.close(0);void twPick('強化を 買う（もっている お金 1,234,567円）',['crit','guard','tough'],17000)");await chk('塔：商人',300);await E("menu.close(0)")
  # バトル：コマンド・状態異常の表示・技選択
  await pg.reload();await pg.wait_for_timeout(800);await E("localStorage.clear()");await pg.evaluate("(async()=>{await DATA_READY;G.team=[newMon('hinokon',5)];G.slot=0;document.getElementById('title').style.display='none';await goMap('village','homeDoor',true);showField(true);G.mode='field'})()")
  await E("SET.bspd=3;void __dbg.startBattle(__dbg.newMon('koroishi',5))")
  for _ in range(60):
    await pg.wait_for_timeout(300)
    if await E("getComputedStyle(document.getElementById('cmd')).display!=='none'"):break
  await chk('バトル：コマンド',300)
  await E("window._e0=B.e;B.e=newMon('yuira',82);updB()");await chk('バトル：捕まえよう',200)
  await E("B.boss=true;updB()");await chk('バトル：倒せば 仲間',200);await E("B.boss=false;B.e=_e0;G.dex.caught.koroishi=1;updB()");await chk('バトル：捕獲ずみ',200)
  await E("B.e.st='frz';B.es.conf=2;B.p.st='par';B.ps.conf=2;updB()");await chk('バトル：こおり・こんらん',300)
  await E("menu.close(0)");await chk('バトル：技',600)
  await pg.locator('#moves button',has_text='戻る').wait_for()  # 技の一覧が開いてから閉じる（コマンドの誤反応よけで少し遅れて開くため）
  await E("menu.close(menu.items.length-1);G.team[0].moves=['butsukaru','hinoiki','niramitsukeru','kamitsuku'];void learnMove(G.team[0],'moeagaru')")
  await pg.locator('#learnInfo').wait_for()
  await pg.locator('#moves button',has_text='覚えない').wait_for()
  await chk('新しい技：技を選ぶ',0)
  await E("menuKey('r')")
  await chk('新しい技：別の技を選ぶ',0)
  await E("menuKey('back')")
  await E("bmsg('みずや くさの 仲間がいると 心強いぞ！',4000,'しょうねんの タクミ');void showBattleTrainer(TRAINERS.r1_takumi)")
  await chk('対戦トレーナーのコメント',0)
  await E("void evoAnim(G.team[0],'homurakon')")
  await pg.locator('#evoTag').wait_for()
  await chk('進化の きざし',0)
  await pg.get_by_role('button',name='進化を やめる').tap()
  await pg.locator('#evoTag').wait_for(state='hidden')
  await pg.goto(f'http://localhost:{PORT}/index.html')
  await E("(async()=>{await DATA_READY;G.team=[newMon('hinokon',5)];await goMap('village','homeDoor',true);$('title').style.display='none';showField(true);G.mode='field'})()")
  await pg.locator('#devBtn').tap()
  await chk('開発モード：手持ち',0)
  await pg.locator('#dev [data-t=etc]').tap()
  await chk('開発モード：その他',0)
  await b.close();return res,errs
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server',str(PORT)],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
  total=0
  try:
    async with async_playwright() as p:
      for n,W,H in SIZES:
        res,errs=await run(p,W,H);total+=len(res)
        print('■',n,'（%dx%d）'%(W,H),'問題なし' if not res else '%d件'%len(res))
        for r in dict.fromkeys(res):print('  ',r)
        for e in errs:print('   エラー:',e)
  finally:srv.terminate()
  print('合計',total,'件')
asyncio.run(main())
