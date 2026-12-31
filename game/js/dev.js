// dev: 開発モード（手持ち編集・レベル変更・わざ確認・バトル呼び出しなど）
const DEV={open:false,tab:'team',noEnc:false,mvType:'',mvNew:false,mvQ:'',pick:null,foe:null,foeLv:10,prevMode:null,lastMv:null,dir:'p'};
const DEV_KEY='ksm3d_devteam';
function devEsc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function devTags(id){const m=MON[id];return tpTag(m.t)+tpTag(m.t2);}
function mvDesc(mv){const a=[];const pc=c=>c!=null&&c<1?' '+Math.round(c*100)+'%':'';const sg=v=>(v>0?'+':'')+v;
if(mv.p>0)a.push('威力 '+mv.p+(mv.hits?' ×'+mv.hits[0]+'〜'+mv.hits[1]+'回':''));else a.push('変化');
a.push('命中 '+(mv.sure?'必中':(mv.acc||100)));if(mv.pri)a.push('先制'+sg(mv.pri));if(mv.crit)a.push('急所に当たりやすい');if(mv.drain)a.push('与えたダメージの半分を回復');if(mv.recharge)a.push('次のターン動けない');
if(mv.status)a.push((STATUS_NM[mv.status]||[mv.status])[0]+pc(mv.chance));if(mv.conf)a.push('こんらん'+pc(mv.conf));if(mv.stat)a.push((mv.self?'自分':'相手')+'の'+STN[mv.stat]+sg(mv.st));
if(mv.stats)a.push((mv.self===false?'相手':'自分')+'の'+mv.stats.map(([k,v])=>STN[k]+sg(v)).join('・'));if(mv.hitStat)a.push('相手の'+STN[mv.hitStat.stat]+sg(mv.hitStat.st)+pc(mv.hitStat.chance));
if(mv.selfHit)a.push('自分の'+STN[mv.selfHit.stat]+sg(mv.selfHit.st));if(mv.flinch)a.push('ひるみ'+pc(mv.flinch));if(mv.heal)a.push('HPを'+Math.round(mv.heal*100)+'%回復');if(mv.cure)a.push('状態異常を治す');
if(mv.selfSleep)a.push('眠って全回復');if(mv.trap)a.push('数ターンしめつける');if(mv.seed)a.push('毎ターン体力を吸う');if(mv.stackP)a.push('使うたび威力+'+mv.stackP);return a.join(' / ');}
// ---- 保存（開発用の手持ちを次回も使う） ----
function devSave(){if(typeof dexSyncTeam==='function')dexSyncTeam();try{localStorage.setItem(DEV_KEY,JSON.stringify(G.team.map(m=>({id:m.id,lv:m.lv,moves:m.moves}))));}catch(e){}}
function devLoadTeam(){try{const a=JSON.parse(localStorage.getItem(DEV_KEY)||'null');if(!Array.isArray(a)||!a.length)return false;const t=a.filter(x=>MON[x.id]).map(x=>{const m=newMon(x.id,x.lv);if(Array.isArray(x.moves)&&x.moves.length)m.moves=x.moves.filter(k=>MV[k]).slice(0,4);return m;});if(!t.length)return false;G.team=t;return true;}catch(e){return false;}}
// ---- 手持ちの操作 ----
function devSetLv(m,lv){lv=Math.max(1,Math.min(100,lv|0));const b=stat(m).hp;m.lv=lv;m.exp=lv**3;const a=stat(m).hp;m.hp=Math.max(1,Math.min(a,m.hp+(a-b)));}
function devRelearn(m){m.moves=MON[m.id].ls.filter(([l])=>l<=m.lv).map(x=>x[1]).filter((k,i,ar)=>ar.lastIndexOf(k)===i).slice(-4);if(!m.moves.length)m.moves=[MON[m.id].ls[0]?MON[m.id].ls[0][1]:'butsukaru'];m.lastMv=0;}
function devPrevo(id){return Object.keys(MON).find(k=>MON[k].evo&&MON[k].evo.to===id);}
function devChange(m,id){const r=m.hp/Math.max(1,stat(m).hp);m.id=id;m.hp=Math.max(1,Math.round(stat(m).hp*r));}
// ---- 画面 ----
function devUI(){if($('dev'))return;document.head.insertAdjacentHTML('beforeend',`<style>
#devBtn{position:fixed;right:10px;top:48px;z-index:12;font:inherit;font-size:13px;color:#fff;background:rgba(150,40,40,.8);border:2px solid #fff;border-radius:10px;padding:4px 10px}
#dev{position:fixed;inset:0;z-index:60;background:rgba(10,14,30,.94);color:#fff;display:none;flex-direction:column;font-size:14px}
#dev .dh{display:flex;flex-wrap:wrap;gap:6px;padding:8px;align-items:center;border-bottom:1px solid #456}
#dev .dh b{margin-right:auto;font-size:15px}
#dev button,#dev select,#dev input{font:inherit;font-size:14px;color:#fff;background:#24304e;border:1px solid #7890c0;border-radius:8px;padding:6px 9px}
#dev button.on{background:#c05030;border-color:#fff}
#dev input{width:64px}#dev input.q{width:9em}
#dev .db{flex:1;overflow-y:auto;padding:8px 8px 40px}
#dev .card{background:#1a2440;border:1px solid #3a4a70;border-radius:10px;padding:8px;margin-bottom:8px}
#dev .row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0}
#dev .nm{font-size:16px;font-weight:bold}
#dev .mv{display:flex;justify-content:space-between;gap:6px;align-items:center;padding:7px 4px;border-bottom:1px solid #2a3858}
#dev .mv small,#dev .sub{color:#b8c4e0;font-size:12px}
#dev .mvs select{max-width:46%;font-size:13px}
#dev .tp{display:inline-block;font-size:11px;padding:1px 5px;border-radius:6px;margin-left:4px}
#devBar{position:fixed;left:8px;right:8px;top:86px;z-index:61;display:none;gap:6px;justify-content:center;flex-wrap:wrap}
#devBar button{font:inherit;font-size:14px;color:#fff;background:rgba(150,40,40,.85);border:2px solid #fff;border-radius:10px;padding:6px 12px}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<button id="devBtn">開発</button><div id="dev"><div class="dh"><b>開発モード</b><button data-t="team">手持ち</button><button data-t="trainers">トレーナー</button><button data-t="moves">わざ</button><button data-t="mons">ずかん</button><button data-t="scn">シナリオ</button><button data-t="etc">その他</button><button id="devX">✕</button></div><div class="db" id="devB"></div></div><div id="devBar"><button id="dbAgain">もう一度</button><button id="dbDir">向き：味方→相手</button><button id="dbBack">わざ一覧へ</button><button id="dbClose">閉じる</button></div>`);
const stop=e=>e.stopPropagation();['pointerdown','keydown','touchstart'].forEach(ev=>{$('dev').addEventListener(ev,stop);$('devBar').addEventListener(ev,stop);});
$('devBtn').addEventListener('pointerdown',stop);
$('devBtn').addEventListener('click',e=>{e.stopPropagation();devOpen(DEV.tab);});
$('devX').onclick=devClose;[...$('dev').querySelectorAll('[data-t]')].forEach(b=>b.onclick=()=>{DEV.pick=null;devRender(b.dataset.t);});
$('dbAgain').onclick=()=>DEV.lastMv&&devPreview(DEV.lastMv,false);$('dbBack').onclick=()=>{$('devBar').style.display='none';devOpen('moves');};$('dbClose').onclick=()=>{$('devBar').style.display='none';};
$('dbDir').onclick=()=>{DEV.dir=DEV.dir==='p'?'e':'p';$('dbDir').textContent='向き：'+(DEV.dir==='p'?'味方→相手':'相手→味方');};}
function devOpen(tab){
  if(DEV.busy||MENU.open||dlg.open)return;
  const battleCommand=G.mode==='battle'&&B.on&&B.pm&&B.em&&$('cmd').style.display==='grid';
  if(G.mode!=='field'&&!battleCommand)return;
  if(G.mode==='field'){DEV.prevMode='field';G.mode='dev';}
  DEV.open=true;
  $('devBar').style.display='none';
  $('dev').style.display='flex';
  devRender(tab||DEV.tab);
}
function devClose(){DEV.open=false;$('dev').style.display='none';if(DEV.prevMode&&G.mode==='dev')G.mode=DEV.prevMode;DEV.prevMode=null;updHud();devSave();}
function devRender(tab){DEV.tab=tab;[...$('dev').querySelectorAll('[data-t]')].forEach(b=>b.classList.toggle('on',b.dataset.t===tab));const el=$('devB');
if(DEV.pick)return devPicker(el);({team:devTeam,trainers:devTrainers,moves:devMoves,mons:devMons,scn:devScn,etc:devEtc})[tab](el);}
// トレーナータブ（手持ちとレベルを変えられる。変えた内容はこの端末に保存され、次回も使われる）
const DEV_TR_KEY='ksm3d_devtrainers';const TR_DEFAULT={};
function devTrInit(){if(typeof TRAINERS==='undefined')return;for(const id in TRAINERS)TR_DEFAULT[id]=TRAINERS[id].team.map(x=>x.slice());try{const o=JSON.parse(localStorage.getItem(DEV_TR_KEY)||'{}');for(const id in o)if(TRAINERS[id]&&Array.isArray(o[id])&&o[id].length)TRAINERS[id].team=o[id].filter(x=>MON[x[0]]).map(x=>[x[0],Math.max(1,Math.min(100,x[1]|0))]);}catch(e){}}
function devTrSave(){const o={};for(const id in TRAINERS)if(JSON.stringify(TRAINERS[id].team)!==JSON.stringify(TR_DEFAULT[id]))o[id]=TRAINERS[id].team;try{localStorage.setItem(DEV_TR_KEY,JSON.stringify(o));}catch(e){}
  if(G.map)G.map.npcs.forEach(n=>{if(n.trainer&&TRAINERS[n.trainer.id])n.trainer.team=TRAINERS[n.trainer.id].team;});}
