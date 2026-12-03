// dialogue
/* ---------- dialogue ---------- */
const dlg={open:false,lines:[],i:0,res:null,typing:false,full:'',tm:null};
function say(lines,name){return new Promise(res=>{dlg.open=true;dlg.lines=lines;dlg.i=0;dlg.res=res;$('dlgN').textContent=name||'';$('dlgN').style.display=name?'block':'none';$('dlg').style.display='block';showLine();});}
function showLine(){const txt=dlg.lines[dlg.i];dlg.full=txt;let n=0,tk=0;const sp=TEXT_SPD[SET.tspd]||2;dlg.typing=true;clearInterval(dlg.tm);$('dlgT').textContent='';dlg.tm=setInterval(()=>{n+=sp;tk++;$('dlgT').textContent=txt.slice(0,n);if(tk%3===0)sfx('talk');if(n>=txt.length){clearInterval(dlg.tm);dlg.typing=false;}},28);}
function dlgNext(){if(dlg.typing){clearInterval(dlg.tm);dlg.typing=false;$('dlgT').textContent=dlg.full;return;}sfx('sel');dlg.i++;if(dlg.i>=dlg.lines.length){dlg.open=false;$('dlg').style.display='none';const r=dlg.res;dlg.res=null;if(r)setTimeout(r,60);}else showLine();}
$('dlg').addEventListener('pointerdown',e=>{e.preventDefault();dlgNext();});
let menu=null;
function showMenu(el,items,cols,init){return new Promise(res=>{el.innerHTML=items.map((it,i)=>'<button data-i="'+i+'"'+(it.dis?' style="opacity:.4"':'')+'></button>').join('');[...el.children].forEach((b,i)=>{const it=items[i];b.textContent=it.label;if(it.sub){const s=document.createElement('small');s.textContent=it.sub;b.appendChild(s);}b.onpointerdown=e=>{e.preventDefault();if(it.dis)return;sfx('sel');close(i);};});el.style.display=cols?'grid':'flex';menu={el,items,i:Math.max(0,Math.min(init||0,items.length-1)),cols:cols||1,close};paint();
function close(i){el.style.display='none';menu=null;res(i);}});}
function paint(){if(!menu)return;[...menu.el.children].forEach((b,i)=>{b.classList.toggle('sel',i===menu.i);if(i===menu.i&&b.scrollIntoView)try{b.scrollIntoView({block:'nearest'});}catch(e){}});}
function menuKey(k){if(!menu)return false;const n=menu.items.length,c=menu.cols;if(k==='u')menu.i=(menu.i-c+n)%n;else if(k==='d')menu.i=(menu.i+c)%n;else if(k==='l'&&c>1)menu.i=(menu.i-1+n)%n;else if(k==='r'&&c>1)menu.i=(menu.i+1)%n;else if(k==='ok'){if(menu.items[menu.i].dis)return true;sfx('sel');menu.close(menu.i);return true;}else if(k==='back'){const bi=menu.items.findIndex(x=>x.back);if(bi>=0){menu.close(bi);}return true;}paint();return true;}
function choose(opts){$('choice').style.flexDirection='column';return showMenu($('choice'),opts.map((l,i)=>({label:l,back:i===opts.length-1&&opts.length>1})),0);}
