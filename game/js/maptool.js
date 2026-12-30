// maptool: マップ管理ツール（maptool.html 専用）
// ゲーム本体のマップ（BUILD）をそのまま組み立てて、3D・真上の図・一覧・ワールドマップで確認する。ゲームのコードを直せばツールにもそのまま反映される。
const MT_NAMES={dp1:'ミライ デパート 1階',dp2:'ミライ デパート 2階',dp3:'ミライ デパート 3階',dp4:'ミライ デパート 4階',dpHall:'ミライ デパート 5階 ミライホール',ht1:'ホテル オオアミ 1階 ロビー',ht2:'ホテル オオアミ 2階 客室',ht3:'ホテル オオアミ 3階 古い廊下',htS:'ホテル オオアミ 最上階 スイート',tv1:'ミライ テレビ 1階 ロビー',tv2:'ミライ テレビ 2階 クイズ スタジオ',tv3:'ミライ テレビ 3階 ニュース スタジオ',of1:'クロフク商事 1階 受付',of2:'クロフク商事 2階 事務室',of3:'クロフク商事 3階 資料室',of4:'クロフク商事 4階 所長室',dpRoof:'ミライ デパート 屋上',miraiTw:'ミライタワー 1階',miraiV:'ミライタワー 展望台',caveSho:'ひびきの どうくつ ひみつの ま（ショウノーン）',suiA:'いかずち水路（ビーチ → 雷の島）',suiB:'かすみ水路（7ばんどうろ → 霧の島）',suiC:'ほむら水路（とよっちょむら → 炎の島）',route9:'9ばんどうろ（クリア後）',route10:'10ばんどうろ（クリア後）',route11:'11ばんどうろ（クリア後）',stadium:'チャンピオンスタジアム',stadiumIn:'スタジアム ロビー',lg1:'リーグ1 炎の間',lg2:'リーグ2 水鏡の間',lg3:'リーグ3 心の間',lg4:'リーグ4 黄金の間',lgF:'リーグ 決勝',hazama:'はざまの 間（つなぎの 島）',hz1:'さかさの とよっちょむら',hz2:'水の底の ハナサキタウン',hz3:'終わらない 夜',hz4:'無の はて',twBase:'はざまの塔 広間',twFloor:'はざまの塔（1つの 階）',isleA:'セセラギおきの しま',isleB:'こうげんの かくれす',isleC:'とよっちょ にしの しま',village:'とよっちょむら＋1ばんどうろ',route:'1ばんどうろ（単体）',home:'主人公の家',elder:'長老の家',hanasaki:'ハナサキタウン＋2ばんどうろ',forest:'まよいの もり',seseragi:'3ばんどうろ＋セセラギシティ',sesC:'セセラギ かいふくセンター',sesS:'セセラギ どうぐや',sesG:'セセラギジム',sesCanal:'セセラギ 水路の家',sesTrade:'セセラギ 交換の家',miraiT:'ミライポート 交換の家',yunoT:'ユノハマ 交換の家',takaneT:'タカネ 交換の家',oamiT:'オオアミ 交換の家',bousouT:'ぼうそうむら 交換の家',kamoT:'カモガワ 交換の家',sesOld:'セセラギ 昔話の家',beach:'セセラギビーチ',mirai:'4ばんどうろ＋ミライポート',miraiC:'ミライ かいふくセンター',miraiS:'ミライ どうぐや',miraiG:'ミライジム',miraiH1:'ミライ 占いの家',miraiH2:'ミライ 船乗りの家',miraiHill:'ミライの おか',route5:'5ばんどうろ',sea5:'5ばんどうろ（うみ）',yunohama:'ユノハマシティ',yunoC:'ユノハマ センター',yunoS:'ユノハマ どうぐや',yunoG:'ユノハマジム',yunoOnsen:'ユノハマおんせん',yunoH1:'ユノハマ 民家1',yunoH2:'ユノハマ 民家2',route6:'6ばんどうろ',cave:'ひびきの どうくつ',takane:'タカネシティ',takaneC:'タカネ センター',takaneS:'タカネ どうぐや',takaneG:'タカネジム',takaneH1:'タカネ 民家1',takaneH2:'タカネ 民家2',route7:'7ばんどうろ',oami:'オオアミシティ',oamiC:'オオアミ センター',oamiS:'オオアミ どうぐや',oamiG:'オオアミジム',oamiH1:'オオアミ 民家1',oamiH2:'オオアミ 民家2',oamiW:'オオアミ わざの たつじん',route8:'8ばんどうろ',bousou:'ぼうそうむら',bousouC:'ぼうそう センター',bousouS:'ぼうそう どうぐや',bousouG:'ぼうそうむらジム',bousouH:'ぼうそう 民家',crag:'とがった いわの やま',kamogawa:'カモガワシティ かいじょう',kamoSea:'カモガワシティ（海の底）',kamoC:'カモガワ センター',kamoS:'カモガワ どうぐや',kamoH:'カモガワ 民家',kamoG:'カモガワジム',fuji1:'マウントフジ ちゅうふく',fuji2:'マウントフジ さんちょう',beachHouse:'海の家',cove:'ひみつの いりえ（隠し）',hisui:'ひすいの うろ（隠し）',hanasakiC:'ハナサキ かいふくセンター',hanasakiS:'ハナサキ どうぐや',hanasakiH:'ハナサキ 民家',hanasakiG:'ハナサキジム',hsLaugh:'ハナサキ 笑い声の家（交換）',hsFlower:'ハナサキ 花屋の家',hsDex:'ハナサキ ずかんの家',hsNap:'ハナサキ 寝顔の家',hsWood:'ハナサキ 森のそばの家',tatsuya:'タツヤの家',villageGuide:'とよっちょむら 案内の家'};
// マップに入っているエリア（ずかん・出現表の名前）。書いていないマップは mp.area を使う
const MT_AREAS={village:['とよっちょむら','1ばんどうろ'],home:['とよっちょむら'],elder:['とよっちょむら'],tatsuya:['とよっちょむら'],villageGuide:['とよっちょむら'],route:['1ばんどうろ']};
const MT_KIND={t:['町','#d9822b'],r:['道路','#6a9a3a'],c:['森・洞窟・山','#7a5a9a'],s:['寄り道','#3a8aa8'],w:['海','#2a6ad0']};
const MT={key:null,mp:null,view:'3d',tx:0,tz:0,yaw:0,pitch:0.95,dist:30,ov3:false,fog:false,anim:true,sel:null,info:{},ovG:null,cardMin:false,
  L:{path:1,grass:1,water:1,block:1,npc:1,door:1,label:1,grid:1},s2:{cx:0,cz:0,sc:8},w:{sel:null},open:{}};
