"""技の演出を 全部 出して、動きの 量を 数え、静止画を 1枚に 並べる（本物の three.js。時計は こちらで 進めるので 重さに よらず 同じ 結果）。
使い方: python3 tools/fx_sheet.py dist の場所 出力フォルダー [技,技… | all | type:fire] [--count] [--at 6] [--size 400x225]
  出力：NN.jpg（1行＝1技）と stats.json（dur 長さ秒・am 攻撃側の 動き・dm 受ける側の 動き・sp 粒・ms 形・sfx 音・left 消し忘れ・err エラー・pm いちどに 出ている 物の 数・od 粒の 重なりが 画面 何枚ぶんか）。--count は 数えるだけ"""
import asyncio,sys,os,subprocess,time,json,base64
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A=[x for x in sys.argv[1:] if not x.startswith('--')];GD,OUT=A[0],A[1];WHICH=A[2] if len(A)>2 else 'all'
def opt(k,d):return sys.argv[sys.argv.index(k)+1] if k in sys.argv else d
NAT=int(opt('--at','6'));W,H=map(int,opt('--size','400x225').split('x'));COUNT='--count' in sys.argv;PORT=int(opt('--port','8971'));PER=int(opt('--per','10'))
for k in('--at','--size','--port','--per'):
  if k in sys.argv and opt(k,'') in A:A.remove(opt(k,''))