function devTrainers(el){let h='<div class="card sub">モンスター名を押すと変更、Lvは直接入力。変えた内容はこの端末に保存されます。「戦う」はその場ですぐ対戦。</div>';
  for(const id in TRAINERS){const T=TRAINERS[id],done=trainerDone(id),ch=JSON.stringify(T.team)!==JSON.stringify(TR_DEFAULT[id]);
    h+='<div class="card"><div class="row"><span class="nm">'+devEsc(T.cls+' '+T.name)+'</span><span class="sub">'+id+(done?'　倒した':'')+(ch?'　変更あり':'')+'</span></div>'+
    T.team.map(([m,lv],j)=>'<div class="row"><button data-a="trmon" data-id="'+id+'" data-j="'+j+'">'+devEsc(MON[m]?MON[m].n:m)+'</button>'+(MON[m]?devTags(m):'')+' Lv <input type="number" min="1" max="100" value="'+lv+'" data-a="trlv" data-id="'+id+'" data-j="'+j+'"><button data-a="trdel" data-id="'+id+'" data-j="'+j+'"'+(T.team.length<2?' disabled':'')+'>外す</button></div>').join('')+
    '<div class="row">'+(T.team.length<6?'<button data-a="tradd" data-id="'+id+'">＋追加</button>':'')+'<button data-a="trfight" data-id="'+id+'">戦う</button>'+(done?'<button data-a="trreset" data-id="'+id+'">倒した記録を消す</button>':'')+(ch?'<button data-a="trdef" data-id="'+id+'">元に戻す</button>':'')+'</div></div>';}
  el.innerHTML=h;
  el.onchange=e=>{const t=e.target;if(t.dataset.a==='trlv'){TRAINERS[t.dataset.id].team[+t.dataset.j][1]=Math.max(1,Math.min(100,+t.value|0));devTrSave();devRender('trainers');}};
  el.onclick=async e=>{const b=e.target.closest('[data-a]');if(!b||b.tagName==='INPUT')return;const id=b.dataset.id,T=TRAINERS[id],j=+b.dataset.j;sfx('sel');
    if(b.dataset.a==='trmon')DEV.pick={title:T.name+'の '+(j+1)+'番目',cb:m=>{T.team[j][0]=m;devTrSave();}};
    else if(b.dataset.a==='tradd')DEV.pick={title:T.name+'に追加',cb:m=>{T.team.push([m,T.team[T.team.length-1][1]]);devTrSave();}};
    else if(b.dataset.a==='trdel'){T.team.splice(j,1);devTrSave();}
    else if(b.dataset.a==='trdef'){T.team=TR_DEFAULT[id].map(x=>x.slice());devTrSave();}
    else if(b.dataset.a==='trreset'){if(G.flags.trainers)delete G.flags.trainers[id];}
    else if(b.dataset.a==='trfight'){if(B.on||(G.mode!=='field'&&DEV.prevMode!=='field')){toast('フィールドにいるときに使えます');return;}devClose();const team=T.team.map(([m,lv])=>newMon(m,lv));const who=T.cls+'の '+T.name;G.mode='trans';
      await say(T.pre,who);const res=await startBattle(team[0],false,{id,who,cls:T.cls,name:T.name,team,i:0,win:T.win,prize:Math.max(...T.team.map(x=>x[1]))*T.rate});if(res==='win'&&T.onWin){G.mode='trans';await T.onWin();G.mode='field';}return;}
    devRender('trainers');};}
