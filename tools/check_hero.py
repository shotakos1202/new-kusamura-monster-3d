"""主人公（hero.js）の確認。本物の three.js（r128）で描き、いつものカメラで動かす。
ゲームの時間は 1/60 秒ずつ手で進める（遅い環境でも結果が同じになるように）。
- 足滑り：接地している足が地面に対して動いた距離（体の移動距離に対する割合）と、足が地面にめり込んでいないか
- マントの肩口の突き抜け：腕・肩の頂点のうち、マントの外（後ろ）に出たものの数
- 襟足とスカーフの干渉：後ろ髪とスカーフがめり込んだ頂点の数
- マント：走り出し・急停止・ジャンプで裾が遅れて動くか（体から見た裾の前後・高さ）
- 場面ごとのスクリーンショット（いつものカメラ）を1枚にまとめる
THREE_DIR に r128 の build/three.min.js と examples/js/loaders/GLTFLoader.js を置く。
使い方: python3 tools/build_game.py && THREE_DIR=/tmp/th python3 tools/check_hero.py [出力.png]"""
import asyncio,subprocess,sys,os,time,json,math
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));GD=os.path.join(R,'dist','game');TD=os.environ.get('THREE_DIR','/tmp/th')
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/hero_check.png'
TH=open(os.path.join(TD,'build','three.min.js'),'rb').read();GL=open(os.path.join(TD,'examples','js','loaders','GLTFLoader.js'),'rb').read()
SETUP=r"""(async()=>{const D=__dbg;await DATA_READY;for(let i=0;i<300&&!HERO.ready;i++)await new Promise(r=>setTimeout(r,100));if(!HERO.ready)return 'NG';
D.G.team=[D.newMon('hinokon',5)];D.G.flags.elderMet=true;await D.goMap('village','homeDoor',true);document.querySelectorAll('#title,#fade,#narr').forEach(e=>e.style.display='none');D.G.mode='field';
window.requestAnimationFrame=()=>0;await new Promise(r=>setTimeout(r,200));// ゲームのループを止めて、ここから手で進める
const pl=D.player;pl.grp.position.set(0,0,6.5);pl.st.y=null;pl.grp.rotation.y=Math.PI;
const H=pl.hero,N0={};H.root.traverse(o=>{if(o.name)N0[o.name]=N0[o.name]||o;});const N=k=>N0[k]||N0[THREE.PropertyBinding.sanitizeNodeName(k)];
const meshesOf=names=>{const out=[];names.forEach(n=>{const o=N(n);if(o)o.traverse(m=>{if(m.isMesh)out.push(m);});});return out;};
const soles={L:meshesOf(['Sole','Toe']),R:meshesOf(['Sole.001','Toe.001'])},capeM=[];N('Cape cloth').traverse(m=>{if(m.isMesh)capeM.push(m);});
const armM=meshesOf(['Jacket sleeve','Jacket sleeve.001','Forearm','Forearm.001','Hand','Hand.001','Linen turnup','Linen turnup.001']);
const lockM=[];Object.keys(N0).filter(n=>/nape_lock/.test(n)).forEach(n=>N0[n].traverse(m=>{if(m.isMesh)lockM.push(m);}));const scarfM=meshesOf(['Scarf']);
const v=new THREE.Vector3(),ray=new THREE.Raycaster(),box=new THREE.Box3();
const foot=ms=>{box.makeEmpty();ms.forEach(m=>{const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);m.localToWorld(v);box.expandByPoint(v);}});return{x:(box.min.x+box.max.x)/2,z:(box.min.z+box.max.z)/2,y:box.min.y};};
let T=10;const LOG=[];
window.__h={D,pl,H,LOG,
 step(n,ph){for(let i=0;i<n;i++){T+=1/60;gUni.time.value=T;fieldUpdate(1/60,T);folUpdate(1/60,T);pl.grp.updateMatrixWorld(true);const g=D.groundAt(pl.grp.position.x,pl.grp.position.z);
   const fl=foot(soles.L),fr=foot(soles.R);fl.y-=g;fr.y-=g;
   const cm=capeM[0],pos=cm.geometry.attributes.position,idx=H.cape.maps[0].idx,fw=new THREE.Vector3(Math.sin(pl.grp.rotation.y),0,Math.cos(pl.grp.rotation.y));let hz=0,hy=0,c=0;
   for(let k=0;k<idx.length;k++){if(Math.floor(idx[k]/23)===14&&Math.abs(idx[k]%23-11)<=2){v.fromBufferAttribute(pos,k);cm.localToWorld(v);v.sub(pl.grp.position);hz+=v.dot(fw);hy+=v.y;c++;}}
   LOG.push({ph,px:pl.grp.position.x,pz:pl.grp.position.z,fl,fr,air:pl.st.y>g+0.03,hemF:hz/c,hemY:hy/c,spd:Math.hypot(pl.st.v[0],pl.st.v[1]),gph:H.st.ph,gL:[H.st.gL&&H.st.gL.inSt,H.st.gL&&H.st.gL.z],gR:[H.st.gR&&H.st.gR.inSt,H.st.gR&&H.st.gR.z],gw:H.st.gw,by:H.rig.body.position.y*HERO.S,aL:H.rig.armL.rotation.x,aR:H.rig.armR.rotation.x,eL:H.rig.elbowL.rotation.x});}},
 render(){R.render(fieldScene,cam);},
 close(side){const p=pl.grp.position,r=pl.grp.rotation.y+(side||0),c0=cam.position.clone(),q0=cam.quaternion.clone();cam.position.set(p.x+Math.sin(r)*4.4,p.y+1.3,p.z+Math.cos(r)*4.4);cam.lookAt(p.x,p.y+0.8,p.z);R.render(fieldScene,cam);cam.position.copy(c0);cam.quaternion.copy(q0);},
 behindCape(){pl.grp.updateMatrixWorld(true);const fw=new THREE.Vector3(Math.sin(pl.grp.rotation.y),0,Math.cos(pl.grp.rotation.y));let n=0,tot=0;
   capeM.forEach(m=>{m.geometry.computeBoundingSphere();});
   const by={};armM.forEach(m=>{const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);m.localToWorld(v);tot++;ray.set(v,fw);ray.far=0.6;if(ray.intersectObjects(capeM,false).length%2===1){n++;const k=(m.parent&&m.parent.name)||m.name;by[k]=(by[k]||0)+1;const q=v.clone();H.rig.upper.worldToLocal(q);(by.pts=by.pts||[]).push([+(q.x).toFixed(2),+(q.y+1.1).toFixed(2),+(-q.z).toFixed(2)]);}}});return{n,tot,by};},
 inside(a){const bodyM=meshesOf(['Shaped jacket','Rolled trousers','Rolled trousers.001','Neck']);const src=a==='lock'?lockM:a==='cape'?capeM:scarfM,dst=a==='lock'?scarfM:a==='cape'?bodyM:lockM;dst.forEach(m=>{if(!m.userData.ds){m.material=m.material.clone();m.material.side=THREE.DoubleSide;m.userData.ds=1;}});let n=0,tot=0;
   const dirs=[new THREE.Vector3(1,0.13,0.07).normalize(),new THREE.Vector3(-0.1,1,0.2).normalize(),new THREE.Vector3(0.2,-0.3,1).normalize()];pl.grp.updateMatrixWorld(true);
   src.forEach(m=>{const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);m.localToWorld(v);tot++;let ins=true;for(const d of dirs){ray.set(v,d);ray.far=3;if(ray.intersectObjects(dst,false).length%2===0){ins=false;break;}}if(ins)n++;}});return{n,tot};}};
return 'OK';})()"""
PHASES=[('待機','idle',90,"inp.jx=0;inp.jz=0;inp.dash=false;inp.crouch=false;"),('歩き（スティック半分）','walk',120,"inp.jz=-0.45;"),('小走り','jog',120,"inp.jz=-1;"),
 ('ダッシュ','dash',120,"inp.dash=true;"),('急停止','stop',14,"inp.jz=0;inp.dash=false;"),('急停止のあと','stop2',50,""),('走り出し','start',12,"inp.jz=-1;inp.dash=true;"),
 ('ジャンプ（上昇）','jumpUp',14,"inp.jumpQ=0.15;"),('ジャンプ（下降）','jumpDown',18,""),('着地','land',10,""),('着地のあと','land2',40,"inp.jz=0;inp.dash=false;"),
 ('しゃがみ歩き','crouch',90,"inp.crouch=true;inp.jz=-0.6;"),('切り返し','turn',30,"inp.crouch=false;inp.dash=true;inp.jz=1;"),('切り返しのあと','turn2',60,"inp.jz=0;inp.dash=false;")]
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8796'],cwd=GD,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);errs=[]
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
      pg=await b.new_page(viewport={'width':412,'height':915});
      pg.on('pageerror',lambda e:errs.append(str(e)[:300]));pg.on('console',lambda m:m.type=='error' and 'Failed to load' not in m.text and errs.append(m.text[:300]))
      await pg.route('**/three.min.js',lambda r:r.fulfill(body=TH,content_type='application/javascript'))
      await pg.route('**/GLTFLoader.js',lambda r:r.fulfill(body=GL,content_type='application/javascript'))
      await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
      # 部品の名前で調べるので、部品をまとめる処理（heroMerge・形は同じ）は切って読み込む。MERGE=1 でまとめた状態の見た目だけ確認
      if not os.environ.get('MERGE'):await pg.add_init_script('window.HERO_NOMERGE=true')
      await pg.goto('http://localhost:8796/index.html');await pg.wait_for_timeout(2500)
      if await pg.evaluate(SETUP)!='OK':print('主人公が読み込めない');sys.exit(1)
      shots=[];closes=[];chk={}
      for title,ph,n,js in PHASES:
        if ph in('dash','jog','turn','start'):
          await pg.evaluate(js);worst={'n':-1}
          for k in range(0,n,6):
            await pg.evaluate(f"__h.step({min(6,n-k)},'{ph}')");r=await pg.evaluate("__h.behindCape()")
            if r['n']>worst['n']:worst=r
          chk['armMax_'+ph]=worst;await pg.evaluate("__h.render()")
        else:await pg.evaluate(js+f"__h.step({n},'{ph}');__h.render();")
        f=f'/tmp/_hero_{ph}.png';await pg.screenshot(path=f);shots.append((title,f))
        await pg.evaluate("__h.close(Math.PI*0.6)");f2=f'/tmp/_hero_{ph}_c.png';await pg.screenshot(path=f2);closes.append((title,f2))
        if ph in('idle','dash','stop','jumpUp','jumpDown','turn'):chk['arm_'+ph]=await pg.evaluate("__h.behindCape()")
        if ph in('idle','crouch','jumpUp'):chk['lock_'+ph]=await pg.evaluate("__h.inside('lock')");chk['scarf_'+ph]=await pg.evaluate("__h.inside('scarf')")
        if ph in('idle','dash','stop','jumpDown','land','turn','crouch'):chk['capeIn_'+ph]=await pg.evaluate("__h.inside('cape')")
      L=await pg.evaluate("__h.LOG")
      await b.close()
  finally:srv.terminate()
  def slip(ph):
    rows=[r for r in L if r['ph']==ph][15:];fd=bd=0;lo_all=9;n=0  # 動き出しの15フレームは除いて、続けて動いているときを見る
    for a,c in zip(rows,rows[1:]):
      if a['air'] or c['air']:continue
      d=math.hypot(c['px']-a['px'],c['pz']-a['pz']);lo=min(a['fl']['y'],a['fr']['y']);lo_all=min(lo_all,lo)
      for s in('fl','fr'):
        if a[s]['y']<=lo+0.004 and a[s]['y']<0.001 and c[s]['y']<0.001:fd+=math.hypot(c[s]['x']-a[s]['x'],c[s]['z']-a[s]['z']);bd+=d;n+=1;break
    return fd,bd,lo_all,n,(sum(r['spd'] for r in rows)/len(rows) if rows else 0)
  print('■ 足滑り（地面に着いている足が地面に対して動いた距離 / 体の移動距離）')
  for ph in['idle','walk','jog','dash','crouch']:
    fd,bd,lo,n,sp=slip(ph);print(f'  {ph:6s} 速さ {sp:.1f}m/s  足 {fd:.3f}m / 体 {bd:.2f}m  比 {fd/max(0.001,bd):.1%}  足の一番低い所 {lo*100:+.1f}cm')
  print('■ 上下のブレ（腰の高さの幅、続けて動いている間）')
  for ph in['walk','jog','dash','crouch']:
    rows=[r for r in L if r['ph']==ph][30:]
    if rows:ys=[r['by'] for r in rows];print(f'  {ph:6s} {(max(ys)-min(ys))*100:.1f}cm（{min(ys)*100:+.1f}〜{max(ys)*100:+.1f}cm）')
  print('■ 腕の振り（肩の角度：前がマイナス。範囲と1フレームの最大変化）')
  for ph in['walk','jog','dash']:
    rows=[r for r in L if r['ph']==ph][30:]
    if rows:a=[r['aL'] for r in rows];e=[r['eL'] for r in rows];dmax=max(abs(x-y) for x,y in zip(a,a[1:]));dd=max(abs((a[i+1]-a[i])-(a[i]-a[i-1])) for i in range(1,len(a)-1));print(f'  {ph:6s} 前 {math.degrees(-min(a)):.0f}° 後ろ {math.degrees(max(a)):.0f}°  1フレーム最大 {math.degrees(dmax):.1f}°  急な変化 {math.degrees(dd):.2f}°  肘 {math.degrees(-max(e)):.0f}〜{math.degrees(-min(e)):.0f}°')
  print('■ マントの肩口：腕・肩の頂点のうちマントの外に出た数');[print(f'  {k}: {v["n"]} / {v["tot"]} {v.get("by","")}') for k,v in chk.items() if k.startswith('arm')]
  print('■ 襟足とスカーフ：めり込んだ頂点');[print(f'  {k}: {v["n"]} / {v["tot"]}') for k,v in chk.items() if k.startswith(('lock','scarf'))]
  print('■ マントが体（上着・ズボン・首）にめり込んだ頂点');[print(f'  {k}: {v["n"]} / {v["tot"]}') for k,v in chk.items() if k.startswith('capeIn')]
  print('■ マントの裾（体から見た前後m ＋前／－後ろ、高さm）')
  for ph in['idle','jog','dash','stop','stop2','start','jumpUp','jumpDown','land','land2','turn','turn2']:
    rows=[r for r in L if r['ph']==ph]
    if rows:print(f'  {ph:8s} 前後 {rows[0]["hemF"]:+.2f}→{rows[-1]["hemF"]:+.2f}（{min(r["hemF"] for r in rows):+.2f}〜{max(r["hemF"] for r in rows):+.2f}）  高さ {min(r["hemY"] for r in rows):.2f}〜{max(r["hemY"] for r in rows):.2f}')
  json.dump(L,open('/tmp/hero_log.json','w'))
  ims=[(t,Image.open(f)) for t,f in shots];W,Hh=ims[0][1].size;cw,ch=260,300;cols=7
  fn=next((ImageFont.truetype(f,15) for f in('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc','/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc') if os.path.exists(f)),None)
  out=Image.new('RGB',(cw*cols,(ch+22)*math.ceil(len(ims)/cols)),'white');d=ImageDraw.Draw(out)
  for i,(t,im) in enumerate(ims):x,y=(i%cols)*cw,(i//cols)*(ch+22);out.paste(im.crop((W//2-cw//2,int(Hh*0.5)-ch//2-40,W//2+cw//2,int(Hh*0.5)+ch//2-40)),(x,y+22));d.text((x+4,y+2),t,fill='black',font=fn)
  out.save(OUT);print(OUT)
  ims=[(t,Image.open(f)) for t,f in closes];cw,ch=300,420;out=Image.new('RGB',(cw*cols,(ch+22)*math.ceil(len(ims)/cols)),'white');d=ImageDraw.Draw(out)
  for i,(t,im) in enumerate(ims):x,y=(i%cols)*cw,(i//cols)*(ch+22);out.paste(im.crop((W//2-cw//2,int(Hh*0.5)-ch//2,W//2+cw//2,int(Hh*0.5)+ch//2)),(x,y+22));d.text((x+4,y+2),t,fill='black',font=fn)
  out.save(OUT.replace('.png','_close.png'));print(OUT.replace('.png','_close.png'))
  for e in errs:print('エラー',e)
  if errs:sys.exit(1)
asyncio.run(main())
