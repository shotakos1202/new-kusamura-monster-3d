"""メニュー・UIの 動きの 確認（スマホ縦・横・Fold7）。three.js は モック。
使い方: python3 tools/build_game.py && python3 tools/check_menu.py"""
import asyncio,sys,os,subprocess,time,shutil,json
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));GD=os.path.join(R,'dist','game');PORT=8823
MOCK=open(os.path.join(R,'tools','mock_three.js')).read()
SIZES=[('スマホ縦',412,915),('スマホ横',915,412),('Fold7',874,787)]
JS=r"""(async()=>{await DATA_READY;const out=[],ok=(c,m)=>out.push((c?'OK  ':'NG  ')+m),z=ms=>new Promise(r=>setTimeout(r,ms)),Q=s=>document.querySelector(s),QA=s=>[...document.querySelectorAll(s)];
const close=()=>{$('mnuConf').style.display='none';menuClose();G.mode='field';};
G.team=['hinokon','mizutama','happaru'].map((i,n)=>newMon(i,20+n));G.team[1].nick='ぽちゃ';G.team[2].hp=0;G.box=DEX.slice(0,40).map(i=>newMon(i,9));G.box[0].hp=0;ITEM_ORDER.forEach(k=>G.bag[k]=ITEMS[k].key?1:9);G.money=99999;DEX.forEach(i=>G.dex.seen[i]=1);WMAP.forEach(w=>G.visited[w[0]]=1);G.slot=0;G.noSuspend=true;$('title').style.display='none';await goMap('village','homeDoor',true);showField(true);G.mode='field';
menuOpen('party');let T=$('mnuB').innerText;ok(T.includes('ぽちゃ'),'手持ち：ニックネームが 出る');ok(T.includes('ひんし'),'手持ち：ひんしの しるし');close();
// 設定：下の ボタンを 押しても 上に もどらない
menuOpen('settings');const b=$('mnuB');b.scrollTop=9999;const t0=b.scrollTop;Q('[data-bv=low]').click();ok(Math.abs($('mnuB').scrollTop-t0)<3,'せってい：スクロールが とばない（'+t0+'→'+$('mnuB').scrollTop+'）');ok(navEls().some(e=>e.dataset.sp),'せってい：切りかえボタンを キーで 選べる');close();
// ずかん：変換中は 入力らんを こわさない、ひらがな検索
menuOpen('dex');const q=$('dxQ');q.value='ひの';q.dispatchEvent(new InputEvent('input',{isComposing:true}));ok($('dxQ')===q,'ずかん：変換中は 描き直さない');q.dispatchEvent(new CompositionEvent('compositionend'));await z(30);ok(QA('#mnuB [data-id]').length>=1&&QA('#mnuB [data-id]').every(e=>/ヒノ/.test(MON[e.dataset.id].n)),'ずかん：ひらがなで さがせる');MENU.dexQ='';close();
// ショップ
openShop('town');QA('#mnuB .card')[1].click();const cur=Q('#mnuB .card.cur').getBoundingClientRect(),go=$('shGo').getBoundingClientRect(),A=$('shAct').getBoundingClientRect();ok(go.top>=0&&go.bottom<=innerHeight+1,'ショップ：「買う」が 画面の中');ok(cur.top>=40&&(wide()||cur.bottom<=A.top+2),'ショップ：選んだ 品物も 見える');$('shP10').click();ok(MENU.pick.n===10,'ショップ：+10 で 10こ');const mny=G.money,had=G.bag[MENU.pick.k],k=MENU.pick.k;$('shGo').click();ok(G.money===mny-ITEMS[k].price*10&&G.bag[k]===had+10,'ショップ：買えた');close();
// マップ：場所を 押すと 説明が 画面の中に 出る
menuOpen('map');Q('#mnuB [data-w="1"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));const mi=$('mapInfo').getBoundingClientRect();ok($('mapInfo').textContent.includes('1ばんどうろ'),'マップ：説明が 出る');ok(!wide()||mi.top<innerHeight-30,'マップ：説明が 画面の中（横長）');close();
// ボックス入れかえ：全員ひんしに ならない
G.team=[newMon('hinokon',20),newMon('mizutama',20),newMon('happaru',20),newMon('piyotto',20),newMon('denmushi',20),newMon('koroishi',20)];G.team.slice(1).forEach(m=>m.hp=0);G.box[0].hp=0;openBox();MENU.pick={where:'b',i:0};render();$('bxSwap').click();Q('#mnuB [data-w=t][data-i="0"]').click();ok(G.team.some(m=>m.hp>0),'ボックス：入れかえても 戦える モンスターが 残る');close();
// 技をおぼえる 画面：メニューを とじたら 出ない、つぎに 開いたら 出る
G.learnQ=[{m:G.team[1],id:'mizuteppou'}].filter(x=>MV[x.id]);if(!G.learnQ.length)G.learnQ=[{m:G.team[1],id:Object.keys(MV)[0]}];await menuLearnQ();ok($('mnuConf').style.display!=='flex','技：メニューの 外では 出ない');menuOpen();await z(400);ok($('mnuConf').style.display==='flex','技：メニューを 開くと 聞かれる');menuBack();await z(50);G.learnQ=[];$('mnuConf').style.display='none';close();
// 音の オフを おぼえる
if(!muted)$('mute').onclick();ok(JSON.parse(localStorage.getItem('ksm3d_settings')).mute===true,'音：オフを 記録する');$('mute').onclick();
// ボックス：並べ替え・検索
G.box=['happaru','hinokon','mizutama','piyotto'].map((i,n)=>newMon(i,[9,30,5,20][n]));G.box[3].nick='そらまめ';SET.boxS='got';openBox();const ord=()=>QA('#mnuB [data-w=b]').map(e=>G.box[+e.dataset.i].lv).join();const setS=v=>{$('bxS').value=v;$('bxS').dispatchEvent(new Event('change'));};
ok(ord()==='9,30,5,20','ボックス：捕まえた順');setS('lvd');ok(ord()==='30,20,9,5','ボックス：レベル順');setS('dex');ok(QA('#mnuB [data-w=b]').map(e=>MON[G.box[+e.dataset.i].id].dex).every((x,i,a)=>!i||a[i-1]<=x),'ボックス：図鑑順');
const bq=$('bxQ');bq.value='ソラ';bq.dispatchEvent(new InputEvent('input'));ok(ord()==='20','ボックス：ニックネームで さがせる');Q('#mnuB [data-w=b]').click();G.team=G.team.slice(0,3);render();$('bxTake').click();ok(G.team[3].nick==='そらまめ'&&G.box.length===3&&!G.box.some(m=>m.nick),'ボックス：さがした 1体を 正しく つれていく');setS('got');close();openBox();ok(!$('bxQ').value,'ボックス：開き直すと 検索は 空');close();
// 技の 思い出し
{const m=newMon('homurakon',30);m.moves=m.moves.slice(0,4);G.team=[m];G.flags.wazaFree=0;G.money=7500;const ids=recallList(m);ok(ids.length>0&&ids.every(k=>!m.moves.includes(k)&&MV[k]),'思い出し：候補 '+ids.length+'こ（'+ids.map(k=>MV[k].n).join('・')+'）');const lvOk=ids.every(k=>['hinokon','homurakon'].some(i=>MON[i].ls.some(l=>l[1]===k&&l[0]<=30)));ok(lvOk,'思い出し：いまの レベルまでの 技だけ');
const run=async()=>{openRecall();if(!wide())Q('#mnuB [data-i]').click();const k=Q('#mnuB [data-rc]').dataset.rc;Q('#mnuB [data-rc]').click();await z(20);const n0=m.moves.length;if(n0>=4){Q('#mnuConf [data-pk="1"]').click();await z(20);}$('cfY').click();await z(20);return k;};
let k=await run();ok(m.moves[1]===k&&G.money===7500&&G.flags.wazaFree===1,'思い出し：1回目は ただ');close();k=await run();ok(m.moves[1]===k&&G.money===2500,'思い出し：2回目は 5000円');close();openRecall();if(!wide())Q('#mnuB [data-i]').click();ok(Q('#mnuB [data-rc]').disabled,'思い出し：おかねが ないと 選べない');if(!wide()){menuBack();ok(MENU.open&&Q('#mnuB [data-i]'),'思い出し：もどるで 手持ちへ');}close();}
// 状態異常の 薬
{const m=G.team[0];G.bag.mint=2;ok(!!canUseOn('mint',m),'ミント：元気なら 使えない');m.st='par';const r=applyItem('mint',m);ok(!m.st&&G.bag.mint===1&&r.includes('まひ'),'ミント：'+r);m.st='slp';m.hp=0;ok(!!canUseOn('mint',m),'ミント：ひんしには 使えない');m.hp=stat(m).hp;m.st=null;B.on=true;B.p=m;B.ps={conf:3};ok(!canUseOn('mint',m)&&applyItem('mint',m).includes('こんらん')&&!B.ps.conf,'ミント：こんらんも 治る');B.on=false;ok(shopItems().includes('mint'),'ミント：お店に ならぶ');}
// 技ボタンの 印
B.e=newMon('happaru',10);B.e.knw=false;const fk=Object.keys(MV).find(k=>MV[k].t==='fire'&&MV[k].p),wk=Object.keys(MV).find(k=>MV[k].t==='water'&&MV[k].p),nk=Object.keys(MV).find(k=>MV[k].t==='fire'&&!MV[k].p);ok(!mvMark(fk),'印：はじめて 会う 相手には 出ない');B.e.knw=true;ok(mvMark(fk).includes('抜群')&&mvMark(wk).includes('今ひとつ')&&(!nk||!mvMark(nk)),'印：抜群・今ひとつ・変化技は なし');
// マップの 町の 説明
G.flags.badges={hanasaki:1};G.flags.q={h_honey:{s:1,b:0,n:0}};const mh=mapInfoH('ハナサキタウン');ok(/イワイ/.test(mh)&&/入手ずみ/.test(mh)&&/花みつ/.test(mh)&&/どうぐや/.test(mh),'マップ：町の 施設・ジム・お願いごと');ok(/まだ/.test(mapInfoH('セセラギシティ'))&&WMAP.every(w=>typeof mapInfoH(w[0])==='string'),'マップ：どの 場所も 説明が 作れる');ok(/野生/.test(mapInfoH('1ばんどうろ')),'マップ：道路は 野生の モンスター');
// アイコン：図鑑の 全員ぶんの 絵が ある（ないと 一覧で 番号だけに なる）
{const ng=[];for(const id of DEX){const r=await fetch('icons/mon/'+id+'.png',{method:'HEAD'}).catch(()=>0);if(!r||!r.ok)ng.push(MON[id].n);}ok(DEX.length>=151&&!ng.length,'アイコン：'+DEX.length+'体 ぜんぶ ある '+ng.join('、'));}
// 手持ち：HPバーが 見える
{const T0=G.team;G.team=[newMon('minamori',50),newMon('yuira',50)];G.team[1].hp=Math.ceil(stat(G.team[1]).hp/2);menuOpen('party');const B=QA('#mnuB .card .mbar').map(e=>[e.getBoundingClientRect(),e.firstChild.getBoundingClientRect()]);ok(B.length>=2&&B[0][0].width>60&&B[0][0].height>4&&Math.abs(B[1][1].width/B[1][0].width-.5)<.05,'手持ち：HPバーが 見える '+B.map(b=>Math.round(b[1].width)+'/'+Math.round(b[0].width)).join(' '));ok(QA('#mnuB .card .dot img').every(i=>i.src),'手持ち：アイコンの 絵');close();G.team=T0;}
// マップ：拡大・移動・名札
{const ov0=G.visited,an=areaName;G.visited={};WMAP.forEach(w=>G.visited[w[0]]=1);menuOpen('map');const mp=Q('#mapBox .map'),vb=()=>mp.getAttribute('viewBox').split(' ').map(Number),bx=$('mapBox').getBoundingClientRect(),ev=(t,id,x,y)=>$('mapBox').dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:id,clientX:bx.left+x,clientY:bx.top+y}));
ok(vb()[2]===100&&QA('#mapBox [id^=wmN]').length===WMAP.length,'マップ：全部 行くと 島 全体と 31か所が 見える');$('mapZ').click();await z(400);const v1=vb();ok(v1[2]<=51,'マップ：虫めがねで 大きくなる '+v1[2]);ev('pointerdown',1,150,150);ev('pointermove',1,110,130);ev('pointermove',1,100,120);const v2=vb();ev('pointerup',1,100,120);ok(v2[0]>v1[0]||v2[1]>v1[1]||v1[0]+v1[2]>=99.9,'マップ：拡大中は 指で 動く');const m0=$('mapInfo').innerHTML;Q('#wmN16 [data-w]').dispatchEvent(new MouseEvent('click',{bubbles:true}));ok($('mapInfo').innerHTML===m0,'マップ：動かした直後は 選ばない');$('mapZ').click();await z(400);ok(vb()[2]===100,'マップ：もう一度で 全体に もどる');
ev('pointerdown',1,100,150);ev('pointerdown',2,140,150);ev('pointermove',2,240,150);ev('pointerup',1,100,150);ev('pointerup',2,240,150);ok(vb()[2]<60,'マップ：2本指で 大きくなる '+vb()[2]);ev('pointerdown',3,50,50);ev('pointerup',3,50,50);Q('#wmN16 [data-w]').dispatchEvent(new MouseEvent('click',{bubbles:true}));ok($('mapInfo').textContent.includes('7ばんどうろ'),'マップ：タップで 選べる');close();
let bad=[],here;window.areaName=()=>here;WMAP.forEach(w=>{here=w[0];const S=wmState();S.sel=-1;wmSvg(S);S.labels.forEach(l=>{if(l.c>140)bad.push(w[0]+'に いるとき '+WMAP[l.i][0]);if(l.B[0]<1||l.B[2]>99||l.B[1]<1||l.B[3]>99)bad.push('はみ出し '+WMAP[l.i][0]);});});ok(!bad.length,'マップ：名札が 重ならない '+bad.join('、'));window.areaName=an;G.visited=ov0;}
// ホーム：タイルが 1画面に おさまる
menuOpen();const L=QA('#mnuB .tile').map(e=>e.getBoundingClientRect().bottom);ok(Math.max(...L)<=innerHeight,'ホーム：タイルが ぜんぶ 見える');close();
// どの 場所でも 地図に いまの 場所が 出る
const miss=new Set();const gm=G.map,gn=G.mapName;for(const m of Object.keys(BUILD)){try{const o=BUILD[m]();G.map=o;G.mapName=m;for(const v of Object.values(o.spawns||{})){const [x,z]=Array.isArray(v)?v:[v.x,v.z];player.grp.position.set(x||0,0,z||0);const a=areaName();if(!WMAP.some(w=>w[0]===wmBase(a)))miss.add(a+'('+m+')');}(G.map.subareas||[]).forEach(x=>{if(!WMAP.some(w=>w[0]===wmBase(x.name)))miss.add(x.name);});}catch(e){miss.add('開けない '+m+String(e).slice(0,60));}}G.map=gm;G.mapName=gn;
ok(!miss.size,'マップ：どの 場所でも いまの 場所が 出る '+[...miss].join('、'));
return JSON.stringify(out);})()"""
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server',str(PORT)],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);n=g=0
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or shutil.which('google-chrome'))
      for t,W,H in SIZES:
        pg=await(await b.new_context(service_workers='block',viewport={'width':W,'height':H},has_touch=True,is_mobile=True)).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        await pg.route('**/three.min.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'));await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort());await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await pg.goto(f'http://localhost:{PORT}/index.html');await pg.wait_for_timeout(1500)
        L=json.loads(await pg.evaluate(JS));print('■',t)
        for l in L:print('  '+l);n+=l[:2]!='--';g+=l.startswith('OK')
        for e in errs:print('ERR',e);n+=1
  finally:srv.terminate()
  print(f'{g}/{n} OK')
asyncio.run(main())