// 手持ちタブ
function devTeam(el){const inB=B.on;let h=inB?'<div class="card sub">バトル中は手持ちを変えられません（バトルが終わってから編集してください）。わざ確認は使えます。</div>':'';
G.team.forEach((m,i)=>{const M0=MON[m.id],s=stat(m),pv=devPrevo(m.id);const lsIds=[...new Set(M0.ls.map(x=>x[1]))];
const opt=sel=>'<option value="">（なし）</option><optgroup label="覚える技">'+lsIds.map(k=>'<option value="'+k+'"'+(k===sel?' selected':'')+'>'+devEsc(MV[k].n)+'</option>').join('')+'</optgroup>'+TYPE_ORDER.map(t=>'<optgroup label="'+TYPES[t][0]+'">'+Object.keys(MV).filter(k=>MV[k].t===t&&!lsIds.includes(k)).map(k=>'<option value="'+k+'"'+(k===sel?' selected':'')+'>'+devEsc(MV[k].n)+'</option>').join('')+'</optgroup>').join('');
h+='<div class="card"><div class="row"><span class="nm">'+(i+1)+'. '+devEsc(M0.n)+'</span>'+devTags(m.id)+'<span class="sub">No.'+String(M0.dex).padStart(3,'0')+'　HP '+Math.ceil(m.hp)+'/'+s.hp+'　攻'+s.atk+' 防'+s.def+' 速'+s.spd+'</span></div>'+
'<div class="row">Lv <button data-a="lv" data-i="'+i+'" data-v="-10">-10</button><button data-a="lv" data-i="'+i+'" data-v="-1">-1</button><input type="number" min="1" max="100" value="'+m.lv+'" data-a="lvset" data-i="'+i+'"><button data-a="lv" data-i="'+i+'" data-v="1">+1</button><button data-a="lv" data-i="'+i+'" data-v="10">+10</button></div>'+
'<div class="row mvs">'+[0,1,2,3].map(j=>'<select data-a="mv" data-i="'+i+'" data-j="'+j+'"'+(inB?' disabled':'')+'>'+opt(m.moves[j]||'')+'</select>').join('')+'</div>'+
'<div class="row"><button data-a="relearn" data-i="'+i+'">技をレベルに合わせる</button>'+(M0.evo?'<button data-a="evo" data-i="'+i+'">進化（'+devEsc(MON[M0.evo.to].n)+'）</button>':'')+(pv?'<button data-a="prevo" data-i="'+i+'">進化前（'+devEsc(MON[pv].n)+'）</button>':'')+'<button data-a="swap" data-i="'+i+'">入れ替え</button>'+(i>0?'<button data-a="up" data-i="'+i+'">↑先頭へ</button>':'')+'<button data-a="del" data-i="'+i+'">外す</button></div></div>';});
if(G.team.length<6)h+='<button data-a="add" style="width:100%;padding:10px">＋ 手持ちに追加</button>';
h+='<div class="row" style="margin-top:8px"><button data-a="heal">全員回復</button><button data-a="starters">御三家に戻す</button><button data-a="clearsave">保存を消す</button></div><div class="sub">編集した手持ちは自動で保存され、次に開いたときも使われます。</div>';
el.innerHTML=h;if(inB){[...el.querySelectorAll('button,input')].forEach(b=>b.disabled=true);return;}
el.onclick=e=>{const b=e.target.closest('button');if(!b||!b.dataset.a)return;const i=+b.dataset.i,m=G.team[i],a=b.dataset.a;
if(a==='lv')devSetLv(m,m.lv+(+b.dataset.v));else if(a==='relearn')devRelearn(m);else if(a==='evo')devChange(m,MON[m.id].evo.to);else if(a==='prevo')devChange(m,devPrevo(m.id));
else if(a==='up'){G.team.splice(i,1);G.team.unshift(m);}else if(a==='del'){if(G.team.length<=1){toast('手持ちは最低1体必要です');return;}G.team.splice(i,1);}
else if(a==='swap'||a==='add'){DEV.pick={title:a==='add'?'追加するモンスター':'入れ替えるモンスター',cb:id=>{if(a==='add'){const n=newMon(id,G.team.length?G.team[0].lv:5);G.team.push(n);}else{const lv=m.lv;G.team[i]=newMon(id,lv);}}};devRender('team');return;}
else if(a==='heal')G.team.forEach(x=>{x.hp=stat(x).hp;x.st=null;});else if(a==='starters'){G.team=['hinokon','mizutama','happaru'].map(id=>newMon(id,5));}
else if(a==='clearsave'){try{localStorage.removeItem(DEV_KEY);}catch(e){}toast('保存した手持ちを消しました');}
devSave();updHud();devRender('team');};
el.onchange=e=>{const t=e.target,i=+t.dataset.i,m=G.team[i];if(!m)return;if(t.dataset.a==='lvset')devSetLv(m,+t.value);
else if(t.dataset.a==='mv'){const j=+t.dataset.j,k=t.value;const mv=m.moves.slice();if(k){const dup=mv.indexOf(k);if(dup>=0&&dup!==j)mv.splice(dup,1);mv[j<mv.length?j:mv.length]=k;}else mv.splice(j,1);m.moves=mv.filter(Boolean).slice(0,4);if(!m.moves.length)m.moves=['butsukaru'];m.lastMv=0;}
devSave();updHud();devRender('team');};}
// モンスター選択
function devPicker(el){const P=DEV.pick;P.q=P.q||'';P.t=P.t||'';
const list=DEX.filter(id=>{const m=MON[id];if(P.t&&m.t!==P.t&&m.t2!==P.t)return false;if(P.q){const q=P.q;return m.n.includes(q)||String(m.dex)===q.replace(/^0+/,'')||m.id.includes(q);}return true;});
el.innerHTML='<div class="row"><b>'+devEsc(P.title)+'</b><button data-a="cancel">やめる</button></div><div class="row"><input class="q" placeholder="名前・番号" value="'+devEsc(P.q)+'" id="dpQ"><select id="dpT"><option value="">全タイプ</option>'+TYPE_ORDER.map(t=>'<option value="'+t+'"'+(t===P.t?' selected':'')+'>'+TYPES[t][0]+'</option>').join('')+'</select><span class="sub">'+list.length+'体</span></div>'+
list.map(id=>{const m=MON[id];return '<div class="mv" data-id="'+id+'"><span>No.'+String(m.dex).padStart(3,'0')+' '+devEsc(m.n)+devTags(id)+(m.model?'':'<small> モデルなし</small>')+'</span><small>'+(m.evo?'Lv'+m.evo.lv+'→'+devEsc(MON[m.evo.to].n):'')+'　合計'+m.b.reduce((a,b)=>a+b,0)+'</small></div>';}).join('');
$('dpQ').oninput=e=>{P.q=e.target.value.trim();const pos=e.target.selectionStart;devRender(DEV.tab);const q=$('dpQ');if(q){q.focus();try{q.setSelectionRange(pos,pos);}catch(_){}}};$('dpT').onchange=e=>{P.t=e.target.value;devRender(DEV.tab);};
el.onchange=null;el.onclick=e=>{if(e.target.closest('[data-a="cancel"]')){DEV.pick=null;devRender(DEV.tab);return;}const r=e.target.closest('[data-id]');if(!r)return;DEV.pick=null;P.cb(r.dataset.id);devSave();updHud();devRender(DEV.tab);};}
// わざタブ
function devMoves(el){const ids=Object.keys(MV).filter(k=>{const v=MV[k];if(DEV.mvType&&v.t!==DEV.mvType)return false;if(DEV.mvNew&&!v.new)return false;if(DEV.mvQ&&!v.n.includes(DEV.mvQ))return false;return true;}).sort((a,b)=>TYPE_ORDER.indexOf(MV[a].t)-TYPE_ORDER.indexOf(MV[b].t)||(MV[a].p-MV[b].p));
const who=B.on?MON[B.p.id].n:(G.team[0]?MON[G.team[0].id].n:'');
el.innerHTML='<div class="row"><input class="q" placeholder="技の名前" value="'+devEsc(DEV.mvQ)+'" id="dmQ"><select id="dmT"><option value="">全タイプ</option>'+TYPE_ORDER.map(t=>'<option value="'+t+'"'+(t===DEV.mvType?' selected':'')+'>'+TYPES[t][0]+'</option>').join('')+'</select><button id="dmN" class="'+(DEV.mvNew?'on':'')+'">新技だけ</button><span class="sub">'+ids.length+'種</span></div>'+
'<div class="sub">「見る」＝演出だけ再生、「使う」＝'+devEsc(who)+'が実際に使う（ダメージ・効果あり）。バトル外ならテスト相手を呼んで再生します。</div>'+
ids.map(k=>{const v=MV[k];return '<div class="mv"><span><b>'+devEsc(v.n)+'</b>'+tpTag(v.t)+(v.new?'<small> 新</small>':'')+'<br><small>'+devEsc(mvDesc(v))+(v.d?'<br>'+devEsc(v.d):'')+'</small></span><span style="white-space:nowrap"><button data-k="'+k+'" data-a="see">見る</button> <button data-k="'+k+'" data-a="use">使う</button></span></div>';}).join('');
$('dmQ').oninput=e=>{DEV.mvQ=e.target.value.trim();const pos=e.target.selectionStart;devRender('moves');const q=$('dmQ');if(q){q.focus();try{q.setSelectionRange(pos,pos);}catch(_){}}};$('dmT').onchange=e=>{DEV.mvType=e.target.value;devRender('moves');};$('dmN').onclick=()=>{DEV.mvNew=!DEV.mvNew;devRender('moves');};
el.onchange=null;el.onclick=e=>{const b=e.target.closest('button[data-k]');if(!b)return;devPreview(b.dataset.k,b.dataset.a==='use');};}
// わざの再生：バトル外ならテスト相手を呼ぶ
async function devEnsureBattle(){if(B.on&&B.pm&&B.em)return true;if(G.mode!=='dev'&&G.mode!=='field')return false;
if(!G.team.length){toast('先にモンスターを受け取ってください');return false;}
const foe=DEV.foe||'koroishi',lv=G.team[0]?G.team[0].lv:10;$('dev').style.display='none';DEV.open=false;G.mode='field';DEV.prevMode=null;startBattle(newMon(foe,lv),false);
for(let i=0;i<200;i++){await wait(100);if(B.on&&B.pm&&B.em&&$('cmd').style.display!=='none'&&B.intro<=0.01)return true;}return false;}
async function devPreview(k,use){DEV.lastMv=k;if(DEV.busy)return;DEV.busy=true;try{$('dev').style.display='none';DEV.open=false;if(DEV.prevMode&&G.mode==='dev'){G.mode=DEV.prevMode;DEV.prevMode=null;}
if(!await devEnsureBattle()){toast('いまは再生できません');return;}$('devBar').style.display='flex';const sd=DEV.dir;
if(use){const keep=$('bmT').textContent;await useMove(sd,k);B.ps.acted=B.es.acted=false;B.ps.recharge=B.es.recharge=false;B.ps.flinch=B.es.flinch=false;
for(const s of ['p','e']){const m=s==='p'?B.p:B.e,mm=s==='p'?B.pm:B.em;if(m.hp<=0){m.hp=stat(m).hp;mm.visible=true;mm.scale.setScalar(1);mm.position.copy(s==='p'?PPOS:EPOS);}}updB();$('bmT').textContent=keep;}
else{const aM=sd==='p'?B.pm:B.em,dM=sd==='p'?B.em:B.pm;await bmsg('（演出）'+MV[k].n,500);B.curMv=MV[k];await fxPlay(fxOf(MV[k]),aM,dM,MV[k].col||typeColInt(MV[k].t));}}finally{DEV.busy=false;}}
// ずかんタブ（モデルとステータスを一覧で確認）
function devMons(el){if(!DEV.monPick)DEV.monPick={title:'ずかん（タップで相手にしてバトル）',q:'',t:'',cb:id=>{DEV.foe=id;devBattle(id);}};DEV.pick=DEV.monPick;devPicker(el);const orig=el.onclick;el.onclick=e=>{if(e.target.closest('[data-a="cancel"]')){DEV.pick=null;devRender('team');return;}orig(e);DEV.pick=null;};}
async function devBattle(id){if(B.on){toast('バトル中は呼べません');return;}if(!G.team.length){toast('先にモンスターを受け取ってください');return;}const lv=Math.max(1,Math.min(100,DEV.foeLv|0));devClose();await wait(50);startBattle(newMon(id,lv),false);}
// シナリオタブ：物語の好きな場面から始め直す（フラグ・手持ち・場所をその場面に合わせる）。ワープ中は記録しない（今のデータを上書きしないように）
// 場面の一覧（DEV_SCN）は js/scenes.js（ストーリー管理ツールと共通）
function devEvo(id,lv){let k=0;while(MON[id]&&MON[id].evo&&MON[id].evo.lv&&lv>=MON[id].evo.lv&&MON[MON[id].evo.to]&&k++<3)id=MON[id].evo.to;return id;}
function devScn(el){const st=DEV.scnStarter||G.flags.starter||'hinokon';
el.innerHTML='<div class="card"><div class="row"><b>シナリオワープ</b></div><div class="row">相棒：'+['hinokon','mizutama','happaru'].map(id=>'<button data-s="'+id+'" class="'+(st===id?'on':'')+'">'+devEsc(MON[id].n)+'</button>').join('')+'</div>'+
'<div class="sub">選んだ場面から始め直します。手持ち・バッジ・フラグもその場面に合わせます。<br>ワープ中はレポート・自動セーブ・中断セーブをしません（今のデータはそのまま）。元に戻すときはタイトルから始め直してください。</div></div>'+
'<div class="card"><div class="row"><b>人物モデルを見る</b></div><div class="row"><button data-line="1"'+(B.on?' disabled':'')+'>黒服の集団を ならべる</button><button data-line="2"'+(B.on?' disabled':'')+'>リーダー・家族を ならべる</button></div><div class="sub">主人公の前に ならびます。話しかけるたびに 表情が 変わり、6回目のあとは 歩く動きを 見せます（もう一度話すと 止まります）。マップを移ると消えます。</div></div>'+
DEV_SCN.map((s,i)=>(s.ch?'<div class="row" style="margin-top:8px"><b>'+s.ch+'</b></div>':'')+(i?'':'<div class="row"><button data-op="1" style="flex:1;text-align:left"'+(B.on?' disabled':'')+'>▶ オープニング　<span class="sub">見るだけ（約80秒）</span></button></div>')+'<div class="row"><button data-scn="'+i+'" style="flex:1;text-align:left"'+(B.on?' disabled':'')+'>'+(i+1)+'. '+devEsc(s.n)+(s.lv?'　<span class="sub">Lv'+s.lv+'</span>':'')+'</button></div>').join('');
el.onchange=null;el.onclick=async e=>{const sb=e.target.closest('button[data-s]');if(sb){DEV.scnStarter=sb.dataset.s;devRender('scn');return;}
if(e.target.closest('button[data-op]')){devOpening();return;}
{const lb=e.target.closest('button[data-line]');if(lb&&!B.on){devClose();devLineup(lb.dataset.line==='2'?DEV_LINE2:DEV_LINE);return;}}
const b=e.target.closest('button[data-scn]');if(!b||B.on)return;devClose();await devWarp(+b.dataset.scn,st);};}
// 人物モデルの 見本市：主人公の前に 黒服の集団を ならべる（5人＋4人の 2列）
const DEV_LINE=[['kuro_m','下っ端（男）'],['kuro_f','下っ端（女）'],['kodama','下っ端 コダマ'],['osugi','下っ端 オオスギ'],['kamen','幹部 仮面の男'],['morita','幹部 モリタ'],['ueno','幹部 ウエノ'],['kiyoshi','ボス キヨシ'],['anokata','あの方']];
const DEV_LINE2=[['iwai','イワイ'],['shizuku','シズク'],['satori','サトリ'],['hibana','ヒバナ'],['fuuka','フウカ'],['shirasato','シラサト'],['matsunaga','マツナガ'],['wakashio','わかしお'],['tatsuya','タツヤ'],['elder','長老'],['konishi','コニシ（ふだん着）']];const DEV_FACES=['normal','angry','sad','smile','surprise','shut'];
function devLineup(LN){LN=LN||DEV_LINE;const mp=G.map,p=player.grp.position;if(!mp)return;if(mp.devLine)mp.devLine.forEach(c=>{mp.g.remove(c.grp);mp.npcs=mp.npcs.filter(n=>n!==c);});
mp.devLine=LN.map(([m,n],i)=>{const f=LN.length>9?6:5,back=i>=f,x=p.x+(back?(i-f-(LN.length-f-1)/2)*1.5:(i-(f-1)/2)*1.4),z=p.z-(back?4.4:2.6);let walk=false;
  const c=addNPC(mp,{model:m,style:'short',hair:0x2a2a2a,top:0x1a1a1e,topD:0x0e0e12,pants:0x1a1a1e,boot:0x111111},x,z,0,null,(c,dt,t)=>{if(walk){const a=t*1.6;c.grp.position.set(x+Math.sin(a)*0.45,0,z+Math.cos(a)*0.45);c.grp.rotation.y=a+Math.PI/2;}else turnTo(c,0,dt,4);});
  c.onTalk=async()=>{if(walk){walk=false;c.grp.position.set(x,0,z);return;}const k=DEV_FACES[c.fi=((c.fi==null?-1:c.fi)+1)%6];setFace(c,k);if(m==='anokata')setPart(c,'Hood',c.fi%2===0);await say([n+'（'+m+'）　表情：'+{normal:'ふつう',angry:'怒り',sad:'悲しみ',smile:'笑い',surprise:'驚き',shut:'目を 閉じる'}[k]],'');if(c.fi===5)walk=true;};return c;});}