const mtName=k=>MT_NAMES[k]||k;
const mtEsc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const f1=v=>(Math.round(v*10)/10).toFixed(1);
function mtKeys(){const ks=Object.keys(BUILD),pre=['village','home','elder','tatsuya','villageGuide'];return pre.filter(k=>BUILD[k]).concat(ks.filter(k=>!pre.includes(k)&&k!=='route'),BUILD.route?['route']:[]);}
function mtTagT(t){if(!t||!TYPES[t])return'';return'<span class="mtTag" style="background:'+TYPES[t][1]+'">'+mtEsc(TYPES[t][0])+'</span>';}

/* ---------- 画面の部品 ---------- */
document.body.insertAdjacentHTML('beforeend','<div id="mt">'+
 '<header id="mtH"><h1>くさモン3D マップ管理</h1><select id="mtSel" aria-label="マップ"></select><div id="mtTabs">'+
 [['3d','3D'],['2d','真上'],['list','一覧'],['world','ワールド']].map(([v,n])=>'<button class="mtTab" data-v="'+v+'">'+n+'</button>').join('')+'</div></header>'+
 '<div id="mtTools"><button class="mtB" data-c="fit">全体</button><button class="mtB" data-c="top">真上</button><button class="mtB" data-c="tilt">斜め</button><button class="mtB" data-c="game">ゲーム視点</button><button class="mtB" data-c="rot">↻ 回す</button><button class="mtB" data-c="ov">判定</button><button class="mtB" data-c="fog">霧</button><button class="mtB" data-c="anim">人の動き</button></div>'+
 '<div id="mtLayers">'+[['path','道'],['grass','草むら'],['water','水'],['block','壁・木'],['npc','人'],['door','出入口'],['label','名前'],['grid','方眼']].map(([k,n])=>'<button class="mtB" data-l="'+k+'">'+n+'</button>').join('')+'<button class="mtB" data-l="fit2">全体</button></div>'+
 '<canvas id="mt2d"></canvas>'+
 '<div id="mtCard"></div>'+
 '<section id="mtList" class="mtPanel"><div class="mtWrap" id="mtListIn">集計中…</div></section>'+
 '<section id="mtWorld" class="mtPanel"><canvas id="mtW"></canvas><div id="mtWInfo"></div></section>'+
 '</div>');
const mtHH=()=>$('mtH').getBoundingClientRect().height;
function mtLayout(){const h=mtHH();$('mtTools').style.top=(h+8)+'px';$('mtLayers').style.top=(h+6)+'px';['mt2d','mtList','mtWorld'].forEach(id=>$(id).style.top=h+'px');
  const c=$('mt2d'),dpr=Math.min(devicePixelRatio||1,2);c.width=Math.round(innerWidth*dpr);c.height=Math.round((innerHeight-h)*dpr);c.style.height=(innerHeight-h)+'px';mtDraw2();mtDrawW();}
addEventListener('resize',()=>setTimeout(mtLayout,50));

/* ---------- マップを読み込む ---------- */
function mtDispose(g){g.traverse(o=>{if(o.geometry&&o.geometry!==shortBlade&&o.geometry!==tallBlade&&o.geometry!==deepBlade)o.geometry.dispose();});}
function mtLoad(key){if(!BUILD[key])key='village';if(G.map){fieldScene.remove(G.map.g);mtDispose(G.map.g);}
  const mp=BUILD[key]();G.map=mp;G.mapName=key;MT.key=key;MT.mp=mp;fieldScene.add(mp.g);
  fieldScene.background=new THREE.Color(mp.interior?0x1a1410:0x9fd8ff);hemi.intensity=mp.interior?0.55:0.7;sun.intensity=mp.interior?0.6:1.25;birds.forEach(b=>b.g.visible=!mp.interior);
  lookMap(mp);fieldSky.visible=false;motes.visible=false;MT.info[key]=mtInfo(key,mp);mtFogSet();mtBuildOv();MT.sel=null;mtFit();mtFit2();$('mtSel').value=key;try{history.replaceState(null,'','#'+key);}catch(e){}mtCard();mtDraw2();}
function mtInfo(key,mp){const areas=mp.areas||[mp.bounds];const x0=Math.min(...areas.map(a=>a[0])),x1=Math.max(...areas.map(a=>a[1])),z0=Math.min(...areas.map(a=>a[2])),z1=Math.max(...areas.map(a=>a[3]));
  const npcs=mp.npcs.map(n=>{const T=n.trainer;return{x:n.grp.position.x,z:n.grp.position.z,ry:n.trRy!=null?n.trRy:n.grp.rotation.y,
    tr:T?{id:T.id,who:T.cls+'の '+T.name,team:T.team,sight:T.sight,prize:Math.max(...T.team.map(x=>x[1]))*T.rate}:null,lines:Array.isArray(n.lines)?n.lines:null};});
  const doors=mp.triggers.map(t=>{const s=String(t.go||'');const m=s.match(/goMap\(\s*['"]([^'"]+)['"]\s*(?:,\s*['"]([^'"]*)['"])?/);const to=t.to||(m?m[1]:null);return{r:t.r,to,sp:t.sp||(m?(m[2]||''):''),label:to?'→ '+mtName(to):'イベント'};});
  const inter=mp.inter.map(o=>{const s=String(o.act||'');const k=/flags\.items/.test(s)?'落ちているアイテム':/openShop/.test(s)?'ショップ':/openBox/.test(s)?'ボックス（パソコン）':/鍵/.test(s)?'鍵のかかった家':/say\(/.test(s)?'看板・調べる所':'調べる所';return{x:o.x,z:o.z,k};});
  const tallA=mp.tall.length?(mp.zones?(mp.zones.find(zn=>mp.tall.some(a=>{const q=a.e?[a.e[0],a.e[1]]:Array.isArray(a)?[(a[0]+a[1])/2,(a[2]+a[3])/2]:a.a;return inR(zn.r,q[0],q[1]);}))||{}).area||mp.area:(mp.area||'1ばんどうろ')):null,deepA=mp.deep.length?(mp.deepArea||'まよいの もり'):null;
  return{key,name:mtName(key),areas:MT_AREAS[key]||[...new Set([mp.area].concat((mp.zones||[]).map(z=>z.area)).filter(Boolean))],interior:!!mp.interior,box:[x0,x1,z0,z1],w:x1-x0,d:z1-z0,npcs,doors,inter,spawns:Object.assign({},mp.spawns||{}),
    tallA,deepA,wild:tallA?wildTable(tallA):[],deepWild:deepA?wildTable(deepA):[],nTall:mp.tall.length,nDeep:mp.deep.length,water:mp.water.length,camOff:mp.camOff||[0,11,12]};}
async function mtAll(){for(const k of mtKeys()){if(MT.info[k])continue;try{const mp=BUILD[k]();MT.info[k]=mtInfo(k,mp);mtDispose(mp.g);}catch(e){console.error(k,e);}await new Promise(r=>setTimeout(r,0));}}

/* ---------- 3D：カメラ・判定の表示 ---------- */
function mtFit(){const I=MT.info[MT.key],a=Math.max(0.3,cam.aspect);MT.tx=(I.box[0]+I.box[1])/2;MT.tz=(I.box[2]+I.box[3])/2;MT.yaw=0;MT.pitch=1.2;
  const half=Math.max(I.d/2,I.w/2/a)*1.08;MT.dist=Math.max(8,half/Math.tan(cam.fov*Math.PI/360));}
function mtFogSet(){fieldScene.fog=(MT.fog&&!MT.mp.interior)?new THREE.Fog(0x9fd8ff,28,60):null;}
function mtFrame(dt,t){const mp=MT.mp;if(!mp)return;player.grp.visible=false;if(FOL&&FOL.g)FOL.g.visible=false;
  if(MT.anim)mp.npcs.forEach(n=>{if(n.behave)try{n.behave(n,dt,t);}catch(e){}});
  if(MT.view!=='3d')return;
  MT.pitch=Math.max(0.12,Math.min(1.52,MT.pitch));MT.dist=Math.max(2.5,Math.min(700,MT.dist));const cp=Math.cos(MT.pitch);
  cam.near=Math.max(0.2,MT.dist*0.02);cam.far=Math.max(200,MT.dist*4);cam.updateProjectionMatrix();
  cam.position.set(MT.tx+Math.sin(MT.yaw)*cp*MT.dist,Math.sin(MT.pitch)*MT.dist,MT.tz+Math.cos(MT.yaw)*cp*MT.dist);cam.lookAt(MT.tx,0,MT.tz);
  const sh=Math.max(16,Math.min(90,MT.dist*0.75)),sc=sun.shadow.camera;if(sc.right!==sh){sc.left=-sh;sc.right=sh;sc.top=sh;sc.bottom=-sh;sc.far=sh*5;sc.updateProjectionMatrix();}
  const k=Math.max(1,sh/16);sun.position.set(MT.tx+10*k,18*k,MT.tz+8*k);sun.target.position.set(MT.tx,0,MT.tz);sun.target.updateMatrixWorld();
  R.render(fieldScene,cam);}
const mtMB=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o||0.42,depthWrite:false});
function mtLabel(text,col){const c=document.createElement('canvas'),g=c.getContext('2d'),fs=40;g.font='bold '+fs+'px sans-serif';const w=Math.ceil(g.measureText(text).width)+28;c.width=w;c.height=fs+20;
  g.font='bold '+fs+'px sans-serif';g.fillStyle=col||'rgba(20,24,40,.82)';g.beginPath();if(g.roundRect)g.roundRect(0,0,w,c.height,14);else g.rect(0,0,w,c.height);g.fill();g.fillStyle='#fff';g.textBaseline='middle';g.fillText(text,14,c.height/2+2);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,transparent:true}));const h=0.55;s.scale.set(h*w/c.height,h,1);s.renderOrder=20;return s;}
