// menu: メニュー（手持ち・図鑑・バッグ・マップ・レポート・設定）
// スマホは1画面ずつ、横向き・Fold7を開いたときは「一覧＋詳細」の2列で表示する
const MENU={open:false,page:'home',stack:[],sel:0,swapFrom:null,dexFilter:'all',dexType:'',dexQ:'',bagTab:'heal',detail:null,view:null};
const BAG_TABS=[['heal','回復'],['ball','ボール'],['treasure','換金'],['key','大事なもの']];
const SHOPS={hztower:{n:'コダマの 売店'},peddler:{n:'行商人の みせ'},town:{n:'どうぐや'}};
// ---------- 見た目 ----------
function menuUI(){if($('mnu'))return;document.head.insertAdjacentHTML('beforeend',`<style>
#mnuBtn{position:fixed;right:16px;bottom:140px;z-index:11;width:54px;height:54px;border-radius:50%;border:2px solid rgba(255,255,255,.9);background:rgba(30,40,70,.75);color:#fff;font:inherit;font-size:22px;display:none;touch-action:none}
#mnuBtn.on{transform:scale(.92)}
#areaBan{position:fixed;left:50%;top:14%;transform:translate(-50%,-10px);z-index:13;padding:8px 26px;font-size:20px;font-weight:bold;color:#fff;background:linear-gradient(90deg,rgba(20,30,60,0),rgba(20,30,60,.8) 20%,rgba(20,30,60,.8) 80%,rgba(20,30,60,0));opacity:0;pointer-events:none;transition:opacity .35s,transform .35s;letter-spacing:.1em;white-space:nowrap}
#areaBan.show{opacity:1;transform:translate(-50%,0)}
#mnu{position:fixed;inset:0;z-index:40;display:none;flex-direction:column;background:linear-gradient(160deg,rgba(18,28,58,.96),rgba(10,16,34,.97));color:#fff;font-size:15px;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
#mnu.show{display:flex;animation:mnuIn .16s ease-out}
@keyframes mnuIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
#mnu .mh{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,.12);min-height:52px}
#mnu .mh b{font-size:18px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#mnu .mbk,#mnu .mx{font:inherit;font-size:15px;color:#fff;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:8px 14px;min-height:40px}
#mnu .mb{flex:1;overflow:auto;padding:12px;-webkit-overflow-scrolling:touch}
#mnu .split{display:flex;gap:12px;height:100%}
#mnu .split>.l{flex:1;min-width:0;overflow:auto}#mnu .split>.r{flex:1.1;min-width:0;overflow:auto}
#mnu .tiles{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
@media (min-aspect-ratio:1/1){#mnu .tiles{grid-template-columns:repeat(3,1fr)}}@media (min-aspect-ratio:16/10){#mnu .tiles{grid-template-columns:repeat(4,1fr)}#mnu .tile{min-height:76px;padding:10px 12px}}#mnu.fold .tiles{grid-template-columns:repeat(3,1fr)}#mnu.fold .tile{min-height:88px;padding:14px}#mnu .tile.new{border-color:#ffd447;background:rgba(255,212,71,.14)}#mnu .tile.new .s{color:#ffd447;opacity:1;font-weight:bold}
#mnu .tile{font:inherit;color:#fff;text-align:left;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.18);border-radius:16px;padding:14px;min-height:88px;display:flex;flex-direction:column;gap:4px}
#mnu .qc{margin:0 0 8px;word-break:keep-all;overflow-wrap:anywhere;line-break:strict;text-wrap:pretty}#mnu .qd{opacity:.72}#mnu .qa{white-space:nowrap}#mnu .qs{margin:6px 0 4px;word-break:keep-all;overflow-wrap:anywhere}#mnu .qh{margin:14px 0 6px}#mnu .qn{opacity:.7;padding:4px 0}#mnu .tile .ic{font-size:26px}#mnu .tile .t{font-size:17px;font-weight:bold}#mnu .tile .s{font-size:12px;opacity:.75}
#mnu [data-nav].msel,#mnu [data-nav]:focus-visible{outline:3px solid #ffd447;outline-offset:1px}
#mnu .card{display:flex;align-items:center;gap:10px;width:100%;font:inherit;color:#fff;text-align:left;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:10px 12px;margin-bottom:8px;min-height:62px}
#mnu .card.cur{border-color:#ffd447;background:rgba(255,212,71,.12)}
#mnu .card.pick{border-color:#7fd3ff;background:rgba(127,211,255,.18)}#mnu .card{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}@keyframes mheal{0%{box-shadow:0 0 0 0 rgba(125,255,154,.9);background:rgba(125,255,154,.35)}60%{box-shadow:0 0 18px 6px rgba(125,255,154,.5)}100%{box-shadow:0 0 0 0 rgba(125,255,154,0)}}#mnu .mheal{animation:mheal .9s ease-out}#mnu .card.drag{position:relative;z-index:5;border-color:#ffd447;background:rgba(40,50,80,.97);box-shadow:0 8px 20px rgba(0,0,0,.5);transition:none}#mnu .card.shift{transition:transform .15s}
#mnu .dot{width:40px;height:40px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:13px;box-shadow:inset 0 -4px 0 rgba(0,0,0,.2)}#mnu .dot.ico{width:54px;height:54px;border-radius:14px;position:relative;overflow:hidden}#mnu .dot.ico img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))}#mnu .dot.ico small{position:absolute;right:3px;bottom:1px;font-size:9px;opacity:.85;text-shadow:0 1px 2px #000}#mnu .dot.sil img{filter:brightness(0) opacity(.55)}#mnu .mvd{clear:both;font-size:13px;line-height:1.5;opacity:.88;margin-top:6px;padding-top:6px;border-top:1px dashed rgba(255,255,255,.2)}#mnu .dnav{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}#mnu .dnav .btn{min-height:36px;padding:6px 14px}
#mnu .cm{flex:1;min-width:0}#mnu .cm .n{font-weight:bold;font-size:16px;display:flex;justify-content:space-between;gap:6px}
#mnu .mbar{height:7px;background:rgba(0,0,0,.35);border-radius:4px;overflow:hidden;margin-top:5px}#mnu .mbar i{display:block;height:100%}
#mnu .tp{display:inline-block;font-size:11px;padding:1px 7px;border-radius:8px;margin-right:4px;color:#fff}
#mnu .msub{font-size:12px;opacity:.75}
#mnu .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0}
#mnu .btn{font:inherit;font-size:15px;color:#fff;background:#2c4a8a;border:1px solid #6f95dd;border-radius:12px;padding:10px 14px;min-height:44px}
#mnu .btn.g{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.3)}#mnu .btn.w{background:#8a3a2c;border-color:#e08b72}
#mnu .btn:disabled{opacity:.4}
#mnu .view{width:100%;aspect-ratio:1/1;max-height:42vh;border-radius:16px;background:radial-gradient(circle at 50% 60%,rgba(120,170,255,.25),rgba(0,0,0,.15));touch-action:none;display:block}
#mnu .stat{display:grid;grid-template-columns:4.6em 2.6em 1fr;gap:4px 8px;align-items:center;font-size:14px}
#mnu .mv{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:8px 10px;margin-bottom:6px;width:100%;text-align:left;font:inherit;color:#fff}
#mnu .seg{display:flex;background:rgba(255,255,255,.08);border-radius:12px;padding:3px;gap:3px;flex-wrap:wrap}
#mnu .seg button{flex:1;font:inherit;font-size:14px;color:#fff;background:none;border:0;border-radius:9px;padding:8px 10px;min-height:38px;white-space:nowrap}
#mnu .seg button.on{background:#2c4a8a}
#mnu .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}
#mnu .dx{font:inherit;color:#fff;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:8px 4px;min-height:74px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:13px}
#mnu .dx.c{border-color:rgba(255,212,71,.6)}#mnu .dx.u{opacity:.45}
#mnu input,#mnu select,#mnu textarea{font:inherit;font-size:15px;color:#fff;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.3);border-radius:10px;padding:8px 10px;min-height:40px}
#mnu textarea{width:100%;min-height:90px;font-size:12px;word-break:break-all}
#mnu .note{background:rgba(255,255,255,.06);border-radius:12px;padding:10px 12px;font-size:14px;line-height:1.6}
#mnu .map{width:100%;max-height:68vh;max-width:68vh;margin:0 auto;display:block;background:radial-gradient(circle at 30% 70%,#2f6d4a,#1d4a5e 70%);border-radius:16px}
#mnu.caught{background:rgba(10,14,30,.97)!important}#mnuConf{position:fixed;inset:0;z-index:45;background:rgba(0,0,0,.45);display:none;align-items:center;justify-content:center}
#mnuConf>div{background:#16213f;border:1px solid rgba(255,255,255,.3);border-radius:18px;padding:20px 18px 16px;width:min(340px,86vw);max-height:92vh;overflow:auto;box-sizing:border-box;color:#fff;font-size:16px;line-height:1.6;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.5)}#mnuConf .row{display:flex;gap:10px;justify-content:stretch!important;margin-top:18px!important}#mnuConf .btn{flex:1;font:inherit;font-size:15px;font-weight:bold;color:#fff;border-radius:12px;padding:11px 8px;min-height:46px;background:#2c4a8a;border:1px solid #6f95dd}#mnuConf .btn.g{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.3);font-weight:normal}
#mnu .mv{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#mnu .mv.drag{position:relative;z-index:5;border-color:#ffd447;background:rgba(40,50,80,.97);box-shadow:0 8px 20px rgba(0,0,0,.5);transition:none}#mnu .mv.shift{transition:transform .15s}
#mnu .dx.cur{border-color:#ffd447;background:rgba(255,212,71,.16)}
#mnu .split>.r{background:rgba(255,255,255,.03);border-radius:16px;padding:10px}#mnu .split>.r .view{max-height:36vh}
#mnu .rhint{opacity:.6;text-align:center;padding:40px 10px;font-size:14px;line-height:1.7}
#mnuConf .msub{font-size:12px;opacity:.75}#mnuConf .msel{outline:3px solid #ffd447;outline-offset:1px}#mnuConf .pk{display:flex;flex-direction:column;gap:8px;margin-top:14px}#mnuConf .pk .btn{text-align:left;font-weight:normal;display:flex;justify-content:space-between;gap:8px}
#mnuConf input{font:inherit;font-size:17px;color:#fff;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.35);border-radius:10px;padding:10px;width:100%;box-sizing:border-box;margin-top:12px;text-align:center}
#mnu{background:radial-gradient(120% 90% at 85% 0%,rgba(70,120,170,.55),transparent 60%),radial-gradient(90% 80% at 0% 100%,rgba(40,120,90,.45),transparent 60%),linear-gradient(160deg,rgba(20,32,66,.97),rgba(9,14,32,.985))}
#mnu .mh{background:rgba(6,10,26,.30);border-bottom-color:rgba(255,226,160,.28)}#mnu .mbk,#mnu .mx{border-radius:999px}
#mnu .tile{background:linear-gradient(170deg,rgba(255,255,255,.14),rgba(255,255,255,.045));border-color:rgba(255,255,255,.20);box-shadow:0 5px 14px rgba(0,0,0,.24),inset 0 1px 0 rgba(255,255,255,.18);transition:transform .1s}#mnu .tile:active{transform:scale(.975)}
#mnu .tile .ic{width:42px;height:42px;font-size:22px;border-radius:13px;display:grid;place-items:center;background:linear-gradient(180deg,#6f8fc8,#40599a);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 2px 6px rgba(0,0,0,.28)}
#mnu .tile:nth-child(1) .ic{background:linear-gradient(180deg,#f58a62,#cf4a3c)}#mnu .tile:nth-child(2) .ic{background:linear-gradient(180deg,#e86a7c,#b03058)}#mnu .tile:nth-child(3) .ic{background:linear-gradient(180deg,#f2bc4e,#c98322)}#mnu .tile:nth-child(4) .ic{background:linear-gradient(180deg,#5cc47e,#2b8a56)}#mnu .tile:nth-child(5) .ic{background:linear-gradient(180deg,#5cb0e8,#2f6fc0)}#mnu .tile:nth-child(6) .ic{background:linear-gradient(180deg,#9aa6bc,#5c6880)}#mnu .tile:nth-child(7) .ic{background:linear-gradient(180deg,#5cc8cc,#26868e)}#mnu .tile:nth-child(8) .ic{background:linear-gradient(180deg,#b48ae8,#7248b4)}
#mnu .card,#mnu .mv,#mnu .dx{box-shadow:inset 0 1px 0 rgba(255,255,255,.10)}#mnu .btn,#mnuConf .btn{box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 3px 8px rgba(0,0,0,.22)}
#mnu .seg button.on{background:linear-gradient(180deg,#4a78cc,#2c4a8a);box-shadow:inset 0 1px 0 rgba(255,255,255,.3)}
#mnu .view{background:radial-gradient(circle at 50% 72%,rgba(170,220,255,.38),rgba(50,90,160,.20) 45%,rgba(0,0,0,.18))}
#mnuBtn{background:radial-gradient(circle at 35% 28%,rgba(120,150,210,.80),rgba(28,42,84,.80));box-shadow:0 3px 10px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.4)}
#mnu .tile .t{white-space:nowrap}@media (max-width:380px){#mnu .tile .t{font-size:15px}#mnu .tile{padding:12px 11px}#mnu .seg button{padding:8px 5px;font-size:13px}}
@media (min-aspect-ratio:16/10) and (max-height:520px){#mnu .tiles{grid-template-columns:repeat(5,1fr)}#mnu .tile .t{font-size:15px}#mnuConf>div{width:min(560px,86vw);padding:14px 16px 12px}#mnuConf .pk{display:grid;grid-template-columns:1fr 1fr}#mnuConf .pk .btn[data-pk="-1"]{grid-column:1/-1}}
#mnu .mapW{max-width:100%;max-height:100%;height:100%;margin:auto}#mnu .dx>span{max-width:100%;overflow-wrap:anywhere}#mnu .dx .nm{white-space:nowrap}#mnu .dx .nm.lg{font-size:11.5px}
#mnu .dx>span{line-height:1.25}</style>`);
document.body.insertAdjacentHTML('beforeend','<button id="mnuBtn" aria-label="メニュー">≡</button><div id="mnu"><div class="mh"><button class="mbk" id="mnuBk">← もどる</button><b id="mnuT">メニュー</b><button class="mx" id="mnuX">とじる</button></div><div class="mb" id="mnuB"></div></div><div id="mnuConf"><div id="mnuConfB"></div></div>');
const stop=e=>e.stopPropagation();['pointerdown','touchstart'].forEach(ev=>{$('mnu').addEventListener(ev,stop);$('mnuConf').addEventListener(ev,stop);});
const b=$('mnuBtn');
// 指を離してから開き、同じタップがメニュー内のボタンに伝わるのを防ぐ。
b.addEventListener('pointerdown',()=>b.classList.add('on'));
['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>b.classList.remove('on')));
b.addEventListener('click',()=>menuOpen());
$('mnuBk').onclick=()=>{sfx('sel');menuBack();};
$('mnuX').onclick=()=>{sfx('sel');menuClose();};}
function canMenu(){return G.mode==='field'&&!dlg.open&&!menu&&!B.on&&G.team.length&&!(typeof DEV!=='undefined'&&DEV.open);}
function menuOpen(page){if(MENU.open||!canMenu())return;MENU.atPC=false;MENU.open=true;MENU.direct=false;MENU.prev=G.mode;G.mode='menu';inp.keys.clear();inp.jx=inp.jz=0;sfx('sel');$('mnu').classList.add('show');MENU.stack=[];menuGo(page||'home',true);if(G.learnQ?.length)setTimeout(menuLearnQ,250);}
function menuOpenAt(page,o){if(MENU.open||!canMenu())return;MENU.atPC=false;Object.assign(MENU,o||{});MENU.open=true;MENU.direct=true;G.mode='menu';inp.keys.clear();inp.jx=inp.jz=0;sfx('sel');$('mnu').classList.add('show');MENU.stack=[];MENU.sel=0;MENU.pick=null;MENU.page=page;render();}
function menuClose(){MENU.direct=false;MENU.pick=null;if(!MENU.open)return;viewStop();MENU.open=false;$('mnu').classList.remove('show');$('mnuConf').style.display='none';
  if(MENU.caughtView){MENU.caughtView=false;$('mnu').classList.remove('caught');G.mode=MENU.ret||'battle';const f=MENU.onClose;MENU.onClose=null;if(f)f();return;}G.mode='field';updHud();}
// 捕まえた直後に、そのモンスターの詳細を見せる（とじるとバトルの続きへ）
function menuShowCaught(m,isNew){return new Promise(res=>{Object.assign(MENU,{detail:m,caughtView:true,caughtNew:!!isNew,ret:G.mode,onClose:res,open:true,direct:true,stack:[],sel:0,pick:null,page:'mon'});G.mode='menu';inp.keys.clear();inp.jx=inp.jz=0;$('mnu').classList.add('show','caught');render();});}
function menuGo(page,root){if(!root)MENU.stack.push({page:MENU.page,detail:MENU.detail});MENU.page=page;MENU.sel=0;render();}
function menuBack(){if($('mnuConf').style.display==='flex'){const c=$('mnuConf').querySelector('#cfN,[data-pk="-1"]');if(c)c.click();else $('mnuConf').style.display='none';return;}if(MENU.swapFrom!=null){MENU.swapFrom=null;render();return;}if(!MENU.stack.length){menuClose();return;}const s=MENU.stack.pop();MENU.page=s.page;MENU.detail=s.detail;MENU.sel=0;render();}
// Fold7を開いた画面：縦でも横でもほぼ正方形なので、どちらの向きでも同じ見た目にそろえる
function fold(){const w=innerWidth,h=innerHeight;return Math.min(w,h)>=700&&w/h>=0.8&&w/h<=1.25;}
function wide(){return fold()||(innerWidth>=760&&innerWidth/innerHeight>0.9);}
// 向きを変えたとき：2列かどうかが変わったら描き直す
addEventListener('resize',()=>{if(!MENU.open)return;const k=fold()+'/'+wide();if(k!==MENU._lay)render();});
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function tpH(t){return t&&TYPES[t]?'<span class="tp" style="background:'+TYPES[t][1]+'">'+TYPES[t][0]+'</span>':'';}
// アイコン（モデルから描いた画像）。見ただけのモンスターは影、見ていないものは「？」
function dotH(id,unk,sil){const c=unk?'#445':(TYPES[MON[id].t]||[0,'#888'])[1];if(unk)return '<span class="dot" style="background:'+c+'">？</span>';
  return '<span class="dot ico'+(sil?' sil':'')+'" style="background:radial-gradient(circle at 50% 35%,'+c+'cc,'+c+'66)"><img src="icons/mon/'+id+'.png" alt="" loading="lazy" onerror="this.remove()"><small>'+String(MON[id].dex).padStart(3,'0')+'</small></span>';}
// 詳細を開いたまま、前後のモンスターへ（手持ち・ボックス・図鑑）
function detailList(){if(MENU.page==='dexd')return DEX.filter(id=>G.dex.seen[id]);const d=MENU.detail;if(G.team.includes(d))return G.team;if(G.box&&G.box.includes(d)){const L=boxView().map(i=>G.box[i]);return L.includes(d)?L:G.box;}return [d];}
function detailNav(dir){if(MENU.caughtView)return;const L=detailList();if(L.length<2)return;sfx('sel');if(MENU.page==='dexd'){const i=L.indexOf(MENU.detail.id);MENU.detail={id:L[(i+dir+L.length)%L.length]};}else{const i=L.indexOf(MENU.detail);MENU.detail=L[(i+dir+L.length)%L.length];}render();}
function dnavH(){if(MENU.caughtView)return '<div class="note" style="text-align:center;border-color:#ffd447;background:rgba(255,212,71,.12)"><b style="font-size:17px">ゲット！</b>'+(MENU.caughtNew?'<br><span class="msub">ずかんに 登録しました</span>':'')+'</div>';const L=detailList();if(L.length<2||(MENU.page==='party'&&wide()))return '';const i=MENU.page==='dexd'?L.indexOf(MENU.detail.id):L.indexOf(MENU.detail);return '<div class="dnav"><button class="btn g" data-dn="-1" data-nav>◀ 前</button><span class="msub">'+(i+1)+' / '+L.length+'</span><button class="btn g" data-dn="1" data-nav>次 ▶</button></div>';}
function dnavBind(el){el.querySelectorAll('[data-dn]').forEach(b=>b.onclick=()=>detailNav(+b.dataset.dn));}
function hpCol(r){return r>0.5?'#4cd964':r>0.2?'#ffcc00':'#ff3b30';}
function confirmBox(html,yes,no){return new Promise(res=>{MENU.sel=0;$('mnuConfB').innerHTML=html+'<div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn g" id="cfN">'+(no||'やめる')+'</button><button class="btn" id="cfY">'+(yes||'はい')+'</button></div>';$('mnuConf').style.display='flex';
$('cfY').onclick=()=>{sfx('sel');$('mnuConf').style.display='none';res(true);};$('cfN').onclick=()=>{sfx('sel');$('mnuConf').style.display='none';res(false);};});}
// ---------- 画面の組み立て ----------
function render(){viewStop();$('mnu').classList.toggle('fold',fold());MENU._lay=fold()+'/'+wide();const T={ver:'バージョンアップ',home:'メニュー',party:'手持ち',mon:'ステータス',quest:'お願い帳',dex:'ずかん',dexd:'ずかん',bag:'バッグ',map:'マップ',report:'レポート',settings:'せってい',box:'ボックス',shop:'ショップ',recall:'わざを 思い出す'};
$('mnuT').textContent=MENU.page==='mon'&&MENU.detail?mName(MENU.detail):T[MENU.page]||'';if(MENU.page==='shop')$('mnuT').textContent=SHOPS[MENU.shop]?SHOPS[MENU.shop].n:'ショップ';$('mnuBk').style.visibility=(MENU.page==='home'||MENU.direct&&!MENU.stack.length)?'hidden':'visible';
const el=$('mnuB'),oL=el.querySelector('.split>.l'),keepL=oL&&MENU._rp===MENU.page?oL.scrollTop:0;const same=MENU._rk===rKey(),top0=same?el.scrollTop:0,oR=el.querySelector('.split>.r'),keepR=oR&&same?oR.scrollTop:0;MENU._rk=rKey();MENU._rp=MENU.page;el.scrollTop=0;({quest:pQuest,home:pHome,party:pParty,mon:pMon,dex:pDex,dexd:pDexD,bag:pBag,map:pMap,report:pReport,settings:pSettings,box:pBox,shop:pShop,ver:pVer,recall:pRecall})[MENU.page](el);const nL=el.querySelector('.split>.l');if(nL&&keepL)nL.scrollTop=keepL;const nR=el.querySelector('.split>.r');if(nR&&keepR)nR.scrollTop=keepR;if(top0)el.scrollTop=top0;navInit();}
function rKey(){const d=MENU.detail;return [MENU.page,d&&d.id,G.team.indexOf(d),MENU.boxPage,SET.boxS,MENU.bagTab,MENU.shopTab,MENU.dexFilter,MENU.dexType,wide()].join('/');}
function savedStr(t){const d=new Date(t),h=d.getHours()+':'+String(d.getMinutes()).padStart(2,'0');return d.toDateString()===new Date().toDateString()?h:(d.getMonth()+1)+'/'+d.getDate()+' '+h;}
function pHome(el){const d=dexCount();const it=[['party','🐾','手持ち',G.team.length+'体'+(G.box.length?'　ボックス '+G.box.length+'体':'')],['dex','📖','ずかん','捕まえた '+d.c+' ／ '+d.all],['bag','🎒','バッグ',(G.money).toLocaleString()+'円'],['map','🗺️','マップ',areaName()||'—'],['quest','📌','お願い帳',(()=>{const a=qActive().length;return a?'引き受け中 '+a+'件':'解決 '+qCount()+'件';})()],['report','📝','レポート',G.savedAt?'前回 '+savedStr(G.savedAt):'まだ書いていない'],['settings','⚙️','せってい','バトル ×'+SET.bspd+'　文字 '+({slow:'おそい',mid:'ふつう',fast:'はやい',max:'いっしゅん'}[SET.tspd]||'ふつう')],['ver','🔄','バージョンアップ',VER.latest&&VER.latest.v!==APP_VER.v?'新しい版があります！':'いまの版 '+APP_VER.v],['title','🏠','タイトルへ もどる','']];
el.innerHTML='<div class="tiles">'+it.map(x=>'<button class="tile'+(x[0]==='ver'&&VER.latest&&VER.latest.v!==APP_VER.v?' new':'')+'" data-nav data-go="'+x[0]+'"><span class="ic">'+x[1]+'</span><span class="t">'+x[2]+'</span><span class="s">'+esc(x[3])+'</span></button>').join('')+'</div><div class="row msub" style="justify-content:space-between;margin-top:14px"><span>プレイ時間 '+fmtTime(G.playTime)+'</span><span>'+esc(areaName())+'</span></div>';
el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{sfx('sel');if(b.dataset.go==='title')toTitle();else menuGo(b.dataset.go);});verCheck().then(()=>{if(MENU.open&&MENU.page==='home'&&VER.latest&&VER.latest.v!==APP_VER.v&&!el.querySelector('.tile.new'))render();});}
// 手持ち
// ---------- 長押しで並べ替え（手持ち・バッグ共通） ----------
// cards：並べ替える要素、done(from,to)：放した位置で呼ばれる。長押し0.35秒で持ち上がり、上下に動かして離す
function dragSort(cards,done){cards=[...cards];cards.forEach((c,i)=>{let tm=null,sx=0,sy=0,on=false,to=i,h=0,pid=null;
const tmv=e=>{if(on)e.preventDefault();};
const end=()=>{clearTimeout(tm);tm=null;if(!on)return;on=false;document.removeEventListener('touchmove',tmv);c.classList.remove('drag');cards.forEach(o=>{o.style.transform='';o.classList.remove('shift');});c.dataset.dragged='1';setTimeout(()=>{delete c.dataset.dragged;},50);if(to!==i){sfx('sel');done(i,to);}};
c.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;pid=e.pointerId;clearTimeout(tm);tm=setTimeout(()=>{on=true;to=i;h=c.getBoundingClientRect().height+parseFloat(getComputedStyle(c).marginBottom||0);c.classList.add('drag');cards.forEach(o=>o!==c&&o.classList.add('shift'));try{c.setPointerCapture(pid);}catch(_){}document.addEventListener('touchmove',tmv,{passive:false});if(navigator.vibrate)navigator.vibrate(15);sfx('sel');},350);});
c.addEventListener('pointermove',e=>{if(!on){if(tm&&Math.hypot(e.clientX-sx,e.clientY-sy)>8){clearTimeout(tm);tm=null;}return;}e.preventDefault();const dy=e.clientY-sy;c.style.transform='translateY('+dy+'px) scale(1.03)';
to=Math.max(0,Math.min(cards.length-1,i+Math.round(dy/h)));cards.forEach((o,j)=>{if(o===c)return;let s=0;if(i<to&&j>i&&j<=to)s=-h;else if(i>to&&j<i&&j>=to)s=h;o.style.transform=s?'translateY('+s+'px)':'';});});
['pointerup','pointercancel'].forEach(ev=>c.addEventListener(ev,end));c.addEventListener('contextmenu',e=>e.preventDefault());
c.addEventListener('click',e=>{if(c.dataset.dragged){e.stopImmediatePropagation();e.preventDefault();}},true);});}
function partyCard(m,i){const s=stat(m),r=Math.max(0,m.hp/s.hp),M0=MON[m.id];return '<button class="card'+(MENU.swapFrom===i?' pick':'')+(MENU.detail===m&&wide()?' cur':'')+'" data-nav data-i="'+i+'">'+dotH(m.id)+'<span class="cm"><span class="n"><span>'+esc(mName(m))+(m.hp<=0?' <span class="tp" style="background:#6b7280">ひんし</span>':m.st&&STATUS_NM[m.st]?' <span class="tp" style="background:'+STATUS_NM[m.st][1]+'">'+STATUS_NM[m.st][0]+'</span>':'')+'</span><span>Lv'+m.lv+'</span></span><span class="msub">'+tpH(M0.t)+tpH(M0.t2)+' HP '+Math.ceil(m.hp)+'/'+s.hp+'</span><span class="mbar"><i style="width:'+(r*100)+'%;background:'+hpCol(r)+'"></i></span></span></button>';}
function pParty(el){const list='<div class="msub" style="margin-bottom:8px">'+(MENU.swapFrom!=null?'入れ替える相手をタップ（もどるで取り消し）':'タップで詳しく見る・長押しで並べ替え')+'</div>'+G.team.map(partyCard).join('')+'<div class="row"><button class="btn g" id="pSw" data-nav>'+(MENU.swapFrom!=null?'並べ替えをやめる':'並べ替え')+'</button>'+(G.bag.pocketbox>0?'<button class="btn g" id="pBox" data-nav>ボックス（'+G.box.length+'）</button>':'')+'</div>';
if(wide()){if(!MENU.detail||!G.team.includes(MENU.detail))MENU.detail=G.team[0];el.innerHTML='<div class="split"><div class="l">'+list+'</div><div class="r" id="pR"></div></div>';monDetail($('pR'),MENU.detail);}else el.innerHTML=list;
el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;sfx('sel');if(MENU.swapFrom!=null){if(MENU.swapFrom!==i){const t=G.team[i];G.team[i]=G.team[MENU.swapFrom];G.team[MENU.swapFrom]=t;updHud();}MENU.swapFrom=null;render();return;}
MENU.detail=G.team[i];if(wide())render();else menuGo('mon');});
dragSort(el.querySelectorAll('[data-i]'),(a,b)=>{const t=G.team.splice(a,1)[0];G.team.splice(b,0,t);MENU.swapFrom=null;if(typeof updHud==='function')updHud();render();});
if($('pBox'))$('pBox').onclick=()=>{sfx('sel');MENU.pick=null;menuGo('box');};
$('pSw').onclick=()=>{sfx('sel');MENU.swapFrom=MENU.swapFrom==null?(wide()?G.team.indexOf(MENU.detail):0):null;if(MENU.swapFrom===-1)MENU.swapFrom=0;render();};}
function pMon(el){monDetail(el,MENU.detail);}
function monDetail(el,m){if(!m){el.innerHTML='';return;}const M0=MON[m.id],s=stat(m),lo=m.lv**3,hi=(m.lv+1)**3,er=m.lv>=100?1:Math.max(0,Math.min(1,(m.exp-lo)/(hi-lo)));
const sb=(k,v,c)=>'<span>'+k+'</span><b>'+v+'</b><span class="mbar" style="margin:0"><i style="width:'+Math.min(100,v/(m.lv*2.2+30)*100)+'%;background:'+c+'"></i></span>';
const canSort=G.team.includes(m)&&!MENU.caughtView&&m.moves.length>1;const ev=M0.evo&&MON[M0.evo.to]?'Lv'+M0.evo.lv+'で '+MON[M0.evo.to].n+' に進化':'これ以上進化しない';
el.innerHTML=dnavH()+'<canvas class="view" id="mView"></canvas><div class="row"><span style="font-size:18px;font-weight:bold">'+esc(mName(m))+'</span>'+(m.nick?'<span class="msub">'+esc(M0.n)+(m.ot?'・交換':'')+'</span>':'')+'<span>Lv'+m.lv+'</span>'+tpH(M0.t)+tpH(M0.t2)+'</div>'+
'<div class="stat">'+sb('HP',s.hp,'#4cd964')+sb('こうげき',s.atk,'#ff7b54')+sb('ぼうぎょ',s.def,'#ffd447')+sb('すばやさ',s.spd,'#5ac8fa')+'</div>'+
'<div class="msub" style="margin-top:8px">けいけんち　次のレベルまで '+(m.lv>=100?0:Math.max(0,Math.ceil(hi-m.exp)))+'</div><div class="mbar"><i style="width:'+(er*100)+'%;background:#5ac8fa"></i></div>'+
'<div class="msub" style="margin:6px 0 10px">'+esc(ev)+'</div><div class="row" style="justify-content:space-between;margin:0 0 6px"><b>わざ</b>'+(canSort?'<span class="msub">長押しで並べ替え</span>':'')+'</div>'+
m.moves.map(k=>{const v=MV[k];return v?'<button class="mv" data-nav data-mv="'+k+'"><div class="row" style="margin:0;justify-content:space-between"><span><b>'+esc(v.n)+'</b> '+tpH(v.t)+'</span><span class="msub">'+(v.p?'威力 '+v.p:'変化')+'</span></div><div class="msub mvd" style="margin-top:4px;text-align:left;line-height:1.5">'+esc(mvDesc(v))+(v.d?'<br>'+esc(v.d):'')+'</div></button>':'';}).join('')+
(dexDesc(M0.id)?'<div class="note" style="margin-top:8px">'+esc(dexDesc(M0.id))+'</div>':'')+
'<div class="row" style="margin-top:10px'+(MENU.caughtView?';display:none':'')+'"><button class="btn" id="mPot" data-nav>道具を使う</button>'+(G.team.indexOf(m)>0&&!MENU.caughtView?'<button class="btn g" id="mTop" data-nav>先頭にする</button>':'')+'</div>'+(MENU.caughtView?'<button class="btn" id="mCaughtOk" data-nav style="width:100%;margin-top:12px">とじる</button>':'');
el.querySelectorAll('[data-mv]').forEach(b=>b.onclick=()=>{const d=b.querySelector('.mvd');d.style.display=d.style.display==='none'?'block':'none';});
if(canSort)dragSort(el.querySelectorAll('[data-mv]'),(a,b)=>{const t=m.moves.splice(a,1)[0];m.moves.splice(b,0,t);m.lastMv=0;render();});
$('mPot').onclick=()=>{sfx('sel');const ks=ITEM_ORDER.filter(k=>(G.bag[k]||0)>0&&ITEMS[k].tab==='heal');const box=document.createElement('div');box.innerHTML=ks.length?ks.map(k=>{const why=canUseOn(k,m);return '<button class="card" data-nav data-k="'+k+'"'+(why?' disabled':'')+'><span class="cm"><span class="n"><span>'+ITEMS[k].n+'</span><span>×'+G.bag[k]+'</span></span><span class="msub">'+esc(why||ITEMS[k].d)+'</span></span></button>';}).join(''):'<div class="note">使える道具をもっていない。</div>';
$('mPot').parentNode.after(box);$('mPot').disabled=true;box.querySelectorAll('[data-k]').forEach(c=>c.onclick=async()=>{const candy=ITEMS[c.dataset.k].candy,before=candy?stat(m):null;const r=applyItem(c.dataset.k,m);if(r){sfx(candy?'lvl':'heal');if(candy)await showLevelUp(m,before,stat(m));toast(r,1600);updHud();render();$('mPot')?.click();menuHealFx(G.team.indexOf(m));setTimeout(menuLearnQ,600);setTimeout(()=>{const t=document.querySelector('#mnu .mtop, #mnu .card');if(t){t.classList.remove('mheal');void t.offsetWidth;t.classList.add('mheal');}},40);}});navInit();box.scrollIntoView({behavior:'smooth',block:'nearest'});};if($('mTop'))$('mTop').onclick=()=>{sfx('sel');G.team.splice(G.team.indexOf(m),1);G.team.unshift(m);toast(mName(m)+'を 先頭にしました',1200);updHud();render();};
dnavBind(el);if($('mCaughtOk'))$('mCaughtOk').onclick=()=>{sfx('sel');menuClose();};viewStart($('mView'),m.id,false);}
// 図鑑
// 検索らん：日本語の 変換中は 描き直さない（入力が とぎれるため）
function findBox(id,get,set){const q=$(id);if(!q)return;const find=()=>{const v=q.value.trim();if(v===get())return;set(v);const p=q.selectionStart;render();const n=$(id);n.focus();try{n.setSelectionRange(p,p);}catch(_){}};q.oninput=e=>{if(!e.isComposing)find();};q.addEventListener('compositionend',()=>setTimeout(find,0));q.onchange=find;}
function pDex(el){const d=dexCount();const ids=dexList().filter(id=>{const m=MON[id];if(MENU.dexFilter==='caught'&&!G.dex.caught[id])return false;if(MENU.dexFilter==='seen'&&!G.dex.seen[id])return false;if(MENU.dexType&&m.t!==MENU.dexType&&m.t2!==MENU.dexType)return false;
if(MENU.dexQ){const q=MENU.dexQ;if(!(G.dex.seen[id]&&m.n.includes(kana(q)))&&String(m.dex)!==q.replace(/^0+/,''))return false;}return true;});
const head='<div class="row" style="justify-content:space-between"><span>見つけた <b>'+d.s+'</b>　捕まえた <b>'+d.c+'</b>　／ '+d.all+'</span></div><div class="seg" style="margin-bottom:8px">'+[['all','ぜんぶ'],['seen','見つけた'],['caught','捕まえた']].map(x=>'<button data-nav data-f="'+x[0]+'" class="'+(MENU.dexFilter===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+'</div>'+
'<div class="row"><input id="dxQ" placeholder="名前・番号" value="'+esc(MENU.dexQ)+'" style="flex:1;min-width:8em"><select id="dxT"><option value="">全タイプ</option>'+TYPE_ORDER.map(t=>'<option value="'+t+'"'+(t===MENU.dexType?' selected':'')+'>'+TYPES[t][0]+'</option>').join('')+'</select></div>';
const W=wide();if(W&&!(MENU.detail&&MENU.detail.id&&G.dex.seen[MENU.detail.id])){const f=ids.find(id=>G.dex.seen[id]);MENU.detail=f?{id:f}:null;}const cur=W&&MENU.detail?MENU.detail.id:null;
const list=head+'<div class="grid">'+ids.map(id=>{const s=G.dex.seen[id],c=G.dex.caught[id];return '<button class="dx'+(c?' c':'')+(s?'':' u')+(id===cur?' cur':'')+'" data-nav data-id="'+id+'">'+dotH(id,!s,s&&!c)+'<span class="nm'+(s&&MON[id].n.length>6?' lg':'')+'">'+(s?esc(MON[id].n):'？？？')+'</span>'+(c?'<span class="msub">●</span>':'')+'</button>';}).join('')+'</div>'+(ids.length?'':'<div class="note">あてはまるモンスターがいません。</div>');
if(W){el.innerHTML='<div class="split"><div class="l">'+list+'</div><div class="r" id="dxR"></div></div>';if(cur)dexDetail($('dxR'),cur,false);else $('dxR').innerHTML='<div class="rhint">モンスターを タップすると<br>ここに くわしく出ます</div>';}else el.innerHTML=list;
el.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{MENU.dexFilter=b.dataset.f;render();});$('dxT').onchange=e=>{MENU.dexType=e.target.value;render();};
findBox('dxQ',()=>MENU.dexQ,v=>{MENU.dexQ=v;});
el.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{const id=b.dataset.id;if(!G.dex.seen[id]){toast('まだ見つけていないモンスターです',1300);return;}sfx('sel');MENU.detail={id};if(wide())render();else menuGo('dexd');});}
function habText(id){const h=MON[id].hab||{};const ks=Object.keys(h);return ks.length?ks.map(k=>G.visited[k]?k+'（Lv'+h[k][0]+(h[k][1]>h[k][0]?'〜'+h[k][1]:'')+'）':'？？？').join('、'):'わかっていない';}
function pDexD(el){dexDetail(el,MENU.detail.id,true);}
function dexDetail(el,id,nav){const M0=MON[id],c=G.dex.caught[id];
el.innerHTML=(nav?dnavH():'')+'<canvas class="view" id="dView"></canvas><div class="row"><span class="msub">No.'+String(M0.dex).padStart(3,'0')+'</span><span style="font-size:18px;font-weight:bold">'+esc(M0.n)+'</span>'+tpH(M0.t)+tpH(M0.t2)+'</div>'+
(c?'<div class="note">'+esc(dexDesc(M0.id)||'説明はまだない。')+'</div>':'<div class="note">捕まえると、くわしい説明がわかる。</div>')+'<div class="msub" style="margin-top:10px">すんでいる場所</div><div style="margin:4px 0 10px">'+esc(habText(id))+'</div>'+
(M0.evo&&MON[M0.evo.to]&&c?'<div class="msub">進化：Lv'+M0.evo.lv+'で '+(G.dex.seen[M0.evo.to]?esc(MON[M0.evo.to].n):'？？？')+'</div>':'');
if(nav)dnavBind(el);viewStart($('dView'),id,!c);}
// バッグ
function pBag(el){const keys=bagList(MENU.bagTab),W=wide();if(!keys.includes(MENU.bagSel))MENU.bagSel=null;
const list='<div class="row" style="justify-content:space-between"><span>おかね</span><b>'+G.money.toLocaleString()+' 円</b></div><div class="seg" style="margin-bottom:10px">'+BAG_TABS.map(t=>'<button data-nav data-t="'+t[0]+'" class="'+(MENU.bagTab===t[0]?'on':'')+'">'+t[1]+'</button>').join('')+'</div>'+
(keys.length?keys.map(k=>'<button class="card'+(W&&MENU.bagSel===k?' cur':'')+'" data-nav data-k="'+k+'"><span class="cm"><span class="n"><span>'+ITEMS[k].n+'</span><span>'+(ITEMS[k].key?'':'×'+G.bag[k])+'</span></span><span class="msub">'+esc(ITEMS[k].d)+'</span></span></button>').join(''):'<div class="note">このポケットには何も入っていない。</div>')+(W&&keys.length>1?'<div class="msub" style="margin-top:4px">長押しで並べ替え</div>':'');
// 2列（Fold7を開いたとき・横長）：左に道具、右に選んだ道具と使う相手
if(W)el.innerHTML='<div class="split"><div class="l">'+list+'</div><div class="r" id="bagUse"></div></div>';else el.innerHTML=list+'<div id="bagUse"></div>';
el.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{MENU.bagTab=b.dataset.t;MENU.bagSel=null;sfx('sel');render();});
if(keys.length>1)dragSort(el.querySelectorAll('[data-k]'),(a,b)=>{const ks=keys.slice(),t=ks.splice(a,1)[0];ks.splice(b,0,t);bagSetOrder(ks);render();});
const use=(k,reveal)=>{const it=ITEMS[k],u=$('bagUse');let h=W?'<div class="row" style="margin:0 0 4px;justify-content:space-between"><b style="font-size:18px">'+it.n+'</b><span>'+(it.key?'':'×'+(G.bag[k]||0))+'</span></div><div class="note" style="margin-bottom:10px">'+esc(it.d)+'</div>':'';
if(k==='pocketbox')h+='<button class="btn" id="bagBox" data-nav style="width:100%">ボックスを ひらく</button>';
else if(it.ball)h+='<div class="msub">バトル中に、野生のモンスターに 投げて使う。</div>';
else if(it.sellOnly)h+='<div class="note">お店で '+Math.floor(it.price/2).toLocaleString()+' 円で 売れる。</div>';
else if(it.key)h+='<div class="msub">大事なもの。</div>';
else h+='<div class="msub" style="margin:8px 0">'+it.n+'を だれに使う？</div>'+G.team.map((m,i)=>{const why=canUseOn(k,m);return partyCard(m,i).replace(' cur"','"').replace('<button class="card','<button'+(why?' disabled':'')+' class="card').replace('</span></button>',(why?'<span class="msub">（'+why+'）</span>':'')+'</span></button>');}).join('');
u.innerHTML=h;if($('bagBox'))$('bagBox').onclick=()=>{if(G.mapName==='twFloor'){toast('塔の 中では ひらけない');return;}sfx('sel');MENU.pick=null;menuGo('box');};
u.querySelectorAll('[data-i]').forEach(c=>c.onclick=async()=>{const i=+c.dataset.i,m=G.team[i],candy=ITEMS[k].candy,before=candy?stat(m):null,r=applyItem(k,m);if(r){sfx(candy?'lvl':'heal');if(candy)await showLevelUp(m,before,stat(m));toast(r,1600);updHud();const sc=$('mnuB'),top=sc.scrollTop;render();sc.scrollTop=top;menuHealFx(i);setTimeout(menuLearnQ,600);}});navInit();if(!W&&reveal)u.scrollIntoView({behavior:'smooth',block:'start'});};
el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,it=ITEMS[k];sfx('sel');
if(W){MENU.bagSel=k;el.querySelectorAll('[data-k]').forEach(c=>c.classList.toggle('cur',c===b));use(k,true);return;}
if(k==='pocketbox'){if(G.mapName==='twFloor'){toast('塔の 中では ひらけない');return;}MENU.pick=null;menuGo('box');return;}if(it.ball){toast('バトル中に投げて使います',1500);return;}if(it.key)return;MENU.bagSel=k;use(k,true);});
if(MENU.bagSel)use(MENU.bagSel,false);else if(W)$('bagUse').innerHTML='<div class="rhint">道具を タップすると<br>ここに くわしく出ます</div>';}

