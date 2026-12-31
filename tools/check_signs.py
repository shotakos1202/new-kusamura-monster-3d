"""看板と 文字の 点検：マップを ひとつずつ 開き、文字の 入った 面を ぜんぶ 集めて 調べる。
  はみ出し＝板より 字が 長い／うら返し＝鏡文字／カメラから 見えない 向き／手前の 木や 建物に かくれる／地面や 物に うまる／古い 書き方
使い方: python3 tools/build_game.py && python3 tools/check_signs.py [写真の 出力フォルダ] [マップ名,…（省くと 全マップ）]
three.js の 本物（/tmp/th に r128）と google-chrome が 必要。atlas.py と 同じ 開き方を する。"""
import os,sys,re,asyncio,base64,io,json,time,subprocess
A=[a for a in sys.argv[1:]];OUT=A[0] if A else '';MAPS=A[1] if len(A)>1 else ''
HERE=os.path.dirname(os.path.abspath(__file__));src=open(os.path.join(HERE,'atlas.py')).read().replace('asyncio.run(main())','').replace('__file__',repr(os.path.join(HERE,'atlas.py')))
sys.argv=['atlas','/tmp/_signs',MAPS];g={'__name__':'signs'};exec(src,g)
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
HOOK="""(()=>{const P=CanvasRenderingContext2D.prototype,o=P.fillText;P.fillText=function(t,x,y,w){const m=this.measureText(t),a=this.textAlign,T=this.getTransform(),W=m.width,l=a==='center'?x-W/2:a==='right'||a==='end'?x-W:x,c=this.canvas,p=T.transformPoint(new DOMPoint(l,y)),q=T.transformPoint(new DOMPoint(l+W,y));if(String(t).trim())(c._tx=c._tx||[]).push({t:String(t),l:Math.min(p.x,q.x)/c.width,r:Math.max(p.x,q.x)/c.width,y:p.y/c.height,h:parseFloat((this.font.match(/([\\d.]+)px/)||[0,20])[1])/c.height});return o.apply(this,arguments);};})()"""
SCAN="""()=>{const mp=G.map,out=[],V=()=>new THREE.Vector3();mp.g.updateMatrixWorld(true);const all=[];mp.g.traverse(o=>{if(o.isMesh)all.push(o);});/* カメラが 中に 入った ビルは ゲームでは 消える（biome.js）ので、かくす 物に 数えない */const goneAt=C=>{const G0=new Set();(mp.tallB||[]).forEach(q=>{if(C.y<q.h+0.5&&inR(q.r,C.x,C.z,0.9))q.g.traverse(o=>G0.add(o));});return G0;};
 all.forEach(o=>{if(!o.visible||o.isSprite)return;[].concat(o.material).forEach(m=>{const c=m&&m.map&&m.map.image;if(!c||!c._tx)return;const u=[...new Map(c._tx.map(t=>[t.t+t.y.toFixed(2),t])).values()];o.geometry.computeBoundingBox();const bb=o.geometry.boundingBox,ce=bb.getCenter(V()),sz=bb.getSize(V()),flat=o.geometry.type==='PlaneGeometry';
  const p=o.localToWorld(ce.clone()),n=V().set(0,0,1).transformDirection(o.matrixWorld),r=V().set(1,0,0).transformDirection(o.matrixWorld),mir=o.matrixWorld.determinant()<0;let hid=false;for(let q=o;q;q=q.parent)if(!q.visible)hid=true;
  /* その 看板の 前に 立った ときの カメラから、板の 5点が 見えるか */let block=0,who={};const co=mp.camOff,stand=V().set(p.x,0,p.z+2.2),C=V().set(stand.x+co[0],groundAt(p.x,p.z+2.2)*0.75+co[1],stand.z+co[2]),rc=new THREE.Raycaster(),gone=goneAt(C);
  if(flat&&!hid)[[0,0],[-.4,-.3],[.4,-.3],[-.4,.3],[.4,.3]].forEach(([a,b])=>{const q=o.localToWorld(V().set(ce.x+a*sz.x,ce.y+b*sz.y,ce.z+0.02)),d=q.clone().sub(C),L=d.length();rc.set(C,d.normalize());rc.far=L-0.06;const h=rc.intersectObjects(all.filter(x=>x!==o&&!gone.has(x)&&x.visible&&!(x.material.transparent&&x.material.opacity<0.5)),false).filter(x=>x.object.geometry.type!=='PlaneGeometry'||!x.object.material.transparent);if(h.length){block++;const k=(h[0].object.name||h[0].object.geometry.userData.n||h[0].object.geometry.type)+(h[0].object.isInstancedMesh?'*':'')+' '+h[0].point.x.toFixed(1)+','+h[0].point.y.toFixed(1)+','+h[0].point.z.toFixed(1);who[k]=1;}});
  const ws=V();o.getWorldScale(ws);out.push({tx:u.map(t=>t.t),ln:c._l||[],l:Math.min(...u.map(t=>t.l)),r:Math.max(...u.map(t=>t.r)),p:[p.x,p.y,p.z].map(v=>+v.toFixed(2)),n:[n.x,n.y,n.z].map(v=>+v.toFixed(2)),w:+(sz.x*ws.x).toFixed(2),h:+(sz.y*ws.y).toFixed(2),px:+(Math.max(...u.map(t=>t.h))*sz.y*ws.y).toFixed(2),flat,hid,mir,block,who:Object.keys(who),cam:V().copy(C).sub(p).normalize().dot(n)});});});return out;}"""