// オープニングを 見る：終わる（スキップする）と 今の 場所に もどる。手持ちや 記録は 変えない（番号の ある 場面では ないので DEV_SCN には 入れない）
async function devOpening(){devClose();const m0=G.mode;if(B.on||m0!=='field')return;
audioInit();const s0=bgmName||(G.map&&G.map.song)||'';G.mode='trans';bgm('');let w='error';try{w=await playOpening();}finally{G.mode=m0;bgm(s0);}if(w==='error')toast('オープニングを 読みこめませんでした',1600);}
// シナリオワープ本体（開発モードの「シナリオ」タブと、URL の ?scn=番号&s=相棒 から）
async function devWarp(i,st){const s=DEV_SCN[i];if(!s)return;await fade(1);
const F=s.f,f={starter:null,firstWin:!!s.lv,items:{},trainers:{}};if(F.elderMet)f.elderMet=true;if(F.starter)f.starter=st;if(F.rival)f.rivalTook={hinokon:'mizutama',mizutama:'happaru',happaru:'hinokon'}[st];
Object.keys(F).forEach(k=>{if(!['elderMet','starter','rival','badges','tr'].includes(k))f[k]=F[k];});/* そのほかのフラグはそのまま */if(F.badges){f.badges={};F.badges.forEach(k=>f.badges[k]=1);}if(F.tr){f.trainers={};F.tr.forEach(k=>f.trainers[k]=1);}
G.flags=f;G.team=[];G.box=[];if(s.lv){const m=newMon(devEvo(st,s.lv),s.lv);m.fr=90;G.team.push(m);
  if(s.lv>=9)G.team.push(newMon(devEvo('piyotto',s.lv-1),s.lv-1));if(s.lv>=12)G.team.push(newMon(devEvo('koroishi',s.lv-1),s.lv-1));if(s.add)G.team.push(newMon(...s.add));(s.more||[]).forEach(q=>G.team.push(newMon(...q)));G.team.forEach(x=>dexCaught(x.id));}
if(s.dexall)DEX.forEach(id=>id!=='minamori'&&dexCaught(id));G.bag=Object.assign({},G.bag||{});if(s.lv){G.bag.ball=Math.max(G.bag.ball||0,10);G.bag.potion=Math.max(G.bag.potion||0,5);}
if((s.f.badges||[]).includes('mirai'))G.bag.boat=1;if(s.bag)Object.assign(G.bag,s.bag);if(s.vis)s.vis.forEach(k=>G.visited[k]=1);G.lastHeal=s.heal||{map:'home',spawn:'mom'};G.devScene=true;showField(true);updHud();toast('シナリオワープ：'+s.n,1800);
// goMap が画面を明るくしてから場面のイベント（長老の出迎えなど）を始める
await goMap(s.map[0],s.map[1]);updHud();}
// ストーリー管理ツールの「ここから遊ぶ」：index.html?scn=番号&s=相棒 で、タイトルが出たらその場面へワープする
(function(){const q=new URLSearchParams(location.search),n=q.get('scn');if(n==null||window.MAPTOOL||!DEV_SCN[+n])return;let k=0;
  const go=()=>{if(G.mode!=='title'){if(k++<150)setTimeout(go,200);return;}const st=MON[q.get('s')]?q.get('s'):'hinokon';DEV.scnStarter=st;if($('title'))$('title').style.display='none';try{started=true;}catch(e){}devWarp(+n,st);};DATA_READY.then(()=>setTimeout(go,300));})();