function mtFlat(par,a,mat,y){if(Array.isArray(a))a={r:a};let m;
  if(a.r){m=new THREE.Mesh(new THREE.PlaneGeometry(Math.max(0.05,a.r[1]-a.r[0]),Math.max(0.05,a.r[3]-a.r[2])),mat);m.position.set((a.r[0]+a.r[1])/2,y,(a.r[2]+a.r[3])/2);m.rotation.x=-Math.PI/2;}
  else if(a.e){m=new THREE.Mesh(new THREE.CircleGeometry(1,28),mat);m.position.set(a.e[0],y,a.e[1]);m.scale.set(a.e[2],a.e[3],1);m.rotation.x=-Math.PI/2;}
  else if(a.a){const dx=a.b[0]-a.a[0],dz=a.b[1]-a.a[1],L=Math.hypot(dx,dz);m=new THREE.Mesh(new THREE.PlaneGeometry(a.w*2,L+a.w*2),mat);m.position.set((a.a[0]+a.b[0])/2,y,(a.a[1]+a.b[1])/2);m.rotation.order='YXZ';m.rotation.y=Math.atan2(dx,dz);m.rotation.x=-Math.PI/2;}
  if(m){m.renderOrder=5;par.add(m);}return m;}
function mtBuildOv(){if(MT.ovG){fieldScene.remove(MT.ovG);mtDispose(MT.ovG);}const g=new THREE.Group(),mp=MT.mp,I=MT.info[MT.key];MT.ovG=g;g.visible=MT.ov3;fieldScene.add(g);
  const mW=mtMB(0x2a7ae0),mT=mtMB(0xb8e050),mD=mtMB(0x1f7a3a,0.5),mB=mtMB(0x30323a,0.5),mS=mtMB(0xe09040,0.45),mG=mtMB(0xb050e0,0.5),mSi=mtMB(0xff5030,0.35);
  mp.water.forEach(w=>mtFlat(g,w,mW,0.06));mp.tall.forEach(a=>mtFlat(g,a,mT,0.07));mp.deep.forEach(d=>mtFlat(g,d.a,mD,(d.y||0)+0.08));
  mp.blocks.forEach(r=>{const b=new THREE.Mesh(BX(Math.max(0.05,r[1]-r[0]),1.4,Math.max(0.05,r[3]-r[2])),mB);b.position.set((r[0]+r[1])/2,0.7,(r[2]+r[3])/2);g.add(b);});
  mp.circles.forEach(([x,z,r])=>{const c=new THREE.Mesh(CY(r,r,1.4,12),mB);c.position.set(x,0.7,z);g.add(c);});
  mp.solids.forEach(q=>{const h=Math.max(0.05,q.top);const m=q.c?new THREE.Mesh(CY(q.c[2],q.c[2],h,16),mS):new THREE.Mesh(BX(q.r[1]-q.r[0],h,q.r[3]-q.r[2]),mS);if(q.c)m.position.set(q.c[0],h/2+0.02,q.c[1]);else m.position.set((q.r[0]+q.r[1])/2,h/2+0.02,(q.r[2]+q.r[3])/2);g.add(m);});
  I.doors.forEach(d=>{const r=d.r,b=new THREE.Mesh(BX(r[1]-r[0],2,r[3]-r[2]),mG);b.position.set((r[0]+r[1])/2,1,(r[2]+r[3])/2);g.add(b);const l=mtLabel(d.label,'rgba(120,40,160,.9)');l.position.set(b.position.x,2.6,b.position.z);g.add(l);});
  I.npcs.forEach(n=>{const l=mtLabel(n.tr?n.tr.who:'人','rgba('+(n.tr?'210,100,20':'200,40,40')+',.9)');l.position.set(n.x,2.5,n.z);g.add(l);
    if(n.tr&&n.tr.sight>0){const s=n.tr.sight,fx=Math.sin(n.ry),fz=Math.cos(n.ry);mtFlat(g,{a:[n.x+fx*0.3,n.z+fz*0.3],b:[n.x+fx*s,n.z+fz*s],w:0.45},mSi,0.1);}});
  I.inter.forEach(o=>{const s=new THREE.Mesh(SP(0.25,10,8),mtMB(0xffd030,0.8));s.position.set(o.x,1.2,o.z);g.add(s);});
  Object.entries(I.spawns).forEach(([k,sp])=>{const l=mtLabel('▼'+k,'rgba(40,60,80,.75)');l.scale.multiplyScalar(0.7);l.position.set(sp[0],1.4,sp[1]);g.add(l);});}