FRONT="""async([p,n,w])=>{G.mode='x';const s=new THREE.Vector3(...n),d=Math.max(2.6,w*1.5);player.grp.position.set(p[0]+s.x*30,0,p[2]+s.z*30);camT.set(p[0],0,p[2]);fieldUpdate(0.0001,3.2);cam.position.set(p[0]+s.x*d+s.z*d*.25,p[1]+d*.32,p[2]+s.z*d-s.x*d*.25);cam.lookAt(p[0],p[1]-0.1,p[2]);cam.updateMatrixWorld();gUni.time.value=LK.time.value=3;if(typeof LKB==='object'&&LKB.see)LKB.see.value&&0;POST.on=true;POST.render(fieldScene,cam);return R.domElement.toDataURL('image/jpeg',0.9);}"""
OLD=re.compile(r'\d+番道路|いわの 山')
async def main():
  R=g['R'];port=str(8700+os.getpid()%90);srv=subprocess.Popen([sys.executable,'-m','http.server',port],cwd=os.path.join(R,'dist','game'),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);ng=tot=0;todo=[m for m in MAPS.split(',') if m] or None;first=True;js={}
  if OUT:os.makedirs(OUT,exist_ok=True)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    while first or todo:
      pg=await b.new_page(service_workers='block',viewport={'width':g['W'],'height':g['H']});pg.set_default_timeout(120000);pg.on('pageerror',lambda e:print('ERR',str(e)[:200]))
      await pg.add_init_script(HOOK);await pg.route('**/three.min.js',lambda r:r.fulfill(body=g['TH'],content_type='application/javascript'));await pg.route('**/GLTFLoader.js',lambda r:r.fulfill(body=g['GL'],content_type='application/javascript'));await pg.route('**/*google*/**',lambda r:r.abort())
      await pg.goto(f'http://localhost:{port}/index.html',wait_until='domcontentloaded');await pg.wait_for_timeout(2500);ks=await pg.evaluate(g['INIT'])
      if todo is None:todo=list(ks)
      first=False
      for _ in range(6):
        if not todo:break
        m=todo.pop(0)
        try:
          await pg.evaluate(g['LOAD'],m);L=await pg.evaluate(SCAN);js[m]=L;ims=[]
          for s in L:
            if s['hid']:continue
            tot+=1;e=[]
            if s['l']<0.03 or s['r']>0.97:e.append(f"はみ出し {s['l']:.2f}〜{s['r']:.2f}")
            if s['mir']:e.append('うら返し')
            if s['flat'] and s['n'][1]<0.9 and abs(s['n'][2])<0.35 and not any(q['n'][2]>0.5 and re.search('[←→]',''.join(q['tx'])+'←') and abs(q['p'][0]-s['p'][0])<3 and abs(q['p'][2]-s['p'][2])<6 for q in L) and not s.get('gate'):e.append('カメラに 向いて いない')
            elif s['n'][2]>0.35 and s['block']>=2:e.append(f"かくれる {s['block']}/5 "+'／'.join(s['who'])[:90])
            if s['p'][1]-s['h']/2<0.0 and s['n'][1]<0.9:e.append('地面に うまる')
            if any(OLD.search(t) for t in s['tx']):e.append('古い 書き方')
            # 東西の 門の わきの 看板（「← 名前」「名前 →」）：近い 方の 端と 矢印の 向きが 合っているか（2026-12-31 オオアミの 東の 門が ぎゃくだった）
            mm=re.match(r'^(←) [^←→↑↓]+$|^[^←→↑↓]+ (→)$',(s['ln'] or [''])[0] or '')
            if mm and s['n'][2]>0.5:
              B=await pg.evaluate('()=>G.map.bounds');dl,dr=s['p'][0]-B[0],B[1]-s['p'][0]
              if min(dl,dr)<8 and (dl<dr)!=bool(mm.group(1)):e.append('矢印が ぎゃく')
            if m in('miraiV','dpRoof') and s['p'][1]<10:e=[]  # 展望台から 見下ろす 町の 看板は 読む物では ない（歩く 町は mirai で 見る）
            if e:ng+=1
            print('NG ' if e else 'ok ',m,'|'.join(t for t in (s['ln'] or s['tx']) if t)[:60],s['p'],'向き',s['n'],f"{s['w']}x{s['h']}",' ／ '.join(e),flush=True)
            if OUT and s['flat']:
              a=Image.open(io.BytesIO(base64.b64decode((await pg.evaluate(FRONT,[s['p'],s['n'],s['w']])).split(',')[1])));c=Image.open(io.BytesIO(base64.b64decode((await pg.evaluate(g['SHOT'],[s['p'][0],s['p'][2]+2.2])).split(',')[1])))
              S=Image.new('RGB',(a.width*2,a.height));S.paste(a,(0,0));S.paste(c,(a.width,0));d=ImageDraw.Draw(S);d.rectangle([0,0,250,14],fill=(150,0,0) if e else (0,0,0));d.text((3,2),f"{m} {s['p'][0]:.0f},{s['p'][2]:.0f}",fill=(255,255,0));ims.append(S)
          for q in range(0,len(ims),10):
            c=ims[q:q+10];S=Image.new('RGB',(c[0].width*2,c[0].height*((len(c)+1)//2)))
            for i,im in enumerate(c):S.paste(im,(i%2*im.width,i//2*im.height))
            S.save(f'{OUT}/{m}_{q//10}.jpg',quality=86)
        except Exception as e:print('ERR',m,str(e)[:160],flush=True)
      await pg.close()
    await b.close()
  finally:srv.terminate()
  if OUT:json.dump(js,open(OUT+'/signs.json','w'),ensure_ascii=False)
  print(f'文字の 面 {tot} 枚 ／ 気になる もの {ng} 枚')
asyncio.run(main())