const BOX_PER=30;
function miniCard(m,where,i){const M0=MON[m.id],sel=MENU.pick&&MENU.pick.where===where&&MENU.pick.i===i;return '<button class="dx'+(sel?' c':'')+'" style="'+(sel?'background:rgba(255,212,71,.18)':'')+'" data-nav data-w="'+where+'" data-i="'+i+'">'+dotH(m.id)+'<span class="nm'+(mName(m).length>6?' lg':'')+'">'+esc(mName(m))+'</span><span class="msub">Lv'+m.lv+(m.hp<=0?' ひんし':'')+'</span></button>';}
// ボックスの 見え方：並べ替えと 検索（中の 順番は 変えない）。G.box の 番号の 並びを 返す
const BOX_SORT=[['got','捕まえた順'],['dex','図鑑順'],['lvd','レベルが 高い順'],['lvu','レベルが 低い順'],['type','タイプ順']];
const kana=q=>q.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96));
function boxView(){const q=MENU.boxQ||'',k=kana(q),s=SET.boxS||'got',B0=G.box,D=i=>MON[B0[i].id].dex,T=i=>TYPE_ORDER.indexOf(MON[B0[i].id].t);
const L=B0.map((_,i)=>i).filter(i=>!q||kana(mName(B0[i])).includes(k)||MON[B0[i].id].n.includes(k));
if(s!=='got')L.sort((a,b)=>(s==='dex'?D(a)-D(b):s==='type'?T(a)-T(b)||D(a)-D(b):s==='lvd'?B0[b].lv-B0[a].lv:B0[a].lv-B0[b].lv)||a-b);return L;}
function pBox(el){const W=wide(),V=boxView(),pages=Math.max(1,Math.ceil(V.length/BOX_PER));MENU.boxPage=Math.min(MENU.boxPage||0,pages-1);const pg=MENU.boxPage,list=V.slice(pg*BOX_PER,pg*BOX_PER+BOX_PER);const P=MENU.pick;
let act='',extra='';if(P){const m=P.where==='t'?G.team[P.i]:G.box[P.i];const M0=MON[m.id];const alive=G.team.filter(x=>x.hp>0&&x!==m).length;
act='<div class="note" style="'+(W?'':'position:sticky;bottom:0;margin-top:10px;')+'background:#1c2a52;border:1px solid #6f95dd"><div class="row" style="margin:0 0 6px"><b>'+esc(mName(m))+'</b>'+(m.nick?'<span class="msub">'+esc(M0.n)+'</span>':'')+' Lv'+m.lv+' '+tpH(M0.t)+tpH(M0.t2)+'</div><div class="row" style="margin:0">'+
(P.where==='t'?'<button class="btn" id="bxDep" data-nav'+(G.team.length<=1||alive<1?' disabled':'')+'>あずける</button>':'<button class="btn" id="bxTake" data-nav'+(G.team.length>=6?' disabled':'')+'>つれていく</button>'+(G.team.length>=6?'<button class="btn" id="bxSwap" data-nav>手持ちと入れかえ</button>':''))+
(MENU.atPC?'<button class="btn g" id="bxNick" data-nav>なまえを つける</button>':'')+'<button class="btn g" id="bxInfo" data-nav>くわしく</button><button class="btn g" id="bxCan" data-nav>やめる</button></div>'+(P.where==='t'&&alive<1?'<div class="msub" style="margin-top:6px">戦えるモンスターが手持ちにいなくなるので、あずけられない。</div>':'')+(MENU.swapMode?'<div class="msub" style="margin-top:6px">入れかえる手持ちのモンスターをタップ</div>':'')+'</div>';
if(W){const st=stat(m),r=Math.max(0,m.hp/st.hp);extra='<div class="msub" style="margin-top:10px">HP '+Math.ceil(m.hp)+' / '+st.hp+'</div><div class="mbar"><i style="width:'+(r*100)+'%;background:'+hpCol(r)+'"></i></div><div class="msub" style="margin:10px 0 6px">わざ</div>'+m.moves.map(k=>MV[k]?'<div class="mv" data-mvi="'+k+'" style="margin-bottom:4px;cursor:pointer"><b>'+esc(MV[k].n)+'</b> '+tpH(MV[k].t)+'<span class="msub" style="float:right">'+(MV[k].p?'威力 '+MV[k].p:'変化')+' ▾</span><div class="mvd" style="display:none">'+esc(mvDesc(MV[k]))+(MV[k].d?'<br>'+esc(MV[k].d):'')+'</div></div>':'').join('');}}
const L='<div class="row" style="justify-content:space-between"><b>手持ち '+G.team.length+'/6</b></div><div class="grid">'+G.team.map((m,i)=>miniCard(m,'t',i)).join('')+'</div>'+
'<div class="row" style="justify-content:space-between;margin-top:14px"><b>ボックス '+G.box.length+'体</b>'+(pages>1?'<span class="row" style="margin:0"><button class="btn g" id="bxPv" data-nav>◀</button><span>'+(pg+1)+' / '+pages+'</span><button class="btn g" id="bxNx" data-nav>▶</button></span>':'')+'</div>'+
(G.box.length?'<div class="row" style="margin:4px 0 8px"><input id="bxQ" placeholder="名前で さがす" value="'+esc(MENU.boxQ||'')+'" style="flex:1;min-width:7em"><select id="bxS" aria-label="並べ替え">'+BOX_SORT.map(x=>'<option value="'+x[0]+'"'+((SET.boxS||'got')===x[0]?' selected':'')+'>'+x[1]+'</option>').join('')+'</select></div>':'')+
(list.length?'<div class="grid">'+list.map(i=>miniCard(G.box[i],'b',i)).join('')+'</div>':G.box.length?'<div class="note">あてはまる モンスターが いません。</div>':'<div class="note">ボックスは からっぽ。手持ちが6体のときに捕まえたモンスターが、ここに送られる。</div>');
// 2列（Fold7を開いたとき・横長）：左に手持ちとボックス、右に選んだモンスターと操作
el.innerHTML=W?'<div class="split"><div class="l">'+L+'</div><div class="r">'+(act?act+extra:'<div class="rhint">モンスターを タップすると<br>ここで あずける・つれていく'+(MENU.atPC?'・なまえを つける':'')+'が できます</div>')+'</div></div>':L+act;
el.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const w=b.dataset.w,i=+b.dataset.i;sfx('sel');
if(MENU.swapMode&&P&&P.where==='b'&&w==='t'){const bm=G.box[P.i];G.box[P.i]=G.team[i];G.team[i]=bm;const out=G.box[P.i];[out,...(G.team.some(x=>x.hp>0)?[]:[bm])].forEach(x=>{x.hp=stat(x).hp;x.st=null;});MENU.swapMode=false;MENU.pick=null;toast(mName(bm)+'を 手持ちに入れた',1400);updHud();render();return;}
MENU.swapMode=false;MENU.pick=(P&&P.where===w&&P.i===i)?null:{where:w,i};render();});
if($('bxS'))$('bxS').onchange=e=>{SET.boxS=e.target.value;saveSettings();MENU.boxPage=0;MENU.pick=null;MENU.swapMode=false;sfx('sel');render();};
findBox('bxQ',()=>MENU.boxQ||'',v=>{MENU.boxQ=v;MENU.boxPage=0;MENU.pick=null;MENU.swapMode=false;});
if($('bxPv'))$('bxPv').onclick=()=>{MENU.boxPage=(pg-1+pages)%pages;MENU.pick=null;render();};if($('bxNx'))$('bxNx').onclick=()=>{MENU.boxPage=(pg+1)%pages;MENU.pick=null;render();};
if($('bxDep'))$('bxDep').onclick=()=>{const m=G.team.splice(P.i,1)[0];m.hp=stat(m).hp;m.st=null;G.box.push(m);MENU.pick=null;sfx('sel');toast(mName(m)+'を あずけた（元気になった）',1500);updHud();render();};
if($('bxTake'))$('bxTake').onclick=()=>{const m=G.box.splice(P.i,1)[0];G.team.push(m);MENU.pick=null;sfx('sel');toast(mName(m)+'を つれていく',1400);updHud();render();};
if($('bxSwap'))$('bxSwap').onclick=()=>{MENU.swapMode=true;render();};
if($('bxNick'))$('bxNick').onclick=()=>{sfx('sel');nickEdit(P.where==='t'?G.team[P.i]:G.box[P.i]);};
if($('bxInfo'))$('bxInfo').onclick=()=>{MENU.detail=P.where==='t'?G.team[P.i]:G.box[P.i];menuGo('mon');};
if($('bxCan'))$('bxCan').onclick=()=>{MENU.pick=null;MENU.swapMode=false;render();};}
function openBox(){menuOpenAt('box',{boxPage:0,boxQ:'',swapMode:false,atPC:true,pick:null});}
// ショップ
function shopItems(){return ITEM_ORDER.filter(k=>ITEMS[k].price>0&&!ITEMS[k].sellOnly&&(ITEMS[k].badge||0)<=badgeCount());}
function pShop(el){MENU.shopTab=MENU.shopTab||'buy';const buy=MENU.shopTab==='buy';const keys=buy?shopItems():ITEM_ORDER.filter(k=>(G.bag[k]||0)>0&&ITEMS[k].price>0);const P=MENU.pick;
const W=wide();const shL='<div class="row" style="justify-content:space-between"><span>おかね</span><b id="shMoney">'+G.money.toLocaleString()+' 円</b></div><div class="seg" style="margin-bottom:10px"><button data-nav data-st="buy" class="'+(buy?'on':'')+'">買う</button><button data-nav data-st="sell" class="'+(buy?'':'on')+'">売る</button></div>'+
(keys.length?keys.map(k=>{const pr=buy?ITEMS[k].price:Math.floor(ITEMS[k].price/2);return '<button class="card'+(P&&P.k===k?' cur':'')+'" data-nav data-k="'+k+'"><span class="cm"><span class="n"><span>'+ITEMS[k].n+'</span><span>'+pr.toLocaleString()+' 円</span></span><span class="msub">'+esc(ITEMS[k].d)+' <span style="white-space:nowrap">（もっている数 '+(G.bag[k]||0)+'）</span></span></span></button>';}).join(''):'<div class="note">'+(buy?'売っている物がない。':'売れる物をもっていない。')+'</div>');el.innerHTML=W?'<div class="split"><div class="l">'+shL+'</div><div class="r" id="shAct"><div class="rhint">'+(buy?'買う':'売る')+'物を タップすると<br>ここで 数を えらべます</div></div></div>':shL+'<div id="shAct" style="position:sticky;bottom:0"></div>';
el.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{MENU.shopTab=b.dataset.st;MENU.pick=null;sfx('sel');render();});
el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{MENU.pick={k:b.dataset.k,n:1};sfx('sel');render();});
if(P&&keys.includes(P.k)){const k=P.k,pr=buy?ITEMS[k].price:Math.floor(ITEMS[k].price/2),max=buy?Math.min(99-(G.bag[k]||0),Math.floor(G.money/pr)):G.bag[k];P.n=Math.max(max>0?1:0,Math.min(P.n,max));
$('shAct').innerHTML='<div class="note" style="'+(W?'':'margin-top:10px;box-shadow:0 -8px 20px rgba(8,12,28,.7);')+'background:#1c2a52;border:1px solid #6f95dd"><div class="row" style="margin:0 0 8px"><b>'+ITEMS[k].n+'</b></div><div class="row" style="margin:0;justify-content:space-between"><span class="row" style="margin:0"><button class="btn g" id="shM10" data-nav>-10</button><button class="btn g" id="shM" data-nav>−</button><b style="min-width:2.5em;text-align:center;font-size:18px">'+P.n+'</b><button class="btn g" id="shP" data-nav>＋</button><button class="btn g" id="shP10" data-nav>+10</button></span><b>'+(pr*P.n).toLocaleString()+' 円</b></div>'+
'<div class="row" style="margin:10px 0 0"><button class="btn" id="shGo" data-nav style="flex:1"'+(P.n<1?' disabled':'')+'>'+(buy?'買う':'売る')+'</button><button class="btn g" id="shCan" data-nav>やめる</button></div>'+(buy&&max<1?'<div class="msub" style="margin-top:6px">'+(G.money<pr?'おかねが たりない。':'これ以上もてない。')+'</div>':'')+'</div>';
const set=n=>{P.n=Math.max(1,Math.min(max,n));sfx('sel');render();};$('shM').onclick=()=>set(P.n-1);$('shP').onclick=()=>set(P.n+1);$('shM10').onclick=()=>set(P.n-10);$('shP10').onclick=()=>set(P.n===1?10:P.n+10);$('shCan').onclick=()=>{MENU.pick=null;render();};
$('shGo').onclick=()=>{if(P.n<1)return;if(buy){G.money-=pr*P.n;G.bag[k]=(G.bag[k]||0)+P.n;toast(ITEMS[k].n+'を '+P.n+'こ 買った！',1500);}else{G.money+=pr*P.n;G.bag[k]-=P.n;toast(ITEMS[k].n+'を '+P.n+'こ 売った！',1500);}sfx('ok');MENU.pick=null;updHud();render();};
{const c=el.querySelector('.card.cur'),a=$('shAct');if(!W&&c){const over=c.getBoundingClientRect().bottom-a.getBoundingClientRect().top+8;if(over>0)el.scrollTop+=over;}}}}
function openShop(id){menuOpenAt('shop',{shop:id||'town',shopTab:'buy',pick:null});}
// わざの たつじん（オオアミシティ）：忘れた技・覚えなかった技を 思い出す。進化する前に 覚えた技も ふくむ
const RECALL_FEE=5000;
function recallList(m){const ids=[],pre={};Object.values(MON).forEach(x=>{if(x.evo)pre[x.evo.to]=x.id;});let k=m.id,n=0;const L=[];while(k&&MON[k]&&n++<4){L.push(...MON[k].ls.filter(l=>l[0]<=m.lv));k=pre[k];}
L.sort((a,b)=>b[0]-a[0]).forEach(([,id])=>{if(MV[id]&&!m.moves.includes(id)&&!ids.includes(id))ids.push(id);});return ids;}
function openRecall(){menuOpenAt('recall',{pick:null,detail:null});}
function pRecall(el){const W=wide();if(W&&!G.team.includes(MENU.detail))MENU.detail=G.team[0];const m=G.team.includes(MENU.detail)?MENU.detail:null,fee=G.flags.wazaFree?RECALL_FEE:0;
const top='<div class="row" style="justify-content:space-between;margin:0 0 8px"><span>1回 <b>'+(fee?fee.toLocaleString()+' 円':'はじめは ただ')+'</b></span><span>おかね <b>'+G.money.toLocaleString()+' 円</b></span></div>';
const team=top+'<div class="msub" style="margin-bottom:8px">だれの 技を 思い出させる？</div>'+G.team.map(partyCard).join('');
const ids=m?recallList(m):[],moves=!m?'':(W?'':top)+'<div class="row" style="margin:0 0 8px"><b style="font-size:17px">'+esc(mName(m))+'</b><span>Lv'+m.lv+'</span>'+tpH(MON[m.id].t)+tpH(MON[m.id].t2)+'</div><div class="msub">いまの 技</div><div style="margin:2px 0 10px">'+m.moves.map(k=>'<span style="white-space:nowrap">'+esc(MV[k].n)+'</span>').join('・ ')+'</div><div class="msub" style="margin-bottom:6px">思い出せる 技</div>'+
(ids.length?ids.map(k=>{const v=MV[k];return '<button class="mv" data-nav data-rc="'+k+'"'+(G.money<fee?' disabled style="opacity:.5"':'')+'><div class="row" style="margin:0;justify-content:space-between"><span><b>'+esc(v.n)+'</b> '+tpH(v.t)+'</span><span class="msub">'+(v.p?'威力 '+v.p:'変化')+'</span></div><div class="msub" style="margin-top:4px;line-height:1.5">'+esc(v.d||mvDesc(v))+'</div></button>';}).join('')+(G.money<fee?'<div class="note">おかねが たりない。</div>':''):'<div class="note">思い出せる 技は ない。</div>');
el.innerHTML=W?'<div class="split"><div class="l">'+team+'</div><div class="r">'+moves+'</div></div>':m?moves:team;
el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{sfx('sel');const t=G.team[+b.dataset.i];if(W){MENU.detail=t;render();}else{MENU.stack.push({page:'recall',detail:null});MENU.detail=t;MENU.sel=0;render();}});
el.querySelectorAll('[data-rc]').forEach(b=>b.onclick=async()=>{sfx('sel');const id=b.dataset.rc,v=MV[id],info='<section class="learn-card">'+mvInfoH(id)+'</section>';let i=m.moves.length;
if(i>=4){i=await pickBox(info+'どの技を 忘れさせますか？',m.moves.map(k=>'<span>'+esc(MV[k].n)+'</span><span class="msub">'+(TYPES[MV[k].t]?TYPES[MV[k].t][0]:'')+(MV[k].p?'　威力 '+MV[k].p:'　変化')+'</span>'),'やめる');if(i<0)return;}
const old=m.moves[i];if(!(await confirmBox(old?'「'+esc(MV[old].n)+'」を 忘れて、「'+esc(v.n)+'」を 思い出しますか？':info+'この技を 思い出しますか？','思い出す')))return;
if(!MENU.open||G.money<fee||m.moves.includes(id))return;G.money-=fee;G.flags.wazaFree=1;m.moves[i]=id;m.lastMv=0;sfx('lvl');toast(mName(m)+'は '+v.n+'を 思い出した！',2000);updHud();render();});}
// マップ（前作のエリアを、訪れた場所とその隣だけ表示）
const WMAP=[['とよっちょむら',10,92,'t'],['1ばんどうろ',10,78,'r'],['ハナサキタウン',10,65,'t'],['まよいの もり',10,41,'c'],['3ばんどうろ',20,27,'r'],['セセラギシティ',34,27,'t'],['セセラギビーチ',33,13,'s'],['4ばんどうろ',50,27,'r'],['ミライポート',66,27,'t'],['ミライの おか',68,12,'s'],['5ばんどうろ',80,38,'r'],['5ばんどうろ（うみ）',89,51,'w'],['ユノハマシティ',89,66,'t'],['6ばんどうろ',83,77,'r'],['ひびきの どうくつ',73,82,'c'],['タカネシティ',50,75,'t'],['7ばんどうろ',39,68,'r'],['オオアミシティ',28,64,'t'],['8ばんどうろ',28,79,'r'],['ぼうそうむら',28,94,'t'],['とがった いわの やま',46,94,'c'],['カモガワシティ',92,22,'w'],['マウントフジ',92,7,'c'],['2ばんどうろ',10,53,'r'],['9ばんどうろ',47,38,'r'],['チャンピオンスタジアム',57,49,'t'],['10ばんどうろ',63,95,'r'],['11ばんどうろ',55,62,'r'],['セセラギおきの しま',14,13,'w'],['こうげんの かくれす',25,2,'w'],['とよっちょ にしの しま',46,2,'w']];
/* 地図の 名前に まとめる（「ひびきの どうくつ おく」→「ひびきの どうくつ」など） */
const WALIAS=[[/^(はざま|さかさの|水の底の|終わらない|無の)/,'マウントフジ'],[/^ブラックタワー/,'オオアミシティ'],[/^チャンピオンリーグ/,'チャンピオンスタジアム'],[/^こもれびの くぼみ/,'1ばんどうろ']];
function wmBase(a){if(!a)return a;for(const [r,n] of WALIAS)if(r.test(a))return n;if(WMAP.some(w=>w[0]===a))return a;const w=WMAP.filter(w=>a.startsWith(w[0])).sort((p,q)=>q[0].length-p[0].length)[0];return w?w[0]:a;}
const WLINK=[[0,1],[1,2],[2,23],[23,3],[3,4],[4,5],[5,6],[5,7],[7,8],[8,9],[8,10],[10,11],[11,12],[12,13],[13,14],[14,15],[15,16],[16,17],[17,18],[18,19],[19,20],[8,21],[21,22],[5,24],[24,25],[20,26],[26,25],[15,27],[27,25],[6,28],[6,29],[6,30]];
function pMap(el){const here=wmBase(areaName()),VB=new Set(Object.keys(G.visited||{}).filter(k=>G.visited[k]).map(wmBase)),vis=i=>VB.has(WMAP[i][0])||WMAP[i][0]===here,near=i=>vis(i)||WLINK.some(([a,b])=>(a===i&&vis(b))||(b===i&&vis(a)));
const C={t:'#ffd447',r:'#9fd6ff',c:'#8fe08a',s:'#d6a6ff',w:'#5ac8fa'};const sh=WMAP.map((w,i)=>i).filter(near);let x0=Math.min(...sh.map(i=>WMAP[i][1]))-14,x1=Math.max(...sh.map(i=>WMAP[i][1]))+14,y0=Math.min(...sh.map(i=>WMAP[i][2]))-13,y1=Math.max(...sh.map(i=>WMAP[i][2]))+13;
const sz=Math.max(46,x1-x0,y1-y0),cx=(x0+x1)/2,cy=(y0+y1)/2;const k=sz/100;let svg='<svg class="map" viewBox="'+(cx-sz/2)+' '+(cy-sz/2)+' '+sz+' '+sz+'" preserveAspectRatio="xMidYMid meet" style="aspect-ratio:1/1">';
WLINK.forEach(([a,b])=>{if(near(a)&&near(b)&&(vis(a)||vis(b))){const A=WMAP[a],Bq=WMAP[b];svg+='<line x1="'+A[1]+'" y1="'+A[2]+'" x2="'+Bq[1]+'" y2="'+Bq[2]+'" stroke="'+(vis(a)&&vis(b)?'#fff':'rgba(255,255,255,.35)')+'" stroke-width="'+1.2*k+'" stroke-dasharray="'+(vis(a)&&vis(b)?'0':2*k+' '+1.5*k)+'"/>';}});
/* 名前：道路は 丸の 中に 番号だけ。ほかは 右・左・下・上の うち、いちばん ほかと 重ならない 側に 置く */
const fs=3.3*k,VX=cx-sz/2,VY=cy-sz/2,BX0=[],OUT=[];sh.forEach(i=>{const w=WMAP[i],r=(w[3]==='t'?3:2.9)*k;BX0.push([w[1]-r,w[2]-r,w[1]+r,w[2]+r]);});
const SEG=WLINK.filter(([a,b])=>near(a)&&near(b)&&(vis(a)||vis(b))).map(([a,b])=>[WMAP[a][1],WMAP[a][2],WMAP[b][1],WMAP[b][2]]);
const ov=(p,q)=>Math.max(0,Math.min(p[2],q[2])-Math.max(p[0],q[0]))*Math.max(0,Math.min(p[3],q[3])-Math.max(p[1],q[1]));
sh.slice().sort((a,b)=>(WMAP[b][3]==='t')-(WMAP[a][3]==='t')).forEach(i=>{const w=WMAP[i],v=vis(i);if(w[3]==='r'||/^\d+ばん/.test(w[0]))return;const T=v?(/^(セセラギお|とよっちょ に|とがった )/.test(w[0])?w[0].replace(/^(セセラギ|とよっちょ|とがった) ?/,'$1|').split('|'):w[0].length>7&&w[0].includes(' ')?[w[0].slice(0,w[0].lastIndexOf(' ')),w[0].slice(w[0].lastIndexOf(' ')+1)]:w[0].length>8?[w[0].slice(0,6),w[0].slice(6)]:[w[0]]):['？'],W=Math.max(...T.map(t=>t.length))*fs,H=T.length*fs*1.12,X=w[1],Y=w[2],g=3.5*k;let best=null;
[[X+g,Y-H/2,'start'],[X-g-W,Y-H/2,'end'],[X-W/2,Y+g,'middle'],[X-W/2,Y-g-H,'middle']].forEach(([x,y,an],q)=>{const B=[x,y,x+W,y+H];let c=q*0.3*k*k;BX0.concat(OUT).forEach(o=>{c+=ov(B,o)*6;});SEG.forEach(([ax,ay,bx,by])=>{for(let t=0;t<=1;t+=0.05){const px=ax+(bx-ax)*t,py=ay+(by-ay)*t;if(px>x&&px<x+W&&py>y&&py<y+H)c+=0.8*k*k;}});c+=(Math.max(0,VX+k-x)+Math.max(0,x+W-VX-sz+k)+Math.max(0,VY+k-y)+Math.max(0,y+H-VY-sz+k))*60*k;if(!best||c<best.c)best={c,B,an,x,y};});
OUT.push(best.B);const tx=best.an==='start'?best.x:best.an==='end'?best.x+W:X;w.lb=T.map((t,j)=>'<text x="'+tx+'" y="'+(best.y+fs*(0.9+j*1.12))+'" font-size="'+fs+'" fill="#fff" text-anchor="'+best.an+'" style="paint-order:stroke" stroke="rgba(0,0,0,.6)" stroke-width="'+0.8*k+'">'+esc(t)+'</text>').join('');});
WMAP.forEach((w,i)=>{if(!near(i))return;const v=vis(i),cur=w[0]===here,no=(w[0].match(/^(\d+)ばん/)||[])[1];svg+='<g data-w="'+i+'">'+(cur?'<circle cx="'+w[1]+'" cy="'+w[2]+'" r="'+5*k+'" fill="none" stroke="#ff5a5a" stroke-width="'+k+'"><animate attributeName="r" values="'+3.5*k+';'+6*k+';'+3.5*k+'" dur="1.6s" repeatCount="indefinite"/></circle>':'')+
'<'+(w[3]==='t'?'rect x="'+(w[1]-2.6*k)+'" y="'+(w[2]-2.6*k)+'" width="'+5.2*k+'" height="'+5.2*k+'" rx="'+k+'"':'circle cx="'+w[1]+'" cy="'+w[2]+'" r="'+(no?2.7:2.2)*k+'"')+' fill="'+(v?C[w[3]]:'#55606e')+'" stroke="#fff" stroke-width="'+0.5*k+'"/>'+
(no?'<text x="'+w[1]+'" y="'+(w[2]+1.15*k)+'" font-size="'+3.1*k+'" font-weight="bold" fill="'+(v?'#10304a':'#fff')+'" text-anchor="middle">'+(v?no:'？')+'</text>':w.lb)+'</g>';});
svg+='</svg>';const mH='<div class="row"><span>いまいる場所：<b>'+esc(areaName()||here)+'</b></span></div>',mR='<div class="row msub">'+[['ffd447','■','町'],['9fd6ff','●','道路（番号）'],['8fe08a','●','森・どうくつ・山'],['5ac8fa','●','海'],['d6a6ff','●','寄り道']].map(x=>'<span style="white-space:nowrap"><span style="color:#'+x[0]+'">'+x[1]+'</span>'+x[2]+'</span>').join('')+'</div>'+(G.flags.sazanami?(f=>'<button class="btn" id="mapFly" data-nav style="width:100%;margin-top:10px"'+(f==='ok'?'':' disabled')+'>'+(/^fuji/.test(G.mapName)?'カモガワシティへ もどる':'マウントフジへ 飛ぶ')+'</button>'+(f==='ok'?'':'<div class="msub" style="margin-top:4px">'+f+'</div>'))(fjCanFly()):'')+'<div class="note" id="mapInfo">場所をタップすると説明が出る。</div>';el.innerHTML=wide()?'<div class="split"><div class="l" style="flex:1.25;display:flex">'+svg.replace('class="map"','class="map mapW"')+'</div><div class="r">'+mH+'<div class="note" id="mapInfo">場所をタップすると説明が出る。</div>'+mR.replace(/<div class="note" id="mapInfo">.*$/,'')+'</div></div>':mH+svg+mR;
{const fb=$('mapFly');if(fb)fb.onclick=()=>{sfx('sel');menuClose();fjFly();};}
el.querySelectorAll('[data-w]').forEach(g=>g.addEventListener('click',()=>{const w=WMAP[+g.dataset.w];$('mapInfo').innerHTML=vis(+g.dataset.w)?mapInfoH(w[0]):'まだ行ったことのない場所。';sfx('sel');}));}
const TOWN_GYM={'ハナサキタウン':['hanasaki','イワイ','rock'],'セセラギシティ':['seseragi','シズク','water'],'ミライポート':['mirai','サトリ','psychic'],'ユノハマシティ':['yunohama','ヒバナ','fire'],'タカネシティ':['takane','フウカ','flying'],'オオアミシティ':['oami','シラサト','elec','normal'],'ぼうそうむら':['bousou','マツナガ','dragon'],'カモガワシティ':['kamogawa','わかしお','water','dragon']};
const TOWN_FAC={'とよっちょむら':'じぶんの家（ママが 回復してくれる）','オオアミシティ':'かいふくセンター・どうぐや・わざの たつじんの 家','チャンピオンスタジアム':'かいふくセンター・どうぐや・リーグ 受付'};
function mapInfoH(a){const G0=TOWN_GYM[a],w=mapNote(a),sec=(t,h)=>'<div class="msub" style="margin-top:6px">'+t+'</div><div>'+h+'</div>',at=id=>wmBase(QUESTS[id].a)===a;let h='<b>'+esc(a)+'</b>';
if(TOWNS[a])h+=sec('施設',esc(TOWN_FAC[a]||'かいふくセンター・どうぐや'));
if(G0){const won=(G.flags.badges||{})[G0[0]];h+=sec('ジム','リーダー '+G0[1]+' '+G0.slice(2).map(tpH).join('')+(won?' <span style="color:#ffd447;white-space:nowrap">✓ バッジ 入手ずみ</span>':' <span class="msub" style="white-space:nowrap">まだ 勝っていない</span>'));}
if(w)h+=sec('野生の モンスター',esc(w));
const A=qActive().filter(at),R0=qRumor().filter(at);if(A.length||R0.length)h+=sec('お願いごと',A.map(id=>'📌 '+esc(QUESTS[id].t)+'<br><span class="msub">'+esc(qStepText(id))+'</span>').join('<br>')+(R0.length?(A.length?'<br>':'')+'困っている 人が いるようだ（'+R0.length+'人）':''));
return h;}
function mapNote(a){const tb=wildTable(a);const names=tb.filter(e=>G.dex.seen[e.id]).map(e=>mName(e));return (tb.length?(names.length?names.join('・'):'？？？')+(names.length<tb.length?' ほか':'')+'（Lv'+Math.min(...tb.map(e=>e.lo))+'〜'+Math.max(...tb.map(e=>e.hi))+'）':'');}
// ---------- バージョンアップ・タイトルへ ----------
const VER={latest:null,checked:0,err:false};
// 公開サイトの version.json を見て最新版を調べる（1分に1回まで）
async function verCheck(force){if(!force&&Date.now()-VER.checked<60000)return VER.latest;VER.checked=Date.now();try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;VER.latest=await r.json();VER.err=false;}catch(e){VER.err=true;}return VER.latest;}
function pVer(el){const L=VER.latest,newer=L&&L.v!==APP_VER.v;
el.innerHTML='<div class="note"><div class="row" style="justify-content:space-between;margin:0"><span>いまの版</span><b>'+esc(APP_VER.v)+'</b></div>'+(APP_VER.date?'<div class="msub" style="text-align:right">'+esc(APP_VER.date)+'</div>':'')+'</div>'+
'<div id="verSt" style="margin:12px 0">'+(VER.checking?'<div class="msub">最新版を 調べています……</div>':newer?'<div class="note" style="border:1px solid #ffd447;background:rgba(255,212,71,.12)"><b>新しい版が あります！</b><div class="row" style="justify-content:space-between;margin:6px 0 0"><span>最新版</span><b>'+esc(L.v)+'</b></div>'+(L.date?'<div class="msub" style="text-align:right">'+esc(L.date)+'</div>':'')+(L.msg?'<div class="msub" style="margin-top:6px">更新内容：'+esc(L.msg)+'</div>':'')+'</div>':L?'<div class="note">いまの版が 最新版です。</div>':VER.err?'<div class="note">最新版を 調べられませんでした。<br><span class="msub">インターネットに つながっているか 確かめてください。</span></div>':'')+'</div>'+
'<button class="btn" id="verGo" data-nav style="width:100%"'+(VER.checking?' disabled':'')+'>'+(newer?'最新版にする':'読みこみ直す')+'</button><button class="btn g" id="verRe" data-nav style="width:100%;margin-top:8px"'+(VER.checking?' disabled':'')+'>もう一度 調べる</button>'+
'<div class="msub" style="margin-top:12px">最新版にすると、タイトル画面から始まります。<br>レポートに書いていない進み具合は消えます。<br>（先にレポートを書くか選べます）</div>';
const chk=async()=>{VER.checking=true;render();await verCheck(true);VER.checking=false;if(MENU.open&&MENU.page==='ver')render();};
$('verRe').onclick=()=>{sfx('sel');chk();};$('verGo').onclick=async()=>{sfx('sel');if(!(await askReport(newer?'最新版にします。':'ゲームを 読みこみ直します。','更新')))return;verApply();};
if(!L&&!VER.err&&!VER.checking)chk();}
// レポートを書くか聞く（やめたら false）
async function askReport(head,verb){const c=await pickBox(head+'<br><span class="msub">レポートに書いていない進み具合は 消えます。</span>',['レポートを書いて '+verb,'書かずに '+verb]);if(c<0)return false;if(c===0&&!saveGame('manual'))return false;if(c===0){sfx('ok');toast('レポートに書きこみました！',1200);}return true;}
// 最新版にする：画面とプログラムの保存分を消して読みこみ直す（3Dモデルの保存分は残す）
async function verApply(){G.noSuspend=true;toast('最新版を 読みこんでいます……',4000);try{const ks=await caches.keys();for(const k of ks){const c=await caches.open(k);for(const q of await c.keys())if(!/\/models\//.test(q.url))await c.delete(q);}}catch(e){}
try{const rg=await navigator.serviceWorker.getRegistration();if(rg)await rg.update();}catch(e){}location.replace(location.pathname+'?u='+Date.now());}
async function toTitle(){if(!(await askReport('タイトル画面へ もどります。','もどる')))return;menuClose();G.noSuspend=true;await fade(1);location.replace(location.pathname);}
// レポート
function pReport(el){const d=dexCount(),cur=G.slot==null?0:G.slot,s=readSlot(cur);
el.innerHTML='<div class="note"><div class="row" style="justify-content:space-between;margin:0"><span>場所</span><b>'+esc(areaName())+'</b></div><div class="row" style="justify-content:space-between;margin:0"><span>プレイ時間</span><b>'+fmtTime(G.playTime)+'</b></div><div class="row" style="justify-content:space-between;margin:0"><span>ずかん</span><b>見つけた '+d.s+'／捕まえた '+d.c+'</b></div><div class="row" style="justify-content:space-between;margin:0"><span>おかね</span><b>'+G.money.toLocaleString()+' 円</b></div></div>'+
'<div class="row" style="justify-content:space-between;margin:12px 0 4px"><b>書きこむデータ：データ'+(cur+1)+'</b><button class="btn g" id="rpSl" data-nav style="min-height:36px;padding:6px 12px">変える</button></div>'+
'<div class="msub" style="margin-bottom:10px">'+(s?'前回：'+esc(slotInfo(s)):'まだ書いていない。')+'<br>町に入ったときにも、このデータに自動でレポートします。</div><button class="btn" id="rpW" data-nav style="width:100%">レポートを書く</button>';
$('rpW').onclick=async()=>{sfx('sel');if(s&&!(await confirmBox('データ'+(cur+1)+'に 上書きしますか？','上書きする')))return;G.slot=cur;if(saveGame('manual')){sfx('ok');toast('データ'+(cur+1)+'に 書きこみました！',1600);render();}};
$('rpSl').onclick=async()=>{sfx('sel');const sl=[0,1,2].map(readSlot);const c=await pickBox('<b>どのデータに 書きこみますか？</b>',sl.map((x,i)=>slotLine('データ'+(i+1)+(i===cur?'（いま）':''),x)));if(c<0)return;
if(c!==cur&&sl[c]&&!(await confirmBox('データ'+(c+1)+'の記録に 上書きして、これからは データ'+(c+1)+'で遊びますか？','上書きする')))return;G.slot=c;if(saveGame('manual')){sfx('ok');toast('データ'+(c+1)+'に 書きこみました！',1600);}render();};}
// 設定
function pSettings(el){el.innerHTML='<div class="msub">バトルの速さ</div><div class="seg" style="margin:6px 0 14px">'+[1,2,3].map(v=>'<button data-nav data-sp="'+v+'" class="'+(SET.bspd===v?'on':'')+'">×'+v+'</button>').join('')+'</div>'+
'<div class="msub">文字の速さ（会話）</div><div class="seg" style="margin:6px 0 14px">'+[['slow','おそい'],['mid','ふつう'],['fast','はやい'],['max','いっしゅん']].map(x=>'<button data-nav data-ts="'+x[0]+'" class="'+(SET.tspd===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+'</div>'+
'<div class="msub">画質</div><div class="seg" style="margin:6px 0 14px">'+[['auto','おまかせ'],['high','きれい'],['low','軽さ優先']].map(x=>'<button data-nav data-gfx="'+x[0]+'" class="'+(SET.gfx===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+'</div>'+
'<div class="msub">音</div><div class="row"><button class="btn g" id="stSnd" data-nav>BGM・効果音：'+(muted?'OFF':'ON')+'</button><button class="btn g" id="stMus" data-nav>♪ おんがく室</button></div>'+
'<div class="msub">BGMの 大きさ</div><div class="seg" style="margin:6px 0 14px">'+[['off','なし'],['low','小'],['mid','中'],['high','大']].map(x=>'<button data-nav data-bv="'+x[0]+'" class="'+(SET.bgmV===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+'</div>'+
'<div class="msub" style="margin-top:14px">引き継ぎコード（ほかの端末やブラウザへデータを移す）</div><div class="row"><button class="btn g" id="stEx" data-nav>コードを書き出す</button><button class="btn g" id="stIm" data-nav>コードを読み込む</button></div><div id="stCode"></div>'+
'<div class="msub" style="margin-top:14px">そうさ</div><div class="note">'+opHelpHTML('<br>')+'</div>'+
'<div class="row" style="margin-top:14px"><button class="btn w" id="stDel" data-nav>レポートを消す</button></div>';
el.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{SET.bspd=+b.dataset.sp;saveSettings();sfx('sel');render();});
el.querySelectorAll('[data-gfx]').forEach(b=>b.onclick=()=>{SET.gfx=b.dataset.gfx;saveSettings();lookQuality();sfx('sel');render();});
el.querySelectorAll('[data-ts]').forEach(b=>b.onclick=()=>{SET.tspd=b.dataset.ts;saveSettings();sfx('sel');render();});
el.querySelectorAll('[data-bv]').forEach(b=>b.onclick=()=>{SET.bgmV=b.dataset.bv;saveSettings();bgmVolSet();sfx('sel');render();});
$('stMus').onclick=()=>{sfx('sel');musicRoom();};
$('stSnd').onclick=()=>{$('mute').onclick();render();};
$('stEx').onclick=async()=>{sfx('sel');const c=exportCode();$('stCode').innerHTML='<textarea readonly id="stTa">'+esc(c)+'</textarea><div class="row"><button class="btn" id="stCp">コピー</button></div>';$('stCp').onclick=async()=>{try{await navigator.clipboard.writeText(c);toast('コピーしました',1200);}catch(e){$('stTa').select();document.execCommand('copy');toast('コピーしました',1200);}};};
$('stIm').onclick=()=>{sfx('sel');$('stCode').innerHTML='<textarea id="stTa" placeholder="ここにコードを貼りつけ"></textarea><div class="row"><button class="btn" id="stGo">読み込む</button></div>';$('stGo').onclick=async()=>{const s=importCode($('stTa').value);if(!s){toast('コードが正しくありません',1800);return;}
if(!(await confirmBox('データ'+((G.slot==null?0:G.slot)+1)+'を、このコードのデータに置きかえますか？<br><span class="msub">（'+esc(s.area||'')+'、'+fmtTime(s.playTime||0)+'）</span>','置きかえる')))return;if(G.slot==null)G.slot=0;try{localStorage.setItem(SLOT_KEY(G.slot),JSON.stringify(s));}catch(e){}clearSuspend();menuClose();await fade(1);await loadGame(s);showField(true);updHud();await fade(0);G.mode='field';toast('データを読み込みました',1600);};};
$('stDel').onclick=async()=>{sfx('sel');const sl=[0,1,2].map(readSlot);if(!sl.some(Boolean)){toast('消せるレポートが ありません',1400);return;}
const ids=[0,1,2].filter(i=>sl[i]);const c=await pickBox('<b>どのデータを 消しますか？</b>',ids.map(i=>slotLine('データ'+(i+1)+(i===G.slot?'（いま遊んでいるデータ）':''),sl[i])));if(c<0)return;const i=ids[c];
if(!(await confirmBox('データ'+(i+1)+'を 消しますか？<br>この操作は元に もどせません。','消す')))return;deleteSlot(i);toast('データ'+(i+1)+'を 消しました',1500);render();};}
// おんがく室：ゲームの 曲を ぜんぶ 聴ける。とじると もとの 曲に もどる
async function musicRoom(){const back=bgmName,ks=Object.keys(BGM_LIST),was=muted;if(muted)$('mute').onclick();
for(;;){const p=pickBox('<b>♪ おんがく室</b><br><span class="msub">'+(BGM_LIST[bgmName]?'いまの曲：'+BGM_LIST[bgmName].t:'曲を えらんでください')+'</span>',ks.map(k=>(k===bgmName?'▶ ':'')+BGM_LIST[k].t),'とじる'),i=ks.indexOf(bgmName),el=i>=0&&$('mnuConfB').querySelector('[data-pk="'+i+'"]');if(el)el.scrollIntoView({block:'center'});const c=await p;if(c<0)break;delete BGM.pos[ks[c]];if(bgmName===ks[c])bgm('');bgm(ks[c]);}
bgm(back);if(was&&!muted)$('mute').onclick();if(MENU.open)render();}
// 縦に並んだ選択肢（決めた番号、やめたら -1）
function pickBox(html,opts,cancel){return new Promise(res=>{MENU.sel=0;$('mnuConfB').innerHTML=html+'<div class="pk">'+opts.map((o,i)=>'<button class="btn" data-pk="'+i+'">'+o+'</button>').join('')+'<button class="btn g" data-pk="-1">'+(cancel||'やめる')+'</button></div>';$('mnuConf').style.display='flex';
$('mnuConfB').querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{sfx('sel');$('mnuConf').style.display='none';res(+b.dataset.pk);});});}
// フィールドでレベルが上がったときも、覚える技の情報を表示する。
let menuLearning=false;
async function menuLearnQ(){
  if(menuLearning||!G.learnQ?.length||!MENU.open)return;
  menuLearning=true;
  try{
    while(G.learnQ&&G.learnQ.length){
      const {m,id,learned}=G.learnQ[0];
      if(!MV[id]||(!learned&&m.moves.includes(id))){G.learnQ.shift();continue;}
      const nm=mName(m),nv=MV[id],info='<section class="learn-card">'+learnMoveInfo(id)+'</section>';
      if(learned||m.moves.length<4){
        if(!learned)m.moves.push(id);
        sfx('lvl');
        G.learnQ.shift();
        await pickBox(esc(nm)+'は '+esc(nv.n)+'を 覚えた！'+info,[],'とじる');
        continue;
      }
      const known=m.moves.map(k=>'<span>'+esc(MV[k].n)+'</span><span class="msub">'+(TYPES[MV[k].t]?TYPES[MV[k].t][0]:'')+(MV[k].p?'　威力 '+MV[k].p:'　変化')+'</span>');
      let c,old;
      while(true){
        c=await pickBox(info+'どの技を 忘れさせますか？',known,'覚えない');
        if(c<0)break;
        old=m.moves[c];
        if(await confirmBox('「'+esc(MV[old].n)+'」を 忘れますか？','忘れる','キャンセル'))break;
      }
      if(c<0){G.learnQ.shift();toast(nm+'は '+nv.n+'を 覚えずに 終わった。',1800);continue;}
      m.moves[c]=id;
      G.learnQ.shift();
      m.lastMv=0;
      sfx('lvl');
      toast(nm+'は '+MV[old].n+'を 忘れて、'+nv.n+'を 覚えた！',2400);
    }
  }finally{
    menuLearning=false;
    if(MENU.open){
      const keepItems=$('mPot')?.disabled;
      render();
      if(keepItems)$('mPot')?.click();
    }
  }
}
// ニックネーム（回復施設のパソコンで）
async function nickEdit(m){const M0=MON[m.id];const ok=await confirmBox('<b>'+esc(M0.n)+'</b>の なまえ<input id="nkIn" maxlength="6" placeholder="'+esc(M0.n)+'" value="'+esc(m.nick||'')+'"><div class="msub" style="margin-top:6px">6文字まで。からっぽにすると元の名前に もどる。</div>','決める');
const v=(($('nkIn')||{}).value||'').trim().slice(0,6);if(!ok)return;if(!v||v===M0.n){delete m.nick;toast(M0.n+'の なまえを 元に もどした',1500);}else{m.nick=v;toast(M0.n+'の なまえを 「'+v+'」に した',1500);}updHud();render();}
// ---------- 3Dの小窓（指で回せる） ----------
function viewStart(cv,id,sil){viewStop();if(!cv||typeof THREE==='undefined')return;let R2;try{R2=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});}catch(e){return;}
const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0x445566,0.9));const dl=new THREE.DirectionalLight(0xffffff,0.9);dl.position.set(2,4,3);sc.add(dl);const cam2=new THREE.PerspectiveCamera(30,1,0.05,50);
const V2={R:R2,sc,cam:cam2,cv,yaw:-0.5,vy:0,drag:null,raf:0,obj:null,t:0,alive:true,last:performance.now()};MENU.view=V2;
const size=()=>{const w=cv.clientWidth||300,h=cv.clientHeight||300;R2.setPixelRatio(Math.min(2,devicePixelRatio||1));R2.setSize(w,h,false);cam2.aspect=w/h;cam2.updateProjectionMatrix();};size();
loadModel(id).then(()=>{if(!V2.alive)return;const m=makeMon(id),g=new THREE.Group();g.add(m);
if(sil)m.traverse(o=>{if(o.isMesh)o.material=new THREE.MeshBasicMaterial({color:0x101526});});
const bb=new THREE.Box3().setFromObject(m),c=new THREE.Vector3(),s=new THREE.Vector3();bb.getCenter(c);bb.getSize(s);m.position.sub(c);const r=Math.max(s.x,s.y,s.z)||1;cam2.position.set(0,r*0.25,r*2.3);cam2.lookAt(0,0,0);V2.obj=g;V2.mon=m;sc.add(g);});
const pd=e=>{V2.drag={x:e.clientX,y0:V2.yaw};cv.setPointerCapture(e.pointerId);e.preventDefault();},pm=e=>{if(!V2.drag)return;const nv=V2.drag.y0+(e.clientX-V2.drag.x)*0.012;V2.vy=(nv-V2.yaw);V2.yaw=nv;},pu=()=>{V2.drag=null;};
cv.addEventListener('pointerdown',pd);cv.addEventListener('pointermove',pm);cv.addEventListener('pointerup',pu);cv.addEventListener('pointercancel',pu);
const tick=()=>{if(!V2.alive)return;const now=performance.now(),dt=Math.min(0.05,(now-V2.last)/1000);V2.last=now;V2.t+=dt;if(!V2.drag){V2.vy*=0.92;V2.yaw+=V2.vy+(Math.abs(V2.vy)<0.002?dt*0.35:0);}
if(V2.obj){V2.obj.rotation.y=V2.yaw;if(V2.mon)idleMon(V2.mon,V2.t,3);}if(cv.clientWidth&&Math.abs(cv.clientWidth-cv.width/R2.getPixelRatio())>2)size();R2.render(sc,cam2);V2.raf=requestAnimationFrame(tick);};tick();}
function viewStop(){const V2=MENU.view;if(!V2)return;V2.alive=false;cancelAnimationFrame(V2.raf);try{V2.R.dispose();V2.R.forceContextLoss&&V2.R.forceContextLoss();}catch(e){}MENU.view=null;}
// ---------- キーボード操作 ----------
function navEls(){const cf=$('mnuConf').style.display==='flex';return [...$(cf?'mnuConf':'mnu').querySelectorAll(cf?'button':'[data-nav]')].filter(e=>!e.disabled&&e.offsetParent);}
function navInit(){MENU.sel=Math.min(MENU.sel,Math.max(0,navEls().length-1));navPaint(false);}
function navPaint(scroll){const els=navEls();els.forEach((e,i)=>e.classList.toggle('msel',!!MENU.kb&&i===MENU.sel));if(scroll&&els[MENU.sel])els[MENU.sel].scrollIntoView({block:'nearest'});}
function menuKeyNav(k){const els=navEls();if(!els.length)return;MENU.kb=true;if(k==='ok'){els[MENU.sel]&&els[MENU.sel].click();return;}
const cur=els[MENU.sel].getBoundingClientRect();let best=-1,bd=1e9;els.forEach((e,i)=>{if(i===MENU.sel)return;const r=e.getBoundingClientRect(),dx=(r.left+r.width/2)-(cur.left+cur.width/2),dy=(r.top+r.height/2)-(cur.top+cur.height/2);
const ok=k==='u'?dy<-4:k==='d'?dy>4:k==='l'?dx<-4:dx>4;if(!ok)return;const d=(k==='u'||k==='d')?Math.abs(dy)+Math.abs(dx)*2:Math.abs(dx)+Math.abs(dy)*2;if(d<bd){bd=d;best=i;}});if(best>=0){MENU.sel=best;sfx('sel');}navPaint(true);}
addEventListener('keydown',e=>{if(levelUpAdvance){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&['KeyE','Enter','Space','Escape','KeyQ'].includes(e.code))levelUpAdvance();return;}if(!MENU.open){if((e.code==='KeyX'||e.code==='Escape')&&canMenu()){e.preventDefault();menuOpen();}return;}
if(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.stopImmediatePropagation();if(e.code==='Escape')document.activeElement.blur();return;}
const K={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'}[e.code];e.stopImmediatePropagation();e.preventDefault();if(e.repeat&&!K)return;
if(K&&(K==='l'||K==='r')&&(MENU.page==='mon'||MENU.page==='dexd')&&!wide()){detailNav(K==='l'?-1:1);return;}if(K)menuKeyNav(K);else if(e.code==='KeyE'||e.code==='Enter'||e.code==='Space')menuKeyNav('ok');else if(e.code==='KeyQ'||e.code==='Escape'||e.code==='Backspace')menuBack();else if(e.code==='KeyX')menuClose();},true);
menuUI();

// 詳細ページで左右にスワイプ → 前後のモンスター
(()=>{let sx=0,sy=0,ok=false;const B=()=>$('mnuB');document.addEventListener('touchstart',e=>{ok=false;if(!MENU.open||!(MENU.page==='mon'||MENU.page==='dexd'))return;if(!B()||!B().contains(e.target)||e.target.closest('canvas,input,select'))return;ok=true;sx=e.touches[0].clientX;sy=e.touches[0].clientY;},{passive:true});
document.addEventListener('touchend',e=>{if(!ok)return;ok=false;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.6)detailNav(dx<0?1:-1);},{passive:true});})();

document.addEventListener('click',e=>{const r=e.target.closest&&e.target.closest('#mnu [data-mvi]');if(!r)return;const d=r.querySelector('.mvd');if(!d)return;const on=d.style.display==='none';d.style.display=on?'block':'none';const s=r.querySelector('.msub');if(s)s.textContent=s.textContent.replace(/[▾▴]/,on?'▴':'▾');sfx('sel');});