/* ---------- 指先・マウスの操作（ドラッグ＝移動、2本指＝拡大・回転、タップ＝調べる） ---------- */
function mtGest(el,h){const P=new Map();let last=null,moved=0,t0=0;
  const mid=()=>{const v=[...P.values()];return v.length>1?{x:(v[0][0]+v[1][0])/2,y:(v[0][1]+v[1][1])/2,d:Math.hypot(v[0][0]-v[1][0],v[0][1]-v[1][1]),a:Math.atan2(v[1][1]-v[0][1],v[1][0]-v[0][0])}:{x:v[0][0],y:v[0][1]};};
  el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);last=mid();if(P.size===1){moved=0;t0=performance.now();last.btn=e.button;last.sh=e.shiftKey;}else moved=99;});
  el.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,[e.clientX,e.clientY]);const m=mid();if(!last){last=m;return;}
    if(P.size>1&&last.d){const r=el.getBoundingClientRect();h.zoom&&h.zoom(last.d/m.d,m.x-r.left,m.y-r.top);let da=m.a-last.a;da=Math.atan2(Math.sin(da),Math.cos(da));h.rot&&h.rot(da);h.pan&&h.pan(m.x-last.x,m.y-last.y);}
    else if(P.size===1){const dx=m.x-last.x,dy=m.y-last.y;moved+=Math.abs(dx)+Math.abs(dy);if(moved>6){if((last.btn===2||last.sh)&&h.orbit)h.orbit(dx,dy);else h.pan&&h.pan(dx,dy);}m.btn=last.btn;m.sh=last.sh;}last=m;});
  const up=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);if(!P.size&&moved<=6&&performance.now()-t0<600&&h.tap){const r=el.getBoundingClientRect();h.tap(e.clientX-r.left,e.clientY-r.top);}last=P.size?mid():null;if(last&&P.size===1)moved=99;};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('contextmenu',e=>e.preventDefault());
  el.addEventListener('wheel',e=>{e.preventDefault();h.zoom&&h.zoom(e.deltaY>0?1.12:1/1.12,e.clientX,e.clientY-el.getBoundingClientRect().top);},{passive:false});}
mtGest(stage,{pan(dx,dy){const s=2*MT.dist*Math.tan(cam.fov*Math.PI/360)/innerHeight,sy=s/Math.max(0.35,Math.sin(MT.pitch));const c=Math.cos(MT.yaw),n=Math.sin(MT.yaw);
    MT.tx-=dx*s*c+dy*sy*n;MT.tz-=-dx*s*n+dy*sy*c;},zoom(k){MT.dist*=k;},rot(da){MT.yaw-=da;},orbit(dx,dy){MT.yaw-=dx*0.008;MT.pitch+=dy*0.006;},tap(x,y){mtPick3(x,y);}});
const mtRay=new THREE.Raycaster(),mtPl=new THREE.Plane(new THREE.Vector3(0,1,0),0);
function mtPick3(x,y){mtRay.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,-(y/innerHeight)*2+1),cam);const p=new THREE.Vector3();if(!mtRay.ray.intersectPlane(mtPl,p))return;mtPick(p.x,p.z,1.0);}

/* ---------- 調べる（タップした所の情報） ---------- */
function mtPick(x,z,tol){const I=MT.info[MT.key];let best=null,bd=1e9;const cand=(d,o)=>{if(d<bd){bd=d;best=o;}};
  I.npcs.forEach((n,i)=>cand(Math.hypot(x-n.x,z-n.z)-0.2,{t:'npc',i}));I.inter.forEach((o,i)=>cand(Math.hypot(x-o.x,z-o.z),{t:'inter',i}));
  Object.entries(I.spawns).forEach(([k,s])=>cand(Math.hypot(x-s[0],z-s[1])+0.15,{t:'spawn',k}));
  if(bd>tol){best=null;I.doors.forEach((d,i)=>{if(inR(d.r,x,z,0.3))best={t:'door',i};});}
  MT.sel=best||{t:'pt',x,z};mtCard();mtDraw2();}
function mtGround(x,z){const mp=MT.mp,out=[];const areas=mp.areas||[mp.bounds];if(!areas.some(b=>x>=b[0]&&x<=b[1]&&z>=b[2]&&z<=b[3]))out.push('マップの外');
  if(mp.paths.some(r=>inR(r,x,z)))out.push('道');else if(onTrail(mp,x,z))out.push('わき道');
  const dp=mp.deep.find(d=>inA(d.a,x,z));if(dp)out.push('深い草むら（'+(mp.deepArea||'まよいの もり')+'）');else if(mp.tall.some(a=>inA(a,x,z)))out.push('草むら（'+(areaAt(mp,x,z)||'1ばんどうろ')+'）');
  if(inWaterM(mp,x,z))out.push('水');const top=solidTop(mp,x,z);if(top>0.05)out.push('段差・台 高さ'+f1(top));
  if(mp.blocks.some(r=>inR(r,x,z))||mp.circles.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r))out.push('通れない（壁・木など）');
  if(mp.ladders.some(l=>inR(l.r,x,z)))out.push('はしご');if(!out.length)out.push('地面');return out.join('・');}
function mtCopy(t){const done=()=>{const b=$('mtCp');if(b){b.textContent='コピーした';setTimeout(()=>{if($('mtCp'))$('mtCp').textContent='📋 コピー';},1200);}};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,()=>prompt('コピーしてください',t));else prompt('コピーしてください',t);}
function mtWildHtml(tb,title){if(!tb.length)return'';const lo=Math.min(...tb.map(e=>e.lo)),hi=Math.max(...tb.map(e=>e.hi));
  return'<div style="margin-top:4px"><b style="font-size:13px">'+mtEsc(title)+'</b> <span class="mtHint">'+tb.length+'種 Lv'+lo+'〜'+hi+'</span><div>'+tb.slice().sort((a,b)=>a.lo-b.lo||MON[a.id].dex-MON[b.id].dex).map(e=>'<span style="white-space:nowrap;margin-right:8px">'+mtEsc(MON[e.id].n)+mtTagT(MON[e.id].t)+mtTagT(MON[e.id].t2)+'<small>Lv'+e.lo+(e.hi!==e.lo?'〜'+e.hi:'')+'</small></span>').join(' ')+'</div></div>';}