TN=os.environ.get('THREE_NPM','/tmp/m/three/node_modules/three')
CLOCK="""(()=>{let now=0,cb=[],id=1,tm=[];const RT=window.setTimeout.bind(window),PN=performance.now.bind(performance);window.__rt=RT;window.__go=()=>{now=PN()+20;performance.now=()=>now;window.requestAnimationFrame=f=>{cb.push(f);return id++;};window.setTimeout=(f,ms)=>{const i=++id+1e6;tm.push({i,f,t:now+(ms||0)});return i;};window.setInterval=(f,ms)=>{const i=++id+1e6;tm.push({i,f,t:now+(ms||16),iv:ms||16});return i;};window.clearTimeout=window.clearInterval=i=>{tm=tm.filter(q=>q.i!==i);};};
window.__step=async()=>{now+=1000/60;const due=tm.filter(q=>q.t<=now);tm=tm.filter(q=>q.t>now);for(const q of due){try{q.f();}catch(e){window.__terr=String(e);}if(q.iv)tm.push({...q,t:now+q.iv});}const c=cb;cb=[];for(const f of c)f(now);for(let i=0;i<4;i++)await null;await new Promise(r=>{const m=new MessageChannel();m.port1.onmessage=()=>r();m.port2.postMessage(0);});};})()"""
SETUP="""async([W,H])=>{await DATA_READY;$('title').style.display='none';started=true;G.playerName='テスト';await devWarp(50,'hinokon');SET.gfx='high';SET.bspd=1;
window.__who={normal:'yuira',fire:'hinokon',water:'mizutama',grass:'happaru',elec:'raidenga',ice:'hyougaia',fighting:'koroishi',poison:'dokumedusa',flying:'piyotto',psychic:'rinshion',bug:'mushakabuto',rock:'ganmogura',ghost:'reiou',dragon:'soutenryu',dark:'yamibasa'};
const T={};DEX.forEach(id=>{const m=MON[id];(T[m.t]=T[m.t]||[]).push(id);});for(const t in window.__who)if(!MON[window.__who[t]]){const L=T[t]||[];window.__who[t]=L[L.length-1]||'hinokon';}
await Promise.all([...new Set(Object.values(window.__who))].map(id=>loadModel(id).catch(()=>{})));window.__cur='';window.__set=async t=>{const id=window.__who[t]||'hinokon';if(window.__cur===id)return id;window.__cur=id;const m=newMon(id,60);G.team.forEach(x=>x.hp=x.max||x.hp);G.team.unshift(m);G.team.length=Math.min(6,G.team.length);G.party=m;if(B.on){const o=B.pm,n=makeMon(id);n.position.copy(o.position);n.rotation.copy(o.rotation);battleScene.remove(o);battleScene.add(n);B.pm=n;n.traverse(q=>{if(q.isMesh)q.castShadow=true;});}else{startBattle(newMon('ganmogura',60),false);}return id;};return true;}"""
RUN="""async([k,caps,W,H])=>{const bv=k.startsWith('bev:')?k.slice(4).split('/'):null;const mv=bv?{n:k,t:'normal',p:0,fx:k}:MV[k];if(!bv)B.curMv=mv;const aM=B.pm,dM=B.em;aM.visible=dM.visible=true;const P0=PPOS.clone(),E0=EPOS.clone();aM.position.copy(P0);dM.position.copy(E0);aM.scale.setScalar(aM.userData.__s||(aM.userData.__s=aM.scale.x));dM.scale.setScalar(dM.userData.__s||(dM.userData.__s=dM.scale.x));aM.rotation.x=aM.rotation.z=dM.rotation.x=dM.rotation.z=0;
const S={k,n:mv.n,t:mv.t,p:mv.p,fx:fxOf(mv),dur:0,am:0,ar:0,as:0,dm:0,dr:0,sp:0,ms:0,pm:0,od:0,sfx:0,lim:0,err:null,left:0};const ers=ERRS.length;
const kids=new Set(battleScene.children),sp0=window.sp,me0=window.meshP,sf0=window.sfx,ad0=battleScene.add,ra=aM.rotation.clone(),rd=dM.rotation.clone(),sa=aM.scale.clone();
window.sfx=(...a)=>{S.sfx++;};const sa0=sp;const ks=B.parts.length;let seen=new WeakSet();
battleScene.add=function(...o){o.forEach(q=>{if(q.isSprite)S.sp++;else S.ms++;});return ad0.apply(this,o);};
let done=false;const eff=mv.p>0?1:1;const pr=(bv?Promise.resolve(BEV[bv[0]](...bv.slice(1).map(q=>/^-?[0-9.]+$/.test(q)?+q:q))):fxPlay(fxOf(mv),aM,dM,mv.col||typeColInt(mv.t),eff)).then(()=>done=true);const rend=POST.render;let f=0;const out=[];
/* 手足など 中の 部品が 動いたか（いつもの ゆれは 引く） */
while(!done&&f<1500){const cap=caps&&caps.includes(f);POST.render=cap?((s,c)=>{rend.call(POST,s,c);const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.drawImage(R.domElement,0,0,W,H);const fl=+getComputedStyle($('flash')).opacity||0;if(fl>0.02){x.fillStyle='rgba(255,255,255,'+fl+')';x.fillRect(0,0,W,H);}out.push(cv.toDataURL('image/jpeg',.82));}):(()=>{});await __step();f++;
 {let od=0;const cp=bcam.position,tf=Math.tan(bcam.fov*Math.PI/360),as=bcam.aspect;battleScene.children.forEach(o=>{if(!kids.has(o)&&o.visible){if(o.isSprite){const d=Math.max(.5,o.position.distanceTo(cp));od+=Math.min(1,o.scale.x*o.scale.y/(4*d*d*tf*tf*as));}}});S.od=Math.max(S.od,od);S.pm=Math.max(S.pm,battleScene.children.length-kids.size);}
 S.am=Math.max(S.am,aM.position.distanceTo(P0));S.dm=Math.max(S.dm,dM.position.distanceTo(E0));S.ar=Math.max(S.ar,Math.abs(aM.rotation.x-ra.x)+Math.abs(aM.rotation.z-ra.z)+Math.min(6.28,Math.abs(aM.rotation.y-ra.y)));S.dr=Math.max(S.dr,Math.abs(dM.rotation.x-rd.x)+Math.abs(dM.rotation.z-rd.z));S.as=Math.max(S.as,Math.abs(aM.scale.x-sa.x)+Math.abs(aM.scale.y-sa.y));}
S.dur=+(f/60).toFixed(2);POST.render=()=>{};for(let i=0;i<200;i++)await __step();POST.render=rend;battleScene.add=ad0;window.sfx=sf0;
S.leftk=battleScene.children.filter(o=>!kids.has(o)&&o!==B.pm&&o!==B.em).map(o=>o.type+(o.geometry?':'+o.geometry.type:'')).slice(0,6);S.left=battleScene.children.filter(o=>!kids.has(o)&&o!==B.pm&&o!==B.em).length;
S.back=+(aM.position.distanceTo(P0)+dM.position.distanceTo(E0)).toFixed(3);S.cam=+B.cam.w.toFixed(2);if(ERRS.length>ers)S.err=ERRS.slice(ers).map(e=>e.where+' '+e.msg).join(' / ');for(const q in S)if(typeof S[q]==='number')S[q]=+S[q].toFixed(3);S.f=f;return [S,out];}"""
async def main():
  os.makedirs(OUT,exist_ok=True);srv=subprocess.Popen([sys.executable,'-m','http.server',str(PORT)],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.7)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE','/usr/bin/google-chrome'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
      pg=await (await b.new_context(service_workers='block',viewport={'width':W,'height':H})).new_page();pg.set_default_timeout(300000);pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
      async def js(r,f):await r.fulfill(body=open(os.path.join(TN,f)).read(),content_type='application/javascript')
      await pg.route('**/three.min.js',lambda r:js(r,'build/three.min.js'));await pg.route('**/GLTFLoader.js',lambda r:js(r,'examples/js/loaders/GLTFLoader.js'));await pg.route('**/fonts.g*/**',lambda r:r.abort())
      await pg.add_init_script(CLOCK);await pg.goto(f'http://localhost:{PORT}/index.html',wait_until='commit');await pg.wait_for_function("typeof devWarp==='function'&&typeof playOpening==='function'&&typeof NFX==='object'")
      await pg.evaluate(SETUP,[W,H]);await pg.evaluate("__set('normal')");await pg.wait_for_function("B.on&&B.pm&&B.em");await pg.wait_for_timeout(9000)
      await pg.evaluate("document.querySelectorAll('body>*').forEach(e=>{if(e.id!=='stage'&&e.id!=='flash')e.style.visibility='hidden';});__go();window.wildAuto=0;")
      mv=await pg.evaluate("Object.entries(MV).filter(([k,m])=>m&&m.n).map(([k,m])=>[k,m.t,m.p])")
      if WHICH.startswith('type:'):ks=[m for m in mv if m[1] in WHICH[5:].split(',')]
      elif WHICH=='all':ks=mv
      elif WHICH.startswith('bev:'):ks=[[q,'normal',0] for q in WHICH.split(',')]
      else:w=WHICH.split(',');ks=[m for m in mv if m[0] in w];ks.sort(key=lambda m:w.index(m[0]))
      ks.sort(key=lambda m:m[1]) if WHICH in('all',) else None
      st=[];rows=[];page=0
      def flush():
        nonlocal rows,page
        if not rows:return
        from PIL import Image,ImageDraw,ImageFont
        import io
        ft=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',15);S=Image.new('RGB',(W*NAT,(H+20)*len(rows)),(20,22,30));d=ImageDraw.Draw(S)
        for i,(s,o) in enumerate(rows):
          y=i*(H+20);d.text((4,y),f"{s['k']} {s['n']} [{s['t']} {s['p']}] fx={s['fx']} {s['dur']}秒 動き{s['am']:.1f}/{s['ar']:.1f}/{s['as']:.1f} 粒{s['sp']} 形{s['ms']} 音{s['sfx']} 残り{s['left']}",font=ft,fill=(255,230,150))
          for j,u in enumerate(o[:NAT]):S.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))),(j*W,y+20))
        S.save(f'{OUT}/{page:02d}.jpg',quality=86);page+=1;rows=[]
      for k,t,pw in ks:
        await pg.evaluate("t=>__set(t)",t);
        s,_=await pg.evaluate(RUN,[k,None,W,H])
        o=[]
        if not COUNT:
          f=s['f'];caps=[max(2,int(f*(.10+.80*i/(NAT-1)))) for i in range(NAT)];_,o=await pg.evaluate(RUN,[k,caps,W,H])
        st.append(s);json.dump(st,open(f'{OUT}/stats.json','w'),ensure_ascii=False)
        if o:
          rows.append((s,o))
          if len(rows)==PER:flush()
      flush();await b.close();print('技',len(st),'エラー',sum(1 for s in st if s['err']),'消し忘れ',sum(1 for s in st if s['left']))
  finally:srv.terminate()
asyncio.run(main())