// その他タブ
function devEtc(el){const foe=DEV.foe||'koroishi';
el.innerHTML='<div class="card"><div class="row"><b>テストバトル</b></div><div class="row">相手：<span class="nm">'+devEsc(MON[foe].n)+'</span>'+devTags(foe)+'<button data-a="foe">相手を選ぶ</button></div><div class="row">相手のLv <input type="number" min="1" max="100" value="'+DEV.foeLv+'" id="deLv"><button data-a="lvsame">手持ちと同じ</button><button data-a="fight"'+(B.on?' disabled':'')+'>バトル開始</button></div><div class="sub">「わざ」タブで再生するときも、この相手が使われます。</div></div>'+
'<div class="card"><div class="row"><b>フィールド</b></div><div class="row"><button data-a="enc" class="'+(DEV.noEnc?'on':'')+'">野生の出現：'+(DEV.noEnc?'なし':'あり')+'</button><button data-a="fol" class="'+(FOL.on?'':'on')+'">連れ歩き：'+(FOL.on?'あり':'なし')+'</button></div><div class="row">ワープ：<button data-a="w1">村の北（1ばんどうろ前）</button><button data-a="w2">家の中</button><button data-a="w3">2ばんどうろ</button><button data-a="w4">まよいの もり</button></div></div>'+
'<div class="card"><div class="row"><b>道具・記録</b></div><div class="row"><button data-a="items">道具を全部99個に</button><button data-a="money">おかね+10000</button><button data-a="dexall">図鑑：全部捕まえた扱い</button><button data-a="heal">全員回復</button></div></div>'+
'<div class="card sub">データ：モンスター '+DEX.length+'体 / 技 '+Object.keys(MV).length+'種 / 読み込み済みモデル '+Object.keys(GLB).length+'体</div>';
$('deLv').onchange=e=>{DEV.foeLv=Math.max(1,Math.min(100,+e.target.value||1));};
el.onchange=null;el.onclick=async e=>{const b=e.target.closest('button[data-a]');if(!b)return;const a=b.dataset.a;
if(a==='foe'){DEV.pick={title:'テストバトルの相手',cb:id=>{DEV.foe=id;}};devRender('etc');return;}
if(a==='lvsame'){DEV.foeLv=G.team[0]?G.team[0].lv:10;}
if(a==='fight'){devBattle(foe);return;}
if(a==='enc')DEV.noEnc=!DEV.noEnc;
if(a==='fol')FOL.on=!FOL.on;
if(a==='items'){ITEM_ORDER.forEach(k=>{if(!ITEMS[k].key)G.bag[k]=99;});G.bag.pocketbox=1;G.bag.jetpack=1;toast('道具を全部99個にしました（どこでもボックス付き）');}
if(a==='money'){G.money+=10000;toast('おかねを増やしました');}
if(a==='dexall'){DEX.forEach(id=>id!=='minamori'&&dexCaught(id));toast('図鑑を150体 うめました');}
if(a==='heal'){G.team.forEach(x=>{x.hp=stat(x).hp;x.st=null;});toast('全員回復しました');}
if((a==='w3'||a==='w4')&&!B.on){devClose();await fade(1);await goMap(a==='w3'?'hanasaki':'forest',a==='w3'?'north':'south',true);showField(true);await fade(0);G.mode='field';return;}
if((a==='w1'||a==='w2')&&!B.on){devClose();await fade(1);await goMap(a==='w1'?'village':'home',a==='w1'?'north':'start',true);showField(true);await fade(0);G.mode='field';return;}
updHud();devRender('etc');};}
devUI();
DATA_READY.then(devTrInit).catch(()=>{});