function mtCard(){const I=MT.info[MT.key];if(!I)return;const s=MT.sel,el=$('mtCard');let hd='',body='',copy='';const K=rows=>'<div class="mtK">'+rows.map(([a,b])=>'<span>'+a+'</span><span>'+b+'</span>').join('')+'</div>';const pos=(x,z)=>'x '+f1(x)+' / z '+f1(z);
  if(!s){hd=I.name;const tr=I.npcs.filter(n=>n.tr);
    body=K([['コード',mtEsc(I.key)],['エリア',mtEsc(I.areas.join('・')||'—')],['広さ',Math.round(I.w)+' × '+Math.round(I.d)+' m'+(I.interior?'（屋内）':'')],['人',I.npcs.length+'人'+(tr.length?'（トレーナー '+tr.length+'）':'')],
      ['出入口',I.doors.length?[...new Set(I.doors.map(d=>d.label))].map(mtEsc).join('、'):'—'],['調べる所',I.inter.length+'か所'],['スポーン',Object.keys(I.spawns).map(mtEsc).join('、')||'—']])+
      mtWildHtml(I.wild,'草むら：'+(I.tallA||''))+mtWildHtml(I.deepWild,'深い草むら：'+(I.deepA||''))+'<div class="mtHint" style="margin-top:6px">タップで調べる・ドラッグで移動・2本指で拡大/回転（マウスは右ドラッグで回転・傾き）</div>';copy='マップ '+I.key;}
  else if(s.t==='npc'){const n=I.npcs[s.i];hd=n.tr?n.tr.who:'人（NPC）';const deg=Math.round(((n.ry*180/Math.PI)%360+360)%360);
    body=K([['場所',pos(n.x,n.z)],['向き',deg+'°'+(deg===0?'（南＝画面の下）':deg===180?'（北＝画面の上）':'')]].concat(n.tr?[['ID',mtEsc(n.tr.id)],['視線',f1(n.tr.sight)+' m'],['賞金',n.tr.prize+'円']]:[]))+
      (n.tr?'<div style="margin-top:4px"><b style="font-size:13px">手持ち</b><div>'+n.tr.team.map(([id,lv])=>MON[id]?'<span style="white-space:nowrap;margin-right:8px">'+mtEsc(MON[id].n)+mtTagT(MON[id].t)+mtTagT(MON[id].t2)+'<small>Lv'+lv+'</small></span>':mtEsc(id)+' Lv'+lv).join(' ')+'</div></div>':'')+
      (n.lines?'<ol class="mtLines">'+n.lines.map(l=>'<li>'+mtEsc(l)+'</li>').join('')+'</ol>':(n.tr?'':'<div class="mtHint">セリフはイベントの中で決まる人です</div>'));copy='マップ '+I.key+' の '+(n.tr?n.tr.who:'人')+'（x '+f1(n.x)+', z '+f1(n.z)+'）';}
  else if(s.t==='inter'){const o=I.inter[s.i];hd=o.k;body=K([['場所',pos(o.x,o.z)],['地面',mtEsc(mtGround(o.x,o.z))]]);copy='マップ '+I.key+' の '+o.k+'（x '+f1(o.x)+', z '+f1(o.z)+'）';}
  else if(s.t==='door'){const d=I.doors[s.i],r=d.r;hd='出入口 '+d.label;body=K([['行き先',d.to?mtEsc(mtName(d.to))+'（'+mtEsc(d.to)+(d.sp?'・'+mtEsc(d.sp):'')+'）':'イベント'],['範囲','x '+f1(r[0])+'〜'+f1(r[1])+' / z '+f1(r[2])+'〜'+f1(r[3])]])+(d.to&&BUILD[d.to]?'<div style="margin-top:6px"><button class="mtB" data-go="'+mtEsc(d.to)+'">行き先のマップを開く</button></div>':'');copy='マップ '+I.key+' の出入口'+d.label;}
  else if(s.t==='spawn'){const sp=I.spawns[s.k];hd='スポーン ▼'+s.k;body=K([['場所',pos(sp[0],sp[1])],['向き',Math.round(((sp[2]*180/Math.PI)%360+360)%360)+'°']])+'<div class="mtHint">出入口などから来たときに立つ場所</div>';copy='マップ '+I.key+' のスポーン '+s.k;}
  else{hd='x '+f1(s.x)+' / z '+f1(s.z);body=K([['ここは',mtEsc(mtGround(s.x,s.z))]]);copy='マップ '+I.key+' の x '+f1(s.x)+', z '+f1(s.z)+'（'+mtGround(s.x,s.z)+'）';}
  el.className=MT.cardMin?'min':'';el.innerHTML='<div class="mtHd"><b>'+mtEsc(hd)+'</b>'+(s?'<button data-k="clr">✕</button>':'')+'<button id="mtCp" data-k="cp">📋 コピー</button><button data-k="min">'+(MT.cardMin?'▲':'▼')+'</button></div><div class="mtBody">'+body+'</div>';el.dataset.copy=copy;}
$('mtCard').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k==='clr'){MT.sel=null;mtCard();mtDraw2();}else if(b.dataset.k==='cp')mtCopy($('mtCard').dataset.copy);else if(b.dataset.k==='min'){MT.cardMin=!MT.cardMin;mtCard();}else if(b.dataset.go)mtLoad(b.dataset.go);});

