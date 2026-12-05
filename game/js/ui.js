// ui
/* ---------- UI ---------- */
// 操作説明（スマホとPCで出し分け。タイトル画面と設定で使う）
const OP_HELP={sp:['移動：左下をスライド','話す・決める：A','ダッシュ：B','ジャンプ：J','しゃがむ：C（見つかりにくい）','メニュー：≡'],
 pc:['移動：矢印／WASD','話す・決める：E／Enter','ダッシュ：Shift','ジャンプ：Space','しゃがむ：Ctrl（見つかりにくい）','メニュー：X／Esc','バッグ：M','もどる：Q／Esc']};
function opHelpHTML(sep){const j=a=>a.map(t=>'<span style="white-space:nowrap">'+t+'</span>').join(sep);return '<span class="opSP">'+j(OP_HELP.sp)+'</span><span class="opPC">'+j(OP_HELP.pc)+'</span>';}
function updHud(){const h=$('hud');if(!G.team.length||G.mode==='title'){h.style.display='none';return;}h.style.display=$('zone').style.display==='block'?'block':h.style.display;h.innerHTML='';
G.team.forEach((p,i)=>{const s=stat(p),r=Math.max(0,p.hp/s.hp);const row=document.createElement('div');row.className='nmrow';row.style.fontSize=i?'12px':'15px';row.textContent=mName(p);const lv=document.createElement('span');lv.textContent='Lv'+p.lv+'　'+Math.ceil(p.hp)+'/'+s.hp;row.appendChild(lv);h.appendChild(row);h.insertAdjacentHTML('beforeend','<div class="bar" style="margin-bottom:4px"><i style="width:'+(r*100)+'%;background:'+(r>0.5?'#4cd964':r>0.2?'#ffcc00':'#ff3b30')+'"></i></div>');});
h.insertAdjacentHTML('beforeend','<div style="font-size:12px;opacity:.9">ボール×'+G.bag.ball+'　くすり×'+G.bag.potion+'<br>タップで手持ち</div>');}
$('hud').addEventListener('click',()=>menuOpen('party'));
function fade(v){return new Promise(r=>{$('fade').style.opacity=v;setTimeout(r,480);});}
const ctrls=['zone','base','bA','bB','bJ','bC'];
function showField(on){ctrls.forEach(id=>$(id).style.display=on?'block':'none');if($('mnuBtn'))$('mnuBtn').style.display=on?'block':'none';$('pills').style.display=on?'flex':'none';$('hud').style.display=on&&G.party?'block':'none';if(on)homeBase();}
function refreshPills(){$('sDash').classList.toggle('act',inp.dash);$('sCr').classList.toggle('act',inp.crouch);$('bB').classList.toggle('lit',inp.dash);$('bC').classList.toggle('lit',inp.crouch);}
const zone=$('zone'),base=$('base'),knob=$('knob');const JR=40;
function homeBase(){base.style.left='18px';base.style.top=(H-122)+'px';knob.style.left='28px';knob.style.top='28px';base.style.opacity='0.6';}
let jid=null,jcx=0,jcy=0;
zone.addEventListener('pointerdown',e=>{e.preventDefault();if(dlg.open){dlgNext();return;}jid=e.pointerId;zone.setPointerCapture(jid);jcx=e.clientX;jcy=e.clientY;base.style.left=(jcx-52)+'px';base.style.top=(jcy-52)+'px';base.style.opacity='1';});
zone.addEventListener('pointermove',e=>{if(e.pointerId!==jid)return;let dx=e.clientX-jcx,dy=e.clientY-jcy;const d=Math.hypot(dx,dy);if(d>JR){dx=dx/d*JR;dy=dy/d*JR;}knob.style.left=(28+dx)+'px';knob.style.top=(28+dy)+'px';let m=Math.min(1,d/JR);m=m<0.18?0:(m-0.18)/0.82;const l=Math.hypot(dx,dy)||1;inp.jx=dx/l*m;inp.jz=dy/l*m;});
const jend=e=>{if(e.pointerId!==jid)return;jid=null;inp.jx=inp.jz=0;homeBase();};zone.addEventListener('pointerup',jend);zone.addEventListener('pointercancel',jend);
function btn(el,fn){el.addEventListener('pointerdown',e=>{e.preventDefault();el.classList.add('on');fn();});['pointerup','pointerleave','pointercancel'].forEach(ev=>el.addEventListener(ev,()=>el.classList.remove('on')));}
btn($('bA'),()=>{if(menu)menuKey('ok');else pressA();});// B：会話中は文を送る、選択肢では「やめる」、それ以外はダッシュの切り替え
btn($('bB'),()=>{if(menu){menuKey('back');return;}if(dlg.open){dlgNext();return;}inp.dash=!inp.dash;if(inp.dash)inp.crouch=false;refreshPills();});btn($('bJ'),()=>{inp.jumpQ=0.15;});btn($('bC'),()=>{inp.crouch=!inp.crouch;if(inp.crouch)inp.dash=false;refreshPills();});
const KM={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
addEventListener('keydown',e=>{if(levelUpAdvance){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&['KeyE','Enter','Space','Escape','KeyQ'].includes(e.code))levelUpAdvance();return;}if(typeof DEV!=='undefined'&&DEV.open)return;if(e.ctrlKey&&e.key!=='Control')return;const k=KM[e.code];
if(G.mode==='title'){if($('mnuConf')&&$('mnuConf').style.display==='flex'){const d=KM[e.code];e.preventDefault();if(e.repeat)return;if(d)menuKeyNav(d);else if(e.code==='KeyE'||e.code==='Enter'||e.code==='Space')menuKeyNav('ok');else if(e.code==='KeyQ'||e.code==='Escape'||e.code==='Backspace')menuBack();return;}if(e.code==='KeyE'||e.code==='Enter'||e.code==='Space'){e.preventDefault();titleGo(hasSave());}return;}
if(G.mode==='narr'){if(!e.repeat&&(e.code==='KeyE'||e.code==='Enter'||e.code==='Space')){e.preventDefault();narrNext();}return;}
if(menu){if(k&&!e.repeat){menuKey(k);e.preventDefault();return;}if(e.code==='KeyE'||e.code==='Enter'||e.code==='Space'){if(!e.repeat)menuKey('ok');e.preventDefault();return;}if(e.code==='KeyQ'||e.code==='Escape'||e.code==='Backspace'){menuKey('back');e.preventDefault();return;}}
if(B.on&&B.adv&&(e.code==='KeyE'||e.code==='Enter'||e.code==='Space')){if(!e.repeat)B.adv();e.preventDefault();return;}
if(k){inp.keys.add(k);e.preventDefault();}else if(e.code==='Space'){if(!e.repeat){if(dlg.open)dlgNext();else inp.jumpQ=0.15;}e.preventDefault();}else if(e.code==='KeyE'||e.code==='Enter'){if(!e.repeat)pressA();e.preventDefault();}else if(e.code==='KeyM'||e.code==='KeyI'){if(!e.repeat)menuOpen('bag');e.preventDefault();}else if(e.key==='Shift'){if(!e.repeat){inp.dash=!inp.dash;if(inp.dash)inp.crouch=false;refreshPills();}e.preventDefault();}else if(e.key==='Control'){if(!e.repeat){inp.crouch=!inp.crouch;if(inp.crouch)inp.dash=false;refreshPills();}e.preventDefault();}});
addEventListener('keyup',e=>{const k=KM[e.code];if(k)inp.keys.delete(k);});addEventListener('blur',()=>inp.keys.clear());
