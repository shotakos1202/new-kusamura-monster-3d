// battle
/* ---------- battle ---------- */
const bLights={sun:new THREE.DirectionalLight(0xfff4e0,1.3),hemi:new THREE.HemisphereLight(0xbfe3ff,0x557733,0.75)};bLights.sun.position.set(6,12,8);bLights.sun.castShadow=true;bLights.sun.shadow.normalBias=0.035;bLights.sun.shadow.bias=-0.0004;bLights.sun.shadow.mapSize.set(1024,1024);Object.assign(bLights.sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6});battleScene.add(bLights.sun,bLights.hemi);battleScene.background=new THREE.Color(0x9fd8ff);battleScene.fog=new THREE.Fog(0x9fd8ff,18,40);
/* 背景は venues.js（場所ごとに 作る） */
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const B={on:false,e:null,p:null,em:null,pm:null,es:{},ps:{},parts:[],ems:[],shake:0,freeze:0,camBase:V(-3.6,2.4,6.2),look:V(0.3,0.7,-0.6),cam:{w:0,pos:V(0,0,0),look:V(0,0,0),tp:V(0,0,0),tl:V(0,0,0)},lastPos:V(0,0,0),lastLook:V(0,0,0),fl:new THREE.PointLight(0xffffff,0,9,2),flD:5};battleScene.add(B.fl);
const EPOS=new THREE.Vector3(1.9,0.12,-1.9),PPOS=new THREE.Vector3(-1.7,0.12,1.7);
function bmsg(t,ms,speaker){B.sayT=speaker?Math.min(t.length*0.075,(ms||1100)/bspd()/1000*0.85):0;$('bSpeaker').textContent=speaker||'';$('bmT').textContent=t;return new Promise(res=>{let done=false;const fin=()=>{if(done)return;done=true;$('bmsg').onpointerdown=null;B.adv=null;res();};B.adv=fin;$('bmsg').onpointerdown=e=>{e.preventDefault();fin();};setTimeout(fin,(ms||1100)/bspd());});}
function tpTag(t){if(!t||!TYPES[t])return '';return '<span class="tp" style="background:'+TYPES[t][1]+'">'+TYPES[t][0]+'</span>';}
function confTag(S){return S&&S.conf>0?'<span class="tp" style="background:#c070d0;border:1px solid #fff">こんらん</span>':'';}
function stTag(m){return m.st&&STATUS_NM[m.st]?'<span class="tp" style="background:'+STATUS_NM[m.st][1]+';border:1px solid #fff">'+STATUS_NM[m.st][0]+'</span>':'';}
function tpTags(m){const [a,b]=typesOf(m);return tpTag(a)+tpTag(b);}
/* 倒していい 相手か、捕まえる 相手かの 印（敵の 名前の 下）。特別な モンスターを ふやしたら RARE_ID に 足す（2026-12-26 本人の 希望） */
const RARE_ID=/^(koume|sasuke|kotarou|reiou|rinshion|yuira)$/;
function battleGoal(){if(!B.e)return null;if(B.god)return['wait','3ターン たえよう'];if(B.boss)return['join','倒せば 仲間に なる'];if(B.tr)return['beat','倒せば OK'];if(RARE_ID.test(B.e.id))return['rare','捕まえよう！'];return G.dex.caught[B.e.id]?['ok','捕獲ずみ・倒して OK']:['new','まだ 捕まえて いない'];}
function ballCount(){return Object.keys(G.bag).reduce((a,k)=>a+(ITEMS[k]&&ITEMS[k].ball?G.bag[k]:0),0);}
/* 特別な 相手と 戦う 前の 説明 */
function goalSay(id,join){if(join)return['ボールは いらない。倒せば、'+MON[id].n+'が 仲間に なる！'];const n=ballCount();return[MON[id].n+'は、ボールで 捕まえると 仲間に なる！','倒して しまっても、また 会いに 来られる。',n?'いま もっている ボール：'+n+'こ':'……ボールを ひとつも もって いない！'];}
function updB(anim){const gl=battleGoal();if($('eG')){$('eG').className=gl?gl[0]:'';$('eG').textContent=gl?gl[1]:'';}const e=B.e,p=B.p,es=stat(e),ps=stat(p);$('eN').innerHTML=(!B.tr&&G.dex.caught[e.id])?'<span class="cgt" title="捕まえたことがある"></span>':'';$('eN').append(mName(e));$('eN').insertAdjacentHTML('beforeend',tpTags(e));$('eS').innerHTML=stTag(e)+confTag(B.es);$('eL').textContent='Lv'+e.lv;
$('pN').innerHTML='';$('pN').append(mName(p));$('pN').insertAdjacentHTML('beforeend',tpTags(p));$('pS').innerHTML=stTag(p)+confTag(B.ps);$('pL').textContent='Lv'+p.lv;
const hb=(el,hp,mx)=>{const r=Math.max(0,hp/mx);el.style.width=(r*100)+'%';el.style.background=r>0.5?'#4cd964':r>0.2?'#ffcc00':'#ff3b30';};hb($('eH'),e.hp,es.hp);hb($('pH'),p.hp,ps.hp);$('pHn').textContent=Math.max(0,Math.ceil(p.hp))+' / '+ps.hp;
const lo=p.lv**3,hi=(p.lv+1)**3;$('pX').style.width=Math.min(100,(p.exp-lo)/(hi-lo)*100)+'%';}
function mult(s){return s>=0?(2+s)/2:2/(2-s);}