/* ---------- 真上から見た図 ---------- */
function mtFit2(){const I=MT.info[MT.key],c=$('mt2d'),W=c.clientWidth||innerWidth,H=c.clientHeight||innerHeight-80;MT.s2.cx=(I.box[0]+I.box[1])/2;MT.s2.cz=(I.box[2]+I.box[3])/2;MT.s2.sc=Math.max(1,Math.min(60,Math.min(W/(I.w+2),(H-60)/(I.d+2))));}
function mtDraw2(){if(MT.view!=='2d'||!MT.mp)return;const c=$('mt2d'),g=c.getContext('2d'),dpr=c.width/Math.max(1,c.clientWidth),W=c.clientWidth,H=c.clientHeight,mp=MT.mp,I=MT.info[MT.key],L=MT.L,S=MT.s2,sc=S.sc;
  g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#2c3a2a';g.fillRect(0,0,W,H);const X=x=>(x-S.cx)*sc+W/2,Z=z=>(z-S.cz)*sc+H/2;
  const rect=(r,f,s)=>{const x=X(Math.min(r[0],r[1])),y=Z(Math.min(r[2],r[3])),w=Math.abs(r[1]-r[0])*sc,h=Math.abs(r[3]-r[2])*sc;if(f){g.fillStyle=f;g.fillRect(x,y,w,h);}if(s){g.strokeStyle=s;g.lineWidth=1;g.strokeRect(x,y,w,h);}};
  const shape=(a,f)=>{if(Array.isArray(a))return rect(a,f);if(a.r)return rect(a.r,f);g.fillStyle=f;if(a.e){g.beginPath();g.ellipse(X(a.e[0]),Z(a.e[1]),Math.max(0.5,a.e[2]*sc),Math.max(0.5,a.e[3]*sc),0,0,6.2832);g.fill();}
    else if(a.a){g.strokeStyle=f;g.lineCap='round';g.lineWidth=Math.max(1,a.w*2*sc);g.beginPath();g.moveTo(X(a.a[0]),Z(a.a[1]));g.lineTo(X(a.b[0]),Z(a.b[1]));g.stroke();}};
  (mp.areas||[mp.bounds]).forEach(a=>rect(a,mp.interior?'#9a7a58':'#8cbe69'));
  if(L.water)mp.water.forEach(w=>shape(w,'rgba(70,140,220,.92)'));
  if(L.grass){mp.tall.forEach(t=>shape(t,'rgba(170,215,80,.85)'));mp.deep.forEach(d=>shape(d.a,'rgba(40,110,50,.9)'));}
  if(L.path){mp.trails.forEach(t=>shape(t,'rgba(200,170,120,.92)'));mp.paths.forEach(r=>rect(r,'#aa8255'));}
  mp.solids.forEach(q=>{if(q.c){g.fillStyle='rgba(220,150,70,.6)';g.beginPath();g.arc(X(q.c[0]),Z(q.c[1]),q.c[2]*sc,0,6.2832);g.fill();}else rect(q.r,'rgba(220,150,70,.55)','rgba(150,90,40,.9)');});
  if(L.block){mp.blocks.forEach(r=>rect(r,'rgba(60,60,66,.8)'));g.fillStyle='rgba(40,52,36,.82)';mp.circles.forEach(([x,z,r])=>{g.beginPath();g.arc(X(x),Z(z),Math.max(0.6,r*sc),0,6.2832);g.fill();});}
  mp.ladders.forEach(l=>rect(l.r,'rgba(255,255,255,.8)'));
  if(L.grid){const st=sc<3?50:sc<9?10:5;g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=1;g.fillStyle='rgba(255,255,255,.75)';g.font='11px sans-serif';
    const xa=S.cx-W/2/sc,xb=S.cx+W/2/sc,za=S.cz-H/2/sc,zb=S.cz+H/2/sc;
    for(let x=Math.ceil(xa/st)*st;x<=xb;x+=st){g.beginPath();g.moveTo(X(x),0);g.lineTo(X(x),H);g.stroke();g.fillText(String(x),X(x)+2,H-4);}
    for(let z=Math.ceil(za/st)*st;z<=zb;z+=st){g.beginPath();g.moveTo(0,Z(z));g.lineTo(W,Z(z));g.stroke();g.fillText(String(z),2,Z(z)-2);}}
  const lab=(t,x,y,col)=>{g.font='bold 12px sans-serif';const w=g.measureText(t).width+8;g.fillStyle=col;g.fillRect(x-w/2,y-17,w,15);g.fillStyle='#fff';g.fillText(t,x-w/2+4,y-5);};
  if(L.door)I.doors.forEach(d=>{rect(d.r,'rgba(180,80,220,.75)','#fff');if(L.label)lab(d.label,X((d.r[0]+d.r[1])/2),Z(Math.min(d.r[2],d.r[3])),'rgba(120,40,160,.9)');});
  g.fillStyle='#ffd830';I.inter.forEach(o=>{g.beginPath();g.arc(X(o.x),Z(o.z),Math.max(3,0.35*sc),0,6.2832);g.fill();});
  if(L.npc)I.npcs.forEach(n=>{const x=X(n.x),y=Z(n.z),r=Math.max(4,0.4*sc);if(n.tr&&n.tr.sight>0){g.strokeStyle='rgba(255,80,40,.6)';g.lineWidth=Math.max(2,0.9*sc);g.beginPath();g.moveTo(x,y);g.lineTo(X(n.x+Math.sin(n.ry)*n.tr.sight),Z(n.z+Math.cos(n.ry)*n.tr.sight));g.stroke();}
    g.fillStyle=n.tr?'#ff8a00':'#e62828';g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.arc(x,y,r,0,6.2832);g.fill();g.stroke();g.strokeStyle='#fff';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.sin(n.ry)*r*1.6,y+Math.cos(n.ry)*r*1.6);g.stroke();
    if(L.label&&(n.tr||sc>=7))lab(n.tr?n.tr.who:(n.lines?n.lines[0].slice(0,10)+'…':'人'),x,y-r-1,n.tr?'rgba(200,90,10,.9)':'rgba(170,30,30,.85)');});
  if(L.label)Object.entries(I.spawns).forEach(([k,s])=>{g.fillStyle='rgba(255,255,255,.9)';g.font='11px sans-serif';g.fillText('▼'+k,X(s[0])-4,Z(s[1])+4);});
  const s=MT.sel;if(s){let x,z;if(s.t==='npc'){x=I.npcs[s.i].x;z=I.npcs[s.i].z;}else if(s.t==='inter'){x=I.inter[s.i].x;z=I.inter[s.i].z;}else if(s.t==='spawn'){x=I.spawns[s.k][0];z=I.spawns[s.k][1];}else if(s.t==='door'){const r=I.doors[s.i].r;x=(r[0]+r[1])/2;z=(r[2]+r[3])/2;}else{x=s.x;z=s.z;}
    g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(X(x),Z(z),Math.max(9,0.9*sc),0,6.2832);g.stroke();g.strokeStyle='#e33';g.lineWidth=1.5;g.stroke();}
  g.fillStyle='rgba(255,255,255,.8)';g.font='bold 13px sans-serif';g.fillText('↑北',W-40,H-10);}
mtGest($('mt2d'),{pan(dx,dy){MT.s2.cx-=dx/MT.s2.sc;MT.s2.cz-=dy/MT.s2.sc;mtDraw2();},zoom(k,px,py){const c=$('mt2d'),W=c.clientWidth,H=c.clientHeight,S=MT.s2;const wx=S.cx+(px-W/2)/S.sc,wz=S.cz+(py-H/2)/S.sc;S.sc=Math.max(0.8,Math.min(80,S.sc/k));S.cx=wx-(px-W/2)/S.sc;S.cz=wz-(py-H/2)/S.sc;mtDraw2();},
  tap(x,y){const c=$('mt2d'),S=MT.s2;mtPick(S.cx+(x-c.clientWidth/2)/S.sc,S.cz+(y-c.clientHeight/2)/S.sc,Math.max(0.6,14/S.sc));}});

/* ---------- 一覧（3D版のマップ・エリアの進み具合・トレーナー） ---------- */
function mtHabAreas(){const s=new Set();Object.values(MON).forEach(m=>{if(!m.reserve)Object.keys(m.hab||{}).forEach(k=>s.add(k));});return[...s];}
function mtWildOf(name,keys){return keys.filter(k=>k===name||k.startsWith(name+' '));}
function mtDone(){const s=new Set();Object.values(MT.info).forEach(I=>I.areas.forEach(a=>s.add(wmBase(a))));return s;}
function mtAreaRows(){const keys=mtHabAreas(),used=new Set(),done=mtDone();const rows=WMAP.map(([n,x,y,k],i)=>{const ks=mtWildOf(n,keys);ks.forEach(k=>used.add(k));return{i,n,k,ks,done:done.has(n)};});
  const extra=keys.filter(k=>!used.has(k)).map(n=>({n,k:'x',ks:[n],done:done.has(n)}));return{rows,extra};}
