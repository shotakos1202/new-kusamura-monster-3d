// ui
/* ---------- UI ---------- */
function updHud(){const h=$('hud');if(!G.team.length||G.mode==='title'){h.style.display='none';return;}h.style.display=$('zone').style.display==='block'?'block':h.style.display;h.innerHTML='';
G.team.forEach((p,i)=>{const s=stat(p),r=Math.max(0,p.hp/s.hp);const row=document.createElement('div');row.className='nmrow';row.style.fontSize=i?'12px':'15px';row.textContent=MON[p.id].n;const lv=document.createElement('span');lv.textContent='Lv'+p.lv+'　'+Math.ceil(p.hp)+'/'+s.hp;row.appendChild(lv);h.appendChild(row);h.insertAdjacentHTML('beforeend','<div class="bar" style="margin-bottom:4px"><i style="width:'+(r*100)+'%;background:'+(r>0.5?'#4cd964':r>0.2?'#ffcc00':'#ff3b30')+'"></i></div>');});
h.insertAdjacentHTML('beforeend','<div style="font-size:12px;opacity:.9">ボール×'+G.bag.ball+'　くすり×'+G.bag.potion+'<br>タップで手持ち</div>');}
async function openBag(){if(G.mode!=='field'||dlg.open||menu||!G.team.length)return;G.mode='trans';const c=await choose(['くすり ×'+G.bag.potion,'ボール ×'+G.bag.ball,'閉じる'].concat(TEST_START?['テスト：好きな相手と戦う','テスト：手持ちのレベル+5','テスト：手持ちを回復']:[]));
if(c===3){G.mode='field';return testBattleMenu();}
if(c===4){for(const m of G.team){const b=stat(m);m.lv=Math.min(100,m.lv+5);m.exp=m.lv**3;m.hp+=stat(m).hp-b.hp;for(const [l,id] of MON[m.id].ls)if(l<=m.lv&&!m.moves.includes(id)){if(m.moves.length<4)m.moves.push(id);else{m.moves.shift();m.moves.push(id);}}}updHud();await say(['手持ちのレベルが 5 上がった！（進化は次のバトルの勝利後）']);G.mode='field';return;}
if(c===5){G.team.forEach(m=>{m.hp=stat(m).hp;m.st=null;});updHud();sfx('heal');await say(['手持ちが 元気になった！']);G.mode='field';return;}
if(c===0){if(G.bag.potion<=0)await say(['くすりを持っていない。']);else{const t=await choose(G.team.map(m=>MON[m.id].n+'　'+Math.ceil(m.hp)+'/'+stat(m).hp).concat(['やめる']));if(t<G.team.length){const m=G.team[t],mx=stat(m).hp;if(m.hp>=mx)await say([MON[m.id].n+'は元気いっぱいだ。']);else{G.bag.potion--;m.hp=Math.min(mx,m.hp+20);sfx('heal');updHud();await say([MON[m.id].n+'の体力が回復した！']);}}}}
else if(c===1)await say(['ボールは、バトル中に野生のモンスターに投げて使おう。','弱らせてから投げると、捕まえやすいぞ。']);G.mode='field';}
$('hud').addEventListener('pointerdown',e=>{e.preventDefault();menuOpen('party');});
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
addEventListener('keydown',e=>{if(typeof DEV!=='undefined'&&DEV.open)return;if(e.ctrlKey&&e.key!=='Control')return;const k=KM[e.code];
if(G.mode==='title'){if(e.code==='KeyE'||e.code==='Enter'||e.code==='Space'){e.preventDefault();startGame(hasSave());}return;}
if(G.mode==='narr'){if(!e.repeat&&(e.code==='KeyE'||e.code==='Enter'||e.code==='Space')){e.preventDefault();narrNext();}return;}
if(menu){if(k&&!e.repeat){menuKey(k);e.preventDefault();return;}if(e.code==='KeyE'||e.code==='Enter'||e.code==='Space'){if(!e.repeat)menuKey('ok');e.preventDefault();return;}if(e.code==='KeyQ'||e.code==='Escape'||e.code==='Backspace'){menuKey('back');e.preventDefault();return;}}
if(B.on&&B.adv&&(e.code==='KeyE'||e.code==='Enter'||e.code==='Space')){if(!e.repeat)B.adv();e.preventDefault();return;}
if(k){inp.keys.add(k);e.preventDefault();}else if(e.code==='Space'){if(!e.repeat){if(dlg.open)dlgNext();else inp.jumpQ=0.15;}e.preventDefault();}else if(e.code==='KeyE'||e.code==='Enter'){if(!e.repeat)pressA();e.preventDefault();}else if(e.code==='KeyM'||e.code==='KeyI'){if(!e.repeat)menuOpen('bag');e.preventDefault();}else if(e.key==='Shift'){if(!e.repeat){inp.dash=!inp.dash;if(inp.dash)inp.crouch=false;refreshPills();}e.preventDefault();}else if(e.key==='Control'){if(!e.repeat){inp.crouch=!inp.crouch;if(inp.crouch)inp.dash=false;refreshPills();}e.preventDefault();}});
addEventListener('keyup',e=>{const k=KM[e.code];if(k)inp.keys.delete(k);});addEventListener('blur',()=>inp.keys.clear());

/* テスト用：図鑑のどのモンスターとでも戦える */
async function testBattleMenu(){if(G.mode!=='field')return;G.mode='trans';const ts=TYPE_ORDER.filter(t=>DEX.some(id=>MON[id].t===t));const ti=await choose(ts.map(t=>TYPES[t][0]).concat(['やめる']));if(ti>=ts.length){G.mode='field';return;}
const ids=DEX.filter(id=>MON[id].t===ts[ti]);const mi=await choose(ids.map(id=>'No.'+String(MON[id].dex).padStart(3,'0')+' '+MON[id].n+(MON[id].t2?'（'+TYPES[MON[id].t2][0]+'）':'')).concat(['やめる']));if(mi>=ids.length){G.mode='field';return;}
const lv=Math.max(3,Math.round(G.team.reduce((a,m)=>a+m.lv,0)/Math.max(1,G.team.length)));G.mode='field';startBattle(newMon(ids[mi],lv),false);}
