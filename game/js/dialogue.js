// dialogue
/* ---------- dialogue ---------- */
const dlg={open:false,lines:[],i:0,res:null,typing:false,full:'',tm:null,nm:undefined,who:null,wq:[]};/* nm：話し手の 名前（'' は 地の文）、who：話している人（kfSay） */
/* 会話中に 別の 会話が 来たら、いまの 会話の あとに 出す（上書き すると 先の 会話が 終わらず、話が 止まる） */
function say(lines,name){if(dlg.open&&dlg.res)return new Promise(res=>{dlg.wq.push([lines,name,res]);});return new Promise(res=>{dlg.open=true;dlg.nm=name;dlg.lines=lines;dlg.i=0;dlg.res=res;$('dlgN').textContent=name||'';$('dlgN').style.display=name?'block':'none';$('dlg').style.display='block';showLine();});}
/* 文字送り：残りの 文字も 見えない 形で 置いておき、途中で 改行の 位置が 動かないように する */
function dlgShow(t,n){const e=$('dlgT');if(n===0){e.style.wordBreak='';if(t.split(/[ 　、。！？…]/).some(w=>w.length>17)){e.style.wordBreak='normal';e.style.wordBreak='auto-phrase';}}/* 空白の ない 長い文は 文節で 折り返す */e.textContent=t.slice(0,n);if(n<t.length){const h=document.createElement('span');h.style.visibility='hidden';h.textContent=t.slice(n);e.appendChild(h);}}
function showLine(){const txt=dlg.lines[dlg.i];dlg.full=txt;let n=0,tk=0;const sp=TEXT_SPD[SET.tspd]||2;dlg.typing=true;clearInterval(dlg.tm);dlgShow(txt,0);dlg.tm=setInterval(()=>{n+=sp;tk++;dlgShow(txt,n);if(tk%3===0)sfx('talk');if(n>=txt.length){clearInterval(dlg.tm);dlg.typing=false;}},28);}
function dlgNext(){if(dlg.typing){clearInterval(dlg.tm);dlg.typing=false;$('dlgT').textContent=dlg.full;return;}sfx('sel');dlg.i++;if(dlg.i>=dlg.lines.length){dlg.open=false;$('dlg').style.display='none';const r=dlg.res;dlg.res=null;if(r)setTimeout(r,60);const w=dlg.wq.shift();if(w)say(w[0],w[1]).then(w[2]);}else showLine();}
$('dlg').addEventListener('pointerdown',e=>{e.preventDefault();dlgNext();});
let menu=null;
function showMenu(el,items,cols,init){return new Promise(res=>{el.innerHTML=items.map((it,i)=>'<button data-i="'+i+'"'+(it.dis?' style="opacity:.4"':'')+'></button>').join('');[...el.children].forEach((b,i)=>{const it=items[i];b.textContent=it.label;if(it.sub){const s=document.createElement('small');s.textContent=it.sub;if(it.mark)s.insertAdjacentHTML('afterbegin',it.mark);b.appendChild(s);}if(it.info){let tm=null,lp=false;b.onpointerdown=e=>{e.preventDefault();lp=false;clearTimeout(tm);tm=setTimeout(()=>{lp=true;menu.i=i;paint();if(navigator.vibrate)navigator.vibrate(10);},380);};b.onpointerup=e=>{e.preventDefault();clearTimeout(tm);if(lp||!menu)return;if(it.dis)return;sfx('sel');close(i);};b.onpointerleave=b.onpointercancel=()=>clearTimeout(tm);b.oncontextmenu=e=>e.preventDefault();}
else b.onpointerdown=e=>{e.preventDefault();if(it.dis)return;sfx('sel');close(i);};});el.style.display=cols?'grid':'flex';menu={el,items,i:Math.max(0,Math.min(init||0,items.length-1)),cols:cols||1,close};paint();
function close(i){el.style.display='none';menu=null;infoBox(null);res(i);}});}
// わざなどの説明を出す小さな窓（選んでいる項目に info があるとき）
function infoBox(t){let b=$('mvInfo');if(!b){b=document.createElement('div');b.id='mvInfo';document.body.appendChild(b);}if(!t){b.style.display='none';return;}b.innerHTML=t;b.style.display='block';const m=menu&&menu.el.getBoundingClientRect();if(m){b.style.bottom=(innerHeight-m.top+8)+'px';b.style.left=Math.max(8,m.left)+'px';b.style.width=Math.max(220,m.width)+'px';}}
function paint(){if(!menu)return;const it=menu.items[menu.i];infoBox(menu.items.some(x=>x.info)?(it&&it.info?it.info:'<span class="mi-h">長押し（または カーソル）で 説明が 出ます</span>'):null);[...menu.el.children].forEach((b,i)=>{b.classList.toggle('sel',i===menu.i);if(i===menu.i&&b.scrollIntoView)try{b.scrollIntoView({block:'nearest'});}catch(e){}});}
function menuKey(k){if(!menu)return false;const n=menu.items.length,c=menu.cols;if(k==='u')menu.i=(menu.i-c+n)%n;else if(k==='d')menu.i=(menu.i+c)%n;else if(k==='l'&&c>1)menu.i=(menu.i-1+n)%n;else if(k==='r'&&c>1)menu.i=(menu.i+1)%n;else if(k==='ok'){if(menu.items[menu.i].dis)return true;sfx('sel');menu.close(menu.i);return true;}else if(k==='back'){const bi=menu.items.findIndex(x=>x.back);if(bi>=0){menu.close(bi);}return true;}paint();return true;}
function choose(opts){$('choice').style.flexDirection='column';return showMenu($('choice'),opts.map((l,i)=>({label:l,back:i===opts.length-1&&opts.length>1})),0);}

function mvInfoH(k){const v=MV[k];if(!v)return '';const T=TYPES[v.t]||['?','#888'];return '<div class="mi-t"><b>'+v.n+'</b><span class="mi-tp" style="background:'+T[1]+'">'+T[0]+'</span></div><div class="mi-s">'+(typeof mvDesc==='function'?mvDesc(v):'')+'</div>'+(v.d?'<div class="mi-d">'+v.d+'</div>':'');}

function learnMoveInfo(id){return '<div class="learn-label">新しい技</div>'+mvInfoH(id);}

// 前に 会ったことのある 相手だけ：効果が 抜群か 今ひとつかの 印
function mvMark(id){const v=MV[id];if(!v||!v.p||!B.e||!B.e.knw)return '';const x=effOf(v.t,B.e);return x>1?'<span class="efm hi">抜群</span>':x<1?'<span class="efm lo">今ひとつ</span>':'';}

// バトルの技ボタンに出す短い目印（大事な特徴だけ）
function mvTags(v){const t=[];if(v.pri>0)t.push('先制');if(v.pri<0)t.push('後攻');if(v.hits)t.push(v.hits[0]+'〜'+v.hits[1]+'回');if(v.sure)t.push('必中');else if(v.acc&&v.acc<100)t.push('命中'+v.acc);
  if(v.crit)t.push('急所↑');if(v.drain)t.push('吸収');if(v.heal)t.push('回復');if(v.recharge)t.push('次は休み');if(v.selfSleep)t.push('眠る');if(v.trap)t.push('しめつけ');if(v.seed)t.push('吸い取り');if(v.stackP)t.push('威力上昇');if(v.selfHit)t.push('自分の能力↓');return t;}
function mvSub(v){return (TYPES[v.t]||['?'])[0]+(v.p?' 威力'+v.p:' 変化')+(mvTags(v).length?' '+mvTags(v).join(' '):'');}