function mtRowHtml(r,id){const all=[].concat(...r.ks.map(k=>wildTable(k)));const lv=all.length?'Lv'+Math.min(...all.map(e=>e.lo))+'〜'+Math.max(...all.map(e=>e.hi)):'';const nsp=new Set(all.map(e=>e.id)).size;const kd=MT_KIND[r.k];
  const maps=Object.values(MT.info).filter(I=>I.areas.some(a=>wmBase(a)===r.n)).map(I=>I.key);
  let h='<tr class="r" data-row="'+id+'"><td>'+mtEsc(r.n)+'</td><td>'+(kd?'<span class="mtTag" style="background:'+kd[1]+'">'+kd[0]+'</span>':'<span class="mtTag" style="background:#888">クリア後など</span>')+'</td><td>'+(r.done?'<span class="ok">✅ あり</span>':'<span class="no">— まだ</span>')+'</td><td>'+(nsp?nsp+'種 '+lv:'<span class="no">—</span>')+'</td></tr>';
  if(MT.open[id])h+='<tr><td class="det" colspan="4">'+(r.ks.length?r.ks.map(k=>mtWildHtml(wildTable(k),k)).join(''):'<span class="mtHint">野生のデータはまだありません（data/monsters.json の habitat）</span>')+(maps.length?'<div style="margin-top:6px">'+maps.map(k=>'<button class="mtB" data-open="'+k+'" style="margin:2px">'+mtEsc(mtName(k))+' を3Dで見る</button>').join('')+'</div>':'')+'</td></tr>';return h;}
async function mtList(){const el=$('mtListIn');if(!Object.keys(MT.info).length||mtKeys().some(k=>!MT.info[k])){el.innerHTML='集計中…';await mtAll();}
  const infos=mtKeys().map(k=>MT.info[k]).filter(Boolean),{rows,extra}=mtAreaRows(),trs=[].concat(...infos.map(I=>I.npcs.filter(n=>n.tr).map(n=>({I,n}))));
  let h='<div class="mtSum"><div><b>'+rows.filter(r=>r.done).length+' / '+rows.length+'</b>3D版にあるエリア（本編）</div><div><b>'+infos.length+'</b>3D版のマップ</div><div><b>'+trs.length+'</b>トレーナー</div><div><b>'+infos.reduce((a,I)=>a+I.npcs.filter(n=>!n.tr).length,0)+'</b>町の人など</div><div><b>'+(rows.filter(r=>r.ks.length).length+extra.length)+'</b>野生データのあるエリア</div></div>';
  h+='<h2>3D版のマップ</h2><div class="mtCards">'+infos.map(I=>{const tr=I.npcs.filter(n=>n.tr);const wl=I.wild.length?'草むら '+I.wild.length+'種（Lv'+Math.min(...I.wild.map(e=>e.lo))+'〜'+Math.max(...I.wild.map(e=>e.hi))+'）':'';
    return'<div class="mtC"><h3>'+mtEsc(I.name)+' <small>'+mtEsc(I.key)+'</small></h3>'+mtEsc(I.areas.join('・')||'—')+'　'+Math.round(I.w)+'×'+Math.round(I.d)+'m'+(I.interior?'（屋内）':'')+'<br>人 '+I.npcs.length+(tr.length?'（'+tr.map(n=>mtEsc(n.tr.who)).join('、')+'）':'')+'　調べる所 '+I.inter.length+'<br>出入口：'+([...new Set(I.doors.map(d=>d.label))].map(mtEsc).join('、')||'—')+(wl?'<br>'+wl:'')+
      '<div class="row"><button class="mtB" data-open="'+I.key+'">3Dで見る</button><button class="mtB" data-open2="'+I.key+'">真上で見る</button></div></div>';}).join('')+'</div>';
  h+='<h2>エリアの進み具合（前作の流れ）</h2><p class="mtHint" style="margin:0 0 6px">行をタップすると野生の出現表。野生は data/monsters.json の habitat から自動で集計しています。</p><table class="mtTbl"><tr><th>エリア</th><th>種類</th><th>3D版</th><th>野生</th></tr>'+rows.map((r,i)=>mtRowHtml(r,'a'+i)).join('')+'</table>';
  if(extra.length)h+='<h2>クリア後・その他（野生データだけあるエリア）</h2><table class="mtTbl"><tr><th>エリア</th><th>種類</th><th>3D版</th><th>野生</th></tr>'+extra.map((r,i)=>mtRowHtml(r,'x'+i)).join('')+'</table>';
  h+='<h2>トレーナー</h2>'+(trs.length?'<table class="mtTbl"><tr><th>マップ</th><th>トレーナー</th><th>手持ち</th><th>賞金</th></tr>'+trs.map(({I,n})=>'<tr class="r" data-tr="'+I.key+'|'+I.npcs.indexOf(n)+'"><td>'+mtEsc(I.name)+'</td><td>'+mtEsc(n.tr.who)+'</td><td>'+n.tr.team.map(([id,lv])=>mtEsc(MON[id]?MON[id].n:id)+' '+lv).join('、')+'</td><td>'+n.tr.prize+'円</td></tr>').join('')+'</table>':'<p class="mtHint">まだいません</p>');
  el.innerHTML=h;}
$('mtListIn').addEventListener('click',e=>{const b=e.target.closest('[data-open],[data-open2],[data-row],[data-tr]');if(!b)return;
  if(b.dataset.open){mtLoad(b.dataset.open);mtView('3d');}else if(b.dataset.open2){mtLoad(b.dataset.open2);mtView('2d');}
  else if(b.dataset.row){MT.open[b.dataset.row]=!MT.open[b.dataset.row];mtList();}else if(b.dataset.tr){const[k,i]=b.dataset.tr.split('|');mtLoad(k);MT.sel={t:'npc',i:+i};mtView('2d');const n=MT.info[k].npcs[+i];MT.s2.cx=n.x;MT.s2.cz=n.z;MT.s2.sc=Math.max(MT.s2.sc,12);mtCard();mtDraw2();}});

/* ---------- ワールドマップ ---------- */
function mtWBox(){const c=$('mtW'),W=c.clientWidth||innerWidth,H=c.clientHeight||300;const land=innerWidth>innerHeight;const s=Math.min(land?W-320:W,H*1.15)/104;return{W,H,s,ox:land?8:(W-100*s)/2,oy:8};}
function mtDrawW(){if(MT.view!=='world')return;const c=$('mtW'),dpr=Math.min(devicePixelRatio||1,2),W=c.clientWidth,H=Math.round(innerWidth>innerHeight?innerHeight-mtHH():Math.min(innerHeight-mtHH()-150,W*0.95));c.style.height=H+'px';c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);
  const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);const B=mtWBox(),P=(x,y)=>[B.ox+x*B.s,B.oy+y*B.s*0.9],done=mtDone();g.fillStyle='#dfe9d6';g.fillRect(0,0,W,H);
  g.strokeStyle='#9bb08f';g.lineWidth=4;WLINK.forEach(([a,b])=>{const p=P(WMAP[a][1],WMAP[a][2]),q=P(WMAP[b][1],WMAP[b][2]);g.beginPath();g.moveTo(...p);g.lineTo(...q);g.stroke();});
  g.font='bold '+(W<500?10:12)+'px sans-serif';g.textAlign='center';
  WMAP.forEach(([n,x,y,k],i)=>{const [px,py]=P(x,y),d=done.has(n),r=k==='t'?9:7;g.fillStyle=d?(MT_KIND[k]||MT_KIND.r)[1]:'#c4ccbf';g.strokeStyle=MT.w.sel===i?'#e33':'#fff';g.lineWidth=MT.w.sel===i?4:2;g.beginPath();if(k==='t')g.rect(px-r,py-r,r*2,r*2);else g.arc(px,py,r,0,6.2832);g.fill();g.stroke();
    if(d){g.fillStyle='#fff';g.font='bold 10px sans-serif';g.fillText('✓',px,py+4);g.font='bold '+(W<500?10:12)+'px sans-serif';}g.fillStyle=d?'#24302a':'rgba(36,48,42,.55)';const nb=WLINK.filter(l=>l.includes(i)).map(l=>WMAP[l[0]===i?l[1]:l[0]]),vert=k==='r'&&nb.length&&nb.every(q=>Math.abs(q[1]-x)<3)&&!WMAP.some(q=>q[1]>x+3&&q[1]<x+20&&Math.abs(q[2]-y)<8);if(vert){g.textAlign='left';g.fillText(n,px+r+5,py+4);g.textAlign='center';}else g.fillText(n,px,k==='r'?py-r-5:py+r+13);});g.textAlign='left';
  const I=MT.w.sel,el=$('mtWInfo');if(I==null){el.innerHTML='<b>ワールドマップ</b>　色つき＝3D版にあるエリア、灰色＝まだのエリア。■町 ●道路など。点をタップするとくわしく見られます。';return;}
  const [n,,,k]=WMAP[I],keys=mtWildOf(n,mtHabAreas()),maps=Object.values(MT.info).filter(x=>x.areas.some(a=>wmBase(a)===n)).map(x=>x.key);
  el.innerHTML='<b style="font-size:15px">'+mtEsc(n)+'</b> <span class="mtTag" style="background:'+(MT_KIND[k]||MT_KIND.r)[1]+'">'+(MT_KIND[k]||MT_KIND.r)[0]+'</span> '+(done.has(n)?'<span class="ok">✅ 3D版にあり</span>':'<span class="no">— まだ</span>')+
    (keys.length?keys.map(k2=>mtWildHtml(wildTable(k2),k2)).join(''):'<div class="mtHint">野生のデータなし</div>')+(maps.length?'<div style="margin-top:6px">'+maps.map(k2=>'<button class="mtB" data-open="'+k2+'" style="margin:2px">'+mtEsc(mtName(k2))+' を3Dで見る</button>').join('')+'</div>':'');}
mtGest($('mtW'),{tap(x,y){const B=mtWBox();let best=null,bd=22;WMAP.forEach(([n,wx,wy],i)=>{const d=Math.hypot(B.ox+wx*B.s-x,B.oy+wy*B.s*0.9-y);if(d<bd){bd=d;best=i;}});MT.w.sel=best;mtDrawW();}});
$('mtWInfo').addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b){mtLoad(b.dataset.open);mtView('3d');}});

/* ---------- 切りかえ ---------- */
function mtView(v){MT.view=v;document.querySelectorAll('.mtTab').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
  $('mtTools').style.display=v==='3d'?'flex':'none';$('mtLayers').style.display=v==='2d'?'flex':'none';$('mt2d').style.display=v==='2d'?'block':'none';
  $('mtCard').style.display=(v==='3d'||v==='2d')?'':'none';$('mtList').style.display=v==='list'?'block':'none';$('mtWorld').style.display=v==='world'?'block':'none';
  if(v==='list')mtList();if(v==='world'){if(mtKeys().some(k=>!MT.info[k]))mtAll().then(mtDrawW);mtDrawW();}if(v==='2d')mtDraw2();mtSync();}
function mtSync(){document.querySelectorAll('#mtTools [data-c]').forEach(b=>{const c=b.dataset.c;b.classList.toggle('on',(c==='ov'&&MT.ov3)||(c==='fog'&&MT.fog)||(c==='anim'&&MT.anim));});
  document.querySelectorAll('#mtLayers [data-l]').forEach(b=>b.classList.toggle('on',!!MT.L[b.dataset.l]));}
document.querySelectorAll('.mtTab').forEach(b=>b.addEventListener('click',()=>mtView(b.dataset.v)));
$('mtTools').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;const c=b.dataset.c,I=MT.info[MT.key];
  if(c==='fit')mtFit();else if(c==='top'){MT.pitch=1.52;MT.yaw=0;}else if(c==='tilt'){MT.pitch=0.75;}else if(c==='rot')MT.yaw+=Math.PI/4;
  else if(c==='game'){const o=I.camOff;MT.pitch=Math.atan2(o[1],Math.hypot(o[0],o[2]));MT.dist=Math.hypot(o[0],o[1],o[2])*1.15;MT.yaw=0;}
  else if(c==='ov'){MT.ov3=!MT.ov3;if(MT.ovG)MT.ovG.visible=MT.ov3;}else if(c==='fog'){MT.fog=!MT.fog;mtFogSet();}else if(c==='anim')MT.anim=!MT.anim;mtSync();});
$('mtLayers').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;if(b.dataset.l==='fit2')mtFit2();else MT.L[b.dataset.l]=MT.L[b.dataset.l]?0:1;mtSync();mtDraw2();});
$('mtSel').addEventListener('change',e=>mtLoad(e.target.value));

/* ---------- 起動 ---------- */
(async function mtBoot(){try{await DATA_READY;}catch(e){return;}
  G.flags.elderMet=true;G.flags.trainers={};$('mtSel').innerHTML=mtKeys().map(k=>'<option value="'+k+'">'+mtEsc(mtName(k))+'</option>').join('');
  const q=new URLSearchParams(location.search),h=decodeURIComponent((location.hash||'').slice(1));const key=BUILD[q.get('map')]?q.get('map'):BUILD[h]?h:'village';
  mtLayout();mtLoad(key);mtView(['3d','2d','list','world'].includes(q.get('view'))?q.get('view'):'3d');mtLayout();
  window.__mt={MT,mtLoad,mtView,mtPick,mtAll,mtInfo};})();
